require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const connectionString = process.env.DATABASE_URL || process.env.DB_URL;

const pool = new Pool(
  connectionString
    ? {
        connectionString,
        ssl: {
          rejectUnauthorized: false,
        },
      }
    : {
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: process.env.DB_PORT,
      }
);
// Test connection on startup
pool.connect()
  .then(client => {
    console.log('✅ Connected to PostgreSQL database!');
    client.release();
  })
  .catch(err => {
    console.error('❌ Failed to connect to database:', err.message);
    process.exit(1);
  });
// Serve a simple test page
app.get('/test', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head><meta charset="UTF-8"><title>API Test</title></head>
    <body>
      <h1>Test Signup/Login</h1>
      <button onclick="testSignup()">Test Signup</button>
      <button onclick="testLogin()">Test Login</button>
      <pre id="result"></pre>

      <script>
        async function testSignup() {
          try {
            const res = await fetch('/signup', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                fullName: "Test Nurse",
                email: "nurse4@test.com",
                password: "nurse123",
                role: "Nurse",
                officialId: "NUR-001"
              })
            });
            const data = await res.json();
            document.getElementById('result').textContent = JSON.stringify(data, null, 2);
          } catch (err) {
            document.getElementById('result').textContent = 'Error: ' + err.message;
          }
        }

        async function testLogin() {
          try {
            const res = await fetch('/login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: "nurse4@test.com",
                password: "nurse123"
              })
            });
            const data = await res.json();
            document.getElementById('result').textContent = JSON.stringify(data, null, 2);
          } catch (err) {
            document.getElementById('result').textContent = 'Error: ' + err.message;
          }
        }
      </script>
    </body>
    </html>
  `);
});

// Role-based authorization middleware
const authorize = (allowedRoles) => (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (!allowedRoles.includes(decoded.role)) {
            return res.status(403).json({ error: 'Unauthorized role' });
        }
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }
};

// Health check route
app.get('/health', (req, res) => {
    res.json({ status: 'Server is running', database: 'connected' });
});

// SIGNUP endpoint (with role verification)
app.post('/signup', async (req, res) => {
    const { fullName, email, password, role, officialId } = req.body;

    if (!fullName || !email || !password || !role || !officialId) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    const validRoles = ['Doctor', 'Nurse', 'Cleaning', 'Patient'];
    if (!validRoles.includes(role)) {
        return res.status(400).json({ error: 'Invalid role' });
    }

    try {
        // Verify official ID for non-Patient roles
        if (role !== 'Patient') {
            const check = await pool.query(
                'SELECT 1 FROM staff_registry WHERE official_id = $1 AND role_type = $2',
                [officialId, role]
            );
            if (check.rowCount === 0) {
                return res.status(403).json({ error: 'Invalid or unauthorized staff ID' });
            }
        }

        const hash = await bcrypt.hash(password, 10);

        const result = await pool.query(
            'INSERT INTO users (full_name, email, password_hash, role, official_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, role',
            [fullName, email, hash, role, officialId]
        );

        const token = jwt.sign({ id: result.rows[0].id, role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.status(201).json({ message: 'User registered', token, role });
    } catch (err) {
        console.error(err);
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Email or official ID already in use' });
        }
        res.status(500).json({ error: 'Server error during signup' });
    }
});

// LOGIN endpoint
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password required' });
    }

    try {
        const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (result.rowCount === 0) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password_hash);
        if (!match) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({ message: 'Login successful', token, role: user.role });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error during login' });
    }
});
// ────────────────────────────────────────────────
// GET /beds - List all beds with ward info (public or authenticated)
app.get('/beds', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT 
        b.id,
        b.bed_number,
        b.status,
        w.name AS ward_name,
        w.type AS ward_type
      FROM beds b
      JOIN wards w ON b.ward_id = w.id
      ORDER BY w.name, b.bed_number
    `);

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch beds' });
    }
});

