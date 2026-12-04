/*
# School Management System - Schema (Tables & Enums)

## Overview
Creates the complete database schema for a School Management System with 68 tables
covering authentication, academics, finance, results, attendance, communications,
and background jobs.

## New Tables (68 total)
- Auth: users, auth_sessions, user_roles, roles, role_permissions, permissions, login_attempts, password_requests
- People: staff, students, parents, student_guardians, student_documents
- Academic Structure: academic_sessions, terms, classes, class_levels, departments, subjects, level_subjects, class_subject_teachers, class_teacher_assignments, enrollments, enrollment_class_history, student_subjects
- Attendance: attendance_sessions, attendance_entries
- Lesson Notes: lesson_notes
- Grading & Results: grading_schemes, assessment_components, grade_boundaries, result_sheets, result_entries, result_summaries, class_term_result_approvals, term_reports, behaviour_traits, behaviour_ratings, result_unlock_requests, student_session_summaries
- Finance: fee_items, fee_structures, fee_structure_items, student_fee_selections, invoices, invoice_lines, invoice_generation_batches, invoice_generation_batch_items, payments, payment_allocations, payment_reversals, payment_reversal_allocations, expenses, expense_categories
- Communications: communications, communication_recipients, email_batches, email_outbox, email_quota, notifications
- Promotion: promotion_batches, promotion_decisions
- Admin: school_settings, school_calendar_events, audit_log, webhook_events, jobs, counters

## Enums (39 total)
Various status/type enums for all domain entities.

## Security
- RLS enabled on all tables
- GRANT all CRUD to service_role (server-side API routes use service_role key)
- The app uses custom JWT auth verified in API route handlers, not Supabase Auth
- service_role bypasses RLS; API routes enforce authorization via RBAC permission checks
*/

