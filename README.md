# 🚀 User Management Backend API

A simplified TypeScript Node.js backend with Express.js, MySQL, Redis caching, JWT authentication, and Google OAuth integration.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Environment Setup](#environment-setup)
- [Running the Application](#running-the-application)
- [API Routes](#api-routes)
- [Authentication](#authentication)
- [Admin Account Creation](#admin-account-creation)
- [Database Schema](#database-schema)
- [Testing](#testing)
- [Deployment](#deployment)

## ✨ Features

- **User Authentication**: JWT-based authentication with refresh tokens
- **Google OAuth**: Social login integration
- **Role-Based Access Control**: Admin and User roles
- **Email Verification**: Account verification via email
- **Password Reset**: Secure password reset functionality
- **Profile Management**: User profile with image upload
- **File Upload**: Profile image handling with URL generation
- **Caching**: Redis-based caching for performance
- **Input Validation**: Comprehensive request validation
- **Error Handling**: Centralized error management
- **CORS Support**: Cross-origin resource sharing enabled
- **Rate Limiting**: API rate limiting for security
- **Security**: Helmet.js for security headers

## 🛠 Tech Stack

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MySQL with Sequelize ORM
- **Caching**: Redis
- **Authentication**: JWT + Google OAuth
- **File Upload**: Multer
- **Email**: Nodemailer
- **Security**: Helmet, CORS, Rate Limiting
- **Development**: ts-node-dev for hot reload

## 📦 Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd user-management-backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

## 🔧 Environment Setup

Create a `.env` file in the root directory:

```env
# Server Configuration
NODE_ENV=development
PORT=3456

# Database Configuration (MySQL)
DB_HOST=your-mysql-host
DB_PORT=3306
DB_NAME=your-database-name
DB_USERNAME=your-username
DB_PASSWORD=your-password

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# Redis Configuration
REDIS_HOST=your-redis-host
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password

# Email Configuration (SMTP)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3456/api/oauth/google/callback

# Frontend URL
FRONTEND_URL=http://localhost:5173

# Admin Creation Secret
ADMIN_CREATION_SECRET=admin123secure
```

## 🚀 Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

The server will start on `http://localhost:3456`

## 📍 API Routes

### **Base URL**: `http://localhost:3456/api`

### 🔐 Authentication Routes (`/auth`)

| Method | Endpoint                | Description            | Auth Required        |
| ------ | ----------------------- | ---------------------- | -------------------- |
| POST   | `/auth/register`        | Register new user      | ❌                   |
| POST   | `/auth/login`           | User login             | ❌                   |
| POST   | `/auth/create-admin`    | Create admin account   | ❌ (Secret Required) |
| POST   | `/auth/refresh`         | Refresh JWT token      | ❌                   |
| POST   | `/auth/verify-email`    | Verify email address   | ❌                   |
| POST   | `/auth/forgot-password` | Request password reset | ❌                   |
| POST   | `/auth/reset-password`  | Reset password         | ❌                   |
| POST   | `/auth/logout`          | Logout user            | ✅                   |

### 👤 User Routes (`/users`)

| Method | Endpoint              | Description               | Auth Required | Admin Only    |
| ------ | --------------------- | ------------------------- | ------------- | ------------- |
| GET    | `/users`              | Get all users (paginated) | ✅            | ✅            |
| GET    | `/users/profile`      | Get own profile           | ✅            | ❌            |
| GET    | `/users/:id`          | Get user by ID            | ✅            | ✅            |
| PUT    | `/users/:id`          | Update user               | ✅            | Admin or Self |
| DELETE | `/users/:id`          | Delete user               | ✅            | ✅            |
| POST   | `/users/upload-image` | Upload profile image      | ✅            | ❌            |

### 🔑 OAuth Routes (`/oauth`)

| Method | Endpoint                 | Description           |
| ------ | ------------------------ | --------------------- |
| GET    | `/oauth/google`          | Initiate Google OAuth |
| GET    | `/oauth/google/callback` | Google OAuth callback |

### 🏥 Health Check Routes

| Method | Endpoint     | Description             |
| ------ | ------------ | ----------------------- |
| GET    | `/health`    | API health check        |
| GET    | `/cors-test` | CORS functionality test |

## 🔐 Authentication

### JWT Authentication

- **Access Token**: Short-lived (1 hour) for API access
- **Refresh Token**: Long-lived (7 days) for token renewal
- **Headers**: `Authorization: Bearer <access_token>`

### User Roles

- **USER**: Default role, limited access
- **ADMIN**: Full access to all endpoints

## 👑 Admin Account Creation

### Method 1: Using API Endpoint

**Endpoint**: `POST /api/auth/create-admin`

**Headers**:

```json
{
  "Content-Type": "application/json"
}
```

**Body**:

```json
{
  "email": "admin@example.com",
  "password": "SecurePassword123!",
  "firstName": "Admin",
  "lastName": "User",
  "secret": "admin123secure"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Admin account created successfully",
  "user": {
    "id": "uuid",
    "email": "admin@example.com",
    "firstName": "Admin",
    "lastName": "User",
    "role": "admin",
    "isEmailVerified": true
  }
}
```




 

## 🗄 Database Schema

### Users Table

```sql
CREATE TABLE users (
  id CHAR(36) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  firstName VARCHAR(255) NOT NULL,
  lastName VARCHAR(255) NOT NULL,
  profileImage VARCHAR(255),
  role ENUM('user', 'admin') DEFAULT 'user',
  isEmailVerified BOOLEAN DEFAULT false,
  emailVerificationToken VARCHAR(255),
  passwordResetToken VARCHAR(255),
  passwordResetExpires DATETIME,
  googleId VARCHAR(255) UNIQUE,
  refreshToken TEXT,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);
```



## 🚀 Deployment

### Environment Setup

1. **Production Database**: Set up MySQL database
2. **Redis Instance**: Configure Redis for caching
3. **Email Service**: Configure SMTP settings
4. **Environment Variables**: Update `.env` for production





## 🔒 Security Features

- **Helmet.js**: Security headers
- **CORS**: Cross-origin protection
- **Rate Limiting**: API request limiting
- **JWT**: Secure token-based authentication
- **Password Hashing**: bcrypt for password security
- **Input Validation**: Request data validation


## 📊 Caching Strategy

- **User Data**: Cached for 1 hour
- **User Lists**: Cached for 10 minutes
- **Email Tokens**: 24 hours TTL
- **Password Reset Tokens**: 1 hour TTL
- **User Sessions**: Custom TTL



### Technical Features

- ✅ TypeScript Implementation
- ✅ Express.js Framework
- ✅ Sequelize ORM with MySQL
- ✅ Redis Caching for Performance
- ✅ File Upload with Multer
- ✅ Email Service with Nodemailer
- ✅ Input Validation with Joi
- ✅ Rate Limiting
- ✅ Security Headers with Helmet
- ✅ CORS Configuration
- ✅ Comprehensive Error Handling
- ✅ Pagination & Search
- ✅ Responsive Design Ready



## Prerequisites

- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- Redis (v6.0 or higher) - Optional but recommended for caching
- npm

## Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd user-management-backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**

   ```bash
   cp .env.example .env
   ```

4. **Configure your .env file**

   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=user_management
   DB_USER=root
   DB_PASSWORD=your_password

   # JWT Configuration
   JWT_SECRET=your_super_secret_jwt_key_here
   JWT_REFRESH_SECRET=your_super_secret_refresh_jwt_key_here

   # Email Configuration (Gmail example)
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   EMAIL_FROM=your_email@gmail.com

   # Google OAuth Configuration
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret

   # Redis Configuration (Optional)
   REDIS_HOST=localhost
   REDIS_PORT=6379
   REDIS_PASSWORD=
   REDIS_DB=0
   REDIS_KEY_PREFIX=user_mgmt:
   REDIS_TTL=3600

   # Frontend URL
   FRONTEND_URL=http://localhost:3001
   ```

5. **Database Setup**

   ```bash
   # Create MySQL database
   mysql -u root -p
   CREATE DATABASE user_management;
   exit

   # Optional: Start Redis (if you have it installed)
   redis-server

   # Run migrations (if using Sequelize CLI)
   npm run migrate
   ```

6. **Build the application**
   ```bash
   npm run build
   ```

## Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

