# OCAI Awards 2026 — Nomination & Management System

Full-stack MERN application built for **IdiaOne Events (Internal Assessment – Round 02)**, featuring a customer-facing nomination portal, role-based admin management console, RESTful Express APIs, MongoDB/Mongoose persistence, and automated Jest + Supertest verification.

---

## Tech Stack
- **Frontend:** React 18, Vite, React Router, Axios, Lucide Icons
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`
- **Database:** MongoDB (supports MongoDB Atlas / local `mongod` via `MONGO_URI`, or automatic in-memory MongoDB in development when `MONGO_URI` is left blank)
- **Testing:** Jest, Supertest, `mongodb-memory-server`

---

## Project Structure
```text
d:\assignment
├── backend/
│   ├── src/
│   │   ├── config/db.js
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── seed/
│   │   ├── utils/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/api.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── design-brief.md
│   ├── src/
│   │   ├── api/client.js
│   │   ├── context/AuthContext.jsx
│   │   ├── components/
│   │   ├── pages/
│   │   └── styles/
│   └── package.json
├── docs/
│   └── OCAI_Awards_2026.postman_collection.json
└── README.md
```

---

## Setup & Installation

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` if you want to connect to your own MongoDB Atlas or local MongoDB instance (`MONGO_URI=...`). If `MONGO_URI` is left empty in development, the server automatically starts an in-memory MongoDB instance and seeds fictional sample data.

Start the backend:
```bash
npm run dev
```
The API runs on `http://localhost:5000`.

Optional manual seed (when using a persistent `MONGO_URI`):
```bash
npm run seed
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```
The React app runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Fictional Demo Accounts
| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@ocaiawards.com` | `Admin@2026` |
| **Customer** | `aarav.kulkarni@example.com` | `Password@123` |
| **Customer** | `meera.nair@example.com` | `Password@123` |

---

## REST API Endpoints
| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new customer account |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | Protected | Fetch current user profile |
| `GET` | `/api/awards` | Public | List award categories (search, filter, pagination) |
| `POST` | `/api/nominations` | Customer | Submit nomination (enforces business rules) |
| `GET` | `/api/nominations/me` | Customer | Fetch logged-in user's nominations |
| `GET` | `/api/admin/dashboard` | Admin | Fetch dashboard statistics |
| `GET` | `/api/admin/nominations` | Admin | List all nominations (search, filter, pagination) |
| `PATCH` | `/api/admin/nominations/:id/status` | Admin | Accept/Reject nomination & add remarks |
| `POST` | `/api/admin/awards` | Admin | Create award category |
| `PATCH` | `/api/admin/awards/:id` | Admin | Update or activate/deactivate award category |
| `GET` | `/api/admin/users` | Admin | List registered users with nomination counts |
| `GET` | `/api/admin/users/:id` | Admin | View user details & associated nominations |

A ready-to-import Postman collection is available at `docs/OCAI_Awards_2026.postman_collection.json`.

---

## Automated Tests
Run the backend Jest + Supertest suite (tests auth, RBAC, awards, max 2 distinct categories rule, duplicate prevention, 8–17 guardian requirement, and admin workflows):
```bash
cd backend
npm test
```
