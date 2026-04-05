const Record = require('../models/Record');

// @desc    Get dashboard analytics
// @route   GET /api/v1/analytics/dashboard
// @access  Private (Analyst, Admin, Viewer)
exports.getDashboardData = async (req, res) => {
  try {
    // Viewer might only see their own records, Analyst/Admin see global
    // But for a dashboard, usually it's global or tenant-based. We'll do global.
    const matchCriteria = { isDeleted: false };
    
    // 1. Total Income and Expenses
    const totalsPromise = Record.aggregate([
      { $match: matchCriteria },
      { 
        $group: { 
          _id: '$type', 
          totalAmount: { $sum: '$amount' }
        } 
      }
    ]);

    // 2. Category-wise aggregation
    const categoryPromise = Record.aggregate([
      { $match: matchCriteria },
      { 
        $group: { 
          _id: { type: '$type', category: '$category' }, 
          totalAmount: { $sum: '$amount' }
        } 
      },
      { $sort: { totalAmount: -1 } }
    ]);

    // 3. Monthly Trends
    const monthlyTrendsPromise = Record.aggregate([
      { $match: matchCriteria },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          totalAmount: { $sum: '$amount' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);

    // 4. Recent Transactions
    const recentTransactionsPromise = Record.find(matchCriteria)
      .sort('-date')
      .limit(5)
      .populate('createdBy', 'name email');

    // Execute concurrently for max performance
    const [totals, categories, monthly, recentTransactions] = await Promise.all([
      totalsPromise,
      categoryPromise,
      monthlyTrendsPromise,
      recentTransactionsPromise
    ]);

    // Format Totals
    let totalIncome = 0;
    let totalExpense = 0;
    
    totals.forEach(t => {
      if (t._id === 'income') totalIncome = t.totalAmount;
      if (t._id === 'expense') totalExpense = t.totalAmount;
    });

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalIncome,
          totalExpense,
          netBalance: totalIncome - totalExpense
        },
        categoryBreakdown: categories.map(c => ({
          type: c._id.type,
          category: c._id.category,
          amount: c.totalAmount
        })),
        monthlyTrends: monthly.map(m => ({
          year: m._id.year,
          month: m._id.month,
          type: m._id.type,
          amount: m.totalAmount
        })),
        recentTransactions
      }
    });

  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
