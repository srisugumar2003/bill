import React, { useState, useEffect } from 'react';
import {
  Container,
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Chip
} from '@mui/material';
import {
  Download,
  TrendingUp,
  TrendingDown,
  Assessment
} from '@mui/icons-material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { format, subMonths, startOfMonth, endOfMonth } from 'date-fns';
import api from '../services/api';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('6months');
  const [bills, setBills] = useState([]);
  const [stats, setStats] = useState({
    totalExpenses: 0,
    averageExpense: 0,
    highestExpense: 0,
    lowestExpense: 0,
    totalBills: 0,
    paidBills: 0,
    pendingBills: 0
  });

  useEffect(() => {
    fetchReportData();
  }, [timeRange]);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Mock bills data
      const mockBills = [
        {
          id: '1',
          title: 'Electricity Bill',
          amount: 150.00,
          categoryName: 'Utilities',
          billDate: '2024-01-15',
          dueDate: '2024-01-30',
          isPaid: true,
          createdAt: '2024-01-10'
        },
        {
          id: '2',
          title: 'Internet Bill',
          amount: 89.99,
          categoryName: 'Utilities',
          billDate: '2024-01-10',
          dueDate: '2024-01-25',
          isPaid: true,
          createdAt: '2024-01-08'
        },
        {
          id: '3',
          title: 'Grocery Shopping',
          amount: 245.50,
          categoryName: 'Food & Dining',
          billDate: '2024-01-12',
          dueDate: '2024-01-12',
          isPaid: true,
          createdAt: '2024-01-12'
        },
        {
          id: '4',
          title: 'Gas Station',
          amount: 65.00,
          categoryName: 'Transportation',
          billDate: '2024-01-14',
          dueDate: '2024-01-14',
          isPaid: true,
          createdAt: '2024-01-14'
        },
        {
          id: '5',
          title: 'Phone Bill',
          amount: 75.00,
          categoryName: 'Utilities',
          billDate: '2024-01-05',
          dueDate: '2024-01-20',
          isPaid: false,
          createdAt: '2024-01-03'
        },
        {
          id: '6',
          title: 'Restaurant Dinner',
          amount: 120.00,
          categoryName: 'Food & Dining',
          billDate: '2024-01-13',
          dueDate: '2024-01-13',
          isPaid: true,
          createdAt: '2024-01-13'
        },
        {
          id: '7',
          title: 'Movie Tickets',
          amount: 45.00,
          categoryName: 'Entertainment',
          billDate: '2024-01-11',
          dueDate: '2024-01-11',
          isPaid: true,
          createdAt: '2024-01-11'
        },
        {
          id: '8',
          title: 'Car Insurance',
          amount: 350.00,
          categoryName: 'Insurance',
          billDate: '2024-01-01',
          dueDate: '2024-01-15',
          isPaid: false,
          createdAt: '2024-01-01'
        }
      ];

      const allBills = mockBills;
      
      // Filter bills based on time range
      const filteredBills = filterBillsByTimeRange(allBills, timeRange);
      setBills(filteredBills);

      // Calculate statistics
      const totalExpenses = filteredBills.reduce((sum, bill) => sum + (bill.amount || 0), 0);
      const amounts = filteredBills.map(bill => bill.amount || 0).filter(amount => amount > 0);
      
      setStats({
        totalExpenses,
        averageExpense: amounts.length > 0 ? totalExpenses / amounts.length : 0,
        highestExpense: amounts.length > 0 ? Math.max(...amounts) : 0,
        lowestExpense: amounts.length > 0 ? Math.min(...amounts) : 0,
        totalBills: filteredBills.length,
        paidBills: filteredBills.filter(bill => bill.isPaid).length,
        pendingBills: filteredBills.filter(bill => !bill.isPaid).length
      });

    } catch (error) {
      console.error('Failed to fetch report data:', error);
      setError('Failed to load report data');
    } finally {
      setLoading(false);
    }
  };

  const filterBillsByTimeRange = (bills, range) => {
    const currentDate = new Date();
    let startDate;

    switch (range) {
      case '3months':
        startDate = subMonths(currentDate, 3);
        break;
      case '6months':
        startDate = subMonths(currentDate, 6);
        break;
      case '12months':
        startDate = subMonths(currentDate, 12);
        break;
      default:
        startDate = subMonths(currentDate, 6);
    }

    return bills.filter(bill => {
      const billDate = new Date(bill.billDate || bill.createdAt);
      return billDate >= startDate;
    });
  };

  const generateMonthlyData = () => {
    const months = [];
    const currentDate = new Date();
    
    let numMonths;
    switch (timeRange) {
      case '3months':
        numMonths = 3;
        break;
      case '6months':
        numMonths = 6;
        break;
      case '12months':
        numMonths = 12;
        break;
      default:
        numMonths = 6;
    }

    for (let i = numMonths - 1; i >= 0; i--) {
      const date = subMonths(currentDate, i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);
      
      const monthBills = bills.filter(bill => {
        const billDate = new Date(bill.billDate || bill.createdAt);
        return billDate >= monthStart && billDate <= monthEnd;
      });

      const total = monthBills.reduce((sum, bill) => sum + (bill.amount || 0), 0);
      const paid = monthBills.filter(bill => bill.isPaid).reduce((sum, bill) => sum + (bill.amount || 0), 0);
      const pending = total - paid;

      months.push({
        month: format(date, 'MMM yyyy'),
        total,
        paid,
        pending,
        count: monthBills.length
      });
    }

    return months;
  };

  const generateCategoryData = () => {
    const categoryMap = {};
    
    bills.forEach(bill => {
      const categoryName = bill.categoryName || 'Uncategorized';
      if (!categoryMap[categoryName]) {
        categoryMap[categoryName] = {
          name: categoryName,
          amount: 0,
          count: 0
        };
      }
      categoryMap[categoryName].amount += bill.amount || 0;
      categoryMap[categoryName].count += 1;
    });

    return Object.values(categoryMap)
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 8);
  };

  const handleExport = async () => {
    try {
      const response = await api.get('/reports/export', {
        params: { timeRange },
        responseType: 'blob'
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `billbox-report-${timeRange}-${format(new Date(), 'yyyy-MM-dd')}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Export failed:', error);
      setError('Failed to export report');
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FF6B6B', '#4ECDC4'];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
          <Typography variant="h4" component="h1">
            Reports & Analytics
          </Typography>
          <Box display="flex" gap={2}>
            <FormControl size="small">
              <InputLabel>Time Range</InputLabel>
              <Select
                value={timeRange}
                label="Time Range"
                onChange={(e) => setTimeRange(e.target.value)}
              >
                <MenuItem value="3months">3 Months</MenuItem>
                <MenuItem value="6months">6 Months</MenuItem>
                <MenuItem value="12months">12 Months</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleExport}
            >
              Export CSV
            </Button>
          </Box>
        </Box>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Total Expenses
                  </Typography>
                  <Typography variant="h4" component="div">
                    ₹{stats.totalExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
                <Assessment sx={{ fontSize: 40, color: 'primary.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Average Expense
                  </Typography>
                  <Typography variant="h4" component="div">
                    ₹{stats.averageExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'success.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Highest Expense
                  </Typography>
                  <Typography variant="h4" component="div">
                    ₹{stats.highestExpense.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: 'warning.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="body2">
                    Total Bills
                  </Typography>
                  <Typography variant="h4" component="div">
                    {stats.totalBills}
                  </Typography>
                  <Box display="flex" gap={1} sx={{ mt: 1 }}>
                    <Chip label={`${stats.paidBills} Paid`} color="success" size="small" />
                    <Chip label={`${stats.pendingBills} Pending`} color="warning" size="small" />
                  </Box>
                </Box>
                <TrendingDown sx={{ fontSize: 40, color: 'info.main' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Monthly Expenses Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Expenses Trend
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={generateMonthlyData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip 
                    formatter={(value, name) => [
                      `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
                      name === 'total' ? 'Total' : name === 'paid' ? 'Paid' : 'Pending'
                    ]}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="total" 
                    stroke="#1976d2" 
                    strokeWidth={2}
                    name="total"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="paid" 
                    stroke="#4caf50" 
                    strokeWidth={2}
                    name="paid"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="pending" 
                    stroke="#ff9800" 
                    strokeWidth={2}
                    name="pending"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Category Breakdown */}
        <Grid item xs={12} lg={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Expenses by Category
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={generateCategoryData()}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="amount"
                  >
                    {generateCategoryData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Category Bar Chart */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Category Comparison
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={generateCategoryData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
                  <Bar dataKey="amount" fill="#1976d2" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Reports;
