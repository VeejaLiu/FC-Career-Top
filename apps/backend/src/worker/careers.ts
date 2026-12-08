import { HttpError } from './http';
import { Row } from './players';

const hasActiveCareer = 'EXISTS (SELECT 1 FROM career WHERE user_id = ? AND is_archived = 0)';
const unlimitedByDefault = async () => true;

const limitReached = () => new HttpError(409,
    'Free accounts can have one active save. Archive your active save to use another, or subscribe for multiple saves.',
    'ACTIVE_CAREER_LIMIT');

export async function resolveCareer(
    db: D1Database, userId: number, version: number, value: unknown,
    hasUnlimited = unlimitedByDefault,
): Promise<Row> {
    if (value == null || value === '') {
        const legacy = db.prepare('SELECT * FROM career WHERE user_id=? AND game_version=? AND is_legacy=1')
            .bind(userId, version);
        const existing = await legacy.first<Row>();
        if (existing) return existing;
        await db
            .prepare(
                `INSERT OR IGNORE INTO career(user_id,game_version,name,is_legacy,is_archived)
                 VALUES (?,?,'Default career',1,CASE WHEN ? = 0 AND ${hasActiveCareer} THEN 1 ELSE 0 END)`,
            )
            .bind(userId, version, Number(await hasUnlimited()), userId)
            .run();
        return (await legacy.first<Row>())!;
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id) || id < 1) throw new HttpError(400, 'Invalid career');
    const career = await db
        .prepare('SELECT * FROM career WHERE user_id=? AND game_version=? AND id=?')
        .bind(userId, version, id)
        .first<Row>();
    if (!career) throw new HttpError(404, 'Career not found');
    return career;
}

export const historyFields = [
    'overallrating',
    'potential',
    'skillmoves',
    'weakfootabilitytypecode',
    'preferredposition1',
    'preferredposition2',
    'preferredposition3',
    'preferredposition4',
    'preferredposition5',
    'preferredposition6',
    'preferredposition7',
    'acceleration',
    'sprintspeed',
    'positioning',
    'finishing',
    'shotpower',
    'longshots',
    'volleys',
    'penalties',
    'vision',
    'crossing',
    'freekickaccuracy',
    'shortpassing',
    'longpassing',
    'curve',
    'agility',
    'balance',
    'reactions',
    'ballcontrol',
    'dribbling',
    'composure',
    'interceptions',
    'headingaccuracy',
    'defensiveawareness',
    'standingtackle',
    'slidingtackle',
    'jumping',
    'stamina',
    'strength',
    'aggression',
    'gkdiving',
    'gkhandling',
    'gkkicking',
    'gkpositioning',
    'gkreflexes',
    'play_styles',
];
export function historyDetails(player: Row) {
    return JSON.stringify(Object.fromEntries(historyFields.map((key) => [key, player[key] ?? null])));
}

export async function careerRoutes(
    request: Request,
    db: D1Database,
    userId: number,
    version: number,
    body: () => Promise<Row>,
    hasUnlimited = unlimitedByDefault,
): Promise<Response> {
    const url = new URL(request.url),
        path = url.pathname.replace(/\/$/, '');
    const reply = (data: unknown) => Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
    if (path === '/api/v1/careers') {
        if (request.method === 'GET') {
            await resolveCareer(db, userId, version, null, hasUnlimited);
            return reply(
                (
                    await db
                        .prepare(
                            'SELECT * FROM career WHERE user_id=? AND game_version=? ORDER BY is_archived,is_legacy DESC,id',
                        )
                        .bind(userId, version)
                        .all()
                ).results,
            );
        }
        if (request.method === 'POST') {
            const input = await body();
            if (!input || typeof input !== 'object' || Array.isArray(input))
                throw new HttpError(400, 'JSON object is required');
            const name = careerName(input.name);
            const unlimited = await hasUnlimited();
            const created = await db.prepare(
                `INSERT INTO career(user_id,game_version,name)
                 SELECT ?,?,? WHERE (SELECT count(*) FROM career WHERE user_id=?) < 100
                 AND (? = 1 OR NOT ${hasActiveCareer}) RETURNING *`,
            ).bind(userId, version, name, userId, Number(unlimited), userId).first();
            if (!created) {
                const active = await db.prepare(`SELECT ${hasActiveCareer} AS active`).bind(userId).first('active');
                if (!unlimited && active) throw limitReached();
                throw new HttpError(400, 'Career limit reached');
            }
            return reply(created);
        }
    }
    const match = path.match(/^\/api\/v1\/careers\/(\d+)$/);
    if (!match) throw new HttpError(404, 'Not found');
    const career = await resolveCareer(db, userId, version, match[1]);
    if (request.method === 'POST') {
        const input = await body();
        if (!input || typeof input !== 'object' || Array.isArray(input))
            throw new HttpError(400, 'JSON object is required');
        if (input.name !== undefined)
            await db
                .prepare('UPDATE career SET name=? WHERE user_id=? AND id=?')
                .bind(careerName(input.name), userId, career.id)
                .run();
        else if (typeof input.archived === 'boolean') {
            const unrestricted = input.archived || await hasUnlimited();
            const update = await db.prepare(
                `UPDATE career SET is_archived=? WHERE user_id=? AND id=?
                 AND (? = 1 OR is_archived=0 OR NOT ${hasActiveCareer})`,
            ).bind(Number(input.archived), userId, career.id, Number(unrestricted), userId).run();
            if (!update.meta.changes) throw limitReached();
        }
        else throw new HttpError(400, 'Invalid career update');
        return reply({ success: true });
    }
    throw new HttpError(405, 'Method not allowed');
}
function careerName(value: unknown): string {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > 80)
        throw new HttpError(400, 'Career name must contain 1-80 characters');
    return value.trim();
}
