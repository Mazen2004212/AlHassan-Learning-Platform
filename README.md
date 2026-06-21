<div align="center">
  <img src="frontend/public/alhassan-logo.png" alt="Al-Hassan Team" width="150" />

  <h1>Al-Hassan Learning Platform</h1>

  <p>
    A full-stack mathematics e-learning platform for course management, paid access,
    recorded and live lessons, assignments, reports, parent follow-up, and admin operations.
  </p>

  <p>
    <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.1.6-285474?style=for-the-badge&logo=nextdotjs&logoColor=white" />
    <img alt="Express" src="https://img.shields.io/badge/Express-5.2.1-903311?style=for-the-badge&logo=express&logoColor=white" />
    <img alt="Prisma" src="https://img.shields.io/badge/Prisma-5.18.0-285474?style=for-the-badge&logo=prisma&logoColor=white" />
    <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Database-858585?style=for-the-badge&logo=postgresql&logoColor=white" />
  </p>
</div>

---

## Project Identity

Al-Hassan Learning Platform is designed for a real private learning workflow:

| Area | What It Handles |
| --- | --- |
| Students | Browse courses, request payment, access paid content after approval, watch recorded lessons, submit assignments, request help |
| Parents | Follow student reports and payment status |
| Admins | Manage users, courses, subscriptions, recorded sessions, live sessions, payments, reports, and help requests |
| Payments | Card flow waits for payment confirmation; cash stays pending until admin approval |
| Content | Supports external video links and local uploaded lesson videos |

## Visual System

The interface follows the Al-Hassan palette:

| Token | Color | Usage |
| --- | --- | --- |
| Primary | `#285474` | Sidebar, core navigation, main brand surfaces |
| Accent | `#903311` | CTAs, active emphasis, important actions |
| Neutral | `#858585` | Secondary text and muted UI |
| Background | `#E1E4E4` | Application background |
| Black | `#000000` | Strong text and contrast |

## Feature Map

### Authentication

- Login with email and password
- Signup for student and parent accounts
- Forgot password with temporary password generation
- Role-based routing for admin, student, and parent dashboards

### Admin Console

- Dashboard metrics
- User management
- Course creation, editing, and deletion
- Recorded session management with:
  - External URL support, such as YouTube or Drive
  - Local video upload support
- Live session scheduling
- Subscription management
- Payment review and approval
- Weekly report creation
- Student help request review

### Student Experience

- Course discovery
- Course access locked until payment/subscription is valid
- Card payments move to a simulated checkout confirmation page
- Cash payments remain pending until admin approval
- Recorded lessons with embedded local video playback
- Assignment and help request workflows

### Parent Experience

- Parent dashboard
- Student report visibility
- Payment status tracking

## Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | Next.js 16, React 19, Axios, CSS |
| Backend | Node.js, Express 5, Prisma, JWT, bcrypt, multer, Zod |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT with role-based access |
| Uploads | multer static video uploads |

## Repository Structure

```txt
.
├── backend
│   ├── prisma
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src
│       ├── config
│       ├── controllers
│       ├── middleware
│       ├── routes
│       ├── uploads
│       └── server.js
├── frontend
│   ├── app
│   │   ├── admin
│   │   ├── parent
│   │   ├── student
│   │   ├── login
│   │   ├── signup
│   │   └── forgot-password
│   ├── public
│   └── src
└── README.md
```

## Local Setup

### 1. Clone

```bash
git clone https://github.com/Mazen2004212/AlHassan-Learning-Platform.git
cd AlHassan-Learning-Platform
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env.local`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/alhassan_learning"
JWT_SECRET="change_this_secret"
PORT=4000
```

Push the Prisma schema and seed the admin account:

```bash
npx prisma db push
npx prisma generate
npm run seed
npm run dev
```

### 3. Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Then open:

```txt
http://localhost:3000
```

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@demo.com` | `Admin@12345` |
| Student | `student@demo.com` | `Demo@12345` |
| Parent | `parent@demo.com` | `Demo@12345` |

If the database is reset, run the seed command and create student/parent accounts from the signup screen or through the admin flow.

## Payment Logic

The platform intentionally does not trust a student click as proof of payment.

```txt
Student selects course
        |
        v
Chooses payment method
        |
        +-- Card/Visa -> checkout confirmation page -> paid subscription unlocks course
        |
        +-- Cash -> pending payment request -> admin approval required -> course unlocks
```

## Useful Commands

| Command | Location | Purpose |
| --- | --- | --- |
| `npm run dev` | `backend` | Start Express API |
| `npm run seed` | `backend` | Seed demo admin |
| `npx prisma db push` | `backend` | Sync Prisma schema to database |
| `npx prisma generate` | `backend` | Generate Prisma client |
| `npm run dev` | `frontend` | Start Next.js app |
| `npm run lint` | `frontend` | Run frontend lint checks |
| `npm run build` | `frontend` | Build frontend for production |

## Verification Status

Current frontend verification:

```txt
npm run lint   -> passed
npm run build  -> passed
```

## Notes

- Local uploaded lesson videos are ignored by Git to keep the repository clean.
- The upload folder structure is preserved with `.gitkeep`.
- Environment files are ignored; create your own `.env.local` for each machine.

<div align="center">
  <strong>Built for structured mathematics learning with admin control, payment safety, and parent visibility.</strong>
</div>
