# Hospital Bed Management System - Complete Startup & Setup Guide

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites)
3. [Database Setup](#database-setup)
4. [Installation & Dependencies](#installation--dependencies)
5. [Running the Application](#running-the-application)
6. [Environment Variables](#environment-variables)
7. [Test Accounts](#test-accounts)
8. [Useful Commands](#useful-commands)
9. [Troubleshooting](#troubleshooting)

---

## 📌 Project Overview

This is a **Full-Stack Hospital Bed Management System** with:
- **Frontend**: React + TypeScript + Vite (runs on port 5173)
- **Backend**: Node.js + Express.js (runs on port 5000)
- **Database**: PostgreSQL (runs on port 5432)

The application requires **all three components** to be running simultaneously.

---

## ✅ Prerequisites

Before starting, make sure you have installed:

1. **Node.js** (v18+) - [Download](https://nodejs.org/)
   - Verify: `node -v` and `npm -v`

2. **PostgreSQL** (v12+) - [Download](https://www.postgresql.org/download/)
   - Verify: `psql --version`

3. **Git** (optional but recommended) - [Download](https://git-scm.com/)

---

## 🗄️ Database Setup

### Step 1: Create PostgreSQL Database and User

Open your terminal or PostgreSQL command line and run:

```bash
# Connect to PostgreSQL (you may be prompted for a password)
psql -U postgres

# Inside psql, create the database and user:
CREATE USER hospital_user WITH PASSWORD 'Peter20017$';
CREATE DATABASE hospital_db OWNER hospital_user;
GRANT ALL PRIVILEGES ON DATABASE hospital_db TO hospital_user;

# Verify creation:
\l  # Lists all databases
\q  # Exit psql
```

### Step 2: Import the Schema (IMPORTANT!)

The project includes a **schema.sql** file that creates all tables and populates sample data. Run this command:

```bash
# Navigate to the server directory
cd hospital-bed-system/server

# Import the schema into your database
psql -U hospital_user -d hospital_db -f schema.sql
```

**This will:**
- ✅ Create all 7 tables (users, wards, beds, admissions, bed_status_logs, audit_logs, staff_registry)
- ✅ Create all necessary indexes for performance
- ✅ Insert sample data including:
  - 4 wards (General, ICU, Isolation, Pediatric)
  - 20 beds across all wards
  - 3 test doctors, 4 test nurses, 3 test cleaners
  - 3 test patients
  - 1 admin account

**Verify the import was successful:**

```bash
psql -U hospital_user -d hospital_db -c "\dt"
# Should show all 7 tables
```

**No additional setup needed!** The schema.sql file handles everything.

---

## 📦 Installation & Dependencies

### Step 1: Install Root Dependencies (Optional)

```bash
cd hospital-bed-system
npm install
```

### Step 2: Install Server Dependencies

```bash
cd hospital-bed-system/server
npm install
```

**What gets installed:**
- express (API framework)
- pg (PostgreSQL client)
- jsonwebtoken (JWT authentication)
- bcryptjs (Password hashing)
- cors (Cross-origin requests)
- dotenv (Environment variables)
- jest & supertest (Testing)

### Step 3: Install Client Dependencies

```bash
cd hospital-bed-system/client
npm install
```

**If you encounter npm install issues**, use these alternatives:

**Option A: Use npm with extended timeouts**
```bash
npm install --fetch-timeout=120000 --fetch-retry-mintimeout=30000 --fetch-retry-maxtimeout=120000
```

**Option B: Use a different npm registry**
```bash
npm config set registry https://registry.npmmirror.com
npm install
npm config set registry https://registry.npmjs.org
```

**Option C: Use npm ci (cleaner approach)**
```bash
npm ci
```

**What gets installed:**
- react & react-dom (UI framework)
- react-router-dom (Client-side routing)
- axios (HTTP client)
- tailwindcss (Styling)
- vite (Build tool)
- typescript (Type safety)
- lucide-react (Icons)
- postcss & autoprefixer (CSS processing)

---

## 🚀 Running the Application

You need to run **3 things simultaneously** in separate terminal windows/tabs:

### Terminal 1: Start PostgreSQL Database

```bash
# On Windows (using PostgreSQL service)
net start postgresql-x64-XX  # Replace XX with your PostgreSQL version

# On macOS (using Homebrew)
brew services start postgresql

# On Linux
sudo systemctl start postgresql

# Verify PostgreSQL is running:
psql -U hospital_user -d hospital_db -c "SELECT 1;"
# Should return: 1 (success)
```

### Terminal 2: Start the Backend Server

```bash
cd hospital-bed-system/server
node index.js
```

**Expected output:**
```
✅ Connected to PostgreSQL database!
Server running on http://localhost:5000
```

The server will:
- Connect to PostgreSQL
- Auto-create tables if they don't exist
- Pre-populate staff registry with test data
- Listen on **http://localhost:5000**

### Terminal 3: Start the Frontend (Client)

```bash
cd hospital-bed-system/client
npm run dev
```

**Expected output:**
```
  VITE v4.5.14  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

**Open in browser:** http://localhost:5173/

---

## 🔐 Environment Variables

### Server Configuration (server/.env)

```
PORT=5000
DB_USER=hospital_user
DB_PASSWORD=Peter20017$
DB_HOST=localhost
DB_NAME=hospital_db
DB_PORT=5432
JWT_SECRET=super_long_random_secret_change_this_later_9876543210abcdef1234567890
NODE_ENV=development
```

**⚠️ Important:**
- Do **NOT** change `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_NAME`, `DB_PORT` unless you've changed them in PostgreSQL
- Change `JWT_SECRET` to a random string for production
- Keep `NODE_ENV=development` for local development

### Client Configuration

The client doesn't require a `.env` file for local development. The API base URL is configured in the code to use `http://localhost:5000`.

---

## 👥 Test Accounts

You can log in with any of these accounts (password: `password123`):

### Admin
| Email | Role | ID | Access |
|-------|------|----|----|
| admin@hospital.com | Hospital Administrator | ADMIN-001 | Full system access, analytics, ward/staff management |

### Doctors
| Email | Role | ID |
|-------|------|-----|
| doctor1@hospital.com | Doctor | DOC-001 |
| doctor2@hospital.com | Doctor | DOC-002 |
| doctor3@hospital.com | Doctor | DOC-003 |

### Nurses
| Email | Role | ID |
|-------|------|-----|
| nurse1@hospital.com | Nurse | NUR-001 |
| nurse2@hospital.com | Nurse | NUR-002 |
| nurse3@hospital.com | Nurse | NUR-003 |
| nurse4@hospital.com | Nurse | NUR-004 |

### Cleaners
| Email | Role | ID |
|-------|------|-----|
| cleaner1@hospital.com | Cleaning Staff | CLEAN-001 |
| cleaner2@hospital.com | Cleaning Staff | CLEAN-002 |
| cleaner3@hospital.com | Cleaning Staff | CLEAN-003 |

### Patients
| Email | Role | ID |
|-------|------|-----|
| patient1@hospital.com | Patient | PAT-001 |
| patient2@hospital.com | Patient | PAT-002 |
| patient3@hospital.com | Patient | PAT-003 |

**All test accounts use password:** `password123`

---

## 🛠️ Useful Commands

### Frontend Commands

```bash
cd hospital-bed-system/client

# Start development server (http://localhost:5173)
npm run dev

# Build for production
npm build

# Preview production build
npm run preview

# Run linter
npm run lint
```

### Backend Commands

```bash
cd hospital-bed-system/server

# Start development server (http://localhost:5000)
node index.js

# Run tests
npm test

# Run database connection test
node test-db.js
```

### Database Commands

```bash
# Connect to the database
psql -U hospital_user -d hospital_db

# Useful psql commands:
\dt                    # List all tables
\d table_name          # Describe table structure
SELECT * FROM users;   # View users
SELECT * FROM beds;    # View beds
SELECT * FROM admissions;  # View admissions
\q                     # Exit psql
```

---

## 🌐 API Endpoints (Quick Reference)

### Authentication
- `POST /signup` - Create account with role selection
- `POST /login` - Login and get JWT token
- `GET /test` - Test page with sample API calls

### Beds Management
- `GET /beds` - List all beds
- `PUT /beds/:id/status` - Update bed status

### Admissions
- `GET /admissions` - List all admissions
- `POST /admissions/request` - Request new admission
- `GET /admissions/my-requests` - Get user's admissions
- `PUT /admissions/:id/approve` - Approve admission (Doctor only)
- `PUT /admissions/:id/reject` - Reject admission (Doctor only)
- `PUT /admissions/:id/discharge` - Discharge patient (Doctor only)
- `PUT /admissions/:id/assign-bed-override` - Admin override bed assignment

### Ward Management (Admin only)
- `GET /admin/wards` - List all wards
- `POST /admin/wards` - Create new ward
- `PUT /admin/wards/:id` - Update ward
- `DELETE /admin/wards/:id` - Delete ward

### Staff Management (Admin only)
- `GET /admin/staff/list` - List all staff
- `POST /admin/staff/register` - Register new staff member
- `DELETE /admin/staff/:id` - Remove staff

### Audit Logs (Admin only)
- `GET /admin/audit-logs` - View system activity logs

---

## 🧪 Testing the System

### Test via UI (Recommended)

1. Open http://localhost:5173 in your browser
2. Login with one of the test accounts
3. Each role has different features:
   - **Admin**: Analytics, Ward Management, Staff Management
   - **Doctor**: Create admission requests, Approve/Reject/Discharge
   - **Nurse**: View beds, Update bed status, Assign beds
   - **Cleaner**: Mark beds as clean
   - **Patient**: Create admission requests, View status

### Test via API

```bash
# Test the API test page
curl http://localhost:5000/test

# This will show you buttons to test:
# - Signup (creates test user)
# - Login (retrieves JWT token)
```

---

## 🔧 Troubleshooting

### Issue: "Cannot connect to database"

**Solution:**
```bash
# Check if PostgreSQL is running:
psql -U hospital_user -d hospital_db -c "SELECT 1;"

# If not running, start it:
# Windows: net start postgresql-x64-XX
# Mac: brew services start postgresql
# Linux: sudo systemctl start postgresql
```

### Issue: "Port 5000 is already in use"

**Solution:**
```bash
# Find and kill the process using port 5000
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

### Issue: "Port 5173 is already in use"

**Solution:**
```bash
# The dev server will use a different port automatically
# Or kill the process using port 5173
# Windows:
netstat -ano | findstr :5173
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :5173
kill -9 <PID>
```

### Issue: "npm install hangs or times out"

**Solution:**
```bash
# Try one of these:
npm install --fetch-timeout=120000
# OR
npm ci
# OR
npm config set registry https://registry.npmmirror.com && npm install
```

### Issue: "JWT token expired or invalid"

**Solution:**
- Log out and log back in to get a new token
- Tokens expire after 1 hour (24 hours in production)
- Clear browser localStorage if having issues:
  - Open DevTools (F12) → Application → localStorage → Clear All

### Issue: "Database tables are missing"

**Solution:**
- The backend automatically creates tables on first startup
- Check server logs for errors
- If tables still don't exist, the database credentials may be wrong
- Verify with: `psql -U hospital_user -d hospital_db -c "\dt"`

### Issue: "Cannot login with test accounts"

**Solution:**
1. Verify PostgreSQL is running and has the hospital_db database
2. Check server logs show "✅ Connected to PostgreSQL database!"
3. Try signing up with a new account instead
4. Ensure you're using correct email/password format

---

## 📊 Database Schema Overview

```
wards
├── id (primary key)
├── name
├── type (General, ICU, Isolation, etc.)
├── capacity
├── description
└── timestamps

beds
├── id (primary key)
├── bed_number
├── ward_id (foreign key → wards)
├── status (Available, Occupied, Needs Cleaning, Maintenance)
└── timestamps

users
├── id (primary key)
├── full_name
├── email (unique)
├── password_hash
├── role (Doctor, Nurse, Patient, Cleaning, Admin)
├── official_id
└── timestamps

admissions
├── id (primary key)
├── patient_id (foreign key → users)
├── doctor_id (foreign key → users)
├── bed_id (foreign key → beds)
├── required_ward_type
├── status (Pending, Approved, Assigned, Discharged, Rejected)
├── notes
└── timestamps

bed_status_logs
├── id (primary key)
├── bed_id (foreign key → beds)
├── status_from
├── status_to
├── changed_by (user_id)
├── notes
└── created_at

staff_registry
├── id (primary key)
├── official_id (unique)
├── role_type (Doctor, Nurse, Cleaning)
├── department
├── name
└── timestamps

audit_logs
├── id (primary key)
├── user_id (foreign key → users)
├── action
├── resource_type
├── resource_id
├── details (JSON)
└── created_at
```

---

## 🎯 Quick Start Summary

```bash
# FIRST TIME ONLY: Setup Database
cd hospital-bed-system/server
psql -U hospital_user -d hospital_db -f schema.sql

# Terminal 1: Start PostgreSQL
# Windows: net start postgresql-x64-15
# Mac: brew services start postgresql

# Terminal 2: Start Backend
cd hospital-bed-system/server
npm install  # Only needed once
node index.js

# Terminal 3: Start Frontend
cd hospital-bed-system/client
npm install  # Only needed once
npm run dev

# Then open http://localhost:5173 in your browser
# Login with: admin@hospital.com / password123
```

---

## 📞 Support & Documentation

- **Database Documentation**: See `hospital-bed-system/server/Documentation/Project-Documentation.md`
- **Requirements Compliance**: See `hospital-bed-system/REQUIREMENTS_MET.md`
- **API Test Page**: Visit http://localhost:5000/test while server is running

---

**Happy coding! 🚀**
