const express = require('express');
const router = express.Router();

const authRoutes = require('./auth.routes');
const categoryRoutes = require('./category.routes');
const productRoutes = require('./product.routes');
const companyRoutes = require('./company.routes');

router.use('/auth', authRoutes);
router.use('/category', categoryRoutes);
router.use('/company', companyRoutes);
router.use('/product', productRoutes);


router.use('/', (req, res) => {
    res.json('Route not found');
});

module.exports = router;
