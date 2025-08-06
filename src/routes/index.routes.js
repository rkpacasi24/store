const express = require('express');
const router = express.Router();

const categoryRoutes = require('./category.routes');

router.use('/category', categoryRoutes);


router.use('/', (req, res) => {
    res.json('Route not found');
});

module.exports = router;
