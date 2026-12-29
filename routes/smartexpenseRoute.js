const express = require('express');

const router = express.Router();

const {
  saveSmartExpense,
  getSmartExpenses
} = require('../controllers/smartexpensctrl');

const authMiddleware = require('../middleware/authMiddleware');
const { highlightMyDay } = require('../controllers/highlightController');

// Protected API
router.post(
  '/smart-expense-save',
  authMiddleware,
  saveSmartExpense
);

router.get(
  '/',
  authMiddleware,
  getSmartExpenses
);

router.post(
  '/highlight-my-day',
  authMiddleware,
  highlightMyDay
);
module.exports = router;