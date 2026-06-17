# Hospital Bed Management System - Project Documentation

---

## Page 1: Project Concept

### 1.1 Project Definition

**Hospital Bed Management System** is a comprehensive web-based application designed to optimize and streamline the allocation, management, and tracking of hospital beds across multiple wards. The system provides real-time bed availability information, streamlines patient admission workflows, and enables efficient coordination between doctors, nurses, and hospital administrators.

### 1.2 Project Purpose

The primary goal is to:
- Eliminate manual bed allocation processes
- Reduce patient admission delays
- Provide real-time visibility of bed availability and status
- Improve coordination between medical staff and administrative personnel
- Track bed usage patterns and generate comprehensive audit logs
- Enable hospital administrators to manage ward capacity effectively

### 1.3 Functional Requirements

#### 1.3.1 User Management & Authentication
- **Multi-role user system**: Doctor, Nurse, Patient, Cleaning Staff, and Hospital Administrator
- Secure user registration and login with email verification
- Role-based access control (RBAC) to restrict features by user role
- Password hashing using bcryptjs for secure credential storage
- JWT token-based authentication for API communication

#### 1.3.2 Ward Management
- Create, read, update, and delete (CRUD) ward information
- Ward types: General, ICU, Isolation, Pediatric
- Ward capacity tracking and monitoring
- Ward-specific descriptions and metadata

#### 1.3.3 Bed Management
- Real-time bed status tracking (Available, Occupied, Needs Cleaning, Maintenance)
- Bed assignment to specific wards
- Unique bed numbering per ward
- Status update logs for audit purposes
- Visual bed availability dashboard

#### 1.3.4 Patient Admission Workflow
- Patients can request bed admission with ward type preferences
- Doctors can approve/reject admission requests
- Nurses can assign approved patients to available beds
- Support for discharge functionality
- Admission status tracking: Pending, Doctor Approval, Nurse Assignment, Assigned, Discharged, Rejected

#### 1.3.5 Bed Status Management
- Real-time status updates (Available, Occupied, Needs Cleaning, Maintenance)
- Staff can mark beds for cleaning or maintenance
- Change reason documentation
- Audit logs for all status changes

#### 1.3.6 Dashboard & Reporting
- Role-specific dashboards for different user types
- Doctor Dashboard: View assigned patients and admission requests
- Nurse Dashboard: Manage bed assignments and ward status
- Admin Dashboard: System-wide monitoring and reports
- Patient Dashboard: View admission status and bed assignment
- Cleaning Staff Dashboard: Track cleaning tasks

#### 1.3.7 Audit & Logging
- Comprehensive audit logs for all system actions
- Track user actions, timestamps, and entity changes
- JSONB support for detailed action metadata
- Automated audit trail for compliance

### 1.4 Non-Functional Requirements

#### 1.4.1 Performance
- **Response Time**: API endpoints should respond within 500ms
- **Database Queries**: Optimized with indexes on frequently queried columns
- **Concurrent Users**: Support minimum 100 simultaneous users
- **Scalability**: Architecture designed for horizontal scaling

#### 1.4.2 Security
- HTTPS encryption for all data in transit
- Password hashing using bcryptjs (minimum salt rounds: 10)
- JWT with 24-hour token expiration
- SQL injection prevention through parameterized queries
- CORS configuration for frontend security
- Input validation and sanitization

#### 1.4.3 Reliability & Availability
- Database backup and recovery procedures
- Error handling and graceful degradation
- Automatic validation constraints at database level
- 99% uptime target for production deployment

#### 1.4.4 Usability & Interface
- Intuitive user interface using React with Tailwind CSS
- Responsive design for desktop and tablet devices
- Real-time updates through efficient API calls
- Clear visual indicators for bed status
- User-friendly navigation and workflows

#### 1.4.5 Maintainability
- Clean, modular code architecture
- Comprehensive documentation
- Test coverage for critical features
- Version control with Git
- Consistent code styling with ESLint

#### 1.4.6 Data Integrity
- Referential integrity through foreign keys
- UNIQUE constraints for critical fields
- CASCADE delete for dependent records
- Transaction support for multi-step operations

### 1.5 Technology Stack

**Frontend:**
- React 19.2.0 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- React Router DOM for navigation
- Axios for HTTP requests
- Lucide React for icons

**Backend:**
- Node.js with Express 5.2.1
- PostgreSQL 18 for data persistence
- JWT for authentication
- bcryptjs for password hashing
- CORS for cross-origin requests
- Jest for testing

**Development Tools:**
- ESLint for code linting
- Tailwind CSS with PostCSS
- Vite development server

