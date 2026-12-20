const isProduction = process.env.NODE_ENV === 'production';
const secret = process.env.JWT_SECRET?.trim();

if (isProduction && (!secret || secret.length < 32)) {
  throw new Error(
    'JWT_SECRET wajib diisi (minimal 32 karakter) saat NODE_ENV=production.',
  );
}

export const JWT_SECRET = secret || 'dev-only-secret-jangan-dipakai-di-produksi';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '1d';
