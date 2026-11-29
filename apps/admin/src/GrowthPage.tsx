import { Card, Table } from "@douyinfe/semi-ui";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import { useData, DataState } from "./useData";
import { PageTitle } from "./OverviewPage";
interface Growth {
  funnel: {
    registrations: number;
    activated: number;
    repeatUsers: number;
    averageSeconds: number | null;
  };
  versions: { script_version: string; successes: number; failures: number }[];
  daily: { day: string; successes: number; failures: number; users: number }[];
  trackingSince: string | null;
}
function failureRate(row: Growth["versions"][number]) {
  const total = row.successes + row.failures;
  return total ? `${((row.failures / total) * 100).toFixed(1)}%` : "—";
}

function fillDailyUploads(rows: Growth["daily"]): Growth["daily"] {
  const byDay = new Map(rows.map((row) => [row.day, row]));
  const today = new Date();
  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(today);
    date.setUTCDate(today.getUTCDate() - (29 - index));
    const day = date.toISOString().slice(0, 10);
    return byDay.get(day) ?? { day, successes: 0, failures: 0, users: 0 };
  });
}

const successColor = "var(--semi-color-success)";
const failureColor = "var(--semi-color-danger)";
const userColor = "var(--semi-color-info)";
const tooltipStyle = {
  background: "var(--semi-color-bg-1)",
  borderColor: "var(--semi-color-border)",
  color: "var(--semi-color-text-0)",
};

export function GrowthPage() {
  const state = useData<Growth>("/growth"),
    data = state.data;
  const daily = data ? fillDailyUploads(data.daily) : [];
  const delay = data?.funnel.averageSeconds;
  const average =
    delay == null
      ? "暂无记录"
      : delay < 60
        ? "平均不足 1 分钟"
        : `平均 ${Math.round(delay / 60)} 分钟`;
  return (
    <>
      <PageTitle
        title="接入与上传"
        subtitle="了解新用户是否顺利连上游戏，并持续记录成长。"
        onRefresh={state.reload}
      />
      <DataState {...state} />
      {data && (
        <>
          <div className="stats-grid">
            {[
              ["注册用户", data.funnel.registrations, "最近 30 天"],
              ["首次上传", data.funnel.activated || 0, average],
              [
                "首次上传转化",
                data.funnel.registrations
                  ? `${(((data.funnel.activated || 0) / data.funnel.registrations) * 100).toFixed(1)}%`
                  : "—",
                "同一批注册用户",
              ],
              ["再次记录", data.funnel.repeatUsers || 0, "至少两个游戏日期"],
            ].map(([label, value, note]) => (
              <Card className="stat-card" key={label}>
                <span className="stat-label">{label}</span>
                <strong>{value}</strong>
                <span className="stat-note">{note}</span>
              </Card>
            ))}
          </div>
          <div className="growth-notes">
            <span className="muted">上传事件从本次上线开始记录。</span>
            <details>
              <summary>统计口径</summary>
              <p>
                以最近 30
                天注册用户为同一统计组。再次记录指收到两个不同游戏日期的快照。历史上传不回填；升级前注册用户的首次上传耗时可能偏大。
              </p>
              <p>
                最早观测：{data.trackingSince || "尚无记录"}
                （UTC）。失败率仅统计已认证、已选定生涯的上传请求；网络中断或无效密钥可能不会到达此处。
              </p>
            </details>
            <Link to="/lua-errors">排查脚本错误 →</Link>
          </div>
          <Card title="每日上传 · UTC">
            <div className="chart" aria-label="每日上传次数和去重用户数">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={daily}>
                  <CartesianGrid
                    vertical={false}
                    stroke="var(--semi-color-border)"
                  />
                  <XAxis
                    dataKey="day"
                    tickFormatter={(day: string) => day.slice(5)}
                    minTickGap={16}
                    interval="preserveStartEnd"
                  />
                  <YAxis yAxisId="uploads" allowDecimals={false} width={44} />
                  <YAxis
                    yAxisId="users"
                    orientation="right"
                    allowDecimals={false}
                    width={44}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar
                    yAxisId="uploads"
                    dataKey="successes"
                    name="成功次数（左轴）"
                    stackId="uploads"
                    fill={successColor}
                    isAnimationActive={false}
                  />
                  <Bar
                    yAxisId="uploads"
                    dataKey="failures"
                    name="失败次数（左轴）"
                    stackId="uploads"
                    fill={failureColor}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="users"
                    dataKey="users"
                    name="上传用户（右轴）"
                    stroke={userColor}
                    strokeWidth={2}
                    dot={{ r: 2 }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            <details className="growth-chart-details">
              <summary>查看每日明细</summary>
              <Table
                rowKey="day"
                dataSource={[...daily].reverse()}
                pagination={{ pageSize: 10 }}
                columns={[
                  { title: "日期", dataIndex: "day" },
                  { title: "上传用户", dataIndex: "users" },
                  { title: "成功", dataIndex: "successes" },
                  { title: "失败", dataIndex: "failures" },
                ]}
              />
            </details>
          </Card>
          <Card title="脚本版本 · 最近 30 天">
            {data.versions.length ? (
              <>
                <div
                  className="growth-version-chart"
                  aria-label="各脚本版本的上传成功和失败次数"
                >
                  <ResponsiveContainer
                    width="100%"
                    height={Math.max(160, data.versions.length * 34 + 56)}
                  >
                    <BarChart data={data.versions} layout="vertical">
                      <CartesianGrid
                        horizontal={false}
                        stroke="var(--semi-color-border)"
                      />
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="script_version"
                        width={100}
                        interval={0}
                      />
                      <Tooltip
                        contentStyle={tooltipStyle}
                        labelFormatter={(label, payload) => {
                          const row = payload[0]?.payload as
                            | Growth["versions"][number]
                            | undefined;
                          return row
                            ? `${label} · 失败率 ${failureRate(row)} · 样本 ${row.successes + row.failures} 次`
                            : label;
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="successes"
                        name="成功次数"
                        stackId="uploads"
                        fill={successColor}
                        isAnimationActive={false}
                      />
                      <Bar
                        dataKey="failures"
                        name="失败次数"
                        stackId="uploads"
                        fill={failureColor}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <details className="growth-chart-details">
                  <summary>查看版本明细</summary>
                  <Table
                    rowKey="script_version"
                    dataSource={data.versions}
                    pagination={false}
                    columns={[
                      { title: "版本", dataIndex: "script_version" },
                      { title: "成功", dataIndex: "successes" },
                      { title: "失败", dataIndex: "failures" },
                      {
                        title: "失败率",
                        render: (_: unknown, row: Growth["versions"][number]) =>
                          failureRate(row),
                      },
                    ]}
                  />
                </details>
              </>
            ) : (
              <p className="muted">暂无脚本版本记录</p>
            )}
          </Card>
        </>
      )}
    </>
  );
}
