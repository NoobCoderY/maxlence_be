import { Sequelize } from 'sequelize';
import { config } from './index';
import { initUserModel, User } from '../models/User';
import { initProjectModel, Project } from '../models/Project';
import { initProjectUserModel, ProjectUser } from '../models/ProjectUser';

const sequelize = new Sequelize(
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

const connectDatabase = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    console.log('Database connection has been established successfully.');

    // Initialize models
    initUserModel(sequelize);
    initProjectModel(sequelize);
    initProjectUserModel(sequelize);

    // Set up associations
    User.belongsToMany(Project, {
      through: ProjectUser,
      foreignKey: 'userId',
      otherKey: 'projectId',
      as: 'projects',
    });
    Project.belongsToMany(User, {
      through: ProjectUser,
      foreignKey: 'projectId',
      otherKey: 'userId',
      as: 'users',
    });

    if (config.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      console.log('Database synchronized successfully.');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    process.exit(1);
  }
};

export default connectDatabase;
export { sequelize };
