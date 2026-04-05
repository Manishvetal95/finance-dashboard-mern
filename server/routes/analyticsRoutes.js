const express = require('express');
const { getDashboardData } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

// Allow Viewers, Analysts, and Admins
router.get('/dashboard', authorize('Viewer', 'Analyst', 'Admin'), getDashboardData);

module.exports = router;
