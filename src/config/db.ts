import { Sequelize } from 'sequelize';
import { config } from './index';
import { initUserModel, User } from '../models/User';

export const sequelize = new Sequelize(
  config.database.database,
  config.database.username,
  config.database.password,
  {
    host: config.database.host,
    port: config.database.port,
    dialect: config.database.dialect,
    logging: config.database.logging,
    pool: config.database.pool,
  }
);

export async function connectDatabase(): Promise<void> {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    initUserModel(sequelize);

    if (config.NODE_ENV === 'development') {
      await sequelize.sync({ force: false });
      console.log('Database synchronized successfully.');
    } else {
      // In production, don't auto-sync - use migrations instead
      await sequelize.authenticate();
      console.log('Database connection established successfully.');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
}
