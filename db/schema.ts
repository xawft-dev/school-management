import { sql } from 'drizzle-orm';
import {
  pgTable,
  pgEnum,
  uuid,
  text,
  varchar,
  boolean,
  integer,
  bigint,
  numeric,
  timestamp,
  date,
  jsonb,
  uniqueIndex,
  index,
  primaryKey,
  unique,
  check,
  foreignKey,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

/* ------------------------------------------------------------------ */
/* Column helpers                                                      */
/* ------------------------------------------------------------------ */
const pk = () => uuid('id').defaultRandom().primaryKey();
const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).defaultNow().notNull();
const updatedAt = () =>
  timestamp('updated_at', { withTimezone: true }).defaultNow().notNull();
const ts = (name: string) => timestamp(name, { withTimezone: true });
const kobo = (name: string) => bigint(name, { mode: 'number' });

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */
export const userStatus = pgEnum('user_status', ['ACTIVE', 'DISABLED']);
export const staffType = pgEnum('staff_type', ['TEACHING', 'NON_TEACHING']);
export const staffDesignation = pgEnum('staff_designation', [
  'PRINCIPAL',
  'VICE_PRINCIPAL',
  'TEACHER',
  'HEAD_OF_DEPARTMENT',
  'BURSAR',
  'ACCOUNTANT',
  'FINANCE_OFFICER',
  'CASHIER',
  'SECRETARY',
  'REGISTRAR',
  'ADMINISTRATIVE_OFFICER',
  'ADMINISTRATOR',
  'EXAM_OFFICER',
  'ADMISSIONS_OFFICER',
  'LAB_TECHNICIAN',
  'MAINTENANCE',
  'LIBRARIAN',
  'SCHOOL_COUNSELLOR',
  'SCHOOL_NURSE',
  'IT_SUPPORT',
  'SECURITY',
  'DRIVER',
  'CLEANER',
  'OTHER',
]);
export const classLevelSection = pgEnum('class_level_section', [
  'KINDERGARTEN',
  'NURSERY',
  'PRIMARY',
  'JUNIOR_SECONDARY',
  'SENIOR_SECONDARY',
]);
export const enrollmentStatus = pgEnum('enrollment_status', [
  'PENDING_PLACEMENT',
  'ACTIVE',
  'ENDED',
]);
export const staffStatus = pgEnum('staff_status', ['ACTIVE', 'ON_LEAVE', 'RESIGNED']);
export const studentStatus = pgEnum('student_status', [
  'ACTIVE',
  'WITHDRAWN',
  'TRANSFERRED',
  'GRADUATED',
]);
export const gender = pgEnum('gender', ['MALE', 'FEMALE']);
export const termStatus = pgEnum('term_status', ['UPCOMING', 'CURRENT', 'CLOSED']);
export const enrollmentEndReason = pgEnum('enrollment_end_reason', [
  'PROMOTED',
  'REPEATED',
  'GRADUATED',
  'WITHDRAWN',
  'TRANSFERRED',
]);
export const sheetStatus = pgEnum('sheet_status', ['DRAFT', 'SUBMITTED', 'PUBLISHED']);
export const attendanceStatus = pgEnum('attendance_status', [
  'PRESENT',
  'ABSENT',
  'LATE',
  'EXCUSED',
]);
export const attendanceRegisterStatus = pgEnum('attendance_register_status', [
  'DRAFT',
  'SUBMITTED',
]);
export const classTermApprovalStatus = pgEnum('class_term_approval_status', [
  'DRAFT',
  'SUBMITTED',
  'APPROVED',
  'LOCKED',
]);
export const promotionBatchStatus = pgEnum('promotion_batch_status', [
  'DRAFT',
  'PROCESSING',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
]);
export const promotionDecisionType = pgEnum('promotion_decision_type', [
  'PROMOTED',
  'REPEATED',
  'GRADUATED',
  'WITHDRAWN',
  'TRANSFERRED',
]);
export const communicationType = pgEnum('communication_type', [
  'ALERT',
  'ANNOUNCEMENT',
  'REMINDER',
]);
export const communicationTargetType = pgEnum('communication_target_type', [
  'INDIVIDUAL',
  'CLASS',
  'ALL_GUARDIANS',
]);
export const communicationDeliveryStatus = pgEnum('communication_delivery_status', [
  'PENDING',
  'DELIVERED',
  'FAILED',
]);
export const calendarEventType = pgEnum('calendar_event_type', [
  'PUBLIC_HOLIDAY',
  'MID_TERM_BREAK',
  'SCHOOL_EVENT',
  'EXAMINATION',
  'RESUMPTION',
  'SCHOOL_CLOSURE',
  'OTHER',
]);
export const noteStatus = pgEnum('note_status', ['DRAFT', 'FINAL']);
export const traitCategory = pgEnum('trait_category', ['AFFECTIVE', 'PSYCHOMOTOR']);
export const feeStructureStatus = pgEnum('fee_structure_status', [
  'DRAFT',
  'PUBLISHED',
  'ARCHIVED',
]);
export const studentFeeSelectionStatus = pgEnum('student_fee_selection_status', [
  'SELECTED',
  'CHARGED',
  'CANCELLED',
]);
export const invoiceStatus = pgEnum('invoice_status', ['UNPAID', 'PART_PAID', 'PAID']);
export const invoiceLineType = pgEnum('invoice_line_type', [
  'FEE',
  'ARREARS',
  'CHARGE',
  'DISCOUNT',
  'SCHOLARSHIP',
  'WAIVER',
  'ADJUSTMENT',
]);
export const paymentMethod = pgEnum('payment_method', [
  'PAYSTACK',
  'CASH',
  'BANK_TRANSFER',
]);
export const paymentStatus = pgEnum('payment_status', [
  'PENDING',
  'SUCCESS',
  'FAILED',
  'PARTIALLY_REVERSED',
  'REVERSED',
]);
export const paymentReversalStatus = pgEnum('payment_reversal_status', [
  'PENDING',
  'COMPLETED',
  'FAILED',
]);
export const expensePaymentMethod = pgEnum('expense_payment_method', [
  'CASH',
  'BANK_TRANSFER',
  'CHEQUE',
  'CARD',
  'OTHER',
]);
export const expenseStatus = pgEnum('expense_status', [
  'DRAFT',
  'SUBMITTED',
  'APPROVED',
  'PAID',
  'REJECTED',
  'CANCELLED',
]);
export const requestStatus = pgEnum('request_status', ['PENDING', 'DONE', 'REJECTED']);
export const audienceType = pgEnum('audience_type', [
  'ALL_PARENTS',
  'CLASS',
  'PARENT',
]);
export const batchStatus = pgEnum('batch_status', [
  'PENDING',
  'PROCESSING',
  'PAUSED_QUOTA',
  'COMPLETED',
  'FAILED',
  'CANCELLED',
]);
export const emailStatus = pgEnum('email_status', [
  'PENDING',
  'SENDING',
  'SENT',
  'FAILED',
  'CANCELLED',
  'SKIPPED',
]);
export const emailPriority = pgEnum('email_priority', ['HIGH', 'BULK']);
export const jobStatus = pgEnum('job_status', ['PENDING', 'RUNNING', 'DONE', 'FAILED']);
export const invoiceGenerationBatchStatus = pgEnum('invoice_generation_batch_status', [
  'PENDING',
  'PROCESSING',
  'COMPLETED',
  'COMPLETED_WITH_ERRORS',
  'FAILED',
  'CANCELLED',
]);
export const invoiceGenerationItemStatus = pgEnum('invoice_generation_item_status', [
  'CREATED',
  'SKIPPED_EXISTING',
  'FAILED',
]);

/* ================================================================== */
/* 1. AUTHENTICATION AND AUTHORIZATION                                */
/* ================================================================== */

export const users = pgTable(
  'users',
  {
    id: pk(),
    status: userStatus('status').default('ACTIVE').notNull(),
    email: varchar('email', { length: 255 }),
    phone: varchar('phone', { length: 32 }),
    regNo: varchar('reg_no', { length: 32 }),
    passwordHash: text('password_hash').notNull(),
    mustChangePassword: boolean('must_change_password').default(true).notNull(),
    tempPasswordExpiresAt: ts('temp_password_expires_at'),
    passwordChangedAt: ts('password_changed_at'),
    failedAttempts: integer('failed_attempts').default(0).notNull(),
    lockedUntil: ts('locked_until'),
    lastLoginAt: ts('last_login_at'),
    totpSecret: text('totp_secret'),
    totpEnabled: boolean('totp_enabled').default(false).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    emailUnique: uniqueIndex('users_email_unique').on(t.email),
    phoneUnique: uniqueIndex('users_phone_unique').on(t.phone),
    regNoUnique: uniqueIndex('users_reg_no_unique').on(t.regNo),
  }),
);

export const roles = pgTable(
  'roles',
  {
    id: pk(),
    code: varchar('code', { length: 50 }).notNull(),
    name: varchar('name', { length: 80 }).notNull(),
    description: text('description'),
    rank: integer('rank').default(0).notNull(),
    isSystem: boolean('is_system').default(false).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    codeUnique: uniqueIndex('roles_code_unique').on(t.code),
    rankNonNegative: check('roles_rank_nonnegative_check', sql`${t.rank} >= 0`),
  }),
);

export const permissions = pgTable(
  'permissions',
  {
    id: pk(),
    code: varchar('code', { length: 100 }).notNull(),
    name: varchar('name', { length: 100 }).notNull(),
    module: varchar('module', { length: 50 }).notNull(),
    description: text('description'),
  },
  (t) => ({
    codeUnique: uniqueIndex('permissions_code_unique').on(t.code),
    moduleIdx: index('permissions_module_idx').on(t.module),
  }),
);

