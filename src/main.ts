import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { json, urlencoded } from 'express';
import type { Express, NextFunction, Request, Response } from 'express';
import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface';

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    const allowedOrigins = [
      'https://www.dentcare360.in',
      'https://dentcare360.in',
      'http://localhost:3000',
      'http://localhost:3001',
      'https://dental-frontend.vercel.app',
      'https://dental-frontend-iota.vercel.app',
      'https://dental-frontend-nu.vercel.app',
    ];

    const envFrontendUrl = process.env.FRONTEND_URL;
    if (envFrontendUrl) {
      const urls = envFrontendUrl
        .split(/[\s,]+/)
        .map((url) => url.trim())
        .filter(Boolean);
      urls.forEach((url) => {
        if (!allowedOrigins.includes(url)) {
          allowedOrigins.push(url);
        }
      });
    }

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Accept-Version',
    'Content-Length',
    'Content-MD5',
    'Date',
    'X-Api-Version',
    'X-CSRF-Token',
    'ngrok-skip-browser-warning',
  ],
  credentials: true,
  preflightContinue: false,
  optionsSuccessStatus: 204,
};

let cachedApp: Express | undefined;

async function bootstrapServer(): Promise<Express> {
  if (!cachedApp) {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.useStaticAssets(join(__dirname, '..', 'public'));

    app.use((req: Request, res: Response, next: NextFunction) => {
      console.log(
        '======> req url:',
        req.url,
        '======> req method:',
        req.method,
      );
      next();
    });

    app.use('/', (req: Request, res: Response, next: NextFunction) => {
      if (req.path === '/') {
        return res.json('Dental Server working!');
      }
      next();
    });

    app.enableCors(corsOptions);
    app.setGlobalPrefix('api/v1');

    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
    cachedApp = app.getHttpAdapter().getInstance();
  }
  return cachedApp;
}

// Start local server if not running in Vercel
if (!process.env.VERCEL) {
  async function startLocal() {
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    app.useStaticAssets(join(__dirname, '..', 'public'));

    app.use((req: Request, res: Response, next: NextFunction) => {
      console.log(
        '======> req url:',
        req.url,
        '======> req method:',
        req.method,
      );
      next();
    });

    app.use('/', (req: Request, res: Response, next: NextFunction) => {
      if (req.path === '/') {
        return res.json('Dental Server working!');
      }
      next();
    });

    app.enableCors(corsOptions);
    app.setGlobalPrefix('api/v1');

    app.use(json({ limit: '50mb' }));
    app.use(urlencoded({ extended: true, limit: '50mb' }));

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    const configService = app.get(ConfigService);
    const port = configService.get<number>('PORT') || 7000;

    await app.listen(port);
    const logger = new Logger('Bootstrap');
    logger.log(
      `🚀 Application successfully started and listening on port ${port}`,
    );
  }
  startLocal().catch((error: unknown) => {
    console.error('Server failed to start:', error);
    process.exit(1);
  });
}

// Export default handler for Vercel Serverless Functions
export default async function handler(req: Request, res: Response) {
  const app = await bootstrapServer();
  app(req, res);
}

// Disable Vercel's default 1MB body parser so Multer can handle the multipart stream
export const config = {
  api: {
    bodyParser: false,
  },
};
