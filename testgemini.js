require('dotenv').config();

const categorizeExpense = require('./services/ai/expenseCategorizer');

const testAI = async () => {
  try {
    const result = await categorizeExpense(
      'Petrol filled at Indian Oil'
    );

    console.log('AI Category:', result.category);

  } catch (error) {
    console.error('Gemini Error:', error.message);
  }
};

testAI();