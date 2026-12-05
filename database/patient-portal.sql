-- Run once against the local XAMPP MariaDB instance before using patient APIs.
ALTER TABLE authentication.userinfo
	MODIFY password VARCHAR(255) NOT NULL;

CREATE TABLE IF NOT EXISTS authentication.patients (
	id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	name VARCHAR(120) NOT NULL,
	mobile CHAR(10) NOT NULL,
	dob DATE NOT NULL,
	gender VARCHAR(30) NOT NULL,
	address VARCHAR(255) NOT NULL,
	state VARCHAR(100) NOT NULL,
	city VARCHAR(100) NOT NULL,
	pincode CHAR(6) NOT NULL,
	password_hash VARCHAR(255) NOT NULL,
	created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_patients_mobile (mobile)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS authentication.patient_sessions (
	id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	patient_id BIGINT UNSIGNED NOT NULL,
	token_hash CHAR(64) NOT NULL,
	expires_at DATETIME NOT NULL,
	created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	UNIQUE KEY uq_patient_sessions_token_hash (token_hash),
	KEY idx_patient_sessions_patient (patient_id),
	KEY idx_patient_sessions_expiration (expires_at),
	CONSTRAINT fk_patient_sessions_patient
		FOREIGN KEY (patient_id) REFERENCES authentication.patients (id)
		ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS extraexpenses.patient_appointments (
	id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
	patient_id BIGINT UNSIGNED NOT NULL,
	tests JSON NOT NULL,
	appointment_date DATE NOT NULL,
	appointment_time VARCHAR(20) NOT NULL,
	notes VARCHAR(500) NOT NULL DEFAULT '',
	status VARCHAR(20) NOT NULL DEFAULT 'pending',
	created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
	PRIMARY KEY (id),
	KEY idx_patient_appointments_patient (patient_id),
	KEY idx_patient_appointments_date (appointment_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
