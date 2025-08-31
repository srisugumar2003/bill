import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';

import {
  MoreVert,
  TrendingUp,
  TrendingDown,
  AttachMoney,
  Receipt,
  Category,
  CalendarToday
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

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalBills: 0,
    totalAmount: 0,
    paidBills: 0,
    pendingBills: 0,
    monthlyExpenses: [],
    categoryBreakdown: [],
    recentBills: []
  });
  const [timeRange, setTimeRange] = useState('6months');
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, [timeRange]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);


      // Mock data for demonstration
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

      const bills = mockBills;
      
      // Calculate statistics
      const totalBills = bills.length;
      const totalAmount = bills.reduce((sum, bill) => sum + (bill.amount || 0), 0);
      const paidBills = bills.filter(bill => bill.isPaid).length;
      const pendingBills = totalBills - paidBills;

      // Generate monthly expenses data
      const monthlyExpenses = generateMonthlyExpenses(bills, timeRange);

      // Generate category breakdown
      const categoryBreakdown = generateCategoryBreakdown(bills);

      // Get recent bills
      const recentBills = bills
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

      setStats({
        totalBills,
        totalAmount,
        paidBills,
        pendingBills,
        monthlyExpenses,
        categoryBreakdown,
        recentBills
      });

    } catch (error) {
      console.error('Dashboard data fetch error:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const generateMonthlyExpenses = (bills, range) => {
    const months = [];
    const currentDate = new Date();
    
    let numMonths;
    switch (range) {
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

      months.push({
        month: format(date, 'MMM yyyy'),
        amount: total,
        count: monthBills.length
      });
    }

    return months;
  };

  const generateCategoryBreakdown = (bills) => {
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
      .slice(0, 6);
  };

  const handleTimeRangeChange = (range) => {
    setTimeRange(range);
    setAnchorEl(null);
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h4" component="h1" gutterBottom>
            Dashboard
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <Typography variant="body2" color="text.secondary">
              Time Range:
            </Typography>
            <Chip
              label={timeRange === '3months' ? '3 Months' : 
                     timeRange === '6months' ? '6 Months' : '12 Months'}
              onClick={(e) => setAnchorEl(e.currentTarget)}
              variant="outlined"
              size="small"
            />
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={() => setAnchorEl(null)}
            >
              <MenuItem onClick={() => handleTimeRangeChange('3months')}>
                3 Months
              </MenuItem>
              <MenuItem onClick={() => handleTimeRangeChange('6months')}>
                6 Months
              </MenuItem>
              <MenuItem onClick={() => handleTimeRangeChange('12months')}>
                12 Months
              </MenuItem>
            </Menu>
          </Box>
        </Box>
      </Box>



      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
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
                </Box>
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <Receipt />
                </Avatar>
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
                    Total Amount
                  </Typography>
                                     <Typography variant="h4" component="div">
                     ₹{stats.totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                   </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <AttachMoney />
                </Avatar>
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
                    Paid Bills
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main">
                    {stats.paidBills}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'success.main' }}>
                  <TrendingUp />
                </Avatar>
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
                    Pending Bills
                  </Typography>
                  <Typography variant="h4" component="div" color="warning.main">
                    {stats.pendingBills}
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: 'warning.main' }}>
                  <TrendingDown />
                </Avatar>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Monthly Expenses Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Monthly Expenses
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.monthlyExpenses}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                                     <Tooltip 
                     formatter={(value, name) => [
                       `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
                       name === 'amount' ? 'Amount' : 'Count'
                     ]}
                   />
                  <Line 
                    type="monotone" 
                    dataKey="amount" 
                    stroke="#1976d2" 
                    strokeWidth={2}
                    name="amount"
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
                    data={stats.categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="amount"
                  >
                    {stats.categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                                     <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Bills */}
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Bills
              </Typography>
              <List>
                {stats.recentBills.map((bill, index) => (
                  <React.Fragment key={bill.id}>
                    <ListItem alignItems="flex-start">
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: bill.isPaid ? 'success.main' : 'warning.main' }}>
                          <Receipt />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={bill.description || 'Untitled Bill'}
                        secondary={
                          <React.Fragment>
                                                         <Typography component="span" variant="body2" color="text.primary">
                               ₹{bill.amount?.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'} • {bill.vendor || 'Unknown Vendor'}
                             </Typography>
                            <br />
                            {bill.billDate && (
                              <Typography component="span" variant="body2" color="text.secondary">
                                {format(new Date(bill.billDate), 'MMM dd, yyyy')}
                              </Typography>
                            )}
                          </React.Fragment>
                        }
                      />
                      <Chip
                        label={bill.isPaid ? 'Paid' : 'Pending'}
                        color={bill.isPaid ? 'success' : 'warning'}
                        size="small"
                      />
                    </ListItem>
                    {index < stats.recentBills.length - 1 && <Divider variant="inset" component="li" />}
                  </React.Fragment>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
