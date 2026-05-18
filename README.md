# Invoicely — Invoice Management System

A full-stack invoice management application that lets users create, track, and collect payments on invoices. Built with a Node.js/Express API, React frontend, MongoDB database, and Razorpay payment integration.

## Tech Stack

| Layer     | Technology                                      |
|-----------|------------------------------------------------|
| Frontend  | React 19, TypeScript, React Router, Axios, Vite |
| Backend   | Node.js, Express 5, TypeScript, Mongoose        |
| Database  | MongoDB 7                                        |
| Payments  | Razorpay                                         |
| Auth      | JWT (access + refresh tokens)                    |
| Infra     | Docker, Docker Compose, Nginx                    |

## Features

- **User Authentication** — Register, login, JWT access/refresh token rotation, httpOnly cookie for refresh tokens
- **Invoice CRUD** — Create, read, update, and delete invoices with auto-generated invoice numbers
- **Dynamic Line Items** — Add/remove line items with auto-calculated totals
- **Status Workflow** — Draft → Sent → Paid lifecycle
- **Dashboard** — Summary cards showing total, paid, pending, and overdue counts
- **Status Filtering** — Filter invoices by status (All / Draft / Sent / Paid)
- **Razorpay Payments** — One-click payment via Razorpay checkout, with webhook fallback
- **Input Validation** — Server-side validation with express-validator
- **Responsive Design** — Mobile-friendly plain CSS (no UI library)

## Screenshots

> _Screenshots will be added here after deployment._

| Screen | Preview |
|--------|---------|
| Login  | ![Login](screenshots/login.png) |
| Dashboard | ![Dashboard](screenshots/dashboard.png) |
| Invoice List | ![Invoices](screenshots/invoices.png) |
| Create Invoice | ![Create](screenshots/create.png) |
| Invoice Detail | ![Detail](screenshots/detail.png) |

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Razorpay test account (for payments)

### Option 1: Run with Docker

```bash
# Clone the repo
git clone https://github.com/your-username/invoicely.git
cd invoicely

# Start all services
docker-compose up --build
```

The app will be available at `http://localhost` (frontend on port 80, API on port 5000).

### Option 2: Run Locally

**1. Start MongoDB**

Make sure MongoDB is running on `localhost:27017`.

**2. Backend**

```bash
cd backend
cp .env.example .env    # Edit .env with your values
npm install
npm run dev
```

The API starts on `http://localhost:5000`.

**3. Frontend**

```bash
cd frontend
cp .env.example .env    # Edit .env with your values
npm install
npm run dev
```

The app starts on `http://localhost:5173`.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/invoicely` |
| `JWT_SECRET` | Secret for signing access tokens | — |
| `JWT_REFRESH_SECRET` | Secret for signing refresh tokens | — |
| `RAZORPAY_KEY_ID` | Razorpay API key ID | — |
| `RAZORPAY_KEY_SECRET` | Razorpay API key secret | — |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook verification secret | — |
| `CLIENT_URL` | Frontend URL (for CORS) | `http://localhost:5173` |

### Frontend (`frontend/.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API base URL | `http://localhost:5000/api` |
| `VITE_RAZORPAY_KEY_ID` | Razorpay publishable key | — |

## API Documentation

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Login and get tokens | No |
| POST | `/api/auth/refresh` | Refresh access token | No |
| POST | `/api/auth/logout` | Clear refresh token | No |

### Invoices

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/invoices` | List invoices (`?status=draft\|sent\|paid`) | Yes |
| GET | `/api/invoices/summary` | Get invoice count summary | Yes |
| GET | `/api/invoices/:id` | Get invoice by ID | Yes |
| POST | `/api/invoices` | Create a new invoice | Yes |
| PATCH | `/api/invoices/:id` | Update a draft invoice | Yes |
| PATCH | `/api/invoices/:id/status` | Update invoice status | Yes |
| DELETE | `/api/invoices/:id` | Delete a draft invoice | Yes |

### Payments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/payments/create-order` | Create Razorpay order | Yes |
| POST | `/api/payments/verify` | Verify Razorpay payment | Yes |
| POST | `/api/payments/webhook` | Razorpay webhook callback | No |

## Project Structure

```
invoicely/
├── backend/
│   ├── src/
│   │   ├── config/          # Database and Razorpay config
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/       # Auth, validation, error handling
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express route definitions
│   │   ├── utils/           # Helper functions
│   │   ├── app.ts           # Express app setup
│   │   └── server.ts        # Entry point
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # Axios instance with interceptors
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # React context (Auth)
│   │   ├── hooks/           # Custom hooks
│   │   ├── pages/           # Page components
│   │   ├── styles/          # CSS stylesheets
│   │   ├── App.tsx          # Root component with routing
│   │   └── main.tsx         # Entry point
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
└── README.md
```

## License

MIT
