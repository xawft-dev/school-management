-- Seed RBAC: permissions, system roles, role-permission defaults, one school_settings row,
-- and a bootstrap super-admin account.
-- Bootstrap super admin login: admin@school.local / ChangeMe!2026 (must change on first sign-in).

-- 1. Permissions
INSERT INTO permissions (code, name, module, description) VALUES
  ('roles.manage', 'Manage roles and permissions', 'auth', 'Create roles, assign permissions, manage user role membership'),
  ('users.read', 'View user accounts', 'auth', 'List and view portal user accounts'),
  ('users.manage', 'Manage user accounts', 'auth', 'Provision, disable and update portal user accounts'),
  ('staff.read', 'View staff records', 'staff', 'View staff profiles and assignments'),
  ('staff.manage', 'Manage staff records', 'staff', 'Create and update staff records and assignments'),
  ('students.read', 'View student records', 'students', 'View student profiles, enrollments and history'),
  ('students.manage', 'Manage student records', 'students', 'Admit, update and withdraw students'),
  ('students.finances.read_assigned_class', 'View finances of assigned class students', 'finance', 'Class-teacher scoped read-only financial visibility'),
  ('students.finances.read_all', 'View all student finances', 'finance', 'Read financial summaries and history for every student'),
  ('academics.manage', 'Manage academic structure', 'academics', 'Manage sessions, terms, levels, classes, subjects, departments'),
  ('enrollments.manage', 'Manage enrollments', 'academics', 'Enroll, place, move and end student enrollments'),
  ('attendance.manage', 'Manage attendance', 'academics', 'Create and submit attendance registers'),
  ('lesson_notes.manage', 'Manage lesson notes', 'academics', 'Create and finalize lesson notes'),
  ('grading.manage', 'Manage grading configuration', 'results', 'Manage grading schemes, components, boundaries, traits'),
  ('results.entry', 'Enter results', 'results', 'Enter scores on result sheets as subject teacher'),
  ('results.submit', 'Submit results for approval', 'results', 'Submit class result sheets and approvals'),
  ('results.approve', 'Approve and publish results', 'results', 'Approve, return, lock and unlock result approvals'),
  ('fees.manage', 'Manage fee structures', 'finance', 'Create, publish and archive fee structures'),
  ('invoices.generate', 'Generate invoices', 'finance', 'Run invoice generation batches'),
  ('payments.manage', 'Manage payments', 'finance', 'Record payments, allocate, issue receipts'),
  ('payments.verify_bank_transfer', 'Verify bank transfers', 'finance', 'Confirm bank-transfer receipts and record payments'),
  ('school_settings.payment_details.manage', 'Manage payment details', 'finance', 'Update bank account details, WhatsApp number, online payments switch'),
  ('expenses.manage', 'Manage expenses', 'finance', 'Record, submit, mark expenses paid'),
  ('expenses.approve', 'Approve expenses', 'finance', 'Approve or reject submitted expenses (not own)'),
  ('communications.manage', 'Manage communications', 'communication', 'Send and schedule school messages'),
  ('calendar.manage', 'Manage school calendar', 'communication', 'Create and edit school calendar events'),
  ('documents.manage', 'Manage student documents', 'students', 'Upload and manage student documents'),
  ('reports.read', 'View reports', 'reports', 'View report cards and exports'),
  ('jobs.manage', 'Manage background jobs', 'system', 'Inspect and retry background jobs'),
  ('school_settings.manage', 'Manage school settings', 'system', 'Edit school identity and policy settings')
ON CONFLICT (code) DO NOTHING;

