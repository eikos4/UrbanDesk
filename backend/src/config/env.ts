import 'dotenv/config'

export const env = {
  port: Number(process.env.PORT) || 3001,
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl:
    process.env.DATABASE_URL || 'postgresql://domodesk:domodesk@localhost:5432/domodesk',
  jwtSecret: process.env.JWT_SECRET || 'domodesk-dev-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
}
