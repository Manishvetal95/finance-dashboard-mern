# Finance Data Processing and Access Control Dashboard

A robust, full-stack Top 1% MERN architecture designed to track financial records efficiently, render deep intuitive analytics, and strictly enforce Role-Based Access Control (RBAC).

## Features

- **Multi-Role Authentication**: JWT-based login mechanism dividing users into `Viewer`, `Analyst`, and `Admin`.
- **Advanced Dashboard Engine**: High-performance MongoDB Aggregation Pipes executing concurrent calculations for Category Breakdowns, Net Balances, and Monthly Trends.
- **Strict Data Governance**: Soft delete capabilities, complex input validation paradigms using `express-validator`, and central error handling middleware mapping custom Node.js AppErrors.
- **Glassmorphic React Frontend**: Modern React+Vite architecture utilizing Context API for session management, conditional routing loops, and Tailwind Grid systems.

---

## Technical Stack
- **Backend**: Node.js, Express.js, Mongoose, JWT, bcrypt, Express Validator.
- **Frontend**: React (Vite.js), TailwindCSS, Axios Interceptors, Lucide-React, React-Router-DOM v6.
- **Database**: MongoDB

---

## Quickstart

### 1. Database Setup
Ensure you have a MongoDB instance running locally on ported `27017` or use an Atlas Account.

### 2. Backend Initialization
```bash
cd server
npm install
```
Create a `.env` file referencing the sample:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/finance_db
JWT_SECRET=super_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```
Start server:
```bash
npm run dev
```

### 3. Frontend Initialization
```bash
cd client
npm install
npm run dev
```
Navigate to `http://localhost:3000`.

---

## API Documentation (Endpoints)

### Base URL: `/api/v1`

#### Auth 
- `POST /auth/register` : Register user
- `POST /auth/login` : Login user and retrieve JWT

#### Records (Requires JWT)
- `GET /records` (Analyst, Admin) : Query records with limit/page
- `POST /records` (Admin) : Create new income/expense record
- `PUT /records/:id` (Admin) : Update record data
- `DELETE /records/:id` (Admin) : Soft delete a record

#### Analytics (Requires JWT)
- `GET /analytics/dashboard` (Viewer, Analyst, Admin) : Fetch aggregated statistics

---

## Next Steps / Extensibility
- Configure Swagger OpenAPI definitions.
- Implement rate limiting policies using `express-rate-limit`.

*Architected with precision by Anti-gravity Engineering.*