CREATE TYPE "public"."attendance_register_status" AS ENUM('DRAFT', 'SUBMITTED');
CREATE TYPE "public"."attendance_status" AS ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED');
CREATE TYPE "public"."audience_type" AS ENUM('ALL_PARENTS', 'CLASS', 'PARENT');
CREATE TYPE "public"."batch_status" AS ENUM('PENDING', 'PROCESSING', 'PAUSED_QUOTA', 'COMPLETED', 'FAILED', 'CANCELLED');
CREATE TYPE "public"."calendar_event_type" AS ENUM('PUBLIC_HOLIDAY', 'MID_TERM_BREAK', 'SCHOOL_EVENT', 'EXAMINATION', 'RESUMPTION', 'SCHOOL_CLOSURE', 'OTHER');
CREATE TYPE "public"."class_level_section" AS ENUM('KINDERGARTEN', 'NURSERY', 'PRIMARY', 'JUNIOR_SECONDARY', 'SENIOR_SECONDARY');
CREATE TYPE "public"."class_term_approval_status" AS ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'LOCKED');
CREATE TYPE "public"."communication_delivery_status" AS ENUM('PENDING', 'DELIVERED', 'FAILED');
CREATE TYPE "public"."communication_target_type" AS ENUM('INDIVIDUAL', 'CLASS', 'ALL_GUARDIANS');
CREATE TYPE "public"."communication_type" AS ENUM('ALERT', 'ANNOUNCEMENT', 'REMINDER');
CREATE TYPE "public"."email_priority" AS ENUM('HIGH', 'BULK');
CREATE TYPE "public"."email_status" AS ENUM('PENDING', 'SENDING', 'SENT', 'FAILED', 'CANCELLED', 'SKIPPED');
CREATE TYPE "public"."enrollment_end_reason" AS ENUM('PROMOTED', 'REPEATED', 'GRADUATED', 'WITHDRAWN', 'TRANSFERRED');
CREATE TYPE "public"."enrollment_status" AS ENUM('PENDING_PLACEMENT', 'ACTIVE', 'ENDED');
CREATE TYPE "public"."expense_payment_method" AS ENUM('CASH', 'BANK_TRANSFER', 'CHEQUE', 'CARD', 'OTHER');
CREATE TYPE "public"."expense_status" AS ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'PAID', 'REJECTED', 'CANCELLED');
CREATE TYPE "public"."fee_structure_status" AS ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED');
CREATE TYPE "public"."gender" AS ENUM('MALE', 'FEMALE');
CREATE TYPE "public"."invoice_generation_batch_status" AS ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED', 'CANCELLED');
CREATE TYPE "public"."invoice_generation_item_status" AS ENUM('CREATED', 'SKIPPED_EXISTING', 'FAILED');
CREATE TYPE "public"."invoice_line_type" AS ENUM('FEE', 'ARREARS', 'CHARGE', 'DISCOUNT', 'SCHOLARSHIP', 'WAIVER', 'ADJUSTMENT');
CREATE TYPE "public"."invoice_status" AS ENUM('UNPAID', 'PART_PAID', 'PAID');
CREATE TYPE "public"."job_status" AS ENUM('PENDING', 'RUNNING', 'DONE', 'FAILED');
CREATE TYPE "public"."note_status" AS ENUM('DRAFT', 'FINAL');
CREATE TYPE "public"."payment_method" AS ENUM('PAYSTACK', 'CASH', 'BANK_TRANSFER');
CREATE TYPE "public"."payment_reversal_status" AS ENUM('PENDING', 'COMPLETED', 'FAILED');
CREATE TYPE "public"."payment_status" AS ENUM('PENDING', 'SUCCESS', 'FAILED', 'PARTIALLY_REVERSED', 'REVERSED');
CREATE TYPE "public"."promotion_batch_status" AS ENUM('DRAFT', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');
CREATE TYPE "public"."promotion_decision_type" AS ENUM('PROMOTED', 'REPEATED', 'GRADUATED', 'WITHDRAWN', 'TRANSFERRED');
CREATE TYPE "public"."request_status" AS ENUM('PENDING', 'DONE', 'REJECTED');
CREATE TYPE "public"."sheet_status" AS ENUM('DRAFT', 'SUBMITTED', 'PUBLISHED');
CREATE TYPE "public"."staff_designation" AS ENUM('PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'HEAD_OF_DEPARTMENT', 'BURSAR', 'ACCOUNTANT', 'FINANCE_OFFICER', 'CASHIER', 'SECRETARY', 'REGISTRAR', 'ADMINISTRATIVE_OFFICER', 'ADMINISTRATOR', 'EXAM_OFFICER', 'ADMISSIONS_OFFICER', 'LAB_TECHNICIAN', 'MAINTENANCE', 'LIBRARIAN', 'SCHOOL_COUNSELLOR', 'SCHOOL_NURSE', 'IT_SUPPORT', 'SECURITY', 'DRIVER', 'CLEANER', 'OTHER');
CREATE TYPE "public"."staff_status" AS ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED');
CREATE TYPE "public"."staff_type" AS ENUM('TEACHING', 'NON_TEACHING');
CREATE TYPE "public"."student_fee_selection_status" AS ENUM('SELECTED', 'CHARGED', 'CANCELLED');
CREATE TYPE "public"."student_status" AS ENUM('ACTIVE', 'WITHDRAWN', 'TRANSFERRED', 'GRADUATED');
CREATE TYPE "public"."term_status" AS ENUM('UPCOMING', 'CURRENT', 'CLOSED');
CREATE TYPE "public"."trait_category" AS ENUM('AFFECTIVE', 'PSYCHOMOTOR');
CREATE TYPE "public"."user_status" AS ENUM('ACTIVE', 'DISABLED');

CREATE TABLE "academic_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(20) NOT NULL,
	"start_date" date,
	"end_date" date,
	"is_current" boolean DEFAULT false NOT NULL,
	CONSTRAINT "academic_sessions_date_range_check" CHECK ("academic_sessions"."start_date" IS NULL OR "academic_sessions"."end_date" IS NULL OR "academic_sessions"."end_date" >= "academic_sessions"."start_date")
);
CREATE TABLE "assessment_components" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheme_id" uuid NOT NULL,
	"name" varchar(40) NOT NULL,
	"max_score" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "assessment_components_max_score_positive_check" CHECK ("assessment_components"."max_score" > 0)
);
CREATE TABLE "attendance_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"attendance_session_id" uuid NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"status" "attendance_status" NOT NULL,
	"reason" text,
	"remarks" text,
	"updated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "attendance_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"class_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"date" date NOT NULL,
	"marked_by" uuid,
	"status" "attendance_register_status" DEFAULT 'DRAFT' NOT NULL,
	"submitted_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "audit_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" text NOT NULL,
	"entity_type" text,
	"entity_id" text,
	"old_value" jsonb,
	"new_value" jsonb,
	"ip" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "auth_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"family_id" uuid NOT NULL,
	"refresh_token_hash" text NOT NULL,
	"user_agent" text,
	"ip" varchar(64),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_used_at" timestamp with time zone,
	"expires_at" timestamp with time zone NOT NULL,
	"absolute_expires_at" timestamp with time zone NOT NULL,
	"rotated_at" timestamp with time zone,
	"replaced_by_id" uuid,
	"revoked_at" timestamp with time zone,
	"revoked_reason" text
);
CREATE TABLE "behaviour_ratings" (
	"term_report_id" uuid NOT NULL,
	"trait_id" uuid NOT NULL,
	"rating" integer NOT NULL,
	CONSTRAINT "behaviour_ratings_term_report_id_trait_id_pk" PRIMARY KEY("term_report_id","trait_id"),
	CONSTRAINT "behaviour_ratings_range_check" CHECK ("behaviour_ratings"."rating" BETWEEN 1 AND 5)
);
CREATE TABLE "behaviour_traits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(60) NOT NULL,
	"category" "trait_category" NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
