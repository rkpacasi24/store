// A voided sale is refunded as an expense only when its shift was already closed
// at the moment of the void; voided inside the shift, the money never left the drawer.
// Stored on the void itself (sale_voids.outside_shift) when it happens.
const isVoidedOutsideShift = (saleVoid) => Boolean(saleVoid?.outside_shift);

module.exports = { isVoidedOutsideShift };