export const userRoles = pgTable(
  'user_roles',
  {
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    roleId: uuid('role_id').notNull().references(() => roles.id, { onDelete: 'restrict' }),
    isDefault: boolean('is_default').default(false).notNull(),
    assignedBy: uuid('assigned_by').references(() => users.id, { onDelete: 'set null' }),
    assignedAt: createdAt(),
    expiresAt: ts('expires_at'),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.userId, t.roleId] }),
    roleIdx: index('user_roles_role_idx').on(t.roleId),
    oneDefaultPerUser: uniqueIndex('user_roles_one_default_per_user')
      .on(t.userId)
      .where(sql`${t.isDefault} = true`),
  }),
);

export const SCHOOL_FINANCE_PERMISSION_CODES = [
  'students.finances.read_assigned_class',
  'students.finances.read_all',
  'payments.manage',
  'payments.verify_bank_transfer',
  'fee_structures.manage',
  'school_settings.payment_details.manage',
] as const;

export const SCHOOL_FINANCE_ROLE_PERMISSION_DEFAULTS = {
  CLASS_TEACHER: ['students.finances.read_assigned_class'],
  TEACHER: ['students.finances.read_assigned_class'],
  PRINCIPAL: [
    'students.finances.read_all',
    'payments.manage',
    'payments.verify_bank_transfer',
    'fee_structures.manage',
    'school_settings.payment_details.manage',
  ],
  VICE_PRINCIPAL: [
    'students.finances.read_all',
    'fee_structures.manage',
    'school_settings.payment_details.manage',
  ],
  BURSAR: [
    'students.finances.read_all',
    'payments.manage',
    'payments.verify_bank_transfer',
    'fee_structures.manage',
    'school_settings.payment_details.manage',
  ],
  ADMIN: [],
} as const;

export const rolePermissions = pgTable(
  'role_permissions',
  {
    roleId: uuid('role_id').notNull().references(() => roles.id, { onDelete: 'cascade' }),
    permissionId: uuid('permission_id').notNull().references(() => permissions.id, {
      onDelete: 'cascade',
    }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.roleId, t.permissionId] }),
    permissionIdx: index('role_permissions_permission_idx').on(t.permissionId),
  }),
);

export const authSessions = pgTable(
  'auth_sessions',
  {
    id: pk(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    familyId: uuid('family_id').notNull(),
    refreshTokenHash: text('refresh_token_hash').notNull(),
    userAgent: text('user_agent'),
    ip: varchar('ip', { length: 64 }),
    createdAt: createdAt(),
    lastUsedAt: ts('last_used_at'),
    expiresAt: ts('expires_at').notNull(),
    absoluteExpiresAt: ts('absolute_expires_at').notNull(),
    rotatedAt: ts('rotated_at'),
    replacedById: uuid('replaced_by_id'),
    revokedAt: ts('revoked_at'),
    revokedReason: text('revoked_reason'),
  },
  (t) => ({
    tokenUnique: uniqueIndex('auth_sessions_token_unique').on(t.refreshTokenHash),
    userIdx: index('auth_sessions_user_idx').on(t.userId),
    familyIdx: index('auth_sessions_family_idx').on(t.familyId),
  }),
);

export const passwordRequests = pgTable(
  'password_requests',
  {
    id: pk(),
    parentUserId: uuid('parent_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    submittedIdentifier: text('submitted_identifier').notNull(),
    childRegNo: varchar('child_reg_no', { length: 32 }),
    status: requestStatus('status').default('PENDING').notNull(),
    requestedAt: timestamp('requested_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    ip: varchar('ip', { length: 64 }),
    handledBy: uuid('handled_by').references(() => users.id, { onDelete: 'set null' }),
    handledAt: ts('handled_at'),
    note: text('note'),
  },
  (t) => ({
    statusIdx: index('password_requests_status_idx').on(t.status, t.requestedAt),
  }),
);

export const loginAttempts = pgTable(
  'login_attempts',
  {
    id: pk(),
    identifier: text('identifier').notNull(),
    ip: varchar('ip', { length: 64 }),
    success: boolean('success').notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    byIdentifier: index('login_attempts_identifier_idx').on(t.identifier, t.createdAt),
    byIp: index('login_attempts_ip_idx').on(t.ip, t.createdAt),
  }),
);

export const auditLog = pgTable(
  'audit_log',
  {
    id: pk(),
    actorId: uuid('actor_id').references(() => users.id, { onDelete: 'set null' }),
    action: text('action').notNull(),
    entityType: text('entity_type'),
    entityId: text('entity_id'),
    oldValue: jsonb('old_value'),
    newValue: jsonb('new_value'),
    ip: varchar('ip', { length: 64 }),
    createdAt: createdAt(),
  },
  (t) => ({
    entityIdx: index('audit_entity_idx').on(t.entityType, t.entityId),
    actorIdx: index('audit_actor_idx').on(t.actorId, t.createdAt),
    actionIdx: index('audit_action_idx').on(t.action, t.createdAt),
  }),
);

/* ================================================================== */
/* 2. SETTINGS AND COUNTERS                                            */
/* ================================================================== */

export const schoolSettings = pgTable(
  'school_settings',
  {
    id: pk(),
    singletonKey: integer('singleton_key').default(1).notNull(),
    name: text('name').notNull(),
    motto: text('motto'),
    address: text('address'),
    phone: varchar('phone', { length: 32 }),
    email: varchar('email', { length: 255 }),
    logoKey: text('logo_key'),
    principalName: text('principal_name'),
    principalSignatureKey: text('principal_signature_key'),
    stampKey: text('stamp_key'),
    reportFooter: text('report_footer'),
    privacyNotice: text('privacy_notice'),
    holdResultsForFees: boolean('hold_results_for_fees').default(false).notNull(),
    studentsSeeFees: boolean('students_see_fees').default(true).notNull(),
    allowInstalments: boolean('allow_instalments').default(true).notNull(),
    allowOnlinePayments: boolean('allow_online_payments').default(false).notNull(),
    feeBankName: varchar('fee_bank_name', { length: 100 }),
    feeAccountName: varchar('fee_account_name', { length: 160 }),
    feeAccountNumber: varchar('fee_account_number', { length: 30 }),
    feeBankInstructions: text('fee_bank_instructions'),
    paymentWhatsAppNumber: varchar('payment_whatsapp_number', { length: 20 }),
    defaultPromotionThreshold: numeric('default_promotion_threshold', {
      precision: 5,
      scale: 2,
    })
      .default('45.00')
      .notNull(),
    absenceEmailEnabled: boolean('absence_email_enabled').default(false).notNull(),
    dailyBulkEmailCap: integer('daily_bulk_email_cap').default(250).notNull(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    onlyOneSettingsRow: uniqueIndex('school_settings_singleton_unique').on(t.singletonKey),
    singletonValue: check('school_settings_singleton_check', sql`${t.singletonKey} = 1`),
    promotionThresholdRange: check(
      'school_settings_promotion_threshold_range_check',
      sql`${t.defaultPromotionThreshold} >= 0 AND ${t.defaultPromotionThreshold} <= 100`,
    ),
  }),
);

export const counters = pgTable('counters', {
  key: text('key').primaryKey(),
  value: integer('value').default(0).notNull(),
});

/* ================================================================== */
/* 3. PEOPLE                                                           */
/* ================================================================== */

export const departments = pgTable(
  'departments',
  {
    id: pk(),
    name: varchar('name', { length: 80 }).notNull(),
    code: varchar('code', { length: 20 }),
    description: text('description'),
    isActive: boolean('is_active').default(true).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    nameUnique: uniqueIndex('departments_name_unique').on(t.name),
    codeUnique: uniqueIndex('departments_code_unique').on(t.code),
  }),
);

export const staff = pgTable(
  'staff',
  {
    id: pk(),
    userId: uuid('user_id').references(() => users.id),
    staffNo: varchar('staff_no', { length: 30 }),
    type: staffType('type').notNull(),
    designation: staffDesignation('designation').notNull(),
    jobTitle: text('job_title'),
    departmentId: uuid('department_id').references(() => departments.id),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    phone: varchar('phone', { length: 32 }),
    email: varchar('email', { length: 255 }),
    photoKey: text('photo_key'),
    dateJoined: date('date_joined'),
    status: staffStatus('status').default('ACTIVE').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    userUnique: uniqueIndex('staff_user_unique').on(t.userId),
    staffNoUnique: uniqueIndex('staff_staff_no_unique').on(t.staffNo),
    typeIdx: index('staff_type_idx').on(t.type, t.status),
    designationIdx: index('staff_designation_idx').on(t.designation, t.status),
    departmentIdx: index('staff_department_idx').on(t.departmentId),
    oneActiveHodPerDepartment: uniqueIndex('staff_one_active_hod_per_department')
      .on(t.departmentId)
      .where(
        sql`${t.departmentId} IS NOT NULL AND ${t.designation} = 'HEAD_OF_DEPARTMENT' AND ${t.status} = 'ACTIVE'`,
      ),
    oneActivePrincipal: uniqueIndex('staff_one_active_principal')
      .on(t.designation)
      .where(sql`${t.designation} = 'PRINCIPAL' AND ${t.status} = 'ACTIVE'`),
    hodMustHaveDepartment: check(
      'staff_hod_department_required_check',
      sql`${t.designation} <> 'HEAD_OF_DEPARTMENT' OR ${t.departmentId} IS NOT NULL`,
    ),
  }),
);

