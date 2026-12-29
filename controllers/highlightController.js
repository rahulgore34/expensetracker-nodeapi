const smartexpensemodel = require("../models/smartexpensemodel");
const { getISTDateRange } = require("../utils/dateHelper");
const generateDailyHighlight =
  require('../services/ai/dailyExpenseHighlight');

const highlightMyDay = async (req, res) => {
  try {
    const { date } = req.body;
    const userId = req.user.userId;

    if (!date) {
      return res.status(400).json({
        success: false,
        message: 'Date is required'
      });
    }

    const { startDate, endDate } = getISTDateRange(date);

    // Fetch only this user's expenses for the selected day
    const expenses = await smartexpensemodel.find({
      userId,
      date: {
        $gte: startDate,
        $lt: endDate
      }
    }).sort({ amount: -1 });

    if (expenses.length === 0) {
      return res.status(200).json({
        success: true,
        message: 'No expenses found for this date',
        date,
        data: null
      });
    }

    // Calculate total spending
    const totalSpent = expenses.reduce(
      (total, expense) => total + expense.amount,
      0
    );

    // Calculate category-wise spending
    const categoryMap = {};

    expenses.forEach((expense) => {
      const category = expense.category;

      categoryMap[category] =
        (categoryMap[category] || 0) + expense.amount;
    });

    const categoryBreakdown = Object.entries(categoryMap)
      .map(([category, amount]) => ({
        category,
        amount
      }))
      .sort((a, b) => b.amount - a.amount);

const expenseData = {
  date,
  totalSpent,
  totalExpenses: expenses.length,
  categoryBreakdown,
  expenses: expenses.map(expense => ({
    expenseName: expense.expenseName,
    amount: expense.amount,
    category: expense.category
  }))
};

const aiHighlight = await generateDailyHighlight(expenseData);


    return res.status(200).json({
      success: true,
      date,
      data: {
        totalSpent,
        totalExpenses: expenses.length,
        categoryBreakdown,
        aiHighlight
      }
    });

  } catch (error) {
    console.error('Highlight my day error:', error);

    return res.status(400).json({
      success: false,
      message: error.message || 'Unable to generate daily report'
    });
  }
};

module.exports = { highlightMyDay };