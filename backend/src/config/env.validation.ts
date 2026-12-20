const REQUIRED_IN_PRODUCTION = ['DATABASE_URL', 'JWT_SECRET', 'CORS_ORIGIN'];

export function assertProductionEnv(env: NodeJS.ProcessEnv = process.env) {
  if (env.NODE_ENV !== 'production') return;

  const missing = REQUIRED_IN_PRODUCTION.filter((key) => !env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(
      `Environment variable wajib belum diisi: ${missing.join(', ')}`,
    );
  }
}

export function parseCorsOrigins(raw: string | undefined): string[] {
  return (raw ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}
