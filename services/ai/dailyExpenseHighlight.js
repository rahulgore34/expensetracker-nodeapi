const ai = require('../../config/gemini');

const generateDailyHighlight = async (expenseData) => {

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL,

    contents: `
      You are a personal expense analysis assistant.

      Analyze the following daily expense data.

      Date: ${expenseData.date}
      Total spent: ${expenseData.totalSpent}
      Total expenses: ${expenseData.totalExpenses}

      Category breakdown:
      ${JSON.stringify(expenseData.categoryBreakdown)}

      Individual expenses:
      ${JSON.stringify(expenseData.expenses)}

      Generate a short and useful daily expense highlight.

      Identify:
      1. Highest spending category.
      2. Biggest individual expense.
      3. Two useful observations about spending.

      Do not invent any financial figures.
      Keep the language simple and friendly.
    `,

    config: {
      responseMimeType: 'application/json',

      responseSchema: {
        type: 'OBJECT',

        properties: {
          summary: {
            type: 'STRING'
          },

          highestSpendingCategory: {
            type: 'STRING'
          },

          highestExpense: {
            type: 'STRING'
          },

          observations: {
            type: 'ARRAY',
            items: {
              type: 'STRING'
            }
          }
        },

        required: [
          'summary',
          'highestSpendingCategory',
          'highestExpense',
          'observations'
        ]
      }
    }
  });

  return JSON.parse(response.text);
};

module.exports = generateDailyHighlight;