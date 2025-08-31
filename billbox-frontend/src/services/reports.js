import api from './api';

// Reports service
export const reportsService = {
  // Get overall statistics
  async getStats(timeRange = 'month') {
    try {
      const response = await api.get(`/reports/stats?timeRange=${timeRange}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch statistics' };
    }
  },

  // Get expense breakdown by category
  async getExpenses(timeRange = 'month') {
    try {
      const response = await api.get(`/reports/expenses?timeRange=${timeRange}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch expenses' };
    }
  },

  // Export data to CSV
  async exportToCSV(timeRange = 'month', filters = {}) {
    try {
      const params = new URLSearchParams({ timeRange });
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });

      const response = await api.get(`/reports/export?${params.toString()}`, {
        responseType: 'blob'
      });
      
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to export data' };
    }
  },

  // Get monthly trends
  async getMonthlyTrends(year) {
    try {
      const response = await api.get(`/reports/trends/monthly?year=${year}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch monthly trends' };
    }
  },

  // Get category breakdown
  async getCategoryBreakdown(timeRange = 'month') {
    try {
      const response = await api.get(`/reports/categories?timeRange=${timeRange}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch category breakdown' };
    }
  },

  // Get vendor analysis
  async getVendorAnalysis(timeRange = 'month') {
    try {
      const response = await api.get(`/reports/vendors?timeRange=${timeRange}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch vendor analysis' };
    }
  },

  // Get spending patterns
  async getSpendingPatterns(timeRange = 'month') {
    try {
      const response = await api.get(`/reports/patterns?timeRange=${timeRange}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch spending patterns' };
    }
  },

  // Generate PDF report
  async generatePDFReport(timeRange = 'month', filters = {}) {
    try {
      const params = new URLSearchParams({ timeRange });
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });

      const response = await api.get(`/reports/pdf?${params.toString()}`, {
        responseType: 'blob'
      });
      
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to generate PDF report' };
    }
  }
};

export default reportsService;