export const parents = pgTable(
  'parents',
  {
    id: pk(),
    userId: uuid('user_id').references(() => users.id),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    phone: varchar('phone', { length: 32 }),
    email: varchar('email', { length: 255 }),
    emailInvalid: boolean('email_invalid').default(false).notNull(),
    address: text('address'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({ userUnique: uniqueIndex('parents_user_unique').on(t.userId) }),
);

export const students = pgTable(
  'students',
  {
    id: pk(),
    userId: uuid('user_id').notNull().references(() => users.id),
    regNo: varchar('reg_no', { length: 32 }).notNull(),
    firstName: text('first_name').notNull(),
    lastName: text('last_name').notNull(),
    otherNames: text('other_names'),
    gender: gender('gender'),
    dateOfBirth: date('date_of_birth'),
    photoKey: text('photo_key'),
    previousSchool: text('previous_school'),
    medicalNotes: text('medical_notes'),
    status: studentStatus('status').default('ACTIVE').notNull(),
    admittedAt: date('admitted_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    userUnique: uniqueIndex('students_user_unique').on(t.userId),
    regNoUnique: uniqueIndex('students_reg_no_unique').on(t.regNo),
    nameIdx: index('students_name_idx').on(t.lastName, t.firstName),
    statusIdx: index('students_status_idx').on(t.status),
  }),
);

export const studentGuardians = pgTable(
  'student_guardians',
  {
    studentId: uuid('student_id').notNull().references(() => students.id),
    parentId: uuid('parent_id').notNull().references(() => parents.id),
    relationship: text('relationship'),
    isPrimary: boolean('is_primary').default(false).notNull(),
    isEmergencyContact: boolean('is_emergency_contact').default(false).notNull(),
    canReceiveResults: boolean('can_receive_results').default(true).notNull(),
    canReceiveNotifications: boolean('can_receive_notifications').default(true).notNull(),
    canPickupStudent: boolean('can_pickup_student').default(false).notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.studentId, t.parentId] }),
    parentIdx: index('student_guardians_parent_idx').on(t.parentId),
    onePrimaryGuardianPerStudent: uniqueIndex('student_guardians_one_primary_per_student')
      .on(t.studentId)
      .where(sql`${t.isPrimary} = true`),
  }),
);

export const studentDocuments = pgTable(
  'student_documents',
  {
    id: pk(),
    studentId: uuid('student_id').notNull().references(() => students.id),
    documentType: varchar('document_type', { length: 40 }).notNull(),
    title: text('title').notNull(),
    fileKey: text('file_key').notNull(),
    contentType: varchar('content_type', { length: 100 }),
    sizeBytes: integer('size_bytes'),
    uploadedBy: uuid('uploaded_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => ({
    studentIdx: index('student_documents_student_idx').on(t.studentId, t.createdAt),
    fileKeyUnique: uniqueIndex('student_documents_file_key_unique').on(t.fileKey),
    sizeNonNegative: check(
      'student_documents_size_check',
      sql`${t.sizeBytes} IS NULL OR ${t.sizeBytes} >= 0`,
    ),
  }),
);

/* ================================================================== */
/* 4. ACADEMIC STRUCTURE                                               */
/* ================================================================== */

export const academicSessions = pgTable(
  'academic_sessions',
  {
    id: pk(),
    name: varchar('name', { length: 20 }).notNull(),
    startDate: date('start_date'),
    endDate: date('end_date'),
    isCurrent: boolean('is_current').default(false).notNull(),
  },
  (t) => ({
    nameUnique: uniqueIndex('academic_sessions_name_unique').on(t.name),
    oneCurrent: uniqueIndex('academic_sessions_one_current')
      .on(t.isCurrent)
      .where(sql`${t.isCurrent} = true`),
    validDateRange: check(
      'academic_sessions_date_range_check',
      sql`${t.startDate} IS NULL OR ${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`,
    ),
  }),
);

export const terms = pgTable(
  'terms',
  {
    id: pk(),
    sessionId: uuid('session_id').notNull().references(() => academicSessions.id),
    number: integer('number').notNull(),
    name: varchar('name', { length: 30 }).notNull(),
    startDate: date('start_date'),
    endDate: date('end_date'),
    nextTermBegins: date('next_term_begins'),
    status: termStatus('status').default('UPCOMING').notNull(),
    closedAt: ts('closed_at'),
  },
  (t) => ({
    sessionNumberUnique: uniqueIndex('terms_session_number_unique').on(t.sessionId, t.number),
    oneCurrent: uniqueIndex('terms_one_current')
      .on(t.status)
      .where(sql`${t.status} = 'CURRENT'`),
    validDateRange: check(
      'terms_date_range_check',
      sql`${t.startDate} IS NULL OR ${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`,
    ),
  }),
);

export const classLevels = pgTable(
  'class_levels',
  {
    id: pk(),
    name: varchar('name', { length: 50 }).notNull(),
    section: classLevelSection('section').notNull(),
    rank: integer('rank').notNull(),
    nextClassLevelId: uuid('next_class_level_id').references((): AnyPgColumn => classLevels.id, {
      onDelete: 'restrict',
    }),
  },
  (t) => ({
    nameUnique: uniqueIndex('class_levels_name_unique').on(t.name),
    rankUnique: uniqueIndex('class_levels_rank_unique').on(t.rank),
    nextLevelIdx: index('class_levels_next_level_idx').on(t.nextClassLevelId),
    noSelfPromotion: check(
      'class_levels_no_self_promotion_check',
      sql`${t.nextClassLevelId} IS NULL OR ${t.nextClassLevelId} <> ${t.id}`,
    ),
  }),
);

export const subjects = pgTable(
  'subjects',
  {
    id: pk(),
    name: varchar('name', { length: 80 }).notNull(),
    code: varchar('code', { length: 20 }),
    departmentId: uuid('department_id').references(() => departments.id),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (t) => ({
    nameUnique: uniqueIndex('subjects_name_unique').on(t.name),
    departmentIdx: index('subjects_department_idx').on(t.departmentId),
  }),
);

export const levelSubjects = pgTable(
  'level_subjects',
  {
    levelId: uuid('level_id').notNull().references(() => classLevels.id),
    subjectId: uuid('subject_id').notNull().references(() => subjects.id),
    isCompulsory: boolean('is_compulsory').default(true).notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.levelId, t.subjectId] }) }),
);

export const classes = pgTable(
  'classes',
  {
    id: pk(),
    sessionId: uuid('session_id').notNull().references(() => academicSessions.id),
    levelId: uuid('level_id').notNull().references(() => classLevels.id),
    arm: varchar('arm', { length: 20 }).default('A').notNull(),
    capacity: integer('capacity'),
    isArchived: boolean('is_archived').default(false).notNull(),
  },
  (t) => ({
    classUnique: uniqueIndex('classes_unique').on(t.sessionId, t.levelId, t.arm),
    idSessionLevelUnique: unique('classes_id_session_level_unique').on(
      t.id,
      t.sessionId,
      t.levelId,
    ),
    idSessionUnique: unique('classes_id_session_unique').on(t.id, t.sessionId),
    levelSessionIdx: index('classes_level_session_idx').on(t.levelId, t.sessionId),
  }),
);

export const classSubjectTeachers = pgTable(
  'class_subject_teachers',
  {
    id: pk(),
    classId: uuid('class_id').notNull().references(() => classes.id),
    subjectId: uuid('subject_id').notNull().references(() => subjects.id),
    staffId: uuid('staff_id').notNull().references(() => staff.id),
    assignedBy: uuid('assigned_by').references(() => users.id, { onDelete: 'set null' }),
    startDate: date('start_date').defaultNow().notNull(),
    endDate: date('end_date'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    oneActiveTeacherPerSubject: uniqueIndex('class_subject_teachers_active_unique')
      .on(t.classId, t.subjectId)
      .where(sql`${t.endDate} IS NULL`),
    staffIdx: index('class_subject_teachers_staff_idx').on(t.staffId, t.endDate),
    classIdx: index('class_subject_teachers_class_idx').on(t.classId, t.subjectId),
    idClassSubjectUnique: unique('class_subject_teachers_id_class_subject_unique').on(
      t.id,
      t.classId,
      t.subjectId,
    ),
    validDates: check(
      'class_subject_teachers_dates_check',
      sql`${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`,
    ),
  }),
);

export const classTeacherAssignments = pgTable(
  'class_teacher_assignments',
  {
    id: pk(),
    classId: uuid('class_id').notNull().references(() => classes.id),
    staffId: uuid('staff_id').notNull().references(() => staff.id),
    sessionId: uuid('session_id').notNull().references(() => academicSessions.id),
    assignedBy: uuid('assigned_by').references(() => users.id, { onDelete: 'set null' }),
    startDate: date('start_date').defaultNow().notNull(),
    endDate: date('end_date'),
    isPrimary: boolean('is_primary').default(false).notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    oneActivePrimary: uniqueIndex('class_teacher_assignments_one_primary')
      .on(t.classId)
      .where(sql`${t.endDate} IS NULL AND ${t.isPrimary} = true`),
    oneActiveClassPerTeacher: uniqueIndex('class_teacher_assignments_one_active_class_per_teacher')
      .on(t.staffId)
      .where(sql`${t.endDate} IS NULL`),
    staffIdx: index('class_teacher_assignments_staff_idx').on(t.staffId, t.endDate),
    sessionIdx: index('class_teacher_assignments_session_idx').on(t.sessionId, t.classId),
    classSessionFk: foreignKey({
      columns: [t.classId, t.sessionId],
      foreignColumns: [classes.id, classes.sessionId],
      name: 'class_teacher_assignments_class_session_fk',
    }),
    validDates: check(
      'class_teacher_assignments_dates_check',
      sql`${t.endDate} IS NULL OR ${t.endDate} >= ${t.startDate}`,
    ),
  }),
);

export const enrollments = pgTable(
  'enrollments',
  {
    id: pk(),
    studentId: uuid('student_id').notNull().references(() => students.id),
    classLevelId: uuid('class_level_id').notNull().references(() => classLevels.id),
    classId: uuid('class_id').references(() => classes.id),
    sessionId: uuid('session_id').notNull().references(() => academicSessions.id),
    status: enrollmentStatus('status').default('PENDING_PLACEMENT').notNull(),
    startedAt: date('started_at').defaultNow().notNull(),
    endedAt: date('ended_at'),
    endReason: enrollmentEndReason('end_reason'),
    createdAt: createdAt(),
  },
  (t) => ({
    oneEnrollmentPerSession: uniqueIndex('enrollments_student_session_unique').on(
      t.studentId,
      t.sessionId,
    ),
    classIdx: index('enrollments_class_idx').on(t.classId),
    classLevelSessionIdx: index('enrollments_class_level_session_idx').on(
      t.classLevelId,
      t.sessionId,
      t.status,
    ),
    studentIdx: index('enrollments_student_idx').on(t.studentId),
    validClassPlacement: foreignKey({
      columns: [t.classId, t.sessionId, t.classLevelId],
      foreignColumns: [classes.id, classes.sessionId, classes.levelId],
      name: 'enrollments_class_session_level_fk',
    }),
    validLifecycle: check(
      'enrollments_lifecycle_check',
      sql`(
        (${t.endedAt} IS NULL AND ${t.endReason} IS NULL AND ${t.status} <> 'ENDED')
        OR
        (${t.endedAt} IS NOT NULL AND ${t.endReason} IS NOT NULL AND ${t.status} = 'ENDED')
      )`,
    ),
    placementMatchesStatus: check(
      'enrollments_placement_status_check',
      sql`(
        (${t.status} = 'PENDING_PLACEMENT' AND ${t.classId} IS NULL)
        OR
        (${t.status} = 'ACTIVE' AND ${t.classId} IS NOT NULL)
        OR
        (${t.status} = 'ENDED')
      )`,
    ),
  }),
);