-- 2. System roles
INSERT INTO roles (code, name, description, rank, is_system) VALUES
  ('SUPER_ADMIN', 'Super Admin', 'Full unrestricted access', 100, true),
  ('ADMIN', 'Administrator', 'Administrative access granted explicitly', 80, true),
  ('PRINCIPAL', 'Principal', 'School principal', 70, true),
  ('VICE_PRINCIPAL', 'Vice Principal', 'Deputy principal', 65, true),
  ('BURSAR', 'Bursar', 'Finance office lead', 60, true),
  ('REGISTRAR', 'Registrar', 'Records and admissions', 50, true),
  ('EXAM_OFFICER', 'Exam Officer', 'Results administration', 45, true),
  ('TEACHER', 'Teacher', 'Teaching staff', 40, true),
  ('CLASS_TEACHER', 'Class Teacher', 'Form teacher with class oversight', 40, true),
  ('STAFF', 'Staff', 'General non-teaching staff', 30, true),
  ('PARENT', 'Parent', 'Guardian portal access', 20, true),
  ('STUDENT', 'Student', 'Student portal access', 10, true)
ON CONFLICT (code) DO NOTHING;

-- 3. Role-permission defaults
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN (VALUES
  ('SUPER_ADMIN', 'roles.manage'),
  ('SUPER_ADMIN', 'users.read'),
  ('SUPER_ADMIN', 'users.manage'),
  ('SUPER_ADMIN', 'staff.read'),
  ('SUPER_ADMIN', 'staff.manage'),
  ('SUPER_ADMIN', 'students.read'),
  ('SUPER_ADMIN', 'students.manage'),
  ('SUPER_ADMIN', 'students.finances.read_all'),
  ('SUPER_ADMIN', 'academics.manage'),
  ('SUPER_ADMIN', 'enrollments.manage'),
  ('SUPER_ADMIN', 'attendance.manage'),
  ('SUPER_ADMIN', 'lesson_notes.manage'),
  ('SUPER_ADMIN', 'grading.manage'),
  ('SUPER_ADMIN', 'results.entry'),
  ('SUPER_ADMIN', 'results.submit'),
  ('SUPER_ADMIN', 'results.approve'),
  ('SUPER_ADMIN', 'fees.manage'),
  ('SUPER_ADMIN', 'invoices.generate'),
  ('SUPER_ADMIN', 'payments.manage'),
  ('SUPER_ADMIN', 'payments.verify_bank_transfer'),
  ('SUPER_ADMIN', 'school_settings.payment_details.manage'),
  ('SUPER_ADMIN', 'expenses.manage'),
  ('SUPER_ADMIN', 'expenses.approve'),
  ('SUPER_ADMIN', 'communications.manage'),
  ('SUPER_ADMIN', 'calendar.manage'),
  ('SUPER_ADMIN', 'documents.manage'),
  ('SUPER_ADMIN', 'reports.read'),
  ('SUPER_ADMIN', 'jobs.manage'),
  ('SUPER_ADMIN', 'school_settings.manage'),
  ('ADMIN', 'users.read'),
  ('ADMIN', 'staff.read'),
  ('ADMIN', 'staff.manage'),
  ('ADMIN', 'students.read'),
  ('ADMIN', 'students.manage'),
  ('ADMIN', 'academics.manage'),
  ('ADMIN', 'enrollments.manage'),
  ('ADMIN', 'attendance.manage'),
  ('ADMIN', 'communications.manage'),
  ('ADMIN', 'calendar.manage'),
  ('ADMIN', 'documents.manage'),
  ('ADMIN', 'reports.read'),
  ('ADMIN', 'jobs.manage'),
  ('PRINCIPAL', 'users.read'),
  ('PRINCIPAL', 'staff.read'),
  ('PRINCIPAL', 'students.read'),
  ('PRINCIPAL', 'students.finances.read_all'),
  ('PRINCIPAL', 'academics.manage'),
  ('PRINCIPAL', 'enrollments.manage'),
  ('PRINCIPAL', 'attendance.manage'),
  ('PRINCIPAL', 'grading.manage'),
  ('PRINCIPAL', 'results.approve'),
  ('PRINCIPAL', 'fees.manage'),
  ('PRINCIPAL', 'payments.manage'),
  ('PRINCIPAL', 'payments.verify_bank_transfer'),
  ('PRINCIPAL', 'school_settings.payment_details.manage'),
  ('PRINCIPAL', 'expenses.approve'),
  ('PRINCIPAL', 'communications.manage'),
  ('PRINCIPAL', 'calendar.manage'),
  ('PRINCIPAL', 'reports.read'),
  ('PRINCIPAL', 'school_settings.manage'),
  ('VICE_PRINCIPAL', 'users.read'),
  ('VICE_PRINCIPAL', 'staff.read'),
  ('VICE_PRINCIPAL', 'students.read'),
  ('VICE_PRINCIPAL', 'students.finances.read_all'),
  ('VICE_PRINCIPAL', 'academics.manage'),
  ('VICE_PRINCIPAL', 'enrollments.manage'),
  ('VICE_PRINCIPAL', 'attendance.manage'),
  ('VICE_PRINCIPAL', 'results.submit'),
  ('VICE_PRINCIPAL', 'fees.manage'),
  ('VICE_PRINCIPAL', 'school_settings.payment_details.manage'),
  ('VICE_PRINCIPAL', 'communications.manage'),
  ('VICE_PRINCIPAL', 'calendar.manage'),
  ('VICE_PRINCIPAL', 'reports.read'),
  ('BURSAR', 'students.read'),
  ('BURSAR', 'students.finances.read_all'),
  ('BURSAR', 'fees.manage'),
  ('BURSAR', 'invoices.generate'),
  ('BURSAR', 'payments.manage'),
  ('BURSAR', 'payments.verify_bank_transfer'),
  ('BURSAR', 'school_settings.payment_details.manage'),
  ('BURSAR', 'expenses.manage'),
  ('BURSAR', 'reports.read'),
  ('REGISTRAR', 'students.read'),
  ('REGISTRAR', 'students.manage'),
  ('REGISTRAR', 'enrollments.manage'),
  ('REGISTRAR', 'academics.manage'),
  ('EXAM_OFFICER', 'students.read'),
  ('EXAM_OFFICER', 'grading.manage'),
  ('EXAM_OFFICER', 'results.approve'),
  ('EXAM_OFFICER', 'reports.read'),
  ('TEACHER', 'students.read'),
  ('TEACHER', 'students.finances.read_assigned_class'),
  ('TEACHER', 'attendance.manage'),
  ('TEACHER', 'lesson_notes.manage'),
  ('TEACHER', 'results.entry'),
  ('TEACHER', 'results.submit'),
  ('CLASS_TEACHER', 'students.read'),
  ('CLASS_TEACHER', 'students.finances.read_assigned_class'),
  ('CLASS_TEACHER', 'attendance.manage'),
  ('CLASS_TEACHER', 'lesson_notes.manage'),
  ('CLASS_TEACHER', 'results.entry'),
  ('CLASS_TEACHER', 'results.submit'),
  ('CLASS_TEACHER', 'reports.read'),
  ('STAFF', 'students.read'),
  ('PARENT', 'reports.read'),
  ('STUDENT', 'reports.read')
) AS rp(role_code, permission_code) ON rp.role_code = r.code
JOIN permissions p ON p.code = rp.permission_code
ON CONFLICT DO NOTHING;

-- 4. School settings singleton
INSERT INTO school_settings (singleton_key, name)
SELECT 1, 'Demo School'
WHERE NOT EXISTS (SELECT 1 FROM school_settings);

-- 5. Bootstrap super admin
INSERT INTO users (email, password_hash, must_change_password, temp_password_expires_at)
SELECT 'admin@school.local',
       '$2b$12$C8DvgDVwALY5Nf7CoMM.L.nR5KnVvlOys4pbZLMruzEmvjVKdUXPm',
       true,
       now() + interval '365 days'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@school.local');

INSERT INTO user_roles (user_id, role_id, is_default)
SELECT u.id, r.id, true
FROM users u, roles r
WHERE u.email = 'admin@school.local' AND r.code = 'SUPER_ADMIN'
ON CONFLICT DO NOTHING;
