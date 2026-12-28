const SmartExpense = require('../models/smartexpensemodel');
const categorizeExpense = require('../services/ai/expenseCategorizer');

const saveSmartExpense = async (req, res) => {
  try {
    const { expenseName, amount, paidFrom, date } = req.body;

    // 1. Validate required fields
    if (!expenseName || !amount || !paidFrom || !date) {
      return res.status(400).json({
        success: false,
        message: 'All expense fields are required'
      });
    }

    // 2. Validate amount
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than zero'
      });
    }

    // 3. Get authenticated user
    const userId = req.user.userId;

    // 4. Get AI category
    let category = 'Other';
    let categorySource = 'Fallback';
    let categorizationStatus = 'fallback';

    try {
      const aiResult = await categorizeExpense(expenseName);

      const allowedCategories = SmartExpense.schema.path('category').enumValues;

      if (allowedCategories.includes(aiResult.category)) {
        category = aiResult.category;
        categorySource = 'AI';
        categorizationStatus = 'completed';
      }
    } catch (aiError) {
      console.error('Gemini categorization failed:', aiError.message);
    }

    // 5. Save expense
    const smartExpense = await SmartExpense.create({
      userId,
      expenseName: expenseName.trim(),
      amount: Number(amount),
      paidFrom,
      date,
      category,
      categorySource,
      categorizationStatus
    });

    // 6. Send response
    return res.status(201).json({
      success: true,
      message: 'Smart expense saved successfully',
      data: smartExpense
    });

  } catch (error) {
    console.error('Save smart expense error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to save smart expense'
    });
  }
};

// GET /api/smart-expenses
const getSmartExpenses = async (req, res) => {
  try {
    const userId = req.user.userId;

     // 1. Get pagination parameters
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    // 2. Calculate records to skip
    const skip = (page - 1) * limit;

     // 3. Fetch expenses and total count
    const [expenses, totalRecords] = await Promise.all([
      SmartExpense.find({ userId })
        .sort({ date: -1, _id: -1 }) //- First, sort by date (newest first).- If dates are equal, sort by MongoDB _id (descending).
        .skip(skip)
        .limit(limit),

      SmartExpense.countDocuments({ userId })
    ]);

      // 4. Calculate total pages
    const totalPages = Math.ceil(totalRecords / limit);

    return res.status(200).json({
      success: true,
      data: expenses,
        pagination: {
        currentPage: page,
        totalPages,
        totalRecords,
        limit
      }
    });

  } catch (error) {
    console.error('Get smart expenses error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch smart expenses'
    });
  }
};

// Eaxmple request for pagination:
// GET /api/smart-expenses?page=2&limit=10
// Calculation:
// skip = (page-1)\times limit
// skip = (2-1)\times10 = 10

module.exports = {
  saveSmartExpense,
  getSmartExpenses
};