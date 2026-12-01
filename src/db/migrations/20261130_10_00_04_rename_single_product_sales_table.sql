-- The first sales table held one product per row and no shift. Nothing wrote to it,
-- but it is renamed instead of dropped so no row can be lost. Drop it once checked empty.
RENAME TABLE sales TO sales_single_product_legacy;