---

## Page 2: Problems Faced & Challenges

### 2.1 Technical Challenges

#### 2.1.1 Database Connection Issues (Critical)
**Problem**: The server failed to connect to PostgreSQL with error: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`

**Root Cause**: 
- The `.env` file was saved with UTF-16LE encoding (introduced by PowerShell redirection `> .env`)
- UTF-16LE encoding inserts null bytes between characters
- The `dotenv` library expects UTF-8 and failed to parse the environment variables
- Special characters in the password (`$`) required URL encoding in the connection string

**Solution Implemented**:
- Recreated `.env` file with UTF-8 encoding
- Migrated from single `DB_URL` environment variable to granular configuration:
  - `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `DB_NAME`
- This approach avoids URL parsing edge cases and improves clarity
- Created helper scripts (`debug-env.js`, `test-db.js`) for debugging environment issues

#### 2.1.2 SQL Query Complexity
**Problem**: Complex SQL queries for inserting sample data initially failed with errors like `column "ward_id" does not exist`

**Issue**: The `CROSS JOIN LATERAL generate_series()` pattern caused scope issues where `ward_id` couldn't be referenced properly in the window function.

**Solution**: 
- Use explicit table aliasing: `FROM wards w` instead of `FROM wards`
- Reference the alias in the window function: `PARTITION BY w.id`
- Properly reference `w.capacity` in generate_series()

#### 2.1.3 PostgreSQL Index Conflicts
**Problem**: Running schema.sql multiple times caused `ERROR: relation "idx_*" already exists`

**Solution**: Added `IF NOT EXISTS` clause to all `CREATE INDEX` statements for idempotent schema deployment.

#### 2.1.4 Authentication Token Management
**Challenge**: Implementing JWT-based authentication with proper token lifecycle management

**Approach**:
- 24-hour token expiration
- Token validation on protected routes
- Refresh token strategy for extended sessions (future enhancement)

### 2.2 Feasibility Challenges

#### 2.2.1 Role-Based Access Control Complexity
**Challenge**: Implementing fine-grained RBAC across multiple user roles (5 different roles) with different permissions

**Solution**:
- Database-level role column with CHECK constraint
- Middleware authentication layer in Express
- Frontend route guards based on user roles
- Role-specific dashboards for each user type

#### 2.2.2 Real-Time Data Synchronization
**Challenge**: Multiple users updating bed status simultaneously could cause data inconsistency

**Solution**:
- Optimistic locking through UNIQUE constraints
- Transactional operations for status updates
- Audit logs to track all changes
- Future enhancement: WebSocket support for real-time updates

#### 2.2.3 Schema Evolution & Backward Compatibility
**Challenge**: Managing database schema changes as requirements evolve

**Approach**:
- All current schema uses `CREATE TABLE IF NOT EXISTS` for safe re-runs
- Documented schema versioning strategy
- Migration scripts for future changes

### 2.3 Development & Deployment Challenges

#### 2.3.1 Environment Configuration Complexity
**Challenge**: Managing different environment variables across development, testing, and production

**Solution**:
- `.env` file for local development (not committed to Git)
- Environment variable validation at application startup
- Clear documentation for all required variables

#### 2.3.2 Frontend Build & Compilation Issues
**Challenge**: TypeScript compilation errors and ESLint warnings

**Status**: Resolved through proper TypeScript configuration (`tsconfig.json`)

#### 2.3.3 CORS & Cross-Origin Requests
**Challenge**: Frontend (port 5173) needs to communicate with backend (port 5000)

**Solution**: 
- CORS middleware configured in Express
- Credential handling for authentication tokens
- Proper headers configuration

### 2.4 Data Privacy & Compliance

#### 2.4.1 Sensitive Data Handling
**Challenge**: Hospital systems handle sensitive patient health information

**Approach**:
- Password hashing with bcryptjs
- JWT tokens instead of storing credentials
- Database constraints for data validation
- Audit logs for regulatory compliance

#### 2.4.2 HIPAA Considerations
**Future Consideration**: Full HIPAA compliance requires:
- Enhanced encryption
- Detailed audit trails (already present)
- Access control policies
- Data retention policies

---

## Page 3: Architecture & SDLC Model

### 3.1 System Architecture

#### 3.1.1 Three-Tier Architecture

```
┌─────────────────────────────────────┐
│      Presentation Layer (Client)    │
│  React + TypeScript + Tailwind CSS  │
├─────────────────────────────────────┤
│      Business Logic Layer (Server)  │
│  Express.js + Node.js + JWT Auth    │
├─────────────────────────────────────┤
│      Data Access Layer (Database)   │
│  PostgreSQL + Schema Indexing       │
└─────────────────────────────────────┘
```

