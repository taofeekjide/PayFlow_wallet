# PayFlow – Digital Wallet Application

**Your money. Your control. Your future.**

PayFlow is a full-stack digital wallet simulation that demonstrates how a modern digital payment platform can be built. It provides user authentication, wallet management, simulated money transfers, transaction tracking, and administrative tools.

The application is built with React, TypeScript, Node.js, Express, and PostgreSQL.

> **Important:** PayFlow is a personal demonstration project. It does not process real payments, connect to banks, or hold real money. All wallet balances and transactions are simulated.

## Live Demo
- **Frontend:** https://payflow-webapp.onrender.com
- **Backend:** https://payment-app-3dfy.onrender.com

You can visit the application, create an account, verify your email, and explore its features.

## Features
### User Features
- User registration and login.
- Email verification.
- Password reset using email verification codes.
- Secure session-based authentication.
- Wallet creation and balance management.
- Simulated wallet funding by the Admin.
- Send money to other registered users.
- Transaction history.
- Transaction receipts with PDF downloads.
- Account statements with date filters and PDF downloads.
- In-app notifications.
- Security event tracking.

### Admin Features
- Administrative dashboard.
- User management.
- Wallet management.
- Wallet Funding.
- Simulated wallet funding.
- Transaction monitoring.
- Audit logs.
- Financial reports.
- Security event monitoring.

### Security Features
- Password hashing with bcrypt.
- Session-based authentication.
- Session expiration and invalidation.
- Email verification.
- Password reset tokens.
- Idempotency protection for financial operations.
- Database transactions for wallet operations.
- Ledger integrity constraints.
- Authentication and security event logging.

## Technology Stack
### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- TypeScript
- PostgreSQL
- PostgreSQL connection pooling
- Express Session
- bcrypt

### Services and Deployment
- Neon – PostgreSQL database hosting.
- Render – Application hosting.
- Brevo – Email delivery.
- Git and GitHub – Version control.

## Application Architecture
PayFlow follows a frontend/backend architecture.

- **Frontend:** Handles the user interface, navigation, and interaction with the backend API.
- **Backend:** Handles authentication, business logic, wallet operations, and API requests.
- **Database:** Stores users, wallets, transactions, ledger entries, notifications, and security records.

## Getting Started
To run the project locally, you need:

- Node.js
- npm
- PostgreSQL database

### 1. Clone the repository
git clone https://github.com/taofeekjide/PayFlow_wallet/
cd PayFlow_wallet

### 2. Set up the backend
cd backend
npm install

Create a `.env` file inside the backend folder and configure the required environment variables:
NODE_ENV=development
PORT=3000
DATABASE_URL=your_postgresql_connection_string
SESSION_SECRET=your_session_secret
FRONTEND_URL=http://localhost:5173

EMAIL_HOST=smtp-relay.brevo.com
EMAIL_PORT=2525
EMAIL_SECURE=false
EMAIL_USER=your_smtp_login
EMAIL_PASSWORD=your_smtp_key
EMAIL_FROM=your_verified_sender_email

Build and run the backend using the scripts defined in `backend/package.json`.

### 3. Set up the frontend
Open another terminal:
cd frontend
npm install

Create a `.env` file inside the frontend folder:

VITE_API_URL=http://localhost:3000/api

Start the frontend using:
npm run dev

The application should now be accessible at:
http://localhost:5173

**Note:** Configure your PostgreSQL database and apply the database schema and migrations before starting the application. Never commit your `.env` files or expose your credentials.

## Project Status
PayFlow is a deployed personal portfolio project. Its primary purpose is to demonstrate full-stack development skills, backend architecture, database management, authentication, and financial transaction workflows.

## Author
**Taofeek Jide-Idowu**

Full-stack web developer.