// ────────────────────────────────────────────────
// GET /beds/available - Only available beds
app.get('/beds/available', async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT 
        b.id,
        b.bed_number,
        b.status,
        w.name AS ward_name,
        w.type AS ward_type
      FROM beds b
      JOIN wards w ON b.ward_id = w.id
      WHERE b.status = 'Available'
      ORDER BY w.name, b.bed_number
    `);

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch available beds' });
    }
});

// ────────────────────────────────────────────────
// PUT /beds/:id/status - Update bed status (Nurse & Cleaning only)
app.put('/beds/:id/status', authorize(['Nurse', 'Cleaning']), async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    // Debug logging: capture who called the endpoint and payload
    try {
        console.log('[DEBUG] PUT /beds/%s/status called', id);
        console.log('[DEBUG] Authenticated user:', req.user);
        console.log('[DEBUG] Request body:', req.body);
    } catch (logErr) {  
        console.error('[DEBUG] Failed to log request info', logErr);
    }

    const allowedStatuses = ['Available', 'Occupied', 'Needs Cleaning', 'Maintenance'];

    if (!status || !allowedStatuses.includes(status)) {
        return res.status(400).json({ error: 'Invalid status. Allowed: Available, Occupied, Needs Cleaning, Maintenance' });
    }

    // Cleaning staff can only set to 'Available' (after cleaning)
    if (req.user.role === 'Cleaning' && status !== 'Available') {
        return res.status(403).json({ error: 'Cleaning staff can only mark beds as Available' });
    }

    try {
        const currentBed = await pool.query('SELECT status FROM beds WHERE id = $1', [id]);
        if (currentBed.rowCount === 0) {
            return res.status(404).json({ error: 'Bed not found' });
        }
        const oldStatus = currentBed.rows[0].status;

        const result = await pool.query(
            'UPDATE beds SET status = $1 WHERE id = $2 RETURNING id, bed_number, status',
            [status, id]
        );

        // Optional: log the change in bed_status_logs
        await pool.query(
            `INSERT INTO bed_status_logs (bed_id, changed_by, status_from, status_to)
       VALUES ($1, $2, $3, $4)`,
            [id, req.user.id, oldStatus, status]
        );

        res.json({
            message: 'Bed status updated',
            bed: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update bed status' });
    }
});
// ────────────────────────────────────────────────
// POST /admissions/request - Request admission (Patient or Doctor)
app.post('/admissions/request', authorize(['Patient', 'Doctor']), async (req, res) => {
    const { requiredWardType, notes, patientId } = req.body; // notes optional
    const user = req.user;

    if (!requiredWardType) {
        return res.status(400).json({ error: 'requiredWardType is required' });
    }

    try {
        let status = 'Pending';
        let doctorId = null;
        let admissionPatientId = user.id;

        // If requested by Doctor, set status to Pending (needs Nurse assignment)
        if (user.role === 'Doctor') {
            status = 'Pending';
            doctorId = user.id;
            // Use provided patientId if Doctor is creating on behalf of patient
            if (patientId) {
                admissionPatientId = patientId;
            }
        }
        // If requested by Patient, set to Pending Doctor Approval
        else if (user.role === 'Patient') {
            status = 'Pending Doctor Approval';
        }

        const result = await pool.query(
            `INSERT INTO admissions
        (patient_id, doctor_id, required_ward_type, status, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, status, request_time`,
            [admissionPatientId, doctorId, requiredWardType, status, notes || null]
        );

        res.status(201).json({
            message: 'Admission request created',
            admission: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create admission request' });
    }
});
// Approve admission (Doctor only)
app.put('/admissions/:id/approve', authorize(['Doctor']), async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            `UPDATE admissions SET status = 'Pending' WHERE id = $1 AND status = 'Pending Doctor Approval' RETURNING id, status`,
            [id]
        );
        if (result.rowCount === 0) return res.status(400).json({ error: 'Admission not found or not pending approval' });
        res.json({ message: 'Admission approved', admission: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to approve admission' });
    }
});

// Reject admission (Doctor only)
app.put('/admissions/:id/reject', authorize(['Doctor']), async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            `UPDATE admissions SET status = 'Rejected' WHERE id = $1 AND status = 'Pending Doctor Approval' RETURNING id, status`,
            [id]
        );
        if (result.rowCount === 0) return res.status(400).json({ error: 'Admission not found or not pending approval' });
        res.json({ message: 'Admission rejected', admission: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to reject admission' });
    }
});

// ────────────────────────────────────────────────
// GET /admissions/pending - List pending admissions (Nurse/Doctor/Admin)
app.get('/admissions/pending', authorize(['Nurse', 'Doctor', 'Hospital Administrator']), async (req, res) => {
    try {
        const result = await pool.query(`
      SELECT 
        a.id,
        a.patient_id,
        u.full_name AS patient_name,
        a.required_ward_type,
        a.status,
        a.request_time,
        a.notes,
        CASE WHEN a.doctor_id IS NOT NULL THEN du.full_name ELSE NULL END AS requested_by_doctor
      FROM admissions a
      JOIN users u ON a.patient_id = u.id
      LEFT JOIN users du ON a.doctor_id = du.id
      WHERE a.status IN ('Pending', 'Pending Doctor Approval')
      ORDER BY a.request_time DESC
    `);

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch pending admissions' });
    }
});

// ────────────────────────────────────────────────
// PUT /admissions/:id/assign-bed - Assign bed to admission (Nurse only)
app.put('/admissions/:id/assign-bed', authorize(['Nurse']), async (req, res) => {
    const { id } = req.params;
    const { bedId } = req.body;

    if (!bedId) {
        return res.status(400).json({ error: 'bedId is required' });
    }

    try {
        // Verify bed is available
        const bedCheck = await pool.query(
            'SELECT status FROM beds WHERE id = $1',
            [bedId]
        );

        if (bedCheck.rowCount === 0) {
            return res.status(404).json({ error: 'Bed not found' });
        }

        if (bedCheck.rows[0].status !== 'Available') {
            return res.status(400).json({ error: 'Bed is not available' });
        }

        await pool.query('BEGIN');

        // Update admission
        const admissionResult = await pool.query(
            `UPDATE admissions 
       SET bed_id = $1, status = 'Assigned', assigned_time = NOW()
       WHERE id = $2 AND status IN ('Pending', 'Pending Doctor Approval')
       RETURNING id, patient_id, bed_id, status`,
            [bedId, id]
        );

        if (admissionResult.rowCount === 0) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ error: 'Admission not found or already processed' });
        }

        // Mark bed as occupied
        await pool.query(
            'UPDATE beds SET status = $1 WHERE id = $2',
            ['Occupied', bedId]
        );

        await pool.query('COMMIT');

        res.json({
            message: 'Bed assigned successfully',
            admission: admissionResult.rows[0]
        });
    } catch (err) {
        await pool.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Failed to assign bed' });
    }
});

// ────────────────────────────────────────────────
// PUT /admissions/:id/assign-bed-override - Force assign bed (Admin only - Emergency override)
app.put('/admissions/:id/assign-bed-override', authorize(['Hospital Administrator']), async (req, res) => {
    const { id } = req.params;
    const { bedId } = req.body;

    if (!bedId) {
        return res.status(400).json({ error: 'bedId is required' });
    }

    try {
        // Verify bed exists
        const bedCheck = await pool.query(
            'SELECT status FROM beds WHERE id = $1',
            [bedId]
        );

        if (bedCheck.rowCount === 0) {
            return res.status(404).json({ error: 'Bed not found' });
        }

        await pool.query('BEGIN');

        // If bed is occupied, discharge the current patient first (emergency reassignment)
        if (bedCheck.rows[0].status === 'Occupied') {
            await pool.query(
                `UPDATE admissions
                 SET status = 'Discharged', discharge_time = NOW()
                 WHERE bed_id = $1 AND status = 'Assigned'`,
                [bedId]
            );
        }

        // Assign bed to new admission
        const admissionResult = await pool.query(
            `UPDATE admissions
             SET bed_id = $1, status = 'Assigned', assigned_time = NOW()
             WHERE id = $2
             RETURNING id, patient_id, bed_id, status`,
            [bedId, id]
        );

        if (admissionResult.rowCount === 0) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ error: 'Admission not found' });
        }

        // Mark bed as occupied
        await pool.query(
            'UPDATE beds SET status = $1 WHERE id = $2',
            ['Occupied', bedId]
        );

        // Log admin action
        await pool.query(
            `INSERT INTO bed_status_logs (bed_id, changed_by, status_from, status_to, notes)
             VALUES ($1, $2, $3, $4, $5)`,
            [bedId, req.user.id, bedCheck.rows[0].status, 'Occupied', 'Admin override assignment']
        );

        await pool.query('COMMIT');

        res.json({
            message: 'Bed assigned successfully (Admin Override)',
            admission: admissionResult.rows[0]
        });
    } catch (err) {
        await pool.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Failed to assign bed' });
    }
});

// ────────────────────────────────────────────────
// PUT /admissions/:id/discharge - Discharge patient (Doctor only)
app.put('/admissions/:id/discharge', authorize(['Doctor']), async (req, res) => {
    const { id } = req.params;

    try {
        await pool.query('BEGIN');

        const admission = await pool.query(
            `UPDATE admissions 
       SET status = 'Discharged', discharge_time = NOW()
       WHERE id = $1 AND status = 'Assigned'
       RETURNING id, patient_id, bed_id`,
            [id]
        );

        if (admission.rowCount === 0) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ error: 'Admission not found or not assigned' });
        }

        // Free the bed (set to Needs Cleaning)
        if (admission.rows[0].bed_id) {
            await pool.query(
                'UPDATE beds SET status = $1 WHERE id = $2',
                ['Needs Cleaning', admission.rows[0].bed_id]
            );
        }

        await pool.query('COMMIT');

        res.json({ message: 'Patient discharged successfully' });
    } catch (err) {
        await pool.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ error: 'Failed to discharge patient' });
    }
});
// GET /users/by-email/:email - Find user by email (for validation)
app.get('/users/by-email/:email', authorize(['Doctor', 'Nurse', 'Hospital Administrator']), async (req, res) => {
    const { email } = req.params;
    try {
        const result = await pool.query(
            'SELECT id, full_name, role FROM users WHERE email = $1',
            [email.toLowerCase()]
        );
        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Patient not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// ════════════════════════════════════════════════════════════════
// ADMIN ENDPOINTS - Staff Management
// ════════════════════════════════════════════════════════════════

// POST /admin/staff/register - Register new staff ID (Admin only)
app.post('/admin/staff/register', authorize(['Hospital Administrator']), async (req, res) => {
    const { officialId, roleType, department, name } = req.body;

    if (!officialId || !roleType || !name) {
        return res.status(400).json({ error: 'official_id, role_type, and name are required' });
    }

    const validRoles = ['Doctor', 'Nurse', 'Cleaning'];
    if (!validRoles.includes(roleType)) {
        return res.status(400).json({ error: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
    }

    try {
        // Check if staff ID already exists
        const check = await pool.query(
            'SELECT 1 FROM staff_registry WHERE official_id = $1',
            [officialId]
        );

        if (check.rowCount > 0) {
            return res.status(409).json({ error: 'Staff ID already registered' });
        }

        // Insert new staff registration
        const result = await pool.query(
            `INSERT INTO staff_registry (official_id, role_type, department, name, created_at)
             VALUES ($1, $2, $3, $4, NOW())
             RETURNING id, official_id, role_type, department, name, created_at`,
            [officialId, roleType, department || null, name]
        );

        res.status(201).json({
            message: 'Staff ID registered successfully',
            staff: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to register staff ID' });
    }
});

// GET /admin/staff/list - List all registered staff (Admin only)
app.get('/admin/staff/list', authorize(['Hospital Administrator']), async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, official_id, role_type, department, name, created_at
             FROM staff_registry
             ORDER BY created_at DESC`
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch staff list' });
    }
});

