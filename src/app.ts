import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import passport from 'passport';
import path from 'path';

import { config } from './config';
import { connectDatabase } from './config/db';
import { redisManager } from './config/redis';
import { apiRoutes } from './routes';
import { errorHandler, notFoundHandler } from './middleware';

class App {
  public app: express.Application;

  constructor() {
    this.app = express();
    this.initializeMiddlewares();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  private initializeMiddlewares(): void {
    this.app.use(
      helmet({
        crossOriginEmbedderPolicy: false,
        contentSecurityPolicy:
          config.NODE_ENV === 'development'
            ? false
            : {
                directives: {
                  defaultSrc: ["'self'"],
                  styleSrc: ["'self'", "'unsafe-inline'"],
                  scriptSrc: ["'self'"],
                  imgSrc: ["'self'", 'data:', 'https:'],
                },
              },
      })
    );

    this.app.use(
      cors({
        origin:
          config.NODE_ENV === 'development' ? true : 'http://localhost:5173',
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: [
          'Content-Type',
          'Authorization',
          'X-Requested-With',
          'Accept',
          'Origin',
        ],
        optionsSuccessStatus: 200,
      })
    );

    // Rate limiting
    const limiter = rateLimit({
      windowMs: config.rateLimit.windowMs,
      max: config.rateLimit.maxRequests,
      message: {
        success: false,
        message: 'Too many requests from this IP, please try again later.',
      },
      standardHeaders: true,
      legacyHeaders: false,
    });
    this.app.use('/api', limiter);

    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    this.app.use(passport.initialize());

    this.app.use('/uploads', (req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
      res.header(
        'Access-Control-Allow-Headers',
        'Origin, X-Requested-With, Content-Type, Accept, Authorization'
      );
      res.header('Access-Control-Allow-Credentials', 'true');

      if (req.method === 'OPTIONS') {
        res.sendStatus(200);
        return;
      }

      next();
    });
    this.app.use(
      '/uploads',
      express.static(path.join(process.cwd(), 'uploads'))
    );
  }

  private initializeRoutes(): void {
    this.app.use('/api', apiRoutes);

    this.app.get('/', (req, res) => {
      res.json({
        success: true,
        message: 'User Management API',
        version: '1.0.0',
        endpoints: {
          auth: '/api/auth',
          users: '/api/users',
          oauth: '/api/oauth',
          health: '/api/health',
        },
      });
    });
  }

  private initializeErrorHandling(): void {
    this.app.use(notFoundHandler);

    this.app.use(errorHandler);
  }

  public async start(): Promise<void> {
    try {
      await connectDatabase();

      await redisManager.connect();

      // Start server
      const PORT = config.PORT;
      this.app.listen(PORT, () => {
        console.log(` Server is running on port ${PORT}`);

        console.log(`Environment: ${config.NODE_ENV}`);
        console.log(
          `Redis Status: ${
            redisManager.isRedisConnected() ? 'Connected' : 'Disconnected'
          }`
        );
      });
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }
}


const app = new App();
app.start();

export default app;
