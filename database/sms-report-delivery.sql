-- Run once after patient-portal.sql and admin-dashboard.sql.
ALTER TABLE authentication.patients
	ADD COLUMN IF NOT EXISTS sms_opt_in TINYINT(1) NOT NULL DEFAULT 0,
	ADD COLUMN IF NOT EXISTS sms_opt_in_at DATETIME NULL;

ALTER TABLE extraexpenses.patient_appointments
	ADD COLUMN IF NOT EXISTS sms_status VARCHAR(30) NOT NULL DEFAULT 'not_configured',
	ADD COLUMN IF NOT EXISTS sms_message_id VARCHAR(255) NULL,
	ADD COLUMN IF NOT EXISTS sms_sent_at DATETIME NULL,
	ADD COLUMN IF NOT EXISTS sms_error VARCHAR(255) NULL,
	ADD COLUMN IF NOT EXISTS report_link_token_hash CHAR(64) NULL,
	ADD COLUMN IF NOT EXISTS report_link_expires_at DATETIME NULL;
