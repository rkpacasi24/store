CREATE TABLE IF NOT EXISTS shifts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    status ENUM('OPEN', 'CLOSED') NOT NULL DEFAULT 'OPEN',
    start_datetime DATETIME(3) NOT NULL,
    end_datetime DATETIME(3) NULL,
    -- [{ payment_method_code, amount }] for every active method when the shift opened.
    initial_balance JSON NOT NULL,
    -- Sum of the absolute discrepancies of the closing reconciliation.
    total_discrepancy DECIMAL(10, 2) NOT NULL DEFAULT 0,
    closing_notes VARCHAR(500) NULL,
    -- Equals user_id only while the shift is open: the unique key below allows
    -- a single open shift per user, even with two requests at the same time.
    open_user_id INT AS (IF(status = 'OPEN', user_id, NULL)) PERSISTENT,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    UNIQUE KEY uq_shifts_open_user (open_user_id),
    KEY idx_shifts_user_status (user_id, status),
    KEY idx_shifts_start (start_datetime),
    CONSTRAINT fk_shifts_user FOREIGN KEY (user_id) REFERENCES users(id)
);
