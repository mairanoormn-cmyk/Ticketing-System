import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { getSessionOptions } from './config/session.config';
import * as session from 'express-session';
import * as passport from 'passport';
import { NestExpressApplication } from '@nestjs/platform-express';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  // Trust proxy since app runs behind Nginx
  app.set('trust proxy', 1);

  // CORS configuration for session cookies
  const corsOrigin = configService.get<string>('CORS_ORIGIN') || configService.get<string>('cors.origin');
  app.enableCors({
    origin: corsOrigin,
    credentials: true,
  });

  // Global DTO input validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Global exception filter and request logging
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new LoggingInterceptor());

  // express-session configuration with connect-pg-simple store
  const sessionOptions = getSessionOptions(configService);
  app.use(session(sessionOptions));

  // Initialize passport session hooks
  app.use(passport.initialize());
  app.use(passport.session());

  const port = configService.get<number>('PORT') || configService.get<number>('port') || 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}
bootstrap();