export const enrollmentClassHistory = pgTable(
  'enrollment_class_history',
  {
    id: pk(),
    enrollmentId: uuid('enrollment_id')
      .notNull()
      .references(() => enrollments.id, { onDelete: 'restrict' }),
    fromClassId: uuid('from_class_id').references(() => classes.id),
    toClassId: uuid('to_class_id').notNull().references(() => classes.id),
    effectiveFromTermId: uuid('effective_from_term_id').references(() => terms.id),
    reason: text('reason'),
    changedBy: uuid('changed_by').references(() => users.id, { onDelete: 'set null' }),
    changedAt: timestamp('changed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    enrollmentIdx: index('enrollment_class_history_enrollment_idx').on(
      t.enrollmentId,
      t.changedAt,
    ),
    toClassIdx: index('enrollment_class_history_to_class_idx').on(t.toClassId),
    distinctClasses: check(
      'enrollment_class_history_distinct_check',
      sql`${t.fromClassId} IS NULL OR ${t.fromClassId} <> ${t.toClassId}`,
    ),
  }),
);

export const studentSubjects = pgTable(
  'student_subjects',
  {
    enrollmentId: uuid('enrollment_id')
      .notNull()
      .references(() => enrollments.id, { onDelete: 'cascade' }),
    subjectId: uuid('subject_id').notNull().references(() => subjects.id),
  },
  (t) => ({ pk: primaryKey({ columns: [t.enrollmentId, t.subjectId] }) }),
);

/* ================================================================== */
/* 5. GRADING                                                          */
/* ================================================================== */

export const gradingSchemes = pgTable(
  'grading_schemes',
  {
    id: pk(),
    name: text('name').notNull(),
    section: classLevelSection('section'),
    passMark: integer('pass_mark').default(40).notNull(),
    isDefault: boolean('is_default').default(false).notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    passMarkRange: check(
      'grading_schemes_pass_mark_range_check',
      sql`${t.passMark} BETWEEN 0 AND 100`,
    ),
  }),
);

export const assessmentComponents = pgTable(
  'assessment_components',
  {
    id: pk(),
    schemeId: uuid('scheme_id')
      .notNull()
      .references(() => gradingSchemes.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 40 }).notNull(),
    maxScore: integer('max_score').notNull(),
    position: integer('position').default(0).notNull(),
  },
  (t) => ({
    unique: uniqueIndex('assessment_components_unique').on(t.schemeId, t.name),
    maxScorePositive: check(
      'assessment_components_max_score_positive_check',
      sql`${t.maxScore} > 0`,
    ),
  }),
);

export const gradeBoundaries = pgTable(
  'grade_boundaries',
  {
    id: pk(),
    schemeId: uuid('scheme_id')
      .notNull()
      .references(() => gradingSchemes.id, { onDelete: 'cascade' }),
    grade: varchar('grade', { length: 4 }).notNull(),
    minScore: integer('min_score').notNull(),
    maxScore: integer('max_score').notNull(),
    remark: text('remark'),
  },
  (t) => ({
    unique: uniqueIndex('grade_boundaries_unique').on(t.schemeId, t.grade),
    validRange: check(
      'grade_boundaries_valid_range_check',
      sql`${t.minScore} >= 0 AND ${t.maxScore} <= 100 AND ${t.minScore} <= ${t.maxScore}`,
    ),
  }),
);

export const behaviourTraits = pgTable(
  'behaviour_traits',
  {
    id: pk(),
    name: varchar('name', { length: 60 }).notNull(),
    category: traitCategory('category').notNull(),
    position: integer('position').default(0).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (t) => ({ nameUnique: uniqueIndex('behaviour_traits_name_unique').on(t.name) }),
);

/* ================================================================== */
/* 6. RESULTS                                                          */
/* ================================================================== */

export const resultSheets = pgTable(
  'result_sheets',
  {
    id: pk(),
    termId: uuid('term_id').notNull().references(() => terms.id),
    classId: uuid('class_id').notNull().references(() => classes.id),
    subjectId: uuid('subject_id').notNull().references(() => subjects.id),
    classSubjectTeacherId: uuid('class_subject_teacher_id')
      .notNull()
      .references(() => classSubjectTeachers.id),
    schemeId: uuid('scheme_id').notNull().references(() => gradingSchemes.id),
    status: sheetStatus('status').default('DRAFT').notNull(),
    returnedNote: text('returned_note'),
    submittedAt: ts('submitted_at'),
    publishedAt: ts('published_at'),
    publishedBy: uuid('published_by').references(() => users.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    unique: uniqueIndex('result_sheets_unique').on(t.termId, t.classId, t.subjectId),
    statusIdx: index('result_sheets_status_idx').on(t.status),
    assignmentMatchesSheet: foreignKey({
      columns: [t.classSubjectTeacherId, t.classId, t.subjectId],
      foreignColumns: [
        classSubjectTeachers.id,
        classSubjectTeachers.classId,
        classSubjectTeachers.subjectId,
      ],
      name: 'result_sheets_assignment_matches_class_subject_fk',
    }),
    publicationFields: check(
      'result_sheets_publication_fields_check',
      sql`(
        (${t.status} = 'DRAFT')
        OR
        (${t.status} = 'SUBMITTED' AND ${t.submittedAt} IS NOT NULL)
        OR
        (${t.status} = 'PUBLISHED' AND ${t.submittedAt} IS NOT NULL AND ${t.publishedAt} IS NOT NULL AND ${t.publishedBy} IS NOT NULL)
      )`,
    ),
  }),
);

export const resultEntries = pgTable(
  'result_entries',
  {
    id: pk(),
    sheetId: uuid('sheet_id').notNull().references(() => resultSheets.id, {
      onDelete: 'cascade',
    }),
    enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id),
    componentId: uuid('component_id').notNull().references(() => assessmentComponents.id),
    score: numeric('score', { precision: 6, scale: 2 }),
    isAbsent: boolean('is_absent').default(false).notNull(),
    enteredBy: uuid('entered_by').references(() => users.id, { onDelete: 'set null' }),
    updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
    enteredAt: ts('entered_at'),
    updatedAt: updatedAt(),
  },
  (t) => ({
    unique: uniqueIndex('result_entries_unique').on(t.sheetId, t.enrollmentId, t.componentId),
    enrollmentIdx: index('result_entries_enrollment_idx').on(t.enrollmentId),
    validScoreState: check(
      'result_entries_score_state_check',
      sql`(
        (${t.score} IS NULL OR ${t.score} >= 0)
        AND
        (${t.isAbsent} = false OR ${t.score} IS NULL)
      )`,
    ),
  }),
);

export const resultSummaries = pgTable(
  'result_summaries',
  {
    id: pk(),
    sheetId: uuid('sheet_id').notNull().references(() => resultSheets.id, {
      onDelete: 'cascade',
    }),
    enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id),
    total: numeric('total', { precision: 6, scale: 2 }),
    grade: varchar('grade', { length: 4 }),
    remark: text('remark'),
    subjectPosition: integer('subject_position'),
    classAverage: numeric('class_average', { precision: 6, scale: 2 }),
  },
  (t) => ({
    unique: uniqueIndex('result_summaries_unique').on(t.sheetId, t.enrollmentId),
    enrollmentIdx: index('result_summaries_enrollment_idx').on(t.enrollmentId),
    totalNonNegative: check(
      'result_summaries_total_nonnegative_check',
      sql`${t.total} IS NULL OR ${t.total} >= 0`,
    ),
  }),
);

export const termReports = pgTable(
  'term_reports',
  {
    id: pk(),
    termId: uuid('term_id').notNull().references(() => terms.id),
    enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id),
    totalScore: numeric('total_score', { precision: 8, scale: 2 }),
    average: numeric('average', { precision: 6, scale: 2 }),
    position: integer('position'),
    classSize: integer('class_size'),
    formTeacherComment: text('form_teacher_comment'),
    principalComment: text('principal_comment'),
    daysPresent: integer('days_present'),
    daysAbsent: integer('days_absent'),
    commentsDoneAt: ts('comments_done_at'),
    publishedAt: ts('published_at'),
  },
  (t) => ({
    unique: uniqueIndex('term_reports_unique').on(t.termId, t.enrollmentId),
    averageRange: check(
      'term_reports_average_range_check',
      sql`${t.average} IS NULL OR (${t.average} >= 0 AND ${t.average} <= 100)`,
    ),
  }),
);

