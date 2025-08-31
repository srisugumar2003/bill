import api from './api';

// Categories service
export const categoriesService = {
  // Get all categories
  async getCategories() {
    try {
      const response = await api.get('/categories');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch categories' };
    }
  },

  // Get a single category by ID
  async getCategory(id) {
    try {
      const response = await api.get(`/categories/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch category' };
    }
  },

  // Create a new category
  async createCategory(categoryData) {
    try {
      const response = await api.post('/categories', categoryData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to create category' };
    }
  },

  // Update a category
  async updateCategory(id, categoryData) {
    try {
      const response = await api.put(`/categories/${id}`, categoryData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to update category' };
    }
  },

  // Delete a category
  async deleteCategory(id) {
    try {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to delete category' };
    }
  },

  // Get default categories
  async getDefaultCategories() {
    try {
      const response = await api.get('/categories/default');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch default categories' };
    }
  },

  // Get user categories (excluding defaults)
  async getUserCategories() {
    try {
      const response = await api.get('/categories/user');
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch user categories' };
    }
  }
};

export default categoriesService;