CREATE TABLE "class_levels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"section" "class_level_section" NOT NULL,
	"rank" integer NOT NULL,
	"next_class_level_id" uuid,
	CONSTRAINT "class_levels_no_self_promotion_check" CHECK ("class_levels"."next_class_level_id" IS NULL OR "class_levels"."next_class_level_id" <> "class_levels"."id")
);
CREATE TABLE "class_subject_teachers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"class_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"staff_id" uuid NOT NULL,
	"assigned_by" uuid,
	"start_date" date DEFAULT now() NOT NULL,
	"end_date" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "class_subject_teachers_id_class_subject_unique" UNIQUE("id","class_id","subject_id"),
	CONSTRAINT "class_subject_teachers_dates_check" CHECK ("class_subject_teachers"."end_date" IS NULL OR "class_subject_teachers"."end_date" >= "class_subject_teachers"."start_date")
);
CREATE TABLE "class_teacher_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"class_id" uuid NOT NULL,
	"staff_id" uuid NOT NULL,
	"session_id" uuid NOT NULL,
	"assigned_by" uuid,
	"start_date" date DEFAULT now() NOT NULL,
	"end_date" date,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "class_teacher_assignments_dates_check" CHECK ("class_teacher_assignments"."end_date" IS NULL OR "class_teacher_assignments"."end_date" >= "class_teacher_assignments"."start_date")
);
CREATE TABLE "class_term_result_approvals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"class_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"status" "class_term_approval_status" DEFAULT 'DRAFT' NOT NULL,
	"submitted_by" uuid,
	"submitted_at" timestamp with time zone,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"locked_at" timestamp with time zone,
	"returned_by" uuid,
	"returned_at" timestamp with time zone,
	"return_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "class_term_result_approvals_fields_check" CHECK ((
        ("class_term_result_approvals"."status" = 'DRAFT')
        OR
        ("class_term_result_approvals"."status" = 'SUBMITTED' AND "class_term_result_approvals"."submitted_at" IS NOT NULL)
        OR
        ("class_term_result_approvals"."status" = 'APPROVED' AND "class_term_result_approvals"."submitted_at" IS NOT NULL AND "class_term_result_approvals"."approved_at" IS NOT NULL AND "class_term_result_approvals"."approved_by" IS NOT NULL)
        OR
        ("class_term_result_approvals"."status" = 'LOCKED' AND "class_term_result_approvals"."submitted_at" IS NOT NULL AND "class_term_result_approvals"."approved_at" IS NOT NULL AND "class_term_result_approvals"."approved_by" IS NOT NULL AND "class_term_result_approvals"."locked_at" IS NOT NULL)
      ))
);
CREATE TABLE "classes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"level_id" uuid NOT NULL,
	"arm" varchar(20) DEFAULT 'A' NOT NULL,
	"capacity" integer,
	"is_archived" boolean DEFAULT false NOT NULL,
	CONSTRAINT "classes_id_session_level_unique" UNIQUE("id","session_id","level_id"),
	CONSTRAINT "classes_id_session_unique" UNIQUE("id","session_id")
);
CREATE TABLE "communication_recipients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"communication_id" uuid NOT NULL,
	"parent_id" uuid NOT NULL,
	"student_id" uuid,
	"recipient_name" text,
	"recipient_email" varchar(255),
	"delivery_status" "communication_delivery_status" DEFAULT 'PENDING' NOT NULL,
	"delivered_at" timestamp with time zone,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "communications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sender_id" uuid NOT NULL,
	"title" text NOT NULL,
	"message" text NOT NULL,
	"type" "communication_type" DEFAULT 'ANNOUNCEMENT' NOT NULL,
	"target_type" "communication_target_type" NOT NULL,
	"student_id" uuid,
	"class_id" uuid,
	"scheduled_for" timestamp with time zone,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "communications_target_fields_check" CHECK ((
        ("communications"."target_type" = 'INDIVIDUAL' AND "communications"."student_id" IS NOT NULL AND "communications"."class_id" IS NULL)
        OR
        ("communications"."target_type" = 'CLASS' AND "communications"."class_id" IS NOT NULL AND "communications"."student_id" IS NULL)
        OR
        ("communications"."target_type" = 'ALL_GUARDIANS' AND "communications"."student_id" IS NULL AND "communications"."class_id" IS NULL)
      ))
);
CREATE TABLE "counters" (
	"key" text PRIMARY KEY NOT NULL,
	"value" integer DEFAULT 0 NOT NULL
);
CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"code" varchar(20),
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "email_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"communication_id" uuid,
	"subject" text NOT NULL,
	"body_html" text NOT NULL,
	"body_text" text,
	"audience" "audience_type" NOT NULL,
	"audience_class_id" uuid,
	"audience_parent_id" uuid,
	"created_by" uuid NOT NULL,
	"reply_to" varchar(255),
	"status" "batch_status" DEFAULT 'PENDING' NOT NULL,
	"total" integer DEFAULT 0 NOT NULL,
	"skipped" integer DEFAULT 0 NOT NULL,
	"scheduled_for" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone
);
CREATE TABLE "email_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"to_email" varchar(255) NOT NULL,
	"to_name" text,
	"priority" "email_priority" DEFAULT 'BULK' NOT NULL,
	"status" "email_status" DEFAULT 'PENDING' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"locked_at" timestamp with time zone,
	"provider" varchar(20),
	"message_id" text,
	"last_error" text,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "email_quota" (
	"provider" varchar(20) NOT NULL,
	"day" date NOT NULL,
	"sent_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "email_quota_provider_day_pk" PRIMARY KEY("provider","day")
);
CREATE TABLE "enrollment_class_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"from_class_id" uuid,
	"to_class_id" uuid NOT NULL,
	"effective_from_term_id" uuid,
	"reason" text,
	"changed_by" uuid,
	"changed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "enrollment_class_history_distinct_check" CHECK ("enrollment_class_history"."from_class_id" IS NULL OR "enrollment_class_history"."from_class_id" <> "enrollment_class_history"."to_class_id")
);
CREATE TABLE "enrollments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"class_level_id" uuid NOT NULL,
	"class_id" uuid,
	"session_id" uuid NOT NULL,
	"status" "enrollment_status" DEFAULT 'PENDING_PLACEMENT' NOT NULL,
	"started_at" date DEFAULT now() NOT NULL,
	"ended_at" date,
	"end_reason" "enrollment_end_reason",
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "enrollments_lifecycle_check" CHECK ((
        ("enrollments"."ended_at" IS NULL AND "enrollments"."end_reason" IS NULL AND "enrollments"."status" <> 'ENDED')
        OR
        ("enrollments"."ended_at" IS NOT NULL AND "enrollments"."end_reason" IS NOT NULL AND "enrollments"."status" = 'ENDED')
      )),
	CONSTRAINT "enrollments_placement_status_check" CHECK ((
        ("enrollments"."status" = 'PENDING_PLACEMENT' AND "enrollments"."class_id" IS NULL)
        OR
        ("enrollments"."status" = 'ACTIVE' AND "enrollments"."class_id" IS NOT NULL)
        OR
        ("enrollments"."status" = 'ENDED')
      ))
);
CREATE TABLE "expense_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL
);
CREATE TABLE "expenses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"description" text NOT NULL,
	"vendor" text,
	"amount_kobo" bigint NOT NULL,
	"expense_date" date NOT NULL,
	"method" "expense_payment_method",
	"reference" varchar(80),
	"receipt_key" text,
	"status" "expense_status" DEFAULT 'DRAFT' NOT NULL,
	"submitted_at" timestamp with time zone,
	"recorded_by" uuid NOT NULL,
	"approved_by" uuid,
	"approved_at" timestamp with time zone,
	"paid_by" uuid,
	"paid_at" timestamp with time zone,
	"rejection_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "expenses_amount_positive_check" CHECK ("expenses"."amount_kobo" > 0),
	CONSTRAINT "expenses_approval_fields_check" CHECK ((
        ("expenses"."status" NOT IN ('SUBMITTED', 'APPROVED', 'PAID') OR "expenses"."submitted_at" IS NOT NULL)
        AND
        ("expenses"."status" NOT IN ('APPROVED', 'PAID') OR ("expenses"."approved_by" IS NOT NULL AND "expenses"."approved_at" IS NOT NULL AND "expenses"."approved_by" <> "expenses"."recorded_by"))
        AND
        ("expenses"."status" <> 'PAID' OR ("expenses"."paid_by" IS NOT NULL AND "expenses"."paid_at" IS NOT NULL AND "expenses"."method" IS NOT NULL))
      ))
);
CREATE TABLE "fee_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
CREATE TABLE "fee_structure_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"fee_structure_id" uuid NOT NULL,
	"fee_item_id" uuid NOT NULL,
	"description" varchar(160) NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"is_required" boolean DEFAULT true NOT NULL,
	"due_date" date,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fee_structure_items_amount_positive_check" CHECK ("fee_structure_items"."amount_kobo" > 0),
	CONSTRAINT "fee_structure_items_position_check" CHECK ("fee_structure_items"."position" >= 0)
);
CREATE TABLE "fee_structures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"term_id" uuid NOT NULL,
	"level_id" uuid NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"status" "fee_structure_status" DEFAULT 'DRAFT' NOT NULL,
	"title" varchar(120),
	"notes" text,
	"created_by" uuid,
	"published_by" uuid,
	"published_at" timestamp with time zone,
	"archived_at" timestamp with time zone,
	"supersedes_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fee_structures_revision_positive_check" CHECK ("fee_structures"."revision" >= 1),
	CONSTRAINT "fee_structures_publication_fields_check" CHECK ((("fee_structures"."status" = 'DRAFT' AND "fee_structures"."published_at" IS NULL) OR ("fee_structures"."status" IN ('PUBLISHED', 'ARCHIVED') AND "fee_structures"."published_at" IS NOT NULL)))
);
CREATE TABLE "grade_boundaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheme_id" uuid NOT NULL,
	"grade" varchar(4) NOT NULL,
	"min_score" integer NOT NULL,
	"max_score" integer NOT NULL,
	"remark" text,
	CONSTRAINT "grade_boundaries_valid_range_check" CHECK ("grade_boundaries"."min_score" >= 0 AND "grade_boundaries"."max_score" <= 100 AND "grade_boundaries"."min_score" <= "grade_boundaries"."max_score")
);
CREATE TABLE "grading_schemes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"section" "class_level_section",
	"pass_mark" integer DEFAULT 40 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "grading_schemes_pass_mark_range_check" CHECK ("grading_schemes"."pass_mark" BETWEEN 0 AND 100)
);
CREATE TABLE "invoice_generation_batch_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"batch_id" uuid NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"invoice_id" uuid,
	"status" "invoice_generation_item_status" NOT NULL,
	"attempt_count" integer DEFAULT 1 NOT NULL,
	"error_code" varchar(80),
	"error_message" text,
	"processed_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invoice_generation_batch_items_attempt_check" CHECK ("invoice_generation_batch_items"."attempt_count" > 0),
	CONSTRAINT "invoice_generation_batch_items_outcome_check" CHECK (("invoice_generation_batch_items"."status" = 'CREATED' AND "invoice_generation_batch_items"."invoice_id" IS NOT NULL AND "invoice_generation_batch_items"."error_message" IS NULL) OR ("invoice_generation_batch_items"."status" = 'SKIPPED_EXISTING' AND "invoice_generation_batch_items"."invoice_id" IS NOT NULL) OR ("invoice_generation_batch_items"."status" = 'FAILED' AND "invoice_generation_batch_items"."invoice_id" IS NULL AND "invoice_generation_batch_items"."error_message" IS NOT NULL))
);
CREATE TABLE "invoice_generation_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"fee_structure_id" uuid NOT NULL,
	"status" "invoice_generation_batch_status" DEFAULT 'PENDING' NOT NULL,
	"requested_by" uuid NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"total_eligible" integer DEFAULT 0 NOT NULL,
	"created_count" integer DEFAULT 0 NOT NULL,
	"skipped_count" integer DEFAULT 0 NOT NULL,
	"failed_count" integer DEFAULT 0 NOT NULL,
	"idempotency_key" varchar(160),
	"summary" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invoice_generation_batches_counts_check" CHECK ("invoice_generation_batches"."total_eligible" >= 0 AND "invoice_generation_batches"."created_count" >= 0 AND "invoice_generation_batches"."skipped_count" >= 0 AND "invoice_generation_batches"."failed_count" >= 0),
	CONSTRAINT "invoice_generation_batches_counts_consistent_check" CHECK ("invoice_generation_batches"."created_count" + "invoice_generation_batches"."skipped_count" + "invoice_generation_batches"."failed_count" <= "invoice_generation_batches"."total_eligible")
);
CREATE TABLE "invoice_lines" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_id" uuid NOT NULL,
	"type" "invoice_line_type" NOT NULL,
	"fee_item_id" uuid,
	"fee_structure_item_id" uuid,
	"student_fee_selection_id" uuid,
	"is_optional" boolean DEFAULT false NOT NULL,
	"description" text NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"reason" text,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "invoice_lines_amount_sign_check" CHECK ((
        ("invoice_lines"."type" IN ('FEE', 'ARREARS', 'CHARGE') AND "invoice_lines"."amount_kobo" > 0)
        OR
        ("invoice_lines"."type" IN ('DISCOUNT', 'SCHOLARSHIP', 'WAIVER') AND "invoice_lines"."amount_kobo" < 0)
        OR
        ("invoice_lines"."type" = 'ADJUSTMENT' AND "invoice_lines"."amount_kobo" <> 0 AND "invoice_lines"."reason" IS NOT NULL)
      ))
);
CREATE TABLE "invoices" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"invoice_no" varchar(30) NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"fee_structure_id" uuid,
	"status" "invoice_status" DEFAULT 'UNPAID' NOT NULL,
	"due_date" date,
	"created_by" uuid,
	"generated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"type" varchar(60) NOT NULL,
	"payload" jsonb NOT NULL,
	"status" "job_status" DEFAULT 'PENDING' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"run_at" timestamp with time zone DEFAULT now() NOT NULL,
	"locked_at" timestamp with time zone,
	"locked_by" varchar(120),
	"max_attempts" integer DEFAULT 8 NOT NULL,
	"idempotency_key" varchar(160),
	"last_error" text,
	"result" jsonb,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	CONSTRAINT "jobs_attempts_valid_check" CHECK ("jobs"."attempts" >= 0 AND "jobs"."max_attempts" > 0 AND "jobs"."attempts" <= "jobs"."max_attempts"),
	CONSTRAINT "jobs_lease_fields_check" CHECK (("jobs"."status" = 'RUNNING' AND "jobs"."locked_at" IS NOT NULL AND "jobs"."locked_by" IS NOT NULL) OR ("jobs"."status" <> 'RUNNING' AND "jobs"."locked_by" IS NULL))
);
CREATE TABLE "lesson_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"class_subject_teacher_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"term_id" uuid NOT NULL,
	"week_number" integer NOT NULL,
	"topic" text NOT NULL,
	"objectives" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"content" text,
	"behavioural_outcome" text,
	"attachment_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" "note_status" DEFAULT 'DRAFT' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "level_subjects" (
	"level_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"is_compulsory" boolean DEFAULT true NOT NULL,
	CONSTRAINT "level_subjects_level_id_subject_id_pk" PRIMARY KEY("level_id","subject_id")
);
CREATE TABLE "login_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"ip" varchar(64),
	"success" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"type" varchar(60) NOT NULL,
	"title" text NOT NULL,
	"body" text,
	"link_path" text,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "parents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone" varchar(32),
	"email" varchar(255),
	"email_invalid" boolean DEFAULT false NOT NULL,
	"address" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "password_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"parent_user_id" uuid,
	"submitted_identifier" text NOT NULL,
	"child_reg_no" varchar(32),
	"status" "request_status" DEFAULT 'PENDING' NOT NULL,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip" varchar(64),
	"handled_by" uuid,
	"handled_at" timestamp with time zone,
	"note" text
);
CREATE TABLE "payment_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"allocated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_allocations_amount_positive_check" CHECK ("payment_allocations"."amount_kobo" > 0)
);
CREATE TABLE "payment_reversal_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reversal_id" uuid NOT NULL,
	"payment_allocation_id" uuid NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_reversal_allocations_amount_positive_check" CHECK ("payment_reversal_allocations"."amount_kobo" > 0)
);
CREATE TABLE "payment_reversals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_id" uuid NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"reason" text NOT NULL,
	"status" "payment_reversal_status" DEFAULT 'PENDING' NOT NULL,
	"provider_reference" varchar(100),
	"requested_by" uuid,
	"processed_by" uuid,
	"requested_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	"failure_reason" text,
	CONSTRAINT "payment_reversals_amount_positive_check" CHECK ("payment_reversals"."amount_kobo" > 0),
	CONSTRAINT "payment_reversals_processing_fields_check" CHECK (("payment_reversals"."status" <> 'COMPLETED' OR ("payment_reversals"."processed_at" IS NOT NULL AND "payment_reversals"."processed_by" IS NOT NULL)))
);
CREATE TABLE "payments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payer_parent_id" uuid,
	"method" "payment_method" NOT NULL,
	"status" "payment_status" DEFAULT 'PENDING' NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"currency" varchar(3) DEFAULT 'NGN' NOT NULL,
	"reference" varchar(80) NOT NULL,
	"receipt_no" varchar(30),
	"paystack_transaction_id" text,
	"paystack_channel" varchar(30),
	"gateway_response" text,
	"bank_reference" text,
	"intended_allocations" jsonb,
	"paid_at" timestamp with time zone,
	"initiated_by" uuid,
	"recorded_by" uuid,
	"note" text,
	"raw_payload" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payments_amount_positive_check" CHECK ("payments"."amount_kobo" > 0),
	CONSTRAINT "payments_manual_recorder_required_check" CHECK (("payments"."method" = 'PAYSTACK' OR "payments"."recorded_by" IS NOT NULL)),
	CONSTRAINT "payments_paystack_intent_required_check" CHECK (("payments"."method" <> 'PAYSTACK' OR "payments"."intended_allocations" IS NOT NULL)),
	CONSTRAINT "payments_paid_timestamp_required_check" CHECK ("payments"."status" NOT IN ('SUCCESS', 'PARTIALLY_REVERSED', 'REVERSED') OR "payments"."paid_at" IS NOT NULL)
);
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(100) NOT NULL,
	"name" varchar(100) NOT NULL,
	"module" varchar(50) NOT NULL,
	"description" text
);
CREATE TABLE "promotion_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"from_session_id" uuid NOT NULL,
	"to_session_id" uuid NOT NULL,
	"class_level_id" uuid NOT NULL,
	"promotion_threshold" numeric(5, 2) DEFAULT '45.00' NOT NULL,
	"initiated_by" uuid NOT NULL,
	"status" "promotion_batch_status" DEFAULT 'DRAFT' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	CONSTRAINT "promotion_batches_distinct_sessions_check" CHECK ("promotion_batches"."from_session_id" <> "promotion_batches"."to_session_id"),
	CONSTRAINT "promotion_batches_threshold_range_check" CHECK ("promotion_batches"."promotion_threshold" >= 0 AND "promotion_batches"."promotion_threshold" <= 100)
);
CREATE TABLE "promotion_decisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"promotion_batch_id" uuid NOT NULL,
	"student_id" uuid NOT NULL,
	"from_enrollment_id" uuid NOT NULL,
	"to_enrollment_id" uuid,
	"average_at_decision" numeric(8, 4),
	"decision" "promotion_decision_type" NOT NULL,
	"remarks" text,
	"decided_by" uuid NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "promotion_decisions_average_range_check" CHECK ("promotion_decisions"."average_at_decision" IS NULL OR ("promotion_decisions"."average_at_decision" >= 0 AND "promotion_decisions"."average_at_decision" <= 100)),
	CONSTRAINT "promotion_decisions_target_enrollment_check" CHECK ((
        ("promotion_decisions"."decision" IN ('PROMOTED', 'REPEATED') AND "promotion_decisions"."to_enrollment_id" IS NOT NULL)
        OR
        ("promotion_decisions"."decision" IN ('GRADUATED', 'WITHDRAWN', 'TRANSFERRED') AND "promotion_decisions"."to_enrollment_id" IS NULL)
      ))
);
CREATE TABLE "result_entries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sheet_id" uuid NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"component_id" uuid NOT NULL,
	"score" numeric(6, 2),
	"is_absent" boolean DEFAULT false NOT NULL,
	"entered_by" uuid,
	"updated_by" uuid,
	"entered_at" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "result_entries_score_state_check" CHECK ((
        ("result_entries"."score" IS NULL OR "result_entries"."score" >= 0)
        AND
        ("result_entries"."is_absent" = false OR "result_entries"."score" IS NULL)
      ))
);
CREATE TABLE "result_sheets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"term_id" uuid NOT NULL,
	"class_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"class_subject_teacher_id" uuid NOT NULL,
	"scheme_id" uuid NOT NULL,
	"status" "sheet_status" DEFAULT 'DRAFT' NOT NULL,
	"returned_note" text,
	"submitted_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	"published_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "result_sheets_publication_fields_check" CHECK ((
        ("result_sheets"."status" = 'DRAFT')
        OR
        ("result_sheets"."status" = 'SUBMITTED' AND "result_sheets"."submitted_at" IS NOT NULL)
        OR
        ("result_sheets"."status" = 'PUBLISHED' AND "result_sheets"."submitted_at" IS NOT NULL AND "result_sheets"."published_at" IS NOT NULL AND "result_sheets"."published_by" IS NOT NULL)
      ))
);
CREATE TABLE "result_summaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sheet_id" uuid NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"total" numeric(6, 2),
	"grade" varchar(4),
	"remark" text,
	"subject_position" integer,
	"class_average" numeric(6, 2),
	CONSTRAINT "result_summaries_total_nonnegative_check" CHECK ("result_summaries"."total" IS NULL OR "result_summaries"."total" >= 0)
);
CREATE TABLE "result_unlock_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"sheet_id" uuid NOT NULL,
	"requested_by" uuid NOT NULL,
	"reason" text NOT NULL,
	"status" "request_status" DEFAULT 'PENDING' NOT NULL,
	"handled_by" uuid,
	"handled_at" timestamp with time zone,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