#### 3.1.2 Component Architecture

**Frontend Components**:
- `App.tsx`: Main application router and layout
- Role-specific dashboards: AdminDashboard, DoctorDashboard, NurseDashboard, PatientDashboard, CleanerDashboard
- Reusable components: Button, Card, Input, Sidebar, Toast
- Signup authentication page

**Backend Components**:
- Express server with modular route handlers
- Database connection pool for PostgreSQL
- Middleware for authentication and error handling
- Schema definitions with constraints and indexes

**Database Schema**:
- 7 core tables: users, wards, beds, admissions, bed_status_logs, audit_logs, staff_registry
- 13 optimized indexes for query performance
- Foreign key relationships for data integrity
- CHECK constraints for data validation

### 3.2 SDLC Model: Agile Methodology

#### 3.2.1 Agile Framework Selection

The project uses **Agile Scrum** methodology with the following characteristics:

**Sprint Duration**: 1-2 weeks
**Team Roles**:
- Product Owner: Project stakeholder defining requirements
- Scrum Master: Facilitating ceremonies and removing blockers
- Development Team: Full-stack developers

#### 3.2.2 Development Phases

**Phase 1: Requirements & Planning**
- Identify user stories for each role
- Define acceptance criteria
- Estimate story points
- Create product backlog

**Phase 2: Design & Architecture**
- Database schema design
- API endpoint design
- UI/UX mockups
- Security architecture review

**Phase 3: Development (Iterative)**
- Backend API development
- Frontend component development
- Integration of components
- Database migration scripts

**Phase 4: Testing**
- Unit tests for backend (Jest framework)
- Integration tests with Supertest
- Frontend component testing
- End-to-end testing

**Phase 5: Deployment & Monitoring**
- Environment setup (Development, Staging, Production)
- Database migration execution
- Application deployment
- Monitoring and logging

#### 3.2.3 Key Principles Applied

1. **Iterative Development**: Features developed in small, manageable increments
2. **Continuous Integration**: Regular code commits with automated testing
3. **Customer Feedback**: Regular demo sessions with stakeholders
4. **Adaptation**: Backlog refinement based on learnings
5. **Documentation**: Living documentation that evolves with the system

### 3.3 Development Workflow

#### 3.3.1 Version Control
- Git-based workflow with meaningful commit messages
- Feature branches for isolation
- Code review process before merging to main

#### 3.3.2 Testing Strategy

**Backend Testing**:
- Unit tests with Jest
- Integration tests with Supertest
- Database connection testing (`test-db.js`)
- API endpoint validation

**Frontend Testing**:
- Component testing with React Test Library (future implementation)
- User interaction testing
- Form validation testing

#### 3.3.3 Deployment Pipeline

```
Local Development 
  ↓ (Git push)
Feature Branch 
  ↓ (Code review)
Main Branch 
  ↓ (Automated tests)
Staging Environment 
  ↓ (UAT approval)
Production Environment
```

### 3.4 Monitoring & Continuous Improvement

**Monitoring Aspects**:
- Application performance metrics
- Database query performance
- Error rate tracking
- User feedback collection

**Improvement Cycle**:
- Weekly sprint retrospectives
- Backlog grooming sessions
- Performance optimization iterations
- Security audit reviews

### 3.5 Documentation Standards

- Inline code comments for complex logic
- README files for setup instructions
- API documentation in code
- Database schema documentation
- Deployment runbooks

---

## Page 4: Technical Issues & Solutions - Database Connection Problem

### 4.1 Database Connection Issue — "client password must be a string"

#### 4.1.1 Summary

While starting the server (`node index.js`) the process exited with:

- Error: `SASL: SCRAM-SERVER-FIRST-MESSAGE: client password must be a string`
- Server exited with code 1 and database connection failed.

#### 4.1.2 What Happened

- The app reads the Postgres connection via `process.env.DB_URL` from the `.env` file using `dotenv`.
- The `.env` entry for `DB_URL` contained a password with special characters (a `$`) and was edited multiple times (added quotes, URL-encoded, double-encoded, escaped).
- During debugging, `process.env.DB_URL` was `undefined` (verified with a small `debug-env.js`), so `pg` received an invalid connection string / undefined password value and raised the error.

#### 4.1.3 Root Cause Analysis

- The `.env` file was saved with **UTF-16LE** encoding (common with PowerShell redirection `> .env`), which inserts null bytes between characters. `dotenv` expects UTF-8 and failed to parse the keys, resulting in `undefined` values.
- Additionally, the `DB_URL` contained special characters that complicate parsing.

