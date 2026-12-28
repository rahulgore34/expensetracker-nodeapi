const mongoose = require('mongoose');

const smartExpenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },

    expenseName: {
      type: String,
      required: true,
      trim: true
    },

    amount: {
      type: Number,
      required: true,
      min: 0.01
    },

    paidFrom: {
      type: String,
      enum: ['UPI', 'Cash', 'Debit Card','Credit Card', 'Bank Transfer'],
      required: true
    },

    date: {
      type: Date,
      required: true
    },

    category: {
      type: String,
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
      ],
      default: 'Other'
    },

    categorySource: {
      type: String,
      enum: ['AI', 'Fallback'],
      default: 'Fallback'
    },

    categorizationStatus: {
      type: String,
      enum: ['completed', 'fallback'],
      default: 'fallback'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('SmartExpense', smartExpenseSchema);