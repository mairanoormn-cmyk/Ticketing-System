import { ConfigService } from '@nestjs/config';
import * as session from 'express-session';
import * as connectPgSimple from 'connect-pg-simple';

export const getSessionOptions = (configService: ConfigService): session.SessionOptions => {
  const PgSession = connectPgSimple(session);
  const databaseUrl = configService.get<string>('DATABASE_URL') || configService.get<string>('database.url');
  const sessionSecret = configService.get<string>('SESSION_SECRET') || configService.get<string>('session.secret');
  const nodeEnv = configService.get<string>('NODE_ENV') || configService.get<string>('nodeEnv');

  return {
    store: new PgSession({
      conString: databaseUrl,
      tableName: 'auth_sessions',
      createTableIfMissing: false, // Handled by Prisma
    }),
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    name: 'complaint_sid',
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: nodeEnv === 'production',
      maxAge: 8 * 60 * 60 * 1000, // 8 hours
    },
  };
};
