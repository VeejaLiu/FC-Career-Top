export function logD1Usage(operation: string, ...results: D1Result[]) {
    let rowsRead = 0;
    let rowsWritten = 0;
    for (const { meta } of results) {
        rowsRead += meta.rows_read ?? 0;
        rowsWritten += meta.rows_written ?? 0;
    }
    if (rowsRead >= 1_000 || rowsWritten >= 1_000)
        console.warn({ event: 'd1_high_usage', operation, rowsRead, rowsWritten, statements: results.length });
}

export function logD1Error(operation: string, error: unknown): boolean {
    const message = error instanceof Error ? error.message : String(error);
    const quota = /daily row (?:read|write) limit|\bcode\s*[:=]\s*7500\b/i.test(message);
    if (!quota && !/\bD1_(?:ERROR|EXEC_ERROR)\b/.test(message)) return false;
    console.error({ event: 'd1_error', operation, reason: quota ? 'daily_quota' : 'query_failed' });
    return true;
}
