const { db } = require('../config/firebase');

class CategoryService {
  // Get all categories for a user
  static async getUserCategories(userId) {
    try {
      const categoriesQuery = await db.collection('categories')
        .where('userId', '==', userId)
        .orderBy('name')
        .get();

      const categories = [];
      categoriesQuery.forEach(doc => {
        categories.push({
          id: doc.id,
          ...doc.data()
        });
      });

      return categories;
    } catch (error) {
      throw new Error(`Failed to fetch categories: ${error.message}`);
    }
  }

  // Get a single category by ID
  static async getCategoryById(categoryId, userId) {
    try {
      const categoryDoc = await db.collection('categories').doc(categoryId).get();

      if (!categoryDoc.exists) {
        throw new Error('Category not found');
      }

      const categoryData = categoryDoc.data();
      
      if (categoryData.userId !== userId) {
        throw new Error('Access denied');
      }

      return {
        id: categoryDoc.id,
        ...categoryData
      };
    } catch (error) {
      throw new Error(`Failed to fetch category: ${error.message}`);
    }
  }

  // Create a new category
  static async createCategory(categoryData, userId) {
    try {
      // Check if category with same name already exists
      const existingCategory = await db.collection('categories')
        .where('userId', '==', userId)
        .where('name', '==', categoryData.name.trim())
        .get();

      if (!existingCategory.empty) {
        throw new Error('Category with this name already exists');
      }

      const newCategoryData = {
        userId,
        name: categoryData.name.trim(),
        color: categoryData.color || '#1976d2',
        icon: categoryData.icon || '📦',
        description: categoryData.description || '',
        billCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const categoryRef = await db.collection('categories').add(newCategoryData);

      return {
        id: categoryRef.id,
        ...newCategoryData
      };
    } catch (error) {
      throw new Error(`Failed to create category: ${error.message}`);
    }
  }

  // Update a category
  static async updateCategory(categoryId, updateData, userId) {
    try {
      const categoryDoc = await db.collection('categories').doc(categoryId).get();

      if (!categoryDoc.exists) {
        throw new Error('Category not found');
      }

      const categoryData = categoryDoc.data();

      if (categoryData.userId !== userId) {
        throw new Error('Access denied');
      }

      // Check if category with same name already exists (excluding current category)
      if (updateData.name) {
        const existingCategory = await db.collection('categories')
          .where('userId', '==', userId)
          .where('name', '==', updateData.name.trim())
          .get();

        const categoryExists = existingCategory.docs.some(doc => doc.id !== categoryId);
        if (categoryExists) {
          throw new Error('Category with this name already exists');
        }
      }

      const finalUpdateData = {
        ...updateData,
        updatedAt: new Date()
      };

      await db.collection('categories').doc(categoryId).update(finalUpdateData);

      return {
        id: categoryId,
        ...categoryData,
        ...finalUpdateData
      };
    } catch (error) {
      throw new Error(`Failed to update category: ${error.message}`);
    }
  }

  // Delete a category
  static async deleteCategory(categoryId, userId) {
    try {
      const categoryDoc = await db.collection('categories').doc(categoryId).get();

      if (!categoryDoc.exists) {
        throw new Error('Category not found');
      }

      const categoryData = categoryDoc.data();

      if (categoryData.userId !== userId) {
        throw new Error('Access denied');
      }

      // Check if category has associated bills
      const billsQuery = await db.collection('bills')
        .where('userId', '==', userId)
        .where('category', '==', categoryData.name)
        .get();

      if (!billsQuery.empty) {
        throw new Error('Cannot delete category with associated bills. Please reassign or delete the bills first.');
      }

      await db.collection('categories').doc(categoryId).delete();

      return { success: true };
    } catch (error) {
      throw new Error(`Failed to delete category: ${error.message}`);
    }
  }

  // Get category statistics
  static async getCategoryStats(userId, startDate = null, endDate = null) {
    try {
      let billsQuery = db.collection('bills')
        .where('userId', '==', userId);

      // Apply date filters if provided
      if (startDate) {
        billsQuery = billsQuery.where('date', '>=', new Date(startDate));
      }
      if (endDate) {
        billsQuery = billsQuery.where('date', '<=', new Date(endDate));
      }

      const billsSnapshot = await billsQuery.get();
      const categoryStats = {};

      billsSnapshot.forEach(doc => {
        const billData = doc.data();
        const category = billData.category || 'Other';
        
        if (!categoryStats[category]) {
          categoryStats[category] = {
            name: category,
            totalAmount: 0,
            billCount: 0,
            averageAmount: 0
          };
        }

        categoryStats[category].totalAmount += billData.amount || 0;
        categoryStats[category].billCount += 1;
      });

      // Calculate averages
      Object.values(categoryStats).forEach(stat => {
        stat.averageAmount = stat.billCount > 0 ? stat.totalAmount / stat.billCount : 0;
      });

      // Convert to array and sort by total amount
      return Object.values(categoryStats).sort((a, b) => b.totalAmount - a.totalAmount);
    } catch (error) {
      throw new Error(`Failed to fetch category statistics: ${error.message}`);
    }
  }

  // Update bill count for a category
  static async updateCategoryBillCount(categoryName, userId, increment = true) {
    try {
      const categoryQuery = await db.collection('categories')
        .where('userId', '==', userId)
        .where('name', '==', categoryName)
        .get();

      if (!categoryQuery.empty) {
        const categoryDoc = categoryQuery.docs[0];
        const currentCount = categoryDoc.data().billCount || 0;
        const newCount = increment ? currentCount + 1 : Math.max(0, currentCount - 1);

        await db.collection('categories').doc(categoryDoc.id).update({
          billCount: newCount,
          updatedAt: new Date()
        });
      }
    } catch (error) {
      console.error('Failed to update category bill count:', error);
    }
  }

  // Get category by name for a user
  static async getCategoryByName(categoryName, userId) {
    try {
      const categoryQuery = await db.collection('categories')
        .where('userId', '==', userId)
        .where('name', '==', categoryName)
        .get();

      if (categoryQuery.empty) {
        return null;
      }

      const categoryDoc = categoryQuery.docs[0];
      return {
        id: categoryDoc.id,
        ...categoryDoc.data()
      };
    } catch (error) {
      throw new Error(`Failed to fetch category by name: ${error.message}`);
    }
  }
}

module.exports = CategoryService;
