CREATE TABLE IF NOT EXISTS shift_reconciliations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    shift_id INT NOT NULL,
    payment_method_code VARCHAR(10) NOT NULL,
    system_calculated_amount DECIMAL(10, 2) NOT NULL,
    physical_reported_amount DECIMAL(10, 2) NOT NULL,
    -- physical - system: negative means money is missing.
    discrepancy DECIMAL(10, 2) NOT NULL,
    adjustment_reason VARCHAR(255) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    UNIQUE KEY uq_shift_reconciliations_method (shift_id, payment_method_code),
    CONSTRAINT fk_shift_reconciliations_shift FOREIGN KEY (shift_id) REFERENCES shifts(id),
    CONSTRAINT fk_shift_reconciliations_payment_method FOREIGN KEY (payment_method_code) REFERENCES payment_methods(code)
);
