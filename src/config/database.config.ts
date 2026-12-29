import { SequelizeModuleOptions } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { Logger } from '@nestjs/common';

export const getDatabaseConfig = (
  configService: ConfigService,
): SequelizeModuleOptions => {
  const logger = new Logger('DatabaseConfig');
  logger.log('Initializing database configuration connection settings...');

  return {
    dialect: 'postgres',
    dialectModule: require('pg'),
    uri: configService.get<string>('DATABASE_URL'),
    dialectOptions: {
      ssl: {
        rejectUnauthorized: false,
      },
      keepAlive: true,
    },
    pool: {
      max: 5,
      // Reconnecting costs ~900ms, so keep warm connections except on serverless
      min: process.env.VERCEL ? 0 : 2,
      idle: 300000,
      acquire: 30000,
      evict: 0,
    },
    autoLoadModels: true,
    synchronize: false,
    sync: {
      alter: false,
    },
    define: {
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
    logging: false,
  };
};
