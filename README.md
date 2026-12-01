# MealBridge AI

**AI-Powered Food Rescue & Intelligent Redistribution Platform**

Connecting surplus food with organisations that need it.

MealBridge AI is an India-first food rescue and redistribution platform designed to connect food donors with recipient organisations, coordinate food pickups, and make surplus food redistribution more accessible and organised.

The platform provides a centralised digital workflow for food donations, organisation verification, donation requests, pickup tracking, and notifications.

---

## Project Screenshots

### Landing Page

The public-facing website introduces the platform, its mission, and the food rescue process.

![MealBridge AI Landing Page](docs/screenshots/landing-page-01.png)

![MealBridge AI Landing Page - Section 2](docs/screenshots/landing-page-02.png)

![MealBridge AI Landing Page - Section 3](docs/screenshots/landing-page-03.png)

### Create Account

Registration interface for users joining the MealBridge AI platform.

![Create Account](docs/screenshots/create-account.png)

### Donor Dashboard

The donor interface for managing food donations and coordinating food redistribution.

![Donor Dashboard](docs/screenshots/donor-dashboard.png)

### Recipient Dashboard

The recipient interface for discovering available food and managing donation requests and pickups.

![Recipient Dashboard](docs/screenshots/recipient-dashboard.png)

### Admin Dashboard

The administration interface for managing users, organisations, and verification workflows.

![Admin Dashboard](docs/screenshots/admin-dashboard.png)

---

## Project Overview

Food waste and food insecurity are interconnected challenges. MealBridge AI aims to bridge this gap through technology by helping donors make surplus food available to recipient organisations.

The project is being developed as a web-based platform with separate experiences for donors, recipients, and administrators.

## Core Modules

### 1. MealBridge Rescue
- Food donation creation and management.
- Browse available food donations.
- Submit donation requests.
- Accept and reject recipient requests.
- Coordinate food collection.
- Track pickup status.

### 2. Organisation Verification
- Donor and recipient organisation registration.
- Organisation verification workflow.
- Administrator review and approval.
- Organisation status management.

### 3. Pickup Tracking
- Pickup records linked to accepted donation requests.
- Donor confirmation when food is ready.
- Recipient confirmation when food is collected.
- Pickup status tracking.

### 4. In-App Notifications
- Notifications for new donation requests.
- Request acceptance and rejection updates.
- Food-ready notifications.
- Pickup completion notifications.
- Unread notification count and read management.

### 5. Administration
- Admin dashboard.
- Organisation management.
- User management.
- Organisation verification.
- Platform overview.

### Planned Modules
- **MealBridge Intelligence:** AI-assisted recipient matching and analytics.
- **MealBridge Give:** Monetary contributions and fundraising initiatives.

These are planned capabilities and are not currently presented as fully implemented services.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite |
| Styling | Tailwind CSS 4 |
| UI Icons | Lucide React |
| Backend | Python, FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT |
| Password Security | Argon2 |
| Database Hosting | Neon PostgreSQL |

---

## Application Architecture

The project follows a frontend-backend architecture:

- **Frontend:** React application for donors, recipients, and administrators.
- **Backend:** FastAPI REST API for authentication, organisations, donations, requests, pickups, and notifications.
- **Database:** PostgreSQL for persistent application data.
- **Migrations:** Alembic for database schema version management.

---

## Project Structure

```text
MealBridge-AI/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   └── services/
│   ├── migrations/
│   ├── requirements.txt
│   ├── .env.example
│   └── alembic.ini
│
├── frontend/
│   ├── public/
│   ├── src/
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
│
├── docs/
│   └── screenshots/
│       ├── landing-page-01.png
│       ├── landing-page-02.png
│       ├── landing-page-03.png
│       ├── create-account.png
│       ├── donor-dashboard.png
│       ├── recipient-dashboard.png
│       └── admin-dashboard.png
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Python 3.11 or compatible version
- Node.js and npm
- PostgreSQL database
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/paldipesh7-hub/MealBridge-AI.git
cd MealBridge-AI
```

### 2. Backend Setup

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r backend/requirements.txt
```

Create `backend/.env` using `backend/.env.example` as a reference.

Configure the required environment variables:

- `DATABASE_URL`
- `JWT_SECRET_KEY`
- `JWT_ALGORITHM`
- `ACCESS_TOKEN_EXPIRE_MINUTES`
- `FRONTEND_ORIGINS`

Apply database migrations:

```bash
alembic -c backend/alembic.ini upgrade head
```

Start the backend from the project root:

```bash
python -m uvicorn app.main:app --app-dir backend --reload --reload-dir backend
```

Backend URL:

```text
http://127.0.0.1:8000
```

API documentation:

```text
http://127.0.0.1:8000/docs
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env` using `frontend/.env.example` as a reference.

Configure:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

## Environment Variables

### Backend

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET_KEY` | Secret used for JWT signing |
| `JWT_ALGORITHM` | JWT signing algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Access token expiry |
| `FRONTEND_ORIGINS` | Comma-separated allowed frontend origins |

### Frontend

| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API origin, without `/api/v1` |

**Security:** Never commit actual `.env` files, database credentials, JWT secrets, or other private configuration values.

---

## API Documentation

FastAPI automatically generates interactive API documentation.

After starting the backend, access:

- Swagger UI: `http://127.0.0.1:8000/docs`
- Health Check: `http://127.0.0.1:8000/health`

---

## Project Status

**Development Status: Active Prototype**

The application includes the core donor, recipient, administrator, donation, pickup tracking, and notification modules.

The project has been deployed to hosting infrastructure for deployment setup and validation. Complete production deployment verification and end-to-end workflow testing are still in progress.

---

## Current Limitations

- AI-assisted recipient matching is not yet implemented as a live matching engine.
- Impact statistics and featured donation listings include illustrative demonstration data.
- MealBridge Give is planned for a future release.
- Complete production deployment and operational readiness are not yet established.
- Food safety, regulatory compliance, and organisation verification require appropriate real-world processes; the platform does not independently certify food safety.

---

## Vision

MealBridge AI aims to use technology to reduce avoidable food waste, strengthen community food redistribution, and help surplus food reach organisations that can put it to meaningful use.

**Good food deserves a destination.**

---

## Repository

GitHub: https://github.com/paldipesh7-hub/MealBridge-AI
