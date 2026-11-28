import { HttpError } from './http';
import { Row } from './players';

export async function resolveCareer(db: D1Database, userId: number, version: number, value: unknown): Promise<Row> {
    if (value == null || value === '') {
        await db
            .prepare(
                "INSERT OR IGNORE INTO career(user_id,game_version,name,is_legacy) VALUES (?,?,'Default career',1)",
            )
            .bind(userId, version)
            .run();
        return (await db
            .prepare('SELECT * FROM career WHERE user_id=? AND game_version=? AND is_legacy=1')
            .bind(userId, version)
            .first<Row>())!;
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
): Promise<Response> {
    const url = new URL(request.url),
        path = url.pathname.replace(/\/$/, '');
    const reply = (data: unknown) => Response.json(data, { headers: { 'Cache-Control': 'no-store' } });
    if (path === '/api/v1/careers') {
        if (request.method === 'GET') {
            await resolveCareer(db, userId, version, null);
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
            const count = await db
                .prepare('SELECT count(*) AS n FROM career WHERE user_id=?')
                .bind(userId)
                .first<{ n: number }>();
            if (count!.n >= 100) throw new HttpError(400, 'Career limit reached');
            return reply(
                await db
                    .prepare('INSERT INTO career(user_id,game_version,name) VALUES (?,?,?) RETURNING *')
                    .bind(userId, version, name)
                    .first(),
            );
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
        else if (typeof input.archived === 'boolean')
            await db
                .prepare('UPDATE career SET is_archived=? WHERE user_id=? AND id=?')
                .bind(Number(input.archived), userId, career.id)
                .run();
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
