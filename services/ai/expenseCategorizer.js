const ai = require('../../config/gemini');

const categorizeExpense = async (expenseTitle) => {

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,
    contents: `Categorize this expense into the provided categories.Consider Indian food names, regional dishes,and common
    spelling variations.
    Categorize this expense: ${expenseTitle}
    If it is a food item, restaurant meal, snack,
    or beverage, select Food.
    `,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: 'OBJECT',
        properties: {
          category: {
            type: 'STRING',
            enum: [
              'Food',
              'Travel',
              'Shopping',
              'Entertainment',
              'Recharge & Bills',
              'Health',
              'Education',
              'Groceries',
              'Rent & Housing',
              'Donation',
              'Personal Care',
              'Other'
            ]
          }
        },
        required: ['category']
      }
    }
  });

  return JSON.parse(response.text);
};

module.exports = categorizeExpense;