-- Run once after patient-portal.sql to enable admin sessions and report tracking.
CREATE TABLE IF NOT EXISTS authentication.admin_sessions (
	id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	admin_id INT NOT NULL,
	token_hash CHAR(64) NOT NULL,
	expires_at DATETIME NOT NULL,
	created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_admin_sessions_token_hash (token_hash),
	KEY idx_admin_sessions_admin (admin_id),
	KEY idx_admin_sessions_expiration (expires_at),
	CONSTRAINT fk_admin_sessions_user
		FOREIGN KEY (admin_id) REFERENCES authentication.userinfo (id)
		ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE extraexpenses.patient_appointments
	ADD COLUMN IF NOT EXISTS report_path VARCHAR(255) NULL,
	ADD COLUMN IF NOT EXISTS report_original_name VARCHAR(180) NULL,
	ADD COLUMN IF NOT EXISTS report_mime VARCHAR(100) NULL,
	ADD COLUMN IF NOT EXISTS report_uploaded_at DATETIME NULL;