export const classTermResultApprovals = pgTable(
  'class_term_result_approvals',
  {
    id: pk(),
    classId: uuid('class_id').notNull().references(() => classes.id),
    termId: uuid('term_id').notNull().references(() => terms.id),
    status: classTermApprovalStatus('status').default('DRAFT').notNull(),
    submittedBy: uuid('submitted_by').references(() => users.id, { onDelete: 'set null' }),
    submittedAt: ts('submitted_at'),
    approvedBy: uuid('approved_by').references(() => users.id, { onDelete: 'set null' }),
    approvedAt: ts('approved_at'),
    lockedAt: ts('locked_at'),
    returnedBy: uuid('returned_by').references(() => users.id, { onDelete: 'set null' }),
    returnedAt: ts('returned_at'),
    returnNote: text('return_note'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    classTermUnique: uniqueIndex('class_term_result_approvals_unique').on(t.classId, t.termId),
    statusIdx: index('class_term_result_approvals_status_idx').on(t.status),
    approvalFields: check(
      'class_term_result_approvals_fields_check',
      sql`(
        (${t.status} = 'DRAFT')
        OR
        (${t.status} = 'SUBMITTED' AND ${t.submittedAt} IS NOT NULL)
        OR
        (${t.status} = 'APPROVED' AND ${t.submittedAt} IS NOT NULL AND ${t.approvedAt} IS NOT NULL AND ${t.approvedBy} IS NOT NULL)
        OR
        (${t.status} = 'LOCKED' AND ${t.submittedAt} IS NOT NULL AND ${t.approvedAt} IS NOT NULL AND ${t.approvedBy} IS NOT NULL AND ${t.lockedAt} IS NOT NULL)
      )`,
    ),
  }),
);

export const studentSessionSummaries = pgTable(
  'student_session_summaries',
  {
    id: pk(),
    enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id),
    throughTermId: uuid('through_term_id').notNull().references(() => terms.id),
    average: numeric('average', { precision: 8, scale: 4 }).notNull(),
    position: integer('position').notNull(),
    classSize: integer('class_size').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    enrollmentTermUnique: uniqueIndex('student_session_summaries_unique').on(
      t.enrollmentId,
      t.throughTermId,
    ),
    termRankIdx: index('student_session_summaries_term_rank_idx').on(
      t.throughTermId,
      t.position,
    ),
    validSummary: check(
      'student_session_summaries_valid_check',
      sql`${t.average} >= 0 AND ${t.average} <= 100 AND ${t.position} >= 1 AND ${t.classSize} >= 1`,
    ),
  }),
);

export const behaviourRatings = pgTable(
  'behaviour_ratings',
  {
    termReportId: uuid('term_report_id')
      .notNull()
      .references(() => termReports.id, { onDelete: 'cascade' }),
    traitId: uuid('trait_id').notNull().references(() => behaviourTraits.id),
    rating: integer('rating').notNull(),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.termReportId, t.traitId] }),
    ratingRange: check('behaviour_ratings_range_check', sql`${t.rating} BETWEEN 1 AND 5`),
  }),
);

export const resultUnlockRequests = pgTable('result_unlock_requests', {
  id: pk(),
  sheetId: uuid('sheet_id').notNull().references(() => resultSheets.id),
  requestedBy: uuid('requested_by').notNull().references(() => users.id),
  reason: text('reason').notNull(),
  status: requestStatus('status').default('PENDING').notNull(),
  handledBy: uuid('handled_by').references(() => users.id),
  handledAt: ts('handled_at'),
  note: text('note'),
  createdAt: createdAt(),
});

/* ================================================================== */
/* 7. ATTENDANCE AND LESSON NOTES                                      */
/* ================================================================== */

export const attendanceSessions = pgTable(
  'attendance_sessions',
  {
    id: pk(),
    classId: uuid('class_id').notNull().references(() => classes.id),
    termId: uuid('term_id').notNull().references(() => terms.id),
    date: date('date').notNull(),
    markedBy: uuid('marked_by').references(() => users.id, { onDelete: 'set null' }),
    status: attendanceRegisterStatus('status').default('DRAFT').notNull(),
    submittedAt: ts('submitted_at'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    classDateUnique: uniqueIndex('attendance_sessions_class_date_unique').on(t.classId, t.date),
    termDateIdx: index('attendance_sessions_term_date_idx').on(t.termId, t.date),
  }),
);

export const attendanceEntries = pgTable(
  'attendance_entries',
  {
    id: pk(),
    attendanceSessionId: uuid('attendance_session_id')
      .notNull()
      .references(() => attendanceSessions.id, { onDelete: 'cascade' }),
    enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id),
    status: attendanceStatus('status').notNull(),
    reason: text('reason'),
    remarks: text('remarks'),
    updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    sessionEnrollmentUnique: uniqueIndex('attendance_entries_session_enrollment_unique').on(
      t.attendanceSessionId,
      t.enrollmentId,
    ),
    enrollmentIdx: index('attendance_entries_enrollment_idx').on(t.enrollmentId),
  }),
);

export const lessonNotes = pgTable(
  'lesson_notes',
  {
    id: pk(),
    classSubjectTeacherId: uuid('class_subject_teacher_id')
      .notNull()
      .references(() => classSubjectTeachers.id),
    classId: uuid('class_id').notNull().references(() => classes.id),
    subjectId: uuid('subject_id').notNull().references(() => subjects.id),
    termId: uuid('term_id').notNull().references(() => terms.id),
    weekNumber: integer('week_number').notNull(),
    topic: text('topic').notNull(),
    objectives: jsonb('objectives').$type<string[]>().default([]).notNull(),
    content: text('content'),
    behaviouralOutcome: text('behavioural_outcome'),
    attachmentKeys: jsonb('attachment_keys').$type<string[]>().default([]).notNull(),
    status: noteStatus('status').default('DRAFT').notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    assignmentMatchesLesson: foreignKey({
      columns: [t.classSubjectTeacherId, t.classId, t.subjectId],
      foreignColumns: [
        classSubjectTeachers.id,
        classSubjectTeachers.classId,
        classSubjectTeachers.subjectId,
      ],
      name: 'lesson_notes_assignment_matches_class_subject_fk',
    }),
    classTermIdx: index('lesson_notes_class_term_idx').on(t.classId, t.termId),
  }),
);

/* ================================================================== */
/* 8. FEES, PAYMENTS AND EXPENSES                                      */
/* ================================================================== */

export const feeItems = pgTable(
  'fee_items',
  {
    id: pk(),
    name: varchar('name', { length: 80 }).notNull(),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (t) => ({ nameUnique: uniqueIndex('fee_items_name_unique').on(t.name) }),
);

export const feeStructures = pgTable(
  'fee_structures',
  {
    id: pk(),
    termId: uuid('term_id').notNull().references(() => terms.id),
    levelId: uuid('level_id').notNull().references(() => classLevels.id),
    revision: integer('revision').default(1).notNull(),
    status: feeStructureStatus('status').default('DRAFT').notNull(),
    title: varchar('title', { length: 120 }),
    notes: text('notes'),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    publishedBy: uuid('published_by').references(() => users.id, { onDelete: 'set null' }),
    publishedAt: ts('published_at'),
    archivedAt: ts('archived_at'),
    supersedesId: uuid('supersedes_id').references((): AnyPgColumn => feeStructures.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    revisionUnique: uniqueIndex('fee_structures_term_level_revision_unique').on(
      t.termId,
      t.levelId,
      t.revision,
    ),
    onePublishedPerTermLevel: uniqueIndex('fee_structures_one_published_per_term_level')
      .on(t.termId, t.levelId)
      .where(sql`${t.status} = 'PUBLISHED'`),
    termLevelIdx: index('fee_structures_term_level_idx').on(t.termId, t.levelId, t.status),
    revisionPositive: check(
      'fee_structures_revision_positive_check',
      sql`${t.revision} >= 1`,
    ),
    publicationFields: check(
      'fee_structures_publication_fields_check',
      sql`((${t.status} = 'DRAFT' AND ${t.publishedAt} IS NULL) OR (${t.status} IN ('PUBLISHED', 'ARCHIVED') AND ${t.publishedAt} IS NOT NULL))`,
    ),
  }),
);

export const feeStructureItems = pgTable(
  'fee_structure_items',
  {
    id: pk(),
    feeStructureId: uuid('fee_structure_id')
      .notNull()
      .references(() => feeStructures.id, { onDelete: 'restrict' }),
    feeItemId: uuid('fee_item_id').notNull().references(() => feeItems.id),
    description: varchar('description', { length: 160 }).notNull(),
    amountKobo: kobo('amount_kobo').notNull(),
    isRequired: boolean('is_required').default(true).notNull(),
    dueDate: date('due_date'),
    position: integer('position').default(0).notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    feeItemUnique: uniqueIndex('fee_structure_items_item_unique').on(
      t.feeStructureId,
      t.feeItemId,
    ),
    structureIdx: index('fee_structure_items_structure_idx').on(t.feeStructureId, t.position),
    amountPositive: check(
      'fee_structure_items_amount_positive_check',
      sql`${t.amountKobo} > 0`,
    ),
    positionNonNegative: check(
      'fee_structure_items_position_check',
      sql`${t.position} >= 0`,
    ),
  }),
);

export const studentFeeSelections = pgTable(
  'student_fee_selections',
  {
    id: pk(),
    enrollmentId: uuid('enrollment_id')
      .notNull()
      .references(() => enrollments.id, { onDelete: 'restrict' }),
    feeStructureItemId: uuid('fee_structure_item_id')
      .notNull()
      .references(() => feeStructureItems.id, { onDelete: 'restrict' }),
    selectedByParentId: uuid('selected_by_parent_id').notNull().references(() => parents.id),
    status: studentFeeSelectionStatus('status').default('SELECTED').notNull(),
    selectedAt: timestamp('selected_at', { withTimezone: true }).defaultNow().notNull(),
    chargedAt: ts('charged_at'),
    cancelledAt: ts('cancelled_at'),
    note: text('note'),
  },
  (t) => ({
    enrollmentItemUnique: uniqueIndex('student_fee_selections_enrollment_item_unique')
      .on(t.enrollmentId, t.feeStructureItemId)
      .where(sql`${t.status} <> 'CANCELLED'`),
    enrollmentIdx: index('student_fee_selections_enrollment_idx').on(
      t.enrollmentId,
      t.status,
    ),
    statusFields: check(
      'student_fee_selections_status_fields_check',
      sql`((${t.status} = 'SELECTED' AND ${t.chargedAt} IS NULL AND ${t.cancelledAt} IS NULL) OR (${t.status} = 'CHARGED' AND ${t.chargedAt} IS NOT NULL AND ${t.cancelledAt} IS NULL) OR (${t.status} = 'CANCELLED' AND ${t.cancelledAt} IS NOT NULL AND ${t.chargedAt} IS NULL))`,
    ),
  }),
);

