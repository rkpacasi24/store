CREATE TABLE IF NOT EXISTS sale_voids (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sale_id INT NOT NULL,
    voided_by INT NOT NULL,
    voided_at DATETIME(3) NOT NULL,
    -- TRUE when the shift of the sale was already closed at the moment of the void:
    -- its money left with that shift, so it is given back as a refund expense.
    -- Read from the shift state inside the void transaction, not from comparing
    -- clocks, so a clock adjustment cannot change the answer.
    outside_shift BOOLEAN NOT NULL DEFAULT FALSE,
    UNIQUE KEY uq_sale_voids_sale (sale_id),
    KEY idx_sale_voids_voided_at (voided_at),
    CONSTRAINT fk_sale_voids_sale FOREIGN KEY (sale_id) REFERENCES sales(id),
    CONSTRAINT fk_sale_voids_user FOREIGN KEY (voided_by) REFERENCES users(id)
);
