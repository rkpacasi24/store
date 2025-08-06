const express = require('express');
const router = express.Router();

const clientRoutes = require('./client.routes');
const userRoutes = require('./user.routes');
const productRoutes = require('./product.routes');
const revenueRoutes = require('./revenue.routes');
const gymEntryRoutes = require('./gymEntry.routes');
const authRoutes = require('./auth.routes');

const authMiddleware = require('../middlewares/authMiddleware')

router.use('/client', authMiddleware.verifyToken, clientRoutes);
router.use('/user', authMiddleware.verifyToken, userRoutes);
router.use('/product', authMiddleware.verifyToken, productRoutes);
router.use('/revenue', authMiddleware.verifyToken, revenueRoutes);
router.use('/client-check-in-out', authMiddleware.verifyToken, gymEntryRoutes);
router.use('/auth', authRoutes);

router.use('/', (req, res) => {
    res.json('Home');
});

module.exports = router;