CREATE TABLE "roles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(50) NOT NULL,
	"name" varchar(80) NOT NULL,
	"description" text,
	"rank" integer DEFAULT 0 NOT NULL,
	"is_system" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "roles_rank_nonnegative_check" CHECK ("roles"."rank" >= 0)
);
CREATE TABLE "school_calendar_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"event_type" "calendar_event_type" DEFAULT 'OTHER' NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"is_all_day" boolean DEFAULT true NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "school_calendar_events_date_range_check" CHECK ("school_calendar_events"."end_date" >= "school_calendar_events"."start_date")
);
CREATE TABLE "school_settings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"singleton_key" integer DEFAULT 1 NOT NULL,
	"name" text NOT NULL,
	"motto" text,
	"address" text,
	"phone" varchar(32),
	"email" varchar(255),
	"logo_key" text,
	"principal_name" text,
	"principal_signature_key" text,
	"stamp_key" text,
	"report_footer" text,
	"privacy_notice" text,
	"hold_results_for_fees" boolean DEFAULT false NOT NULL,
	"students_see_fees" boolean DEFAULT true NOT NULL,
	"allow_instalments" boolean DEFAULT true NOT NULL,
	"allow_online_payments" boolean DEFAULT false NOT NULL,
	"fee_bank_name" varchar(100),
	"fee_account_name" varchar(160),
	"fee_account_number" varchar(30),
	"fee_bank_instructions" text,
	"payment_whatsapp_number" varchar(20),
	"default_promotion_threshold" numeric(5, 2) DEFAULT '45.00' NOT NULL,
	"absence_email_enabled" boolean DEFAULT false NOT NULL,
	"daily_bulk_email_cap" integer DEFAULT 250 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "school_settings_singleton_check" CHECK ("school_settings"."singleton_key" = 1),
	CONSTRAINT "school_settings_promotion_threshold_range_check" CHECK ("school_settings"."default_promotion_threshold" >= 0 AND "school_settings"."default_promotion_threshold" <= 100)
);
CREATE TABLE "staff" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"staff_no" varchar(30),
	"type" "staff_type" NOT NULL,
	"designation" "staff_designation" NOT NULL,
	"job_title" text,
	"department_id" uuid,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone" varchar(32),
	"email" varchar(255),
	"photo_key" text,
	"date_joined" date,
	"status" "staff_status" DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "staff_hod_department_required_check" CHECK ("staff"."designation" <> 'HEAD_OF_DEPARTMENT' OR "staff"."department_id" IS NOT NULL)
);
CREATE TABLE "student_documents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"student_id" uuid NOT NULL,
	"document_type" varchar(40) NOT NULL,
	"title" text NOT NULL,
	"file_key" text NOT NULL,
	"content_type" varchar(100),
	"size_bytes" integer,
	"uploaded_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_documents_size_check" CHECK ("student_documents"."size_bytes" IS NULL OR "student_documents"."size_bytes" >= 0)
);
CREATE TABLE "student_fee_selections" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"fee_structure_item_id" uuid NOT NULL,
	"selected_by_parent_id" uuid NOT NULL,
	"status" "student_fee_selection_status" DEFAULT 'SELECTED' NOT NULL,
	"selected_at" timestamp with time zone DEFAULT now() NOT NULL,
	"charged_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"note" text,
	CONSTRAINT "student_fee_selections_status_fields_check" CHECK ((("student_fee_selections"."status" = 'SELECTED' AND "student_fee_selections"."charged_at" IS NULL AND "student_fee_selections"."cancelled_at" IS NULL) OR ("student_fee_selections"."status" = 'CHARGED' AND "student_fee_selections"."charged_at" IS NOT NULL AND "student_fee_selections"."cancelled_at" IS NULL) OR ("student_fee_selections"."status" = 'CANCELLED' AND "student_fee_selections"."cancelled_at" IS NOT NULL AND "student_fee_selections"."charged_at" IS NULL)))
);
CREATE TABLE "student_guardians" (
	"student_id" uuid NOT NULL,
	"parent_id" uuid NOT NULL,
	"relationship" text,
	"is_primary" boolean DEFAULT false NOT NULL,
	"is_emergency_contact" boolean DEFAULT false NOT NULL,
	"can_receive_results" boolean DEFAULT true NOT NULL,
	"can_receive_notifications" boolean DEFAULT true NOT NULL,
	"can_pickup_student" boolean DEFAULT false NOT NULL,
	CONSTRAINT "student_guardians_student_id_parent_id_pk" PRIMARY KEY("student_id","parent_id")
);
CREATE TABLE "student_session_summaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"through_term_id" uuid NOT NULL,
	"average" numeric(8, 4) NOT NULL,
	"position" integer NOT NULL,
	"class_size" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "student_session_summaries_valid_check" CHECK ("student_session_summaries"."average" >= 0 AND "student_session_summaries"."average" <= 100 AND "student_session_summaries"."position" >= 1 AND "student_session_summaries"."class_size" >= 1)
);
CREATE TABLE "student_subjects" (
	"enrollment_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	CONSTRAINT "student_subjects_enrollment_id_subject_id_pk" PRIMARY KEY("enrollment_id","subject_id")
);
CREATE TABLE "students" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"reg_no" varchar(32) NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"other_names" text,
	"gender" "gender",
	"date_of_birth" date,
	"photo_key" text,
	"previous_school" text,
	"medical_notes" text,
	"status" "student_status" DEFAULT 'ACTIVE' NOT NULL,
	"admitted_at" date,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "subjects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"code" varchar(20),
	"department_id" uuid,
	"is_active" boolean DEFAULT true NOT NULL
);
CREATE TABLE "term_reports" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"term_id" uuid NOT NULL,
	"enrollment_id" uuid NOT NULL,
	"total_score" numeric(8, 2),
	"average" numeric(6, 2),
	"position" integer,
	"class_size" integer,
	"form_teacher_comment" text,
	"principal_comment" text,
	"days_present" integer,
	"days_absent" integer,
	"comments_done_at" timestamp with time zone,
	"published_at" timestamp with time zone,
	CONSTRAINT "term_reports_average_range_check" CHECK ("term_reports"."average" IS NULL OR ("term_reports"."average" >= 0 AND "term_reports"."average" <= 100))
);
CREATE TABLE "terms" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"number" integer NOT NULL,
	"name" varchar(30) NOT NULL,
	"start_date" date,
	"end_date" date,
	"next_term_begins" date,
	"status" "term_status" DEFAULT 'UPCOMING' NOT NULL,
	"closed_at" timestamp with time zone,
	CONSTRAINT "terms_date_range_check" CHECK ("terms"."start_date" IS NULL OR "terms"."end_date" IS NULL OR "terms"."end_date" >= "terms"."start_date")
);
CREATE TABLE "user_roles" (
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"assigned_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	CONSTRAINT "user_roles_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" "user_status" DEFAULT 'ACTIVE' NOT NULL,
	"email" varchar(255),
	"phone" varchar(32),
	"reg_no" varchar(32),
	"password_hash" text NOT NULL,
	"must_change_password" boolean DEFAULT true NOT NULL,
	"temp_password_expires_at" timestamp with time zone,
	"password_changed_at" timestamp with time zone,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"last_login_at" timestamp with time zone,
	"totp_secret" text,
	"totp_enabled" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE "webhook_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" varchar(30) NOT NULL,
	"event_key" text NOT NULL,
	"event_type" text NOT NULL,
	"payload" jsonb NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	"processed_at" timestamp with time zone,
	"error" text
);

