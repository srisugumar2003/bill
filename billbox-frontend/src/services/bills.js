import api from './api';

// Bills service
export const billsService = {
  // Get all bills with optional filters
  async getBills(filters = {}) {
    try {
      const params = new URLSearchParams();
      
      if (filters.search) params.append('search', filters.search);
      if (filters.status) params.append('status', filters.status);
      if (filters.categoryId) params.append('categoryId', filters.categoryId);
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.sortBy) params.append('sortBy', filters.sortBy);
      if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);
      if (filters.page) params.append('page', filters.page);
      if (filters.limit) params.append('limit', filters.limit);

      const response = await api.get(`/bills?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch bills' };
    }
  },

  // Get a single bill by ID
  async getBill(id) {
    try {
      const response = await api.get(`/bills/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch bill' };
    }
  },

  // Upload a new bill
  async uploadBill(formData) {
    try {
      const response = await api.post('/bills/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to upload bill' };
    }
  },

  // Update a bill
  async updateBill(id, billData) {
    try {
      const response = await api.put(`/bills/${id}`, billData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to update bill' };
    }
  },

  // Delete a bill
  async deleteBill(id) {
    try {
      const response = await api.delete(`/bills/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to delete bill' };
    }
  },

  // Download a bill file
  async downloadBill(id) {
    try {
      const response = await api.get(`/bills/${id}/download`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to download bill' };
    }
  },

  // Mark bill as paid/unpaid
  async toggleBillStatus(id, status) {
    try {
      const response = await api.put(`/bills/${id}`, { status });
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to update bill status' };
    }
  },

  // Get bill statistics
  async getBillStats(timeRange = 'month') {
    try {
      const response = await api.get(`/bills/stats?timeRange=${timeRange}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch bill statistics' };
    }
  },

  // Search bills
  async searchBills(query, filters = {}) {
    try {
      const params = new URLSearchParams({ search: query });
      
      Object.keys(filters).forEach(key => {
        if (filters[key]) params.append(key, filters[key]);
      });

      const response = await api.get(`/bills/search?${params.toString()}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to search bills' };
    }
  }
};

export default billsService;
