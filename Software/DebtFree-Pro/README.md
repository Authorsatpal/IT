# DebtFree Pro — Enterprise Personal Portfolio OS

DebtFree Pro is a production-grade, highly-aesthetic full-stack personal finance engine. It tracks asset allocations, liabilities, revolving card limits, peer lending schedules, and insurances. Built with **Express (Node/TS), Prisma Client, PostgreSQL, React, Zustand, and Tailwind CSS**.

---

## 🚀 Quick Local Development Setup

Follow these steps to configure, seed, and launch the platform locally.

### 1. Prerequisites
Ensure you have the following installed:
*   [Node.js](https://nodejs.org) (v18.0 or later)
*   [PostgreSQL](https://www.postgresql.org/) (running locally or in a container)

---

### 2. Backend Configuration

1.  Navigate into the `backend/` directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure environment values:
    Create a `.env` file matching `.env.example`:
    ```env
    PORT=3001
    DATABASE_URL="postgresql://postgres:postgres@localhost:5432/debtfree_pro"
    JWT_ACCESS_SECRET="develop-super-secret-access-token-minimum-32-chars"
    JWT_REFRESH_SECRET="develop-super-secret-refresh-token-minimum-32-chars"
    JWT_ACCESS_EXPIRES="15m"
    JWT_REFRESH_EXPIRES="7d"
    CORS_ORIGIN="http://localhost:5173"
    ```
4.  Run Prisma Migrations:
    Deploy the PostgreSQL relational tables mapping:
    ```bash
    npm run db:migrate
    ```
5.  Populate Mock Testing Profile:
    Execute the database seed script to populate default data and user profiles:
    ```bash
    npm run db:seed
    ```
    *   **Demo Username:** `demo@debtfree.app`
    *   **Demo Password:** `Demo@1234`
6.  Start Development API Server:
    ```bash
    npm run dev
    ```

---

### 3. Frontend Configuration

1.  Navigate into the `frontend/` directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Launch Development Server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:5173](http://localhost:5173) in your web browser.

---

## 🐳 Docker Multi-Container Architecture

Launch the entire suite (PostgreSQL Database + Express Backend API + Nginx Reverse Proxy serving the React Web App bundle) with a single command:

```bash
docker-compose up --build -d
```

### Routing Rules
*   **Web App Frontend Interface:** Served on port `http://localhost` (Port 80)
*   **REST API Router Gateway:** Routed via Nginx proxy to port `http://localhost/api/*`

To stop and remove active containers:
```bash
docker-compose down -v
```

---

## 🧪 Testing Suites

Run tests to verify correct financial mathematics equations and system state handling.

### Backend Integrations (Jest & Supertest)
```bash
cd backend
npm run test
```

### Frontend Models (Vitest)
```bash
cd frontend
npm run test
```

---

## 📊 Modules & Financial Architecture

### Relational Schema Blueprint
*   `User`: Salt-hashed passwords, persisted session JWT refresh tokens.
*   `Expense`: Paginated records carrying category, date, payment method, and notes.
*   `Income`: Stream logging tracking paydays, trading gains, and dividends.
*   `Lender`: Debt tracker matching EMI cycles, unpaid interests, and foreclosure costs.
*   `CreditCard`: Secure storage of card profiles with encrypted CVV checking.
*   `Saving`: Valuations tracker mapping premium payment timelines.
*   `P2PLoan`: Multi-party simple interest engine calculating real-time accrued interests.
*   `AuditLog`: Operation history register logging user logins, additions, and deletions.