export const invoices = pgTable(
  'invoices',
  {
    id: pk(),
    invoiceNo: varchar('invoice_no', { length: 30 }).notNull(),
    enrollmentId: uuid('enrollment_id').notNull().references(() => enrollments.id),
    termId: uuid('term_id').notNull().references(() => terms.id),
    feeStructureId: uuid('fee_structure_id').references(() => feeStructures.id, {
      onDelete: 'restrict',
    }),
    status: invoiceStatus('status').default('UNPAID').notNull(),
    dueDate: date('due_date'),
    createdBy: uuid('created_by').references(() => users.id),
    generatedAt: timestamp('generated_at', { withTimezone: true }).defaultNow().notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    invoiceNoUnique: uniqueIndex('invoices_no_unique').on(t.invoiceNo),
    unique: uniqueIndex('invoices_enrollment_term_unique').on(t.enrollmentId, t.termId),
    statusIdx: index('invoices_status_idx').on(t.status),
  }),
);

export const invoiceLines = pgTable(
  'invoice_lines',
  {
    id: pk(),
    invoiceId: uuid('invoice_id').notNull().references(() => invoices.id),
    type: invoiceLineType('type').notNull(),
    feeItemId: uuid('fee_item_id').references(() => feeItems.id),
    feeStructureItemId: uuid('fee_structure_item_id').references(() => feeStructureItems.id, {
      onDelete: 'restrict',
    }),
    studentFeeSelectionId: uuid('student_fee_selection_id').references(
      () => studentFeeSelections.id,
      { onDelete: 'restrict' },
    ),
    isOptional: boolean('is_optional').default(false).notNull(),
    description: text('description').notNull(),
    amountKobo: kobo('amount_kobo').notNull(),
    reason: text('reason'),
    createdBy: uuid('created_by').references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => ({
    invoiceIdx: index('invoice_lines_invoice_idx').on(t.invoiceId),
    amountSign: check(
      'invoice_lines_amount_sign_check',
      sql`(
        (${t.type} IN ('FEE', 'ARREARS', 'CHARGE') AND ${t.amountKobo} > 0)
        OR
        (${t.type} IN ('DISCOUNT', 'SCHOLARSHIP', 'WAIVER') AND ${t.amountKobo} < 0)
        OR
        (${t.type} = 'ADJUSTMENT' AND ${t.amountKobo} <> 0 AND ${t.reason} IS NOT NULL)
      )`,
    ),
  }),
);

export const payments = pgTable(
  'payments',
  {
    id: pk(),
    payerParentId: uuid('payer_parent_id').references(() => parents.id, {
      onDelete: 'set null',
    }),
    method: paymentMethod('method').notNull(),
    status: paymentStatus('status').default('PENDING').notNull(),
    amountKobo: kobo('amount_kobo').notNull(),
    currency: varchar('currency', { length: 3 }).default('NGN').notNull(),
    reference: varchar('reference', { length: 80 }).notNull(),
    receiptNo: varchar('receipt_no', { length: 30 }),
    paystackTransactionId: text('paystack_transaction_id'),
    paystackChannel: varchar('paystack_channel', { length: 30 }),
    gatewayResponse: text('gateway_response'),
    bankReference: text('bank_reference'),
    intendedAllocations: jsonb('intended_allocations').$type<
      Array<{ invoiceId: string; amountKobo: number }>
    >(),
    paidAt: ts('paid_at'),
    initiatedBy: uuid('initiated_by').references(() => users.id, { onDelete: 'set null' }),
    recordedBy: uuid('recorded_by').references(() => users.id, { onDelete: 'set null' }),
    note: text('note'),
    rawPayload: jsonb('raw_payload'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    referenceUnique: uniqueIndex('payments_reference_unique').on(t.reference),
    receiptUnique: uniqueIndex('payments_receipt_unique').on(t.receiptNo),
    paystackTransactionUnique: uniqueIndex('payments_paystack_transaction_unique')
      .on(t.paystackTransactionId)
      .where(sql`${t.paystackTransactionId} IS NOT NULL`),
    payerIdx: index('payments_payer_idx').on(t.payerParentId, t.createdAt),
    recorderIdx: index('payments_recorder_idx').on(t.recordedBy, t.createdAt),
    statusIdx: index('payments_status_idx').on(t.status, t.createdAt),
    amountPositive: check('payments_amount_positive_check', sql`${t.amountKobo} > 0`),
    manualRecorderRequired: check(
      'payments_manual_recorder_required_check',
      sql`(${t.method} = 'PAYSTACK' OR ${t.recordedBy} IS NOT NULL)`,
    ),
    paystackNeedsIntent: check(
      'payments_paystack_intent_required_check',
      sql`(${t.method} <> 'PAYSTACK' OR ${t.intendedAllocations} IS NOT NULL)`,
    ),
    paidTimestampRequired: check(
      'payments_paid_timestamp_required_check',
      sql`${t.status} NOT IN ('SUCCESS', 'PARTIALLY_REVERSED', 'REVERSED') OR ${t.paidAt} IS NOT NULL`,
    ),
  }),
);

export const paymentAllocations = pgTable(
  'payment_allocations',
  {
    id: pk(),
    paymentId: uuid('payment_id').notNull().references(() => payments.id, {
      onDelete: 'restrict',
    }),
    invoiceId: uuid('invoice_id').notNull().references(() => invoices.id, {
      onDelete: 'restrict',
    }),
    amountKobo: kobo('amount_kobo').notNull(),
    allocatedBy: uuid('allocated_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
  },
  (t) => ({
    paymentInvoiceUnique: uniqueIndex('payment_allocations_payment_invoice_unique').on(
      t.paymentId,
      t.invoiceId,
    ),
    invoiceIdx: index('payment_allocations_invoice_idx').on(t.invoiceId),
    paymentIdx: index('payment_allocations_payment_idx').on(t.paymentId),
    amountPositive: check(
      'payment_allocations_amount_positive_check',
      sql`${t.amountKobo} > 0`,
    ),
  }),
);

export const paymentReversals = pgTable(
  'payment_reversals',
  {
    id: pk(),
    paymentId: uuid('payment_id').notNull().references(() => payments.id, {
      onDelete: 'restrict',
    }),
    amountKobo: kobo('amount_kobo').notNull(),
    reason: text('reason').notNull(),
    status: paymentReversalStatus('status').default('PENDING').notNull(),
    providerReference: varchar('provider_reference', { length: 100 }),
    requestedBy: uuid('requested_by').references(() => users.id, { onDelete: 'set null' }),
    processedBy: uuid('processed_by').references(() => users.id, { onDelete: 'set null' }),
    requestedAt: timestamp('requested_at', { withTimezone: true }).defaultNow().notNull(),
    processedAt: ts('processed_at'),
    failureReason: text('failure_reason'),
  },
  (t) => ({
    paymentIdx: index('payment_reversals_payment_idx').on(t.paymentId, t.status),
    providerReferenceUnique: uniqueIndex('payment_reversals_provider_reference_unique')
      .on(t.providerReference)
      .where(sql`${t.providerReference} IS NOT NULL`),
    amountPositive: check(
      'payment_reversals_amount_positive_check',
      sql`${t.amountKobo} > 0`,
    ),
    processingFields: check(
      'payment_reversals_processing_fields_check',
      sql`(${t.status} <> 'COMPLETED' OR (${t.processedAt} IS NOT NULL AND ${t.processedBy} IS NOT NULL))`,
    ),
  }),
);

export const paymentReversalAllocations = pgTable(
  'payment_reversal_allocations',
  {
    id: pk(),
    reversalId: uuid('reversal_id').notNull().references(() => paymentReversals.id, {
      onDelete: 'restrict',
    }),
    paymentAllocationId: uuid('payment_allocation_id')
      .notNull()
      .references(() => paymentAllocations.id, { onDelete: 'restrict' }),
    amountKobo: kobo('amount_kobo').notNull(),
    createdAt: createdAt(),
  },
  (t) => ({
    reversalAllocationUnique: uniqueIndex('payment_reversal_allocations_unique').on(
      t.reversalId,
      t.paymentAllocationId,
    ),
    allocationIdx: index('payment_reversal_allocations_allocation_idx').on(
      t.paymentAllocationId,
    ),
    amountPositive: check(
      'payment_reversal_allocations_amount_positive_check',
      sql`${t.amountKobo} > 0`,
    ),
  }),
);

export const expenseCategories = pgTable(
  'expense_categories',
  {
    id: pk(),
    name: varchar('name', { length: 80 }).notNull(),
    description: text('description'),
    isActive: boolean('is_active').default(true).notNull(),
  },
  (t) => ({ nameUnique: uniqueIndex('expense_categories_name_unique').on(t.name) }),
);

export const expenses = pgTable(
  'expenses',
  {
    id: pk(),
    categoryId: uuid('category_id').notNull().references(() => expenseCategories.id),
    description: text('description').notNull(),
    vendor: text('vendor'),
    amountKobo: kobo('amount_kobo').notNull(),
    expenseDate: date('expense_date').notNull(),
    method: expensePaymentMethod('method'),
    reference: varchar('reference', { length: 80 }),
    receiptKey: text('receipt_key'),
    status: expenseStatus('status').default('DRAFT').notNull(),
    submittedAt: ts('submitted_at'),
    recordedBy: uuid('recorded_by').notNull().references(() => users.id),
    approvedBy: uuid('approved_by').references(() => users.id),
    approvedAt: ts('approved_at'),
    paidBy: uuid('paid_by').references(() => users.id),
    paidAt: ts('paid_at'),
    rejectionReason: text('rejection_reason'),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    categoryDateIdx: index('expenses_category_date_idx').on(t.categoryId, t.expenseDate),
    statusIdx: index('expenses_status_idx').on(t.status, t.expenseDate),
    referenceUnique: uniqueIndex('expenses_reference_unique').on(t.reference),
    amountPositive: check('expenses_amount_positive_check', sql`${t.amountKobo} > 0`),
    approvalFields: check(
      'expenses_approval_fields_check',
      sql`(
        (${t.status} NOT IN ('SUBMITTED', 'APPROVED', 'PAID') OR ${t.submittedAt} IS NOT NULL)
        AND
        (${t.status} NOT IN ('APPROVED', 'PAID') OR (${t.approvedBy} IS NOT NULL AND ${t.approvedAt} IS NOT NULL AND ${t.approvedBy} <> ${t.recordedBy}))
        AND
        (${t.status} <> 'PAID' OR (${t.paidBy} IS NOT NULL AND ${t.paidAt} IS NOT NULL AND ${t.method} IS NOT NULL))
      )`,
    ),
  }),
);

export const webhookEvents = pgTable(
  'webhook_events',
  {
    id: pk(),
    provider: varchar('provider', { length: 30 }).notNull(),
    eventKey: text('event_key').notNull(),
    eventType: text('event_type').notNull(),
    payload: jsonb('payload').notNull(),
    receivedAt: timestamp('received_at', { withTimezone: true }).defaultNow().notNull(),
    processedAt: ts('processed_at'),
    error: text('error'),
  },
  (t) => ({ keyUnique: uniqueIndex('webhook_events_key_unique').on(t.eventKey) }),
);

/* ================================================================== */
/* 9. PROMOTION, SCHOOL CALENDAR AND IN-APP COMMUNICATIONS             */
/* ================================================================== */

export const promotionBatches = pgTable(
  'promotion_batches',
  {
    id: pk(),
    fromSessionId: uuid('from_session_id').notNull().references(() => academicSessions.id),
    toSessionId: uuid('to_session_id').notNull().references(() => academicSessions.id),
    classLevelId: uuid('class_level_id').notNull().references(() => classLevels.id),
    promotionThreshold: numeric('promotion_threshold', { precision: 5, scale: 2 })
      .default('45.00')
      .notNull(),
    initiatedBy: uuid('initiated_by').notNull().references(() => users.id),
    status: promotionBatchStatus('status').default('DRAFT').notNull(),
    createdAt: createdAt(),
    completedAt: ts('completed_at'),
  },
  (t) => ({
    levelSessionUnique: uniqueIndex('promotion_batches_level_session_unique').on(
      t.fromSessionId,
      t.toSessionId,
      t.classLevelId,
    ),
    statusIdx: index('promotion_batches_status_idx').on(t.status),
    validSessions: check(
      'promotion_batches_distinct_sessions_check',
      sql`${t.fromSessionId} <> ${t.toSessionId}`,
    ),
    thresholdRange: check(
      'promotion_batches_threshold_range_check',
      sql`${t.promotionThreshold} >= 0 AND ${t.promotionThreshold} <= 100`,
    ),
  }),
);

export const promotionDecisions = pgTable(
  'promotion_decisions',
  {
    id: pk(),
    promotionBatchId: uuid('promotion_batch_id')
      .notNull()
      .references(() => promotionBatches.id),
    studentId: uuid('student_id').notNull().references(() => students.id),
    fromEnrollmentId: uuid('from_enrollment_id').notNull().references(() => enrollments.id),
    toEnrollmentId: uuid('to_enrollment_id').references(() => enrollments.id),
    averageAtDecision: numeric('average_at_decision', { precision: 8, scale: 4 }),
    decision: promotionDecisionType('decision').notNull(),
    remarks: text('remarks'),
    decidedBy: uuid('decided_by').notNull().references(() => users.id),
    createdAt: createdAt(),
  },
  (t) => ({
    batchStudentUnique: uniqueIndex('promotion_decisions_batch_student_unique').on(
      t.promotionBatchId,
      t.studentId,
    ),
    sourceEnrollmentUnique: uniqueIndex('promotion_decisions_source_enrollment_unique').on(
      t.fromEnrollmentId,
    ),
    fromEnrollmentIdx: index('promotion_decisions_from_enrollment_idx').on(t.fromEnrollmentId),
    averageRange: check(
      'promotion_decisions_average_range_check',
      sql`${t.averageAtDecision} IS NULL OR (${t.averageAtDecision} >= 0 AND ${t.averageAtDecision} <= 100)`,
    ),
    targetEnrollmentRequired: check(
      'promotion_decisions_target_enrollment_check',
      sql`(
        (${t.decision} IN ('PROMOTED', 'REPEATED') AND ${t.toEnrollmentId} IS NOT NULL)
        OR
        (${t.decision} IN ('GRADUATED', 'WITHDRAWN', 'TRANSFERRED') AND ${t.toEnrollmentId} IS NULL)
      )`,
    ),
  }),
);

export const schoolCalendarEvents = pgTable(
  'school_calendar_events',
  {
    id: pk(),
    title: text('title').notNull(),
    description: text('description'),
    eventType: calendarEventType('event_type').default('OTHER').notNull(),
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),
    isAllDay: boolean('is_all_day').default(true).notNull(),
    createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => ({
    dateIdx: index('school_calendar_events_date_idx').on(t.startDate, t.endDate),
    validDateRange: check(
      'school_calendar_events_date_range_check',
      sql`${t.endDate} >= ${t.startDate}`,
    ),
  }),
);

export const communications = pgTable(
  'communications',
  {
    id: pk(),
    senderId: uuid('sender_id').notNull().references(() => users.id),
    title: text('title').notNull(),
    message: text('message').notNull(),
    type: communicationType('type').default('ANNOUNCEMENT').notNull(),
    targetType: communicationTargetType('target_type').notNull(),
    studentId: uuid('student_id').references(() => students.id),
    classId: uuid('class_id').references(() => classes.id),
    scheduledFor: ts('scheduled_for'),
    sentAt: ts('sent_at'),
    createdAt: createdAt(),
  },
  (t) => ({
    createdIdx: index('communications_created_idx').on(t.createdAt),
    classIdx: index('communications_class_idx').on(t.classId, t.createdAt),
    validTarget: check(
      'communications_target_fields_check',
      sql`(
        (${t.targetType} = 'INDIVIDUAL' AND ${t.studentId} IS NOT NULL AND ${t.classId} IS NULL)
        OR
        (${t.targetType} = 'CLASS' AND ${t.classId} IS NOT NULL AND ${t.studentId} IS NULL)
        OR
        (${t.targetType} = 'ALL_GUARDIANS' AND ${t.studentId} IS NULL AND ${t.classId} IS NULL)
      )`,
    ),
  }),
);

export const communicationRecipients = pgTable(
  'communication_recipients',
  {
    id: pk(),
    communicationId: uuid('communication_id')
      .notNull()
      .references(() => communications.id, { onDelete: 'cascade' }),
    parentId: uuid('parent_id').notNull().references(() => parents.id),
    studentId: uuid('student_id').references(() => students.id),
    recipientName: text('recipient_name'),
    recipientEmail: varchar('recipient_email', { length: 255 }),
    deliveryStatus: communicationDeliveryStatus('delivery_status')
      .default('PENDING')
      .notNull(),
    deliveredAt: ts('delivered_at'),
    readAt: ts('read_at'),
    createdAt: createdAt(),
  },
  (t) => ({
    recipientWithStudentUnique: uniqueIndex('communication_recipients_with_student_unique')
      .on(t.communicationId, t.parentId, t.studentId)
      .where(sql`${t.studentId} IS NOT NULL`),
    recipientWithoutStudentUnique: uniqueIndex('communication_recipients_without_student_unique')
      .on(t.communicationId, t.parentId)
      .where(sql`${t.studentId} IS NULL`),
    parentIdx: index('communication_recipients_parent_idx').on(t.parentId, t.readAt),
  }),
);

export const notifications = pgTable(
  'notifications',
  {
    id: pk(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    type: varchar('type', { length: 60 }).notNull(),
    title: text('title').notNull(),
    body: text('body'),
    linkPath: text('link_path'),
    readAt: ts('read_at'),
    createdAt: createdAt(),
  },
  (t) => ({
    userUnreadIdx: index('notifications_user_unread_idx').on(t.userId, t.readAt, t.createdAt),
  }),
);

/* ================================================================== */
/* 10. EMAIL OUTBOX AND BACKGROUND JOBS                                */
/* ================================================================== */

export const emailBatches = pgTable(
  'email_batches',
  {
    id: pk(),
    communicationId: uuid('communication_id').references(() => communications.id),
    subject: text('subject').notNull(),
    bodyHtml: text('body_html').notNull(),
    bodyText: text('body_text'),
    audience: audienceType('audience').notNull(),
    audienceClassId: uuid('audience_class_id').references(() => classes.id),
    audienceParentId: uuid('audience_parent_id').references(() => parents.id),
    createdBy: uuid('created_by').notNull().references(() => users.id),
    replyTo: varchar('reply_to', { length: 255 }),
    status: batchStatus('status').default('PENDING').notNull(),
    total: integer('total').default(0).notNull(),
    skipped: integer('skipped').default(0).notNull(),
    scheduledFor: ts('scheduled_for'),
    createdAt: createdAt(),
    completedAt: ts('completed_at'),
  },
  (t) => ({
    statusIdx: index('email_batches_status_idx').on(t.status, t.createdAt),
    communicationIdx: index('email_batches_communication_idx').on(t.communicationId),
  }),
);

export const emailOutbox = pgTable(
  'email_outbox',
  {
    id: pk(),
    batchId: uuid('batch_id').notNull().references(() => emailBatches.id, {
      onDelete: 'cascade',
    }),
    toEmail: varchar('to_email', { length: 255 }).notNull(),
    toName: text('to_name'),
    priority: emailPriority('priority').default('BULK').notNull(),
    status: emailStatus('status').default('PENDING').notNull(),
    attempts: integer('attempts').default(0).notNull(),
    nextAttemptAt: timestamp('next_attempt_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    lockedAt: ts('locked_at'),
    provider: varchar('provider', { length: 20 }),
    messageId: text('message_id'),
    lastError: text('last_error'),
    sentAt: ts('sent_at'),
    createdAt: createdAt(),
  },
  (t) => ({
    batchEmailUnique: uniqueIndex('email_outbox_batch_email_unique').on(t.batchId, t.toEmail),
    dueIdx: index('email_outbox_due_idx').on(t.status, t.priority, t.nextAttemptAt),
  }),
);

export const emailQuota = pgTable(
  'email_quota',
  {
    provider: varchar('provider', { length: 20 }).notNull(),
    day: date('day').notNull(),
    sentCount: integer('sent_count').default(0).notNull(),
  },
  (t) => ({ pk: primaryKey({ columns: [t.provider, t.day] }) }),
);

export const jobs = pgTable(
  'jobs',
  {
    id: pk(),
    type: varchar('type', { length: 60 }).notNull(),
    payload: jsonb('payload').notNull(),
    status: jobStatus('status').default('PENDING').notNull(),
    attempts: integer('attempts').default(0).notNull(),
    runAt: timestamp('run_at', { withTimezone: true }).defaultNow().notNull(),
    lockedAt: ts('locked_at'),
    lockedBy: varchar('locked_by', { length: 120 }),
    maxAttempts: integer('max_attempts').default(8).notNull(),
    idempotencyKey: varchar('idempotency_key', { length: 160 }),
    lastError: text('last_error'),
    result: jsonb('result'),
    createdBy: uuid('created_by').references(() => users.id),
    createdAt: createdAt(),
    finishedAt: ts('finished_at'),
  },
  (t) => ({
    dueIdx: index('jobs_due_idx').on(t.status, t.runAt),
    idempotencyUnique: uniqueIndex('jobs_idempotency_key_unique').on(t.idempotencyKey),
    attemptsValid: check(
      'jobs_attempts_valid_check',
      sql`${t.attempts} >= 0 AND ${t.maxAttempts} > 0 AND ${t.attempts} <= ${t.maxAttempts}`,
    ),
    leaseFields: check(
      'jobs_lease_fields_check',
      sql`(${t.status} = 'RUNNING' AND ${t.lockedAt} IS NOT NULL AND ${t.lockedBy} IS NOT NULL) OR (${t.status} <> 'RUNNING' AND ${t.lockedBy} IS NULL)`,
    ),
  }),
);

/* ================================================================== */
/* 11. INVOICE GENERATION AUDIT                                        */
/* ================================================================== */

export const invoiceGenerationBatches = pgTable(
  'invoice_generation_batches',
  {
    id: pk(),
    feeStructureId: uuid('fee_structure_id')
      .notNull()
      .references(() => feeStructures.id, { onDelete: 'restrict' }),
    status: invoiceGenerationBatchStatus('status').default('PENDING').notNull(),
    requestedBy: uuid('requested_by').notNull().references(() => users.id, {
      onDelete: 'restrict',
    }),
    requestedAt: timestamp('requested_at', { withTimezone: true }).defaultNow().notNull(),
    startedAt: ts('started_at'),
    completedAt: ts('completed_at'),
    totalEligible: integer('total_eligible').default(0).notNull(),
    createdCount: integer('created_count').default(0).notNull(),
    skippedCount: integer('skipped_count').default(0).notNull(),
    failedCount: integer('failed_count').default(0).notNull(),
    idempotencyKey: varchar('idempotency_key', { length: 160 }),
    summary: jsonb('summary').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
  },
  (t) => ({
    idempotencyUnique: uniqueIndex('invoice_generation_batches_idempotency_unique').on(
      t.idempotencyKey,
    ),
    statusIdx: index('invoice_generation_batches_status_idx').on(t.status, t.requestedAt),
    feeStructureIdx: index('invoice_generation_batches_structure_idx').on(
      t.feeStructureId,
      t.requestedAt,
    ),
    countsNonNegative: check(
      'invoice_generation_batches_counts_check',
      sql`${t.totalEligible} >= 0 AND ${t.createdCount} >= 0 AND ${t.skippedCount} >= 0 AND ${t.failedCount} >= 0`,
    ),
    countsConsistent: check(
      'invoice_generation_batches_counts_consistent_check',
      sql`${t.createdCount} + ${t.skippedCount} + ${t.failedCount} <= ${t.totalEligible}`,
    ),
  }),
);

export const invoiceGenerationBatchItems = pgTable(
  'invoice_generation_batch_items',
  {
    id: pk(),
    batchId: uuid('batch_id')
      .notNull()
      .references(() => invoiceGenerationBatches.id, { onDelete: 'cascade' }),
    enrollmentId: uuid('enrollment_id')
      .notNull()
      .references(() => enrollments.id, { onDelete: 'restrict' }),
    invoiceId: uuid('invoice_id').references(() => invoices.id, { onDelete: 'restrict' }),
    status: invoiceGenerationItemStatus('status').notNull(),
    attemptCount: integer('attempt_count').default(1).notNull(),
    errorCode: varchar('error_code', { length: 80 }),
    errorMessage: text('error_message'),
    processedAt: timestamp('processed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    batchEnrollmentUnique: uniqueIndex('invoice_generation_batch_items_batch_enrollment_unique').on(
      t.batchId,
      t.enrollmentId,
    ),
    invoiceIdx: index('invoice_generation_batch_items_invoice_idx').on(t.invoiceId),
    statusIdx: index('invoice_generation_batch_items_status_idx').on(t.batchId, t.status),
    attemptCountPositive: check(
      'invoice_generation_batch_items_attempt_check',
      sql`${t.attemptCount} > 0`,
    ),
    outcomeFields: check(
      'invoice_generation_batch_items_outcome_check',
      sql`(${t.status} = 'CREATED' AND ${t.invoiceId} IS NOT NULL AND ${t.errorMessage} IS NULL) OR (${t.status} = 'SKIPPED_EXISTING' AND ${t.invoiceId} IS NOT NULL) OR (${t.status} = 'FAILED' AND ${t.invoiceId} IS NULL AND ${t.errorMessage} IS NOT NULL)`,
    ),
  }),
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Role = typeof roles.$inferSelect;
export type Permission = typeof permissions.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type Parent = typeof parents.$inferSelect;
export type Student = typeof students.$inferSelect;
export type Enrollment = typeof enrollments.$inferSelect;
export type Invoice = typeof invoices.$inferSelect;
export type InvoiceLine = typeof invoiceLines.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type PaymentAllocation = typeof paymentAllocations.$inferSelect;
export type ClassLevel = typeof classLevels.$inferSelect;
export type AcademicSession = typeof academicSessions.$inferSelect;
export type Term = typeof terms.$inferSelect;
export type ClassRow = typeof classes.$inferSelect;
export type Subject = typeof subjects.$inferSelect;
export type Department = typeof departments.$inferSelect;
export type FeeStructure = typeof feeStructures.$inferSelect;
export type FeeStructureItem = typeof feeStructureItems.$inferSelect;
export type FeeItem = typeof feeItems.$inferSelect;
export type StudentFeeSelection = typeof studentFeeSelections.$inferSelect;
export type ResultSheet = typeof resultSheets.$inferSelect;
export type ResultEntry = typeof resultEntries.$inferSelect;
export type ResultSummary = typeof resultSummaries.$inferSelect;
export type TermReport = typeof termReports.$inferSelect;
export type GradingScheme = typeof gradingSchemes.$inferSelect;
export type AssessmentComponent = typeof assessmentComponents.$inferSelect;
export type GradeBoundary = typeof gradeBoundaries.$inferSelect;
export type AttendanceSession = typeof attendanceSessions.$inferSelect;
export type AttendanceEntry = typeof attendanceEntries.$inferSelect;
export type LessonNote = typeof lessonNotes.$inferSelect;
export type Expense = typeof expenses.$inferSelect;
export type ExpenseCategory = typeof expenseCategories.$inferSelect;
export type PromotionBatch = typeof promotionBatches.$inferSelect;
export type PromotionDecision = typeof promotionDecisions.$inferSelect;
export type Communication = typeof communications.$inferSelect;
export type CommunicationRecipient = typeof communicationRecipients.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
export type SchoolCalendarEvent = typeof schoolCalendarEvents.$inferSelect;
export type SchoolSettings = typeof schoolSettings.$inferSelect;
export type StudentGuardian = typeof studentGuardians.$inferSelect;
export type StudentDocument = typeof studentDocuments.$inferSelect;
export type AuditLog = typeof auditLog.$inferSelect;
export type AuthSession = typeof authSessions.$inferSelect;
export type PaymentReversal = typeof paymentReversals.$inferSelect;
export type Job = typeof jobs.$inferSelect;
export type EmailBatch = typeof emailBatches.$inferSelect;
export type EmailOutboxRow = typeof emailOutbox.$inferSelect;
export type WebhookEvent = typeof webhookEvents.$inferSelect;
export type InvoiceGenerationBatch = typeof invoiceGenerationBatches.$inferSelect;
export type InvoiceGenerationBatchItem = typeof invoiceGenerationBatchItems.$inferSelect;
export type ClassSubjectTeacher = typeof classSubjectTeachers.$inferSelect;
export type ClassTeacherAssignment = typeof classTeacherAssignments.$inferSelect;
export type BehaviourTrait = typeof behaviourTraits.$inferSelect;
export type BehaviourRating = typeof behaviourRatings.$inferSelect;
export type ClassTermResultApproval = typeof classTermResultApprovals.$inferSelect;
export type ResultUnlockRequest = typeof resultUnlockRequests.$inferSelect;
export type StudentSessionSummary = typeof studentSessionSummaries.$inferSelect;
export type EnrollmentClassHistory = typeof enrollmentClassHistory.$inferSelect;
export type LevelSubject = typeof levelSubjects.$inferSelect;
export type StudentSubject = typeof studentSubjects.$inferSelect;
export type PaymentReversalAllocation = typeof paymentReversalAllocations.$inferSelect;
export type PasswordRequest = typeof passwordRequests.$inferSelect;
export type LoginAttempt = typeof loginAttempts.$inferSelect;
export type UserRole = typeof userRoles.$inferSelect;
export type RolePermission = typeof rolePermissions.$inferSelect;
export type EmailQuota = typeof emailQuota.$inferSelect;
