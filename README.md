# 🌱 ShareBite – AI-Driven Food Sharing Platform

> **Share More Food. Waste Less. Feed More Lives.**

ShareBite is a complete, full-stack AI-driven food sharing platform that connects food donors (restaurants, hotels, individuals) with recipients (NGOs, individuals, communities). It uses an intelligent rule-based recommendation engine to match donations with the most suitable recipients.

---

## 🏗️ Architecture

```
ShareBite/
├── backend/          # FastAPI + PostgreSQL + AI Engine
├── web/              # React + TypeScript + Vite + Tailwind CSS
├── android/          # Flutter + Dart + Material Design 3
├── tests/
│   ├── selenium/     # Browser automation tests (Page Object Model)
│   ├── api/          # REST API integration tests
│   ├── unit/         # AI engine + validation unit tests
│   └── reports/      # HTML test reports
├── docs/             # Documentation
├── docker-compose.yml
└── README.md
```

---

## ✅ Features

### User Roles
| Role | Access |
|------|--------|
| **Donor** | Create/manage food donations, view requests, notifications |
| **Recipient** | Browse food, get AI recommendations, submit requests |
| **NGO** | Bulk requests, volunteer management, analytics |
| **Volunteer** | Accept tasks, update pickup/delivery status |
| **Admin** | Full platform management, analytics, audit logs |

### AI Recommendation Engine
- **Rule-based weighted scoring** (not falsely claimed as ML)
- Weights: Location 30%, Category 25%, Quantity 20%, Deadline 15%, Requirements 10%
- Transparent explanations: "This donation is 2 km away, matches your preference..."
- Never recommends expired or past-deadline donations

### Technology Stack
- **Backend**: Python, FastAPI, SQLAlchemy, Alembic, PostgreSQL, Pydantic, JWT
- **Web**: React 18, TypeScript, Vite, Tailwind CSS, React Router, Recharts, Leaflet
- **Mobile**: Flutter, Dart, Riverpod, Dio, Material Design 3
- **AI**: Pandas, NumPy, Scikit-learn ready (rule-based engine active)
- **Testing**: Pytest, Selenium WebDriver, pytest-html, Flutter Test
- **DevOps**: Docker, Docker Compose

---

## 🚀 Quick Start

### Prerequisites
- Python 3.12+
- Node.js 20+
- PostgreSQL 14+
- Flutter 3.19+ (for Android app)
- Google Chrome (for Selenium tests)

---

### 1. Database Setup

```bash
# Create PostgreSQL database
psql -U postgres
CREATE USER sharebite_user WITH PASSWORD 'password';
CREATE DATABASE sharebite_db OWNER sharebite_user;
GRANT ALL PRIVILEGES ON DATABASE sharebite_db TO sharebite_user;
\q
```

---

### 2. Backend Setup

```bash
cd ShareBite/backend

# Create virtual environment
python -m venv venv

# Activate (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Activate (Linux/Mac)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your database URL and secrets

# Run database migrations
alembic upgrade head

# Seed initial data (admin user + food categories)
python -m app.utils.seed

# Start backend server
uvicorn app.main:app --reload --port 8000
```

The API will be available at: http://localhost:8000
API documentation: http://localhost:8000/api/docs

---

### 3. Web Application Setup

```bash
cd ShareBite/web

# Install dependencies
npm install

# Configure environment (optional – uses proxy by default)
# VITE_API_URL=http://localhost:8000/api/v1

# Start development server
npm run dev
```

The web app will be available at: http://localhost:5173

**Default Admin Login:**
- Email: `admin@sharebite.com`
- Password: `Admin@123456`

---

### 4. Android App Setup

```bash
cd ShareBite/android

# Install Flutter dependencies
flutter pub get

# Run on emulator or device
flutter run

# Build release APK
flutter build apk --release
# APK location: build/app/outputs/flutter-apk/app-release.apk
```

