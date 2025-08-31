const express = require('express');
const { auth } = require('../middleware/auth');
const { db } = require('../config/firebase');

const router = express.Router();

// Get statistics
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = '6months' } = req.query;

    // Calculate date range
    const currentDate = new Date();
    let startDate;
    
    switch (timeRange) {
      case '3months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 3, 1);
        break;
      case '6months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
        break;
      case '12months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 12, 1);
        break;
      default:
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
    }

    // Get bills within date range
    const billsRef = db.collection('bills');
    const snapshot = await billsRef
      .where('userId', '==', userId)
      .where('createdAt', '>=', startDate)
      .get();

    const bills = [];
    let totalExpenses = 0;
    let paidBills = 0;
    let pendingBills = 0;
    const amounts = [];

    snapshot.forEach(doc => {
      const bill = doc.data();
      bills.push({
        id: doc.id,
        ...bill
      });

      if (bill.amount) {
        totalExpenses += bill.amount;
        amounts.push(bill.amount);
      }

      if (bill.isPaid) {
        paidBills++;
      } else {
        pendingBills++;
      }
    });

    const stats = {
      totalBills: bills.length,
      totalExpenses,
      averageExpense: amounts.length > 0 ? totalExpenses / amounts.length : 0,
      highestExpense: amounts.length > 0 ? Math.max(...amounts) : 0,
      lowestExpense: amounts.length > 0 ? Math.min(...amounts) : 0,
      paidBills,
      pendingBills,
      timeRange
    };

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch statistics'
    });
  }
});

// Get expense reports
router.get('/expenses', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = '6months', groupBy = 'month' } = req.query;

    // Calculate date range
    const currentDate = new Date();
    let startDate;
    
    switch (timeRange) {
      case '3months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 3, 1);
        break;
      case '6months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
        break;
      case '12months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 12, 1);
        break;
      default:
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
    }

    // Get bills within date range
    const billsRef = db.collection('bills');
    const snapshot = await billsRef
      .where('userId', '==', userId)
      .where('createdAt', '>=', startDate)
      .get();

    const bills = [];
    snapshot.forEach(doc => {
      bills.push({
        id: doc.id,
        ...doc.data()
      });
    });

    // Group by category
    const categoryStats = {};
    bills.forEach(bill => {
      const categoryName = bill.categoryName || 'Uncategorized';
      if (!categoryStats[categoryName]) {
        categoryStats[categoryName] = {
          name: categoryName,
          total: 0,
          count: 0,
          paid: 0,
          pending: 0
        };
      }
      
      categoryStats[categoryName].total += bill.amount || 0;
      categoryStats[categoryName].count += 1;
      
      if (bill.isPaid) {
        categoryStats[categoryName].paid += bill.amount || 0;
      } else {
        categoryStats[categoryName].pending += bill.amount || 0;
      }
    });

    // Convert to array and sort by total
    const categoryData = Object.values(categoryStats)
      .sort((a, b) => b.total - a.total);

    res.json({
      success: true,
      expenses: {
        bills,
        categoryBreakdown: categoryData,
        timeRange,
        groupBy
      }
    });
  } catch (error) {
    console.error('Error fetching expense reports:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch expense reports'
    });
  }
});

// Export data to CSV
router.get('/export', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { timeRange = '6months', format = 'csv' } = req.query;

    // Calculate date range
    const currentDate = new Date();
    let startDate;
    
    switch (timeRange) {
      case '3months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 3, 1);
        break;
      case '6months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
        break;
      case '12months':
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 12, 1);
        break;
      default:
        startDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 6, 1);
    }

    // Get bills within date range
    const billsRef = db.collection('bills');
    const snapshot = await billsRef
      .where('userId', '==', userId)
      .where('createdAt', '>=', startDate)
      .get();

    const bills = [];
    snapshot.forEach(doc => {
      bills.push({
        id: doc.id,
        ...doc.data()
      });
    });

    if (format === 'csv') {
      // Generate CSV
      const csvHeaders = [
        'ID',
        'Description',
        'Vendor',
        'Amount',
        'Category',
        'Status',
        'Bill Date',
        'Due Date',
        'Invoice Number',
        'Created At'
      ];

      const csvRows = bills.map(bill => [
        bill.id,
        bill.description || '',
        bill.vendor || '',
        bill.amount || 0,
        bill.categoryName || 'Uncategorized',
        bill.isPaid ? 'Paid' : 'Pending',
        bill.billDate ? new Date(bill.billDate).toISOString().split('T')[0] : '',
        bill.dueDate ? new Date(bill.dueDate).toISOString().split('T')[0] : '',
        bill.invoiceNumber || '',
        bill.createdAt ? new Date(bill.createdAt).toISOString().split('T')[0] : ''
      ]);

      const csvContent = [csvHeaders, ...csvRows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="billbox-export-${timeRange}-${new Date().toISOString().split('T')[0]}.csv"`);
      res.send(csvContent);
    } else {
      res.json({
        success: true,
        data: bills,
        timeRange,
        format
      });
    }
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export data'
    });
  }
});

module.exports = router;
