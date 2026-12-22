CREATE TABLE users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('STUDENT', 'ADMIN', 'RECRUITER')),
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE student_profiles (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(120) NOT NULL,
    usn VARCHAR(30) NOT NULL UNIQUE,
    branch VARCHAR(30) NOT NULL CHECK (branch IN ('CSE', 'ISE', 'ECE', 'EEE', 'ME', 'CE', 'AIML', 'DS')),
    cgpa NUMERIC(4, 2) NOT NULL DEFAULT 0.00 CHECK (cgpa BETWEEN 0 AND 10),
    backlogs INTEGER NOT NULL DEFAULT 0 CHECK (backlogs >= 0),
    phone VARCHAR(20),
    resume_path VARCHAR(500)
);

CREATE INDEX idx_student_profiles_branch ON student_profiles(branch);

CREATE TABLE companies (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(150) NOT NULL UNIQUE,
    website VARCHAR(255),
    description VARCHAR(2000)
);

CREATE TABLE recruiter_profiles (
    user_id BIGINT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    company_id BIGINT NOT NULL REFERENCES companies(id) ON DELETE RESTRICT
);

CREATE INDEX idx_recruiter_profiles_company_id ON recruiter_profiles(company_id);

CREATE TABLE drives (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    company_id BIGINT NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    title VARCHAR(150) NOT NULL,
    role VARCHAR(120) NOT NULL,
    package_lpa NUMERIC(6, 2) NOT NULL CHECK (package_lpa >= 0),
    min_cgpa NUMERIC(4, 2) NOT NULL CHECK (min_cgpa BETWEEN 0 AND 10),
    max_backlogs INTEGER NOT NULL CHECK (max_backlogs >= 0),
    deadline TIMESTAMPTZ NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED'))
);

CREATE INDEX idx_drives_company_id ON drives(company_id);
CREATE INDEX idx_drives_status ON drives(status);
CREATE INDEX idx_drives_deadline ON drives(deadline);

CREATE TABLE drive_allowed_branches (
    drive_id BIGINT NOT NULL REFERENCES drives(id) ON DELETE CASCADE,
    branch VARCHAR(30) NOT NULL CHECK (branch IN ('CSE', 'ISE', 'ECE', 'EEE', 'ME', 'CE', 'AIML', 'DS')),
    PRIMARY KEY (drive_id, branch)
);

CREATE INDEX idx_drive_allowed_branches_branch ON drive_allowed_branches(branch);

CREATE TABLE applications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    drive_id BIGINT NOT NULL REFERENCES drives(id) ON DELETE CASCADE,
    student_id BIGINT NOT NULL REFERENCES student_profiles(user_id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'APPLIED' CHECK (status IN ('APPLIED', 'SHORTLISTED', 'INTERVIEW', 'SELECTED', 'REJECTED')),
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_applications_drive_student UNIQUE (drive_id, student_id)
);

CREATE INDEX idx_applications_drive_id ON applications(drive_id);
CREATE INDEX idx_applications_student_id ON applications(student_id);
CREATE INDEX idx_applications_status ON applications(status);

CREATE TABLE placement_records (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    application_id BIGINT NOT NULL UNIQUE REFERENCES applications(id) ON DELETE CASCADE,
    package_lpa NUMERIC(6, 2) NOT NULL CHECK (package_lpa >= 0),
    joined_on DATE
);
