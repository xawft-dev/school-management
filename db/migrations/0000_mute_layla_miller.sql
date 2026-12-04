CREATE TYPE "public"."attendance_register_status" AS ENUM('DRAFT', 'SUBMITTED');--> statement-breakpoint
CREATE TYPE "public"."attendance_status" AS ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED');--> statement-breakpoint
CREATE TYPE "public"."audience_type" AS ENUM('ALL_PARENTS', 'CLASS', 'PARENT');--> statement-breakpoint
CREATE TYPE "public"."batch_status" AS ENUM('PENDING', 'PROCESSING', 'PAUSED_QUOTA', 'COMPLETED', 'FAILED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."calendar_event_type" AS ENUM('PUBLIC_HOLIDAY', 'MID_TERM_BREAK', 'SCHOOL_EVENT', 'EXAMINATION', 'RESUMPTION', 'SCHOOL_CLOSURE', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."class_level_section" AS ENUM('KINDERGARTEN', 'NURSERY', 'PRIMARY', 'JUNIOR_SECONDARY', 'SENIOR_SECONDARY');--> statement-breakpoint
CREATE TYPE "public"."class_term_approval_status" AS ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'LOCKED');--> statement-breakpoint
CREATE TYPE "public"."communication_delivery_status" AS ENUM('PENDING', 'DELIVERED', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."communication_target_type" AS ENUM('INDIVIDUAL', 'CLASS', 'ALL_GUARDIANS');--> statement-breakpoint
CREATE TYPE "public"."communication_type" AS ENUM('ALERT', 'ANNOUNCEMENT', 'REMINDER');--> statement-breakpoint
CREATE TYPE "public"."email_priority" AS ENUM('HIGH', 'BULK');--> statement-breakpoint
CREATE TYPE "public"."email_status" AS ENUM('PENDING', 'SENDING', 'SENT', 'FAILED', 'CANCELLED', 'SKIPPED');--> statement-breakpoint
CREATE TYPE "public"."enrollment_end_reason" AS ENUM('PROMOTED', 'REPEATED', 'GRADUATED', 'WITHDRAWN', 'TRANSFERRED');--> statement-breakpoint
CREATE TYPE "public"."enrollment_status" AS ENUM('PENDING_PLACEMENT', 'ACTIVE', 'ENDED');--> statement-breakpoint
CREATE TYPE "public"."expense_payment_method" AS ENUM('CASH', 'BANK_TRANSFER', 'CHEQUE', 'CARD', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."expense_status" AS ENUM('DRAFT', 'SUBMITTED', 'APPROVED', 'PAID', 'REJECTED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."fee_structure_status" AS ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED');--> statement-breakpoint
CREATE TYPE "public"."gender" AS ENUM('MALE', 'FEMALE');--> statement-breakpoint
CREATE TYPE "public"."invoice_generation_batch_status" AS ENUM('PENDING', 'PROCESSING', 'COMPLETED', 'COMPLETED_WITH_ERRORS', 'FAILED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."invoice_generation_item_status" AS ENUM('CREATED', 'SKIPPED_EXISTING', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."invoice_line_type" AS ENUM('FEE', 'ARREARS', 'CHARGE', 'DISCOUNT', 'SCHOLARSHIP', 'WAIVER', 'ADJUSTMENT');--> statement-breakpoint
CREATE TYPE "public"."invoice_status" AS ENUM('UNPAID', 'PART_PAID', 'PAID');--> statement-breakpoint
CREATE TYPE "public"."job_status" AS ENUM('PENDING', 'RUNNING', 'DONE', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."note_status" AS ENUM('DRAFT', 'FINAL');--> statement-breakpoint
CREATE TYPE "public"."payment_method" AS ENUM('PAYSTACK', 'CASH', 'BANK_TRANSFER');--> statement-breakpoint
CREATE TYPE "public"."payment_reversal_status" AS ENUM('PENDING', 'COMPLETED', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('PENDING', 'SUCCESS', 'FAILED', 'PARTIALLY_REVERSED', 'REVERSED');--> statement-breakpoint
CREATE TYPE "public"."promotion_batch_status" AS ENUM('DRAFT', 'PROCESSING', 'COMPLETED', 'FAILED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."promotion_decision_type" AS ENUM('PROMOTED', 'REPEATED', 'GRADUATED', 'WITHDRAWN', 'TRANSFERRED');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('PENDING', 'DONE', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."sheet_status" AS ENUM('DRAFT', 'SUBMITTED', 'PUBLISHED');--> statement-breakpoint
CREATE TYPE "public"."staff_designation" AS ENUM('PRINCIPAL', 'VICE_PRINCIPAL', 'TEACHER', 'HEAD_OF_DEPARTMENT', 'BURSAR', 'ACCOUNTANT', 'FINANCE_OFFICER', 'CASHIER', 'SECRETARY', 'REGISTRAR', 'ADMINISTRATIVE_OFFICER', 'ADMINISTRATOR', 'EXAM_OFFICER', 'ADMISSIONS_OFFICER', 'LAB_TECHNICIAN', 'MAINTENANCE', 'LIBRARIAN', 'SCHOOL_COUNSELLOR', 'SCHOOL_NURSE', 'IT_SUPPORT', 'SECURITY', 'DRIVER', 'CLEANER', 'OTHER');--> statement-breakpoint
CREATE TYPE "public"."staff_status" AS ENUM('ACTIVE', 'ON_LEAVE', 'RESIGNED');--> statement-breakpoint
CREATE TYPE "public"."staff_type" AS ENUM('TEACHING', 'NON_TEACHING');--> statement-breakpoint
CREATE TYPE "public"."student_fee_selection_status" AS ENUM('SELECTED', 'CHARGED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."student_status" AS ENUM('ACTIVE', 'WITHDRAWN', 'TRANSFERRED', 'GRADUATED');--> statement-breakpoint
CREATE TYPE "public"."term_status" AS ENUM('UPCOMING', 'CURRENT', 'CLOSED');--> statement-breakpoint
CREATE TYPE "public"."trait_category" AS ENUM('AFFECTIVE', 'PSYCHOMOTOR');--> statement-breakpoint
CREATE TYPE "public"."user_status" AS ENUM('ACTIVE', 'DISABLED');--> statement-breakpoint
CREATE TABLE "academic_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(20) NOT NULL,
	"start_date" date,
	"end_date" date,
	"is_current" boolean DEFAULT false NOT NULL,
	CONSTRAINT "academic_sessions_date_range_check" CHECK ("academic_sessions"."start_date" IS NULL OR "academic_sessions"."end_date" IS NULL OR "academic_sessions"."end_date" >= "academic_sessions"."start_date")
);
--> statement-breakpoint
CREATE TABLE "assessment_components" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheme_id" uuid NOT NULL,
	"name" varchar(40) NOT NULL,
	"max_score" integer NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "assessment_components_max_score_positive_check" CHECK ("assessment_components"."max_score" > 0)
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "behaviour_ratings" (
	"term_report_id" uuid NOT NULL,
	"trait_id" uuid NOT NULL,
	"rating" integer NOT NULL,
	CONSTRAINT "behaviour_ratings_term_report_id_trait_id_pk" PRIMARY KEY("term_report_id","trait_id"),
	CONSTRAINT "behaviour_ratings_range_check" CHECK ("behaviour_ratings"."rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
CREATE TABLE "behaviour_traits" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(60) NOT NULL,
	"category" "trait_category" NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE TABLE "class_levels" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(50) NOT NULL,
	"section" "class_level_section" NOT NULL,
	"rank" integer NOT NULL,
	"next_class_level_id" uuid,
	CONSTRAINT "class_levels_no_self_promotion_check" CHECK ("class_levels"."next_class_level_id" IS NULL OR "class_levels"."next_class_level_id" <> "class_levels"."id")
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "counters" (
	"key" text PRIMARY KEY NOT NULL,
	"value" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "departments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"code" varchar(20),
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "email_quota" (
	"provider" varchar(20) NOT NULL,
	"day" date NOT NULL,
	"sent_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "email_quota_provider_day_pk" PRIMARY KEY("provider","day")
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "expense_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"description" text,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "fee_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "grade_boundaries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"scheme_id" uuid NOT NULL,
	"grade" varchar(4) NOT NULL,
	"min_score" integer NOT NULL,
	"max_score" integer NOT NULL,
	"remark" text,
	CONSTRAINT "grade_boundaries_valid_range_check" CHECK ("grade_boundaries"."min_score" >= 0 AND "grade_boundaries"."max_score" <= 100 AND "grade_boundaries"."min_score" <= "grade_boundaries"."max_score")
);
--> statement-breakpoint
CREATE TABLE "grading_schemes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"section" "class_level_section",
	"pass_mark" integer DEFAULT 40 NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "grading_schemes_pass_mark_range_check" CHECK ("grading_schemes"."pass_mark" BETWEEN 0 AND 100)
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "level_subjects" (
	"level_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	"is_compulsory" boolean DEFAULT true NOT NULL,
	CONSTRAINT "level_subjects_level_id_subject_id_pk" PRIMARY KEY("level_id","subject_id")
);
--> statement-breakpoint
CREATE TABLE "login_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"identifier" text NOT NULL,
	"ip" varchar(64),
	"success" boolean NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "payment_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"payment_id" uuid NOT NULL,
	"invoice_id" uuid NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"allocated_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_allocations_amount_positive_check" CHECK ("payment_allocations"."amount_kobo" > 0)
);
--> statement-breakpoint
CREATE TABLE "payment_reversal_allocations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reversal_id" uuid NOT NULL,
	"payment_allocation_id" uuid NOT NULL,
	"amount_kobo" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "payment_reversal_allocations_amount_positive_check" CHECK ("payment_reversal_allocations"."amount_kobo" > 0)
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "permissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" varchar(100) NOT NULL,
	"name" varchar(100) NOT NULL,
	"module" varchar(50) NOT NULL,
	"description" text
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "role_permissions" (
	"role_id" uuid NOT NULL,
	"permission_id" uuid NOT NULL,
	CONSTRAINT "role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "student_subjects" (
	"enrollment_id" uuid NOT NULL,
	"subject_id" uuid NOT NULL,
	CONSTRAINT "student_subjects_enrollment_id_subject_id_pk" PRIMARY KEY("enrollment_id","subject_id")
);
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "subjects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" varchar(80) NOT NULL,
	"code" varchar(20),
	"department_id" uuid,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"user_id" uuid NOT NULL,
	"role_id" uuid NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"assigned_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone,
	CONSTRAINT "user_roles_user_id_role_id_pk" PRIMARY KEY("user_id","role_id")
);
--> statement-breakpoint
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
--> statement-breakpoint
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
--> statement-breakpoint
ALTER TABLE "assessment_components" ADD CONSTRAINT "assessment_components_scheme_id_grading_schemes_id_fk" FOREIGN KEY ("scheme_id") REFERENCES "public"."grading_schemes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_entries" ADD CONSTRAINT "attendance_entries_attendance_session_id_attendance_sessions_id_fk" FOREIGN KEY ("attendance_session_id") REFERENCES "public"."attendance_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_entries" ADD CONSTRAINT "attendance_entries_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_entries" ADD CONSTRAINT "attendance_entries_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_sessions" ADD CONSTRAINT "attendance_sessions_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_sessions" ADD CONSTRAINT "attendance_sessions_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attendance_sessions" ADD CONSTRAINT "attendance_sessions_marked_by_users_id_fk" FOREIGN KEY ("marked_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_log" ADD CONSTRAINT "audit_log_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "auth_sessions" ADD CONSTRAINT "auth_sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "behaviour_ratings" ADD CONSTRAINT "behaviour_ratings_term_report_id_term_reports_id_fk" FOREIGN KEY ("term_report_id") REFERENCES "public"."term_reports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "behaviour_ratings" ADD CONSTRAINT "behaviour_ratings_trait_id_behaviour_traits_id_fk" FOREIGN KEY ("trait_id") REFERENCES "public"."behaviour_traits"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_levels" ADD CONSTRAINT "class_levels_next_class_level_id_class_levels_id_fk" FOREIGN KEY ("next_class_level_id") REFERENCES "public"."class_levels"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_subject_teachers" ADD CONSTRAINT "class_subject_teachers_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_subject_teachers" ADD CONSTRAINT "class_subject_teachers_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_subject_teachers" ADD CONSTRAINT "class_subject_teachers_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_subject_teachers" ADD CONSTRAINT "class_subject_teachers_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_teacher_assignments" ADD CONSTRAINT "class_teacher_assignments_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_teacher_assignments" ADD CONSTRAINT "class_teacher_assignments_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_teacher_assignments" ADD CONSTRAINT "class_teacher_assignments_session_id_academic_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."academic_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_teacher_assignments" ADD CONSTRAINT "class_teacher_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_teacher_assignments" ADD CONSTRAINT "class_teacher_assignments_class_session_fk" FOREIGN KEY ("class_id","session_id") REFERENCES "public"."classes"("id","session_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_term_result_approvals" ADD CONSTRAINT "class_term_result_approvals_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_term_result_approvals" ADD CONSTRAINT "class_term_result_approvals_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_term_result_approvals" ADD CONSTRAINT "class_term_result_approvals_submitted_by_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_term_result_approvals" ADD CONSTRAINT "class_term_result_approvals_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "class_term_result_approvals" ADD CONSTRAINT "class_term_result_approvals_returned_by_users_id_fk" FOREIGN KEY ("returned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_session_id_academic_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."academic_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "classes" ADD CONSTRAINT "classes_level_id_class_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."class_levels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communication_recipients" ADD CONSTRAINT "communication_recipients_communication_id_communications_id_fk" FOREIGN KEY ("communication_id") REFERENCES "public"."communications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communication_recipients" ADD CONSTRAINT "communication_recipients_parent_id_parents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communication_recipients" ADD CONSTRAINT "communication_recipients_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communications" ADD CONSTRAINT "communications_sender_id_users_id_fk" FOREIGN KEY ("sender_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communications" ADD CONSTRAINT "communications_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "communications" ADD CONSTRAINT "communications_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_batches" ADD CONSTRAINT "email_batches_communication_id_communications_id_fk" FOREIGN KEY ("communication_id") REFERENCES "public"."communications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_batches" ADD CONSTRAINT "email_batches_audience_class_id_classes_id_fk" FOREIGN KEY ("audience_class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_batches" ADD CONSTRAINT "email_batches_audience_parent_id_parents_id_fk" FOREIGN KEY ("audience_parent_id") REFERENCES "public"."parents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_batches" ADD CONSTRAINT "email_batches_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "email_outbox" ADD CONSTRAINT "email_outbox_batch_id_email_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."email_batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment_class_history" ADD CONSTRAINT "enrollment_class_history_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment_class_history" ADD CONSTRAINT "enrollment_class_history_from_class_id_classes_id_fk" FOREIGN KEY ("from_class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment_class_history" ADD CONSTRAINT "enrollment_class_history_to_class_id_classes_id_fk" FOREIGN KEY ("to_class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment_class_history" ADD CONSTRAINT "enrollment_class_history_effective_from_term_id_terms_id_fk" FOREIGN KEY ("effective_from_term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollment_class_history" ADD CONSTRAINT "enrollment_class_history_changed_by_users_id_fk" FOREIGN KEY ("changed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_class_level_id_class_levels_id_fk" FOREIGN KEY ("class_level_id") REFERENCES "public"."class_levels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_session_id_academic_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."academic_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "enrollments" ADD CONSTRAINT "enrollments_class_session_level_fk" FOREIGN KEY ("class_id","session_id","class_level_id") REFERENCES "public"."classes"("id","session_id","level_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_category_id_expense_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."expense_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "expenses" ADD CONSTRAINT "expenses_paid_by_users_id_fk" FOREIGN KEY ("paid_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structure_items" ADD CONSTRAINT "fee_structure_items_fee_structure_id_fee_structures_id_fk" FOREIGN KEY ("fee_structure_id") REFERENCES "public"."fee_structures"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structure_items" ADD CONSTRAINT "fee_structure_items_fee_item_id_fee_items_id_fk" FOREIGN KEY ("fee_item_id") REFERENCES "public"."fee_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_level_id_class_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."class_levels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_published_by_users_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fee_structures" ADD CONSTRAINT "fee_structures_supersedes_id_fee_structures_id_fk" FOREIGN KEY ("supersedes_id") REFERENCES "public"."fee_structures"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "grade_boundaries" ADD CONSTRAINT "grade_boundaries_scheme_id_grading_schemes_id_fk" FOREIGN KEY ("scheme_id") REFERENCES "public"."grading_schemes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_generation_batch_items" ADD CONSTRAINT "invoice_generation_batch_items_batch_id_invoice_generation_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."invoice_generation_batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_generation_batch_items" ADD CONSTRAINT "invoice_generation_batch_items_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_generation_batch_items" ADD CONSTRAINT "invoice_generation_batch_items_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_generation_batches" ADD CONSTRAINT "invoice_generation_batches_fee_structure_id_fee_structures_id_fk" FOREIGN KEY ("fee_structure_id") REFERENCES "public"."fee_structures"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_generation_batches" ADD CONSTRAINT "invoice_generation_batches_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_fee_item_id_fee_items_id_fk" FOREIGN KEY ("fee_item_id") REFERENCES "public"."fee_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_fee_structure_item_id_fee_structure_items_id_fk" FOREIGN KEY ("fee_structure_item_id") REFERENCES "public"."fee_structure_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_student_fee_selection_id_student_fee_selections_id_fk" FOREIGN KEY ("student_fee_selection_id") REFERENCES "public"."student_fee_selections"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoice_lines" ADD CONSTRAINT "invoice_lines_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_fee_structure_id_fee_structures_id_fk" FOREIGN KEY ("fee_structure_id") REFERENCES "public"."fee_structures"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invoices" ADD CONSTRAINT "invoices_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_notes" ADD CONSTRAINT "lesson_notes_class_subject_teacher_id_class_subject_teachers_id_fk" FOREIGN KEY ("class_subject_teacher_id") REFERENCES "public"."class_subject_teachers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_notes" ADD CONSTRAINT "lesson_notes_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_notes" ADD CONSTRAINT "lesson_notes_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_notes" ADD CONSTRAINT "lesson_notes_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_notes" ADD CONSTRAINT "lesson_notes_assignment_matches_class_subject_fk" FOREIGN KEY ("class_subject_teacher_id","class_id","subject_id") REFERENCES "public"."class_subject_teachers"("id","class_id","subject_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_subjects" ADD CONSTRAINT "level_subjects_level_id_class_levels_id_fk" FOREIGN KEY ("level_id") REFERENCES "public"."class_levels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "level_subjects" ADD CONSTRAINT "level_subjects_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "parents" ADD CONSTRAINT "parents_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "password_requests" ADD CONSTRAINT "password_requests_parent_user_id_users_id_fk" FOREIGN KEY ("parent_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "password_requests" ADD CONSTRAINT "password_requests_handled_by_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_invoice_id_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_allocations" ADD CONSTRAINT "payment_allocations_allocated_by_users_id_fk" FOREIGN KEY ("allocated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_reversal_allocations" ADD CONSTRAINT "payment_reversal_allocations_reversal_id_payment_reversals_id_fk" FOREIGN KEY ("reversal_id") REFERENCES "public"."payment_reversals"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_reversal_allocations" ADD CONSTRAINT "payment_reversal_allocations_payment_allocation_id_payment_allocations_id_fk" FOREIGN KEY ("payment_allocation_id") REFERENCES "public"."payment_allocations"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_reversals" ADD CONSTRAINT "payment_reversals_payment_id_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."payments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_reversals" ADD CONSTRAINT "payment_reversals_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payment_reversals" ADD CONSTRAINT "payment_reversals_processed_by_users_id_fk" FOREIGN KEY ("processed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_payer_parent_id_parents_id_fk" FOREIGN KEY ("payer_parent_id") REFERENCES "public"."parents"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_initiated_by_users_id_fk" FOREIGN KEY ("initiated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_batches" ADD CONSTRAINT "promotion_batches_from_session_id_academic_sessions_id_fk" FOREIGN KEY ("from_session_id") REFERENCES "public"."academic_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_batches" ADD CONSTRAINT "promotion_batches_to_session_id_academic_sessions_id_fk" FOREIGN KEY ("to_session_id") REFERENCES "public"."academic_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_batches" ADD CONSTRAINT "promotion_batches_class_level_id_class_levels_id_fk" FOREIGN KEY ("class_level_id") REFERENCES "public"."class_levels"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_batches" ADD CONSTRAINT "promotion_batches_initiated_by_users_id_fk" FOREIGN KEY ("initiated_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_decisions" ADD CONSTRAINT "promotion_decisions_promotion_batch_id_promotion_batches_id_fk" FOREIGN KEY ("promotion_batch_id") REFERENCES "public"."promotion_batches"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_decisions" ADD CONSTRAINT "promotion_decisions_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_decisions" ADD CONSTRAINT "promotion_decisions_from_enrollment_id_enrollments_id_fk" FOREIGN KEY ("from_enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_decisions" ADD CONSTRAINT "promotion_decisions_to_enrollment_id_enrollments_id_fk" FOREIGN KEY ("to_enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "promotion_decisions" ADD CONSTRAINT "promotion_decisions_decided_by_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_entries" ADD CONSTRAINT "result_entries_sheet_id_result_sheets_id_fk" FOREIGN KEY ("sheet_id") REFERENCES "public"."result_sheets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_entries" ADD CONSTRAINT "result_entries_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_entries" ADD CONSTRAINT "result_entries_component_id_assessment_components_id_fk" FOREIGN KEY ("component_id") REFERENCES "public"."assessment_components"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_entries" ADD CONSTRAINT "result_entries_entered_by_users_id_fk" FOREIGN KEY ("entered_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_entries" ADD CONSTRAINT "result_entries_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_class_id_classes_id_fk" FOREIGN KEY ("class_id") REFERENCES "public"."classes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_class_subject_teacher_id_class_subject_teachers_id_fk" FOREIGN KEY ("class_subject_teacher_id") REFERENCES "public"."class_subject_teachers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_scheme_id_grading_schemes_id_fk" FOREIGN KEY ("scheme_id") REFERENCES "public"."grading_schemes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_published_by_users_id_fk" FOREIGN KEY ("published_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_sheets" ADD CONSTRAINT "result_sheets_assignment_matches_class_subject_fk" FOREIGN KEY ("class_subject_teacher_id","class_id","subject_id") REFERENCES "public"."class_subject_teachers"("id","class_id","subject_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_summaries" ADD CONSTRAINT "result_summaries_sheet_id_result_sheets_id_fk" FOREIGN KEY ("sheet_id") REFERENCES "public"."result_sheets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_summaries" ADD CONSTRAINT "result_summaries_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_unlock_requests" ADD CONSTRAINT "result_unlock_requests_sheet_id_result_sheets_id_fk" FOREIGN KEY ("sheet_id") REFERENCES "public"."result_sheets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_unlock_requests" ADD CONSTRAINT "result_unlock_requests_requested_by_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_unlock_requests" ADD CONSTRAINT "result_unlock_requests_handled_by_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "role_permissions" ADD CONSTRAINT "role_permissions_permission_id_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "school_calendar_events" ADD CONSTRAINT "school_calendar_events_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_documents" ADD CONSTRAINT "student_documents_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_documents" ADD CONSTRAINT "student_documents_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_fee_selections" ADD CONSTRAINT "student_fee_selections_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_fee_selections" ADD CONSTRAINT "student_fee_selections_fee_structure_item_id_fee_structure_items_id_fk" FOREIGN KEY ("fee_structure_item_id") REFERENCES "public"."fee_structure_items"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_fee_selections" ADD CONSTRAINT "student_fee_selections_selected_by_parent_id_parents_id_fk" FOREIGN KEY ("selected_by_parent_id") REFERENCES "public"."parents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_guardians" ADD CONSTRAINT "student_guardians_student_id_students_id_fk" FOREIGN KEY ("student_id") REFERENCES "public"."students"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_guardians" ADD CONSTRAINT "student_guardians_parent_id_parents_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."parents"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_session_summaries" ADD CONSTRAINT "student_session_summaries_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_session_summaries" ADD CONSTRAINT "student_session_summaries_through_term_id_terms_id_fk" FOREIGN KEY ("through_term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_subjects" ADD CONSTRAINT "student_subjects_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "student_subjects" ADD CONSTRAINT "student_subjects_subject_id_subjects_id_fk" FOREIGN KEY ("subject_id") REFERENCES "public"."subjects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "students" ADD CONSTRAINT "students_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subjects" ADD CONSTRAINT "subjects_department_id_departments_id_fk" FOREIGN KEY ("department_id") REFERENCES "public"."departments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "term_reports" ADD CONSTRAINT "term_reports_term_id_terms_id_fk" FOREIGN KEY ("term_id") REFERENCES "public"."terms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "term_reports" ADD CONSTRAINT "term_reports_enrollment_id_enrollments_id_fk" FOREIGN KEY ("enrollment_id") REFERENCES "public"."enrollments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "terms" ADD CONSTRAINT "terms_session_id_academic_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."academic_sessions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "academic_sessions_name_unique" ON "academic_sessions" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "academic_sessions_one_current" ON "academic_sessions" USING btree ("is_current") WHERE "academic_sessions"."is_current" = true;--> statement-breakpoint
CREATE UNIQUE INDEX "assessment_components_unique" ON "assessment_components" USING btree ("scheme_id","name");--> statement-breakpoint
CREATE UNIQUE INDEX "attendance_entries_session_enrollment_unique" ON "attendance_entries" USING btree ("attendance_session_id","enrollment_id");--> statement-breakpoint
CREATE INDEX "attendance_entries_enrollment_idx" ON "attendance_entries" USING btree ("enrollment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "attendance_sessions_class_date_unique" ON "attendance_sessions" USING btree ("class_id","date");--> statement-breakpoint
CREATE INDEX "attendance_sessions_term_date_idx" ON "attendance_sessions" USING btree ("term_id","date");--> statement-breakpoint
CREATE INDEX "audit_entity_idx" ON "audit_log" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "audit_actor_idx" ON "audit_log" USING btree ("actor_id","created_at");--> statement-breakpoint
CREATE INDEX "audit_action_idx" ON "audit_log" USING btree ("action","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "auth_sessions_token_unique" ON "auth_sessions" USING btree ("refresh_token_hash");--> statement-breakpoint
CREATE INDEX "auth_sessions_user_idx" ON "auth_sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "auth_sessions_family_idx" ON "auth_sessions" USING btree ("family_id");--> statement-breakpoint
CREATE UNIQUE INDEX "behaviour_traits_name_unique" ON "behaviour_traits" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "class_levels_name_unique" ON "class_levels" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "class_levels_rank_unique" ON "class_levels" USING btree ("rank");--> statement-breakpoint
CREATE INDEX "class_levels_next_level_idx" ON "class_levels" USING btree ("next_class_level_id");--> statement-breakpoint
CREATE UNIQUE INDEX "class_subject_teachers_active_unique" ON "class_subject_teachers" USING btree ("class_id","subject_id") WHERE "class_subject_teachers"."end_date" IS NULL;--> statement-breakpoint
CREATE INDEX "class_subject_teachers_staff_idx" ON "class_subject_teachers" USING btree ("staff_id","end_date");--> statement-breakpoint
CREATE INDEX "class_subject_teachers_class_idx" ON "class_subject_teachers" USING btree ("class_id","subject_id");--> statement-breakpoint
CREATE UNIQUE INDEX "class_teacher_assignments_one_primary" ON "class_teacher_assignments" USING btree ("class_id") WHERE "class_teacher_assignments"."end_date" IS NULL AND "class_teacher_assignments"."is_primary" = true;--> statement-breakpoint
CREATE UNIQUE INDEX "class_teacher_assignments_one_active_class_per_teacher" ON "class_teacher_assignments" USING btree ("staff_id") WHERE "class_teacher_assignments"."end_date" IS NULL;--> statement-breakpoint
CREATE INDEX "class_teacher_assignments_staff_idx" ON "class_teacher_assignments" USING btree ("staff_id","end_date");--> statement-breakpoint
CREATE INDEX "class_teacher_assignments_session_idx" ON "class_teacher_assignments" USING btree ("session_id","class_id");--> statement-breakpoint
CREATE UNIQUE INDEX "class_term_result_approvals_unique" ON "class_term_result_approvals" USING btree ("class_id","term_id");--> statement-breakpoint
CREATE INDEX "class_term_result_approvals_status_idx" ON "class_term_result_approvals" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "classes_unique" ON "classes" USING btree ("session_id","level_id","arm");--> statement-breakpoint
CREATE INDEX "classes_level_session_idx" ON "classes" USING btree ("level_id","session_id");--> statement-breakpoint
CREATE UNIQUE INDEX "communication_recipients_with_student_unique" ON "communication_recipients" USING btree ("communication_id","parent_id","student_id") WHERE "communication_recipients"."student_id" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "communication_recipients_without_student_unique" ON "communication_recipients" USING btree ("communication_id","parent_id") WHERE "communication_recipients"."student_id" IS NULL;--> statement-breakpoint
CREATE INDEX "communication_recipients_parent_idx" ON "communication_recipients" USING btree ("parent_id","read_at");--> statement-breakpoint
CREATE INDEX "communications_created_idx" ON "communications" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "communications_class_idx" ON "communications" USING btree ("class_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "departments_name_unique" ON "departments" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "departments_code_unique" ON "departments" USING btree ("code");--> statement-breakpoint
CREATE INDEX "email_batches_status_idx" ON "email_batches" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "email_batches_communication_idx" ON "email_batches" USING btree ("communication_id");--> statement-breakpoint
CREATE UNIQUE INDEX "email_outbox_batch_email_unique" ON "email_outbox" USING btree ("batch_id","to_email");--> statement-breakpoint
CREATE INDEX "email_outbox_due_idx" ON "email_outbox" USING btree ("status","priority","next_attempt_at");--> statement-breakpoint
CREATE INDEX "enrollment_class_history_enrollment_idx" ON "enrollment_class_history" USING btree ("enrollment_id","changed_at");--> statement-breakpoint
CREATE INDEX "enrollment_class_history_to_class_idx" ON "enrollment_class_history" USING btree ("to_class_id");--> statement-breakpoint
CREATE UNIQUE INDEX "enrollments_student_session_unique" ON "enrollments" USING btree ("student_id","session_id");--> statement-breakpoint
CREATE INDEX "enrollments_class_idx" ON "enrollments" USING btree ("class_id");--> statement-breakpoint
CREATE INDEX "enrollments_class_level_session_idx" ON "enrollments" USING btree ("class_level_id","session_id","status");--> statement-breakpoint
CREATE INDEX "enrollments_student_idx" ON "enrollments" USING btree ("student_id");--> statement-breakpoint
CREATE UNIQUE INDEX "expense_categories_name_unique" ON "expense_categories" USING btree ("name");--> statement-breakpoint
CREATE INDEX "expenses_category_date_idx" ON "expenses" USING btree ("category_id","expense_date");--> statement-breakpoint
CREATE INDEX "expenses_status_idx" ON "expenses" USING btree ("status","expense_date");--> statement-breakpoint
CREATE UNIQUE INDEX "expenses_reference_unique" ON "expenses" USING btree ("reference");--> statement-breakpoint
CREATE UNIQUE INDEX "fee_items_name_unique" ON "fee_items" USING btree ("name");--> statement-breakpoint
CREATE UNIQUE INDEX "fee_structure_items_item_unique" ON "fee_structure_items" USING btree ("fee_structure_id","fee_item_id");--> statement-breakpoint
CREATE INDEX "fee_structure_items_structure_idx" ON "fee_structure_items" USING btree ("fee_structure_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "fee_structures_term_level_revision_unique" ON "fee_structures" USING btree ("term_id","level_id","revision");--> statement-breakpoint
CREATE UNIQUE INDEX "fee_structures_one_published_per_term_level" ON "fee_structures" USING btree ("term_id","level_id") WHERE "fee_structures"."status" = 'PUBLISHED';--> statement-breakpoint
CREATE INDEX "fee_structures_term_level_idx" ON "fee_structures" USING btree ("term_id","level_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "grade_boundaries_unique" ON "grade_boundaries" USING btree ("scheme_id","grade");--> statement-breakpoint
CREATE UNIQUE INDEX "invoice_generation_batch_items_batch_enrollment_unique" ON "invoice_generation_batch_items" USING btree ("batch_id","enrollment_id");--> statement-breakpoint
CREATE INDEX "invoice_generation_batch_items_invoice_idx" ON "invoice_generation_batch_items" USING btree ("invoice_id");--> statement-breakpoint
CREATE INDEX "invoice_generation_batch_items_status_idx" ON "invoice_generation_batch_items" USING btree ("batch_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "invoice_generation_batches_idempotency_unique" ON "invoice_generation_batches" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "invoice_generation_batches_status_idx" ON "invoice_generation_batches" USING btree ("status","requested_at");--> statement-breakpoint
CREATE INDEX "invoice_generation_batches_structure_idx" ON "invoice_generation_batches" USING btree ("fee_structure_id","requested_at");--> statement-breakpoint
CREATE INDEX "invoice_lines_invoice_idx" ON "invoice_lines" USING btree ("invoice_id");--> statement-breakpoint
CREATE UNIQUE INDEX "invoices_no_unique" ON "invoices" USING btree ("invoice_no");--> statement-breakpoint
CREATE UNIQUE INDEX "invoices_enrollment_term_unique" ON "invoices" USING btree ("enrollment_id","term_id");--> statement-breakpoint
CREATE INDEX "invoices_status_idx" ON "invoices" USING btree ("status");--> statement-breakpoint
CREATE INDEX "jobs_due_idx" ON "jobs" USING btree ("status","run_at");--> statement-breakpoint
CREATE UNIQUE INDEX "jobs_idempotency_key_unique" ON "jobs" USING btree ("idempotency_key");--> statement-breakpoint
CREATE INDEX "lesson_notes_class_term_idx" ON "lesson_notes" USING btree ("class_id","term_id");--> statement-breakpoint
CREATE INDEX "login_attempts_identifier_idx" ON "login_attempts" USING btree ("identifier","created_at");--> statement-breakpoint
CREATE INDEX "login_attempts_ip_idx" ON "login_attempts" USING btree ("ip","created_at");--> statement-breakpoint
CREATE INDEX "notifications_user_unread_idx" ON "notifications" USING btree ("user_id","read_at","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "parents_user_unique" ON "parents" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "password_requests_status_idx" ON "password_requests" USING btree ("status","requested_at");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_allocations_payment_invoice_unique" ON "payment_allocations" USING btree ("payment_id","invoice_id");--> statement-breakpoint
CREATE INDEX "payment_allocations_invoice_idx" ON "payment_allocations" USING btree ("invoice_id");--> statement-breakpoint
CREATE INDEX "payment_allocations_payment_idx" ON "payment_allocations" USING btree ("payment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_reversal_allocations_unique" ON "payment_reversal_allocations" USING btree ("reversal_id","payment_allocation_id");--> statement-breakpoint
CREATE INDEX "payment_reversal_allocations_allocation_idx" ON "payment_reversal_allocations" USING btree ("payment_allocation_id");--> statement-breakpoint
CREATE INDEX "payment_reversals_payment_idx" ON "payment_reversals" USING btree ("payment_id","status");--> statement-breakpoint
CREATE UNIQUE INDEX "payment_reversals_provider_reference_unique" ON "payment_reversals" USING btree ("provider_reference") WHERE "payment_reversals"."provider_reference" IS NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "payments_reference_unique" ON "payments" USING btree ("reference");--> statement-breakpoint
CREATE UNIQUE INDEX "payments_receipt_unique" ON "payments" USING btree ("receipt_no");--> statement-breakpoint
CREATE UNIQUE INDEX "payments_paystack_transaction_unique" ON "payments" USING btree ("paystack_transaction_id") WHERE "payments"."paystack_transaction_id" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "payments_payer_idx" ON "payments" USING btree ("payer_parent_id","created_at");--> statement-breakpoint
CREATE INDEX "payments_recorder_idx" ON "payments" USING btree ("recorded_by","created_at");--> statement-breakpoint
CREATE INDEX "payments_status_idx" ON "payments" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "permissions_code_unique" ON "permissions" USING btree ("code");--> statement-breakpoint
CREATE INDEX "permissions_module_idx" ON "permissions" USING btree ("module");--> statement-breakpoint
CREATE UNIQUE INDEX "promotion_batches_level_session_unique" ON "promotion_batches" USING btree ("from_session_id","to_session_id","class_level_id");--> statement-breakpoint
CREATE INDEX "promotion_batches_status_idx" ON "promotion_batches" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "promotion_decisions_batch_student_unique" ON "promotion_decisions" USING btree ("promotion_batch_id","student_id");--> statement-breakpoint
CREATE UNIQUE INDEX "promotion_decisions_source_enrollment_unique" ON "promotion_decisions" USING btree ("from_enrollment_id");--> statement-breakpoint
CREATE INDEX "promotion_decisions_from_enrollment_idx" ON "promotion_decisions" USING btree ("from_enrollment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "result_entries_unique" ON "result_entries" USING btree ("sheet_id","enrollment_id","component_id");--> statement-breakpoint
CREATE INDEX "result_entries_enrollment_idx" ON "result_entries" USING btree ("enrollment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "result_sheets_unique" ON "result_sheets" USING btree ("term_id","class_id","subject_id");--> statement-breakpoint
CREATE INDEX "result_sheets_status_idx" ON "result_sheets" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "result_summaries_unique" ON "result_summaries" USING btree ("sheet_id","enrollment_id");--> statement-breakpoint
CREATE INDEX "result_summaries_enrollment_idx" ON "result_summaries" USING btree ("enrollment_id");--> statement-breakpoint
CREATE INDEX "role_permissions_permission_idx" ON "role_permissions" USING btree ("permission_id");--> statement-breakpoint
CREATE UNIQUE INDEX "roles_code_unique" ON "roles" USING btree ("code");--> statement-breakpoint
CREATE INDEX "school_calendar_events_date_idx" ON "school_calendar_events" USING btree ("start_date","end_date");--> statement-breakpoint
CREATE UNIQUE INDEX "school_settings_singleton_unique" ON "school_settings" USING btree ("singleton_key");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_user_unique" ON "staff" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_staff_no_unique" ON "staff" USING btree ("staff_no");--> statement-breakpoint
CREATE INDEX "staff_type_idx" ON "staff" USING btree ("type","status");--> statement-breakpoint
CREATE INDEX "staff_designation_idx" ON "staff" USING btree ("designation","status");--> statement-breakpoint
CREATE INDEX "staff_department_idx" ON "staff" USING btree ("department_id");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_one_active_hod_per_department" ON "staff" USING btree ("department_id") WHERE "staff"."department_id" IS NOT NULL AND "staff"."designation" = 'HEAD_OF_DEPARTMENT' AND "staff"."status" = 'ACTIVE';--> statement-breakpoint
CREATE UNIQUE INDEX "staff_one_active_principal" ON "staff" USING btree ("designation") WHERE "staff"."designation" = 'PRINCIPAL' AND "staff"."status" = 'ACTIVE';--> statement-breakpoint
CREATE INDEX "student_documents_student_idx" ON "student_documents" USING btree ("student_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "student_documents_file_key_unique" ON "student_documents" USING btree ("file_key");--> statement-breakpoint
CREATE UNIQUE INDEX "student_fee_selections_enrollment_item_unique" ON "student_fee_selections" USING btree ("enrollment_id","fee_structure_item_id") WHERE "student_fee_selections"."status" <> 'CANCELLED';--> statement-breakpoint
CREATE INDEX "student_fee_selections_enrollment_idx" ON "student_fee_selections" USING btree ("enrollment_id","status");--> statement-breakpoint
CREATE INDEX "student_guardians_parent_idx" ON "student_guardians" USING btree ("parent_id");--> statement-breakpoint
CREATE UNIQUE INDEX "student_guardians_one_primary_per_student" ON "student_guardians" USING btree ("student_id") WHERE "student_guardians"."is_primary" = true;--> statement-breakpoint
CREATE UNIQUE INDEX "student_session_summaries_unique" ON "student_session_summaries" USING btree ("enrollment_id","through_term_id");--> statement-breakpoint
CREATE INDEX "student_session_summaries_term_rank_idx" ON "student_session_summaries" USING btree ("through_term_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "students_user_unique" ON "students" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "students_reg_no_unique" ON "students" USING btree ("reg_no");--> statement-breakpoint
CREATE INDEX "students_name_idx" ON "students" USING btree ("last_name","first_name");--> statement-breakpoint
CREATE INDEX "students_status_idx" ON "students" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "subjects_name_unique" ON "subjects" USING btree ("name");--> statement-breakpoint
CREATE INDEX "subjects_department_idx" ON "subjects" USING btree ("department_id");--> statement-breakpoint
CREATE UNIQUE INDEX "term_reports_unique" ON "term_reports" USING btree ("term_id","enrollment_id");--> statement-breakpoint
CREATE UNIQUE INDEX "terms_session_number_unique" ON "terms" USING btree ("session_id","number");--> statement-breakpoint
CREATE UNIQUE INDEX "terms_one_current" ON "terms" USING btree ("status") WHERE "terms"."status" = 'CURRENT';--> statement-breakpoint
CREATE INDEX "user_roles_role_idx" ON "user_roles" USING btree ("role_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_roles_one_default_per_user" ON "user_roles" USING btree ("user_id") WHERE "user_roles"."is_default" = true;--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "users_phone_unique" ON "users" USING btree ("phone");--> statement-breakpoint
CREATE UNIQUE INDEX "users_reg_no_unique" ON "users" USING btree ("reg_no");--> statement-breakpoint
CREATE UNIQUE INDEX "webhook_events_key_unique" ON "webhook_events" USING btree ("event_key");