ALTER TABLE "academic_sessions" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "academic_sessions" TO service_role;
ALTER TABLE "assessment_components" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "assessment_components" TO service_role;
ALTER TABLE "attendance_entries" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "attendance_entries" TO service_role;
ALTER TABLE "attendance_sessions" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "attendance_sessions" TO service_role;
ALTER TABLE "audit_log" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "audit_log" TO service_role;
ALTER TABLE "auth_sessions" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "auth_sessions" TO service_role;
ALTER TABLE "behaviour_ratings" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "behaviour_ratings" TO service_role;
ALTER TABLE "behaviour_traits" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "behaviour_traits" TO service_role;
ALTER TABLE "class_levels" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "class_levels" TO service_role;
ALTER TABLE "class_subject_teachers" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "class_subject_teachers" TO service_role;
ALTER TABLE "class_teacher_assignments" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "class_teacher_assignments" TO service_role;
ALTER TABLE "class_term_result_approvals" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "class_term_result_approvals" TO service_role;
ALTER TABLE "classes" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "classes" TO service_role;
ALTER TABLE "communication_recipients" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "communication_recipients" TO service_role;
ALTER TABLE "communications" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "communications" TO service_role;
ALTER TABLE "counters" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "counters" TO service_role;
ALTER TABLE "departments" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "departments" TO service_role;
ALTER TABLE "email_batches" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "email_batches" TO service_role;
ALTER TABLE "email_outbox" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "email_outbox" TO service_role;
ALTER TABLE "email_quota" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "email_quota" TO service_role;
ALTER TABLE "enrollment_class_history" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "enrollment_class_history" TO service_role;
ALTER TABLE "enrollments" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "enrollments" TO service_role;
ALTER TABLE "expense_categories" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "expense_categories" TO service_role;
ALTER TABLE "expenses" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "expenses" TO service_role;
ALTER TABLE "fee_items" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "fee_items" TO service_role;
ALTER TABLE "fee_structure_items" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "fee_structure_items" TO service_role;
ALTER TABLE "fee_structures" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "fee_structures" TO service_role;
ALTER TABLE "grade_boundaries" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "grade_boundaries" TO service_role;
ALTER TABLE "grading_schemes" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "grading_schemes" TO service_role;
ALTER TABLE "invoice_generation_batch_items" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "invoice_generation_batch_items" TO service_role;
ALTER TABLE "invoice_generation_batches" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "invoice_generation_batches" TO service_role;
ALTER TABLE "invoice_lines" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "invoice_lines" TO service_role;
ALTER TABLE "invoices" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "invoices" TO service_role;
ALTER TABLE "jobs" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "jobs" TO service_role;
ALTER TABLE "lesson_notes" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "lesson_notes" TO service_role;
ALTER TABLE "level_subjects" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "level_subjects" TO service_role;
ALTER TABLE "login_attempts" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "login_attempts" TO service_role;
ALTER TABLE "notifications" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "notifications" TO service_role;
ALTER TABLE "parents" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "parents" TO service_role;
ALTER TABLE "password_requests" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "password_requests" TO service_role;
ALTER TABLE "payment_allocations" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "payment_allocations" TO service_role;
ALTER TABLE "payment_reversal_allocations" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "payment_reversal_allocations" TO service_role;
ALTER TABLE "payment_reversals" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "payment_reversals" TO service_role;
ALTER TABLE "payments" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "payments" TO service_role;
ALTER TABLE "permissions" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "permissions" TO service_role;
ALTER TABLE "promotion_batches" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "promotion_batches" TO service_role;
ALTER TABLE "promotion_decisions" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "promotion_decisions" TO service_role;
ALTER TABLE "result_entries" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "result_entries" TO service_role;
ALTER TABLE "result_sheets" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "result_sheets" TO service_role;
ALTER TABLE "result_summaries" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "result_summaries" TO service_role;
ALTER TABLE "result_unlock_requests" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "result_unlock_requests" TO service_role;
ALTER TABLE "role_permissions" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "role_permissions" TO service_role;
ALTER TABLE "roles" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "roles" TO service_role;
ALTER TABLE "school_calendar_events" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "school_calendar_events" TO service_role;
ALTER TABLE "school_settings" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "school_settings" TO service_role;
ALTER TABLE "staff" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "staff" TO service_role;
ALTER TABLE "student_documents" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "student_documents" TO service_role;
ALTER TABLE "student_fee_selections" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "student_fee_selections" TO service_role;
ALTER TABLE "student_guardians" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "student_guardians" TO service_role;
ALTER TABLE "student_session_summaries" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "student_session_summaries" TO service_role;
ALTER TABLE "student_subjects" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "student_subjects" TO service_role;
ALTER TABLE "students" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "students" TO service_role;
ALTER TABLE "subjects" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "subjects" TO service_role;
ALTER TABLE "term_reports" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "term_reports" TO service_role;
ALTER TABLE "terms" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "terms" TO service_role;
ALTER TABLE "user_roles" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "user_roles" TO service_role;
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "users" TO service_role;
ALTER TABLE "webhook_events" ENABLE ROW LEVEL SECURITY;
GRANT SELECT, INSERT, UPDATE, DELETE ON "webhook_events" TO service_role;