#### 4.1.4 Diagnosis Process

1. Ran the server and observed the `client password must be a string` error.
2. Created and ran `debug-env.js` to log `process.env.DB_URL` and confirmed it was `undefined`.
3. Iteratively inspected and edited `.env`, tried URL-encoding the `$` (`%24`), escaping it, and testing different quoting styles to observe behavior.
4. Confirmed the problem was the environment variable, not the DB server, because the connection value was missing/incorrect.
5. Identified that the file contained null bytes (UTF-16LE) which prevented `dotenv` from reading variables even when syntax looked correct.

#### 4.1.5 Solutions Implemented

**Primary Fix**: Recreated the `.env` file using **UTF-8** encoding.

Two configuration strategies identified:

**Strategy 1: Single Connection String (Short-term)**
Replace the `.env` `DB_URL` entry with a correctly formatted connection string that avoids shell/quote issues:

```
postgres://hospital_user:Peter20017%24@localhost:5432/hospital_db
```

Then restart the app and confirm `process.env.DB_URL` is populated.

**Strategy 2: Granular Environment Variables (Recommended - Implemented)**
Stop using a single `DB_URL` string in `.env` and instead set granular env vars and pass them to `pg` via an object, avoiding URL parsing issues. 

Example `.env` configuration:
```
DB_USER=hospital_user
DB_PASSWORD=Peter20017$
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hospital_db
PORT=5000
```

And in `index.js`:
```javascript
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  database: process.env.DB_NAME,
});
```

**Benefits of Strategy 2**:
- Avoids URL encoding concerns
- Clearer to manage and understand
- Better security isolation
- Easier debugging
- More flexible for environment-specific variations

#### 4.1.6 Verification Steps

Use these commands to verify the fix:

```bash
# Verify environment variables are loaded correctly
node debug-env.js

# Test the database connection
node test-db.js

# Start the server
node index.js
```

#### 4.1.7 Key Recommendations

1. **Do not commit `.env` to source control**: Use a secrets manager in production (e.g., AWS Secrets Manager, HashiCorp Vault)
2. **Prefer separate env vars** for `DB_USER` and `DB_PASSWORD` to avoid URL parsing edge cases
3. **If you must use `DB_URL`**, percent-encode special characters:
   - `$` → `%24`
   - `@` → `%40`
   - `:` → `%3A`
   - `/` → `%2F`

4. **Add startup health checks**: Fail-fast with a clear message if required variables are missing

5. **Encoding matters**: Always use UTF-8 for `.env` files on all platforms

#### 4.1.8 Files Involved

- `server/index.js` — Main application server
- `debug-env.js` — Helper script to inspect environment variables
- `test-db.js` — Database connection testing script
- `server/.env` — Environment configuration (not in version control)
- `.gitignore` — Should include `.env`

#### 4.1.9 Prevention Strategies

1. **Automated validation**: Add environment variable validation at application startup
2. **Documentation**: Provide clear setup instructions with `.env` example
3. **Git hooks**: Pre-commit hooks to prevent committing `.env`
4. **Environment templates**: Provide `.env.example` with all required variables
5. **Logging**: Log which environment variables are loaded during startup (avoid logging secrets)

---

## Appendix: Quick Reference

### Important Commands

**PostgreSQL Setup**:
```powershell
# Create database
CREATE DATABASE hospital_db;

# Create user
CREATE USER hospital_user WITH PASSWORD 'Peter20017$';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE hospital_db TO hospital_user;

# Import schema
psql -U hospital_user -d hospital_db -h localhost -f schema.sql
```

**Server Operations**:
```bash
# Test database connection
node test-db.js

# Start development server
node index.js

# Run tests
npm test
```

**Client Operations**:
```bash
# Start development server
npm run dev

# Build for production
npm run build

# Run linter
npm run lint
```

### Database Tables Summary

| Table | Purpose | Key Columns |
|-------|---------|------------|
| users | User authentication & profiles | id, email, password_hash, role |
| wards | Hospital ward information | id, name, ward_type, capacity |
| beds | Bed allocation & status | id, bed_number, ward_id, status |
| admissions | Patient admission records | id, patient_id, doctor_id, bed_id, status |
| bed_status_logs | Audit trail for bed changes | id, bed_id, previous_status, new_status |
| audit_logs | System action logging | id, user_id, action, entity_type, details |
| staff_registry | Staff member details | id, user_id, employee_id, license_number |

---

**Document Version**: 1.0  
**Last Updated**: February 9, 2026  
**Status**: Complete