**Android emulator note:** The app connects to `http://10.0.2.2:8000` (which maps to your host machine's localhost). Ensure the backend is running.

---

### 5. Docker Deployment (Full Stack)

```bash
cd ShareBite

# Copy environment file
cp .env.example backend/.env
# Edit backend/.env as needed

# Build and start all services
docker-compose up --build -d

# Services:
# PostgreSQL:  localhost:5432
# Backend API: localhost:8000
# Web App:     localhost:80

# View logs
docker-compose logs -f backend

# Stop services
docker-compose down
```

---

## 🧪 Running Tests

### Unit Tests (AI engine, validation, status transitions)
```bash
cd ShareBite
# Windows PowerShell
$env:PYTHONPATH="backend"; pytest tests/unit/ -v --html=tests/reports/unit_report.html
```

### API Tests (requires backend running)
```bash
# Ensure backend is running at http://localhost:8000
pytest tests/api/ -v --html=tests/reports/api_report.html
```

### Selenium Tests (requires both backend + web running)
```bash
# Ensure web is running at http://localhost:5173
# Ensure backend is running at http://localhost:8000
pytest tests/selenium/ -v --html=tests/reports/selenium_report.html
```

### All Python Tests
```bash
pytest tests/ -v --html=tests/reports/full_report.html
```

### Flutter Tests
```bash
cd ShareBite/android

# Unit tests
flutter test test/unit/

# Widget tests
flutter test test/widget/

# All tests
flutter test
```

---

## 📡 API Reference

Full interactive docs: `http://localhost:8000/api/docs`

### Key Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login |
| GET | `/api/v1/auth/me` | Get current user |
| GET | `/api/v1/food/categories` | List food categories |
| GET | `/api/v1/food/donations` | List donations (paginated, filterable) |
| POST | `/api/v1/food/donations` | Create donation (donor only) |
| GET | `/api/v1/food/donations/{id}` | Get donation detail |
| POST | `/api/v1/requests/` | Submit food request |
| PUT | `/api/v1/requests/{id}/approve` | Approve request |
| PUT | `/api/v1/requests/{id}/reject` | Reject request |
| GET | `/api/v1/recommendations/` | Get AI recommendations |
| GET | `/api/v1/notifications/` | Get notifications |
| GET | `/api/v1/admin/stats` | Platform statistics |
| GET | `/api/v1/admin/users` | Manage users |

---

## 🗃️ Database Migrations

```bash
cd ShareBite/backend

# Generate migration after model changes
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one step
alembic downgrade -1

# View history
alembic history
```

---

## 🔐 Security

- JWT-based authentication (access + refresh tokens)
- bcrypt password hashing
- Role-based access control (5 roles)
- SQL injection protection via SQLAlchemy ORM
- File upload type/size validation
- CORS configuration
- Input validation via Pydantic
- Secure token storage on Android (flutter_secure_storage)
- Admin audit logs for all sensitive actions

---

## 📱 Android APK Build

```bash
cd ShareBite/android

# Debug APK
flutter build apk --debug
# Location: build/app/outputs/flutter-apk/app-debug.apk

# Release APK (requires signing config)
flutter build apk --release
# Location: build/app/outputs/flutter-apk/app-release.apk

# App Bundle (for Play Store)
flutter build appbundle --release
```

---

## 🌐 Production Deployment

### Environment Variables (backend/.env)
```env
DATABASE_URL=postgresql://user:password@db-host:5432/sharebite_db
SECRET_KEY=<strong-random-secret-32+-chars>
ENVIRONMENT=production
DEBUG=false
FRONTEND_URL=https://your-domain.com
```

### Web Build
```bash
cd ShareBite/web
npm run build
# Deploy dist/ to your CDN or static host
```

---

## 📂 Project Structure Details

```
backend/
├── app/
│   ├── ai/                  # Rule-based recommendation engine
│   │   └── recommendation_engine.py
│   ├── api/routes/          # FastAPI route handlers
│   │   ├── auth.py          # Authentication
│   │   ├── food.py          # Donations
│   │   ├── requests.py      # Food requests
│   │   ├── volunteers.py    # Volunteer management
│   │   ├── organizations.py # NGO management
│   │   ├── notifications.py # Notifications
│   │   ├── recommendations.py # AI endpoint
│   │   ├── admin.py         # Admin dashboard
│   │   └── reports.py       # Reporting
│   ├── core/                # Config, DB, security, dependencies
│   ├── models/              # SQLAlchemy ORM models
│   ├── schemas/             # Pydantic request/response schemas
│   ├── services/            # Business logic services
│   ├── utils/               # Seed data, helpers
│   └── main.py              # FastAPI application entry
├── alembic/                 # Database migrations
└── requirements.txt

web/src/
├── api/                     # Axios API clients
├── components/              # Reusable UI components
│   ├── food/                # Food cards
│   ├── layout/              # Navbar, Footer, DashboardLayout
│   └── ui/                  # Spinner, Badge, EmptyState
├── context/                 # React contexts (Auth)
├── pages/
│   ├── public/              # Landing, Login, Register, Food pages
│   ├── donor/               # Donor dashboard + create donation
│   ├── recipient/           # Recipient dashboard
│   ├── ngo/                 # NGO dashboard
│   ├── volunteer/           # Volunteer dashboard
│   └── admin/               # Admin dashboard + user management
└── types/                   # TypeScript type definitions

android/lib/
├── main.dart                # App entry + routing
├── models/                  # Data models
├── providers/               # Riverpod state providers
├── screens/                 # UI screens
├── services/                # API service (Dio)
├── utils/                   # Constants
└── widgets/                 # Reusable widgets
```

---

## 🤖 AI Recommendation System

The recommendation engine (`backend/app/ai/recommendation_engine.py`) uses a **transparent weighted rule-based scoring system**. It is **not** an ML model and does not claim to be.

### Scoring Algorithm

```
Total Score = (Location × 0.30) + (Category × 0.25) + (Quantity × 0.20) 
            + (Deadline × 0.15) + (Requirements × 0.10)
```

### Explanation Example
> "Very close (1.2 km away). Matches your preferred food category; vegetarian as preferred. Quantity available (20) meets your need (5). Plenty of time for collection (36 hours)."

### Hard Rules
- Expired donations are **never** recommended (score = 0)
- Past-deadline donations are **never** recommended (score = 0)

---

## 🧑‍💻 Development Team Roles Covered

This project demonstrates expertise across:
- **Software Architecture** – Monorepo, REST API design, layered architecture
- **Full-Stack Development** – FastAPI backend + React web frontend
- **Mobile Development** – Flutter/Dart Android app
- **Database Administration** – PostgreSQL schema design, migrations, indexing
- **AI/ML Engineering** – Explainable recommendation engine
- **UI/UX Design** – Consistent branding, Material Design 3, Tailwind CSS
- **Testing** – Unit, API, Selenium E2E, Flutter widget/unit tests
- **DevOps** – Docker, CI-ready configuration

---

## 📄 License

MIT License – Free to use for academic and personal projects.

---

*ShareBite – A Final Year B.Tech Computer Science Project demonstrating real-world full-stack AI application development.*
