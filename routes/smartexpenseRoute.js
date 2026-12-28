const express = require('express');

const router = express.Router();

const {
  saveSmartExpense,
  getSmartExpenses
} = require('../controllers/smartexpensctrl');

const authMiddleware = require('../middleware/authMiddleware');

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

module.exports = router;