// GET /admin/staff/:id - Get single staff details (Admin only)
app.get('/admin/staff/:id', authorize(['Hospital Administrator']), async (req, res) => {
    const { id } = req.params;

    try {
        const result = await pool.query(
            `SELECT sr.id, sr.official_id, sr.role_type, sr.department, sr.name, sr.created_at,
                    u.id as user_id, u.email, u.full_name, u.role as user_role
             FROM staff_registry sr
             LEFT JOIN users u ON sr.official_id = u.official_id
             WHERE sr.id = $1`,
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Staff not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch staff details' });
    }
});

// PUT /admin/staff/:id - Update staff information (Admin only)
app.put('/admin/staff/:id', authorize(['Hospital Administrator']), async (req, res) => {
    const { id } = req.params;
    const { department, name } = req.body;

    if (!name) {
        return res.status(400).json({ error: 'name is required' });
    }

    try {
        const result = await pool.query(
            `UPDATE staff_registry
             SET name = $1, department = $2, updated_at = NOW()
             WHERE id = $3
             RETURNING id, official_id, role_type, department, name`,
            [name, department || null, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Staff not found' });
        }

        res.json({
            message: 'Staff updated successfully',
            staff: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update staff' });
    }
});

// DELETE /admin/staff/:id - Remove staff registration (Admin only)
app.delete('/admin/staff/:id', authorize(['Hospital Administrator']), async (req, res) => {
    const { id } = req.params;

    try {
        // Check if staff has associated user account
        const staffCheck = await pool.query(
            'SELECT official_id FROM staff_registry WHERE id = $1',
            [id]
        );

        if (staffCheck.rowCount === 0) {
            return res.status(404).json({ error: 'Staff not found' });
        }

        const officialId = staffCheck.rows[0].official_id;

        // Check if user exists
        const userCheck = await pool.query(
            'SELECT id FROM users WHERE official_id = $1',
            [officialId]
        );

        if (userCheck.rowCount > 0) {
            return res.status(400).json({ error: 'Cannot delete staff with existing user account. Delete user first.' });
        }

        // Delete staff registration
        await pool.query('DELETE FROM staff_registry WHERE id = $1', [id]);

        res.json({ message: 'Staff registration deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete staff registration' });
    }
});

// ════════════════════════════════════════════════════════════════
// ADMIN ENDPOINTS - Ward Management
// ════════════════════════════════════════════════════════════════

// GET /admin/wards - List all wards (Admin only)
app.get('/admin/wards', authorize(['Hospital Administrator']), async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT w.id, w.name, w.type, w.capacity, w.description,
                    COUNT(b.id) as bed_count,
                    SUM(CASE WHEN b.status = 'Available' THEN 1 ELSE 0 END) as available_beds,
                    SUM(CASE WHEN b.status = 'Occupied' THEN 1 ELSE 0 END) as occupied_beds
             FROM wards w
             LEFT JOIN beds b ON w.id = b.ward_id
             GROUP BY w.id, w.name, w.type, w.capacity, w.description
             ORDER BY w.name`
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch wards' });
    }
});

// POST /admin/wards - Create new ward (Admin only)
app.post('/admin/wards', authorize(['Hospital Administrator']), async (req, res) => {
    const { name, type, capacity, description } = req.body;

    if (!name || !type || !capacity) {
        return res.status(400).json({ error: 'name, type, and capacity are required' });
    }

    const validTypes = ['General', 'ICU', 'Isolation', 'Pediatric', 'Maternity', 'Surgery'];
    if (!validTypes.includes(type)) {
        return res.status(400).json({ error: `Invalid type. Must be one of: ${validTypes.join(', ')}` });
    }

    try {
        const result = await pool.query(
            `INSERT INTO wards (name, type, capacity, description, created_at)
             VALUES ($1, $2, $3, $4, NOW())
             RETURNING id, name, type, capacity, description`,
            [name, type, capacity, description || null]
        );

        res.status(201).json({
            message: 'Ward created successfully',
            ward: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        if (err.code === '23505') {
            return res.status(409).json({ error: 'Ward name already exists' });
        }
        res.status(500).json({ error: 'Failed to create ward' });
    }
});

// PUT /admin/wards/:id - Update ward information (Admin only)
app.put('/admin/wards/:id', authorize(['Hospital Administrator']), async (req, res) => {
    const { id } = req.params;
    const { name, type, capacity, description } = req.body;

    if (!name || !type || !capacity) {
        return res.status(400).json({ error: 'name, type, and capacity are required' });
    }

    try {
        const result = await pool.query(
            `UPDATE wards
             SET name = $1, type = $2, capacity = $3, description = $4, updated_at = NOW()
             WHERE id = $5
             RETURNING id, name, type, capacity, description`,
            [name, type, capacity, description || null, id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Ward not found' });
        }

        res.json({
            message: 'Ward updated successfully',
            ward: result.rows[0]
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update ward' });
    }
});

// DELETE /admin/wards/:id - Delete ward (Admin only)
app.delete('/admin/wards/:id', authorize(['Hospital Administrator']), async (req, res) => {
    const { id } = req.params;

    try {
        // Check if ward has beds
        const bedCheck = await pool.query(
            'SELECT COUNT(*) as bed_count FROM beds WHERE ward_id = $1',
            [id]
        );

        if (bedCheck.rows[0].bed_count > 0) {
            return res.status(400).json({ error: 'Cannot delete ward with existing beds. Remove beds first.' });
        }

        const result = await pool.query(
            'DELETE FROM wards WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Ward not found' });
        }

        res.json({ message: 'Ward deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete ward' });
    }
});
// GET /admissions/my-requests - Get current user's admissions
app.get('/admissions/my-requests', authorize(['Patient', 'Doctor', 'Nurse']), async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, required_ward_type, status, request_time, notes, assigned_time, discharge_time
       FROM admissions
       WHERE patient_id = $1
       ORDER BY request_time DESC`,
            [req.user.id]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch your requests' });
    }
});

// ════════════════════════════════════════════════════════════════
// AUDIT LOGGING
// ════════════════════════════════════════════════════════════════

// Helper function to log actions
const logAction = async (userId, action, resourceType, resourceId, details) => {
    try {
        await pool.query(
            `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, created_at)
             VALUES ($1, $2, $3, $4, $5, NOW())`,
            [userId, action, resourceType, resourceId, JSON.stringify(details) || null]
        );
    } catch (err) {
        console.error('Failed to log action:', err);
    }
};

// GET /admin/audit-logs - View audit logs (Admin only)
app.get('/admin/audit-logs', authorize(['Hospital Administrator']), async (req, res) => {
    const { limit = 100, offset = 0, action, resourceType } = req.query;

    try {
        let query = `SELECT al.id, al.user_id, u.full_name, al.action, al.resource_type,
                            al.resource_id, al.details, al.created_at
                     FROM audit_logs al
                     LEFT JOIN users u ON al.user_id = u.id
                     WHERE 1=1`;
        const params = [];
        let paramCount = 1;

        if (action) {
            query += ` AND al.action = $${paramCount}`;
            params.push(action);
            paramCount++;
        }

        if (resourceType) {
            query += ` AND al.resource_type = $${paramCount}`;
            params.push(resourceType);
            paramCount++;
        }

        query += ` ORDER BY al.created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(limit, offset);

        const result = await pool.query(query, params);

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch audit logs' });
    }
});

// GET /admin/audit-logs/stats - Audit log statistics (Admin only)
app.get('/admin/audit-logs/stats', authorize(['Hospital Administrator']), async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT action, COUNT(*) as count
             FROM audit_logs
             WHERE created_at >= NOW() - INTERVAL '24 hours'
             GROUP BY action
             ORDER BY count DESC`
        );

        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch audit statistics' });
    }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Test routes:');
    console.log(' - GET http://localhost:5000/health');
    console.log(' - POST http://localhost:5000/signup');
    console.log(' - POST http://localhost:5000/login');
});
