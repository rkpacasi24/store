CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_id INT NOT NULL,
    user_id INT NOT NULL,
    payment_method_code VARCHAR(10) NOT NULL,
    payment_reference VARCHAR(255) NULL,
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    status ENUM('VALID', 'VOIDED') NOT NULL DEFAULT 'VALID',
    reason_voided VARCHAR(255) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    deleted_at TIMESTAMP NULL,
    KEY idx_sales_shift_status (shift_id, status),
    CONSTRAINT fk_sales_shift FOREIGN KEY (shift_id) REFERENCES shifts(id),
    CONSTRAINT fk_sales_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_sales_payment_method FOREIGN KEY (payment_method_code) REFERENCES payment_methods(code)
);
