import { DataTypes, Model, Optional } from 'sequelize';
import { UserRole } from '../types';
import { generateImageUrl } from '../utils/imageUrl';

interface UserAttributes {
  id: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  role: UserRole;
  isEmailVerified: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  googleId?: string;
  refreshToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'createdAt' | 'updatedAt'> {}

export class User
  extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes
{
  id!: string;
  email!: string;
  password!: string;
  firstName!: string;
  lastName!: string;
  profileImage?: string;
  role!: UserRole;
  isEmailVerified!: boolean;
  emailVerificationToken?: string;
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  googleId?: string;
  refreshToken?: string;
  readonly createdAt!: Date;
  readonly updatedAt!: Date;
  public setProjects!: (projects: any[]) => Promise<void>;
  public getProjects!: (options?: any) => Promise<any[]>;


  public getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  public toSafeObject(): Partial<UserAttributes> {
    const userData = this.toJSON() as UserAttributes;
    const {
      password,
      emailVerificationToken,
      passwordResetToken,
      refreshToken,
      ...safeUser
    } = userData;
    return safeUser;
  }

  public toSafeObjectWithImageUrl(): any {
    const safeUser = this.toSafeObject();
    return {
      ...safeUser,
      profileImage: generateImageUrl(safeUser.profileImage || null),
    };
  }
}


export const initUserModel = (sequelize: any) => {
  User.init(
    {
      id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
      },
      email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      firstName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      lastName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      profileImage: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM(...Object.values(UserRole)),
        allowNull: false,
        defaultValue: UserRole.USER,
      },
      isEmailVerified: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      emailVerificationToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      passwordResetToken: {
        type: DataTypes.STRING,
        allowNull: true,
      },
      passwordResetExpires: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      googleId: {
        type: DataTypes.STRING,
        allowNull: true,
        unique: true,
      },
      refreshToken: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: 'User',
      tableName: 'users',
      timestamps: true,
      indexes: [
        {
          unique: true,
          fields: ['email'],
        },
        {
          fields: ['emailVerificationToken'],
        },
        {
          fields: ['passwordResetToken'],
        },
        {
          fields: ['googleId'],
        },
      ],
    }
  );
};
