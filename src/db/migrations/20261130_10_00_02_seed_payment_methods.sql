INSERT IGNORE INTO payment_methods (code, name, is_active, created_at, updated_at) VALUES
    ('CASH', 'Efectivo', TRUE, NOW(), NOW()),
    ('QR', 'QR', TRUE, NOW(), NOW());
