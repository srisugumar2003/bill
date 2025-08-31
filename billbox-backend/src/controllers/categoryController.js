const { db } = require('../config/firebase');
const { uploadFile, deleteFile } = require('../services/s3Service');

// Get all categories for a user
exports.getCategories = async (req, res) => {
  try {
    const categoriesQuery = await db.collection('categories')
      .where('userId', '==', req.user.id)
      .orderBy('name')
      .get();

    const categories = [];
    categoriesQuery.forEach(doc => {
      categories.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json({
      success: true,
      categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories',
      error: error.message
    });
  }
};

// Get a single category by ID
exports.getCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const categoryDoc = await db.collection('categories').doc(id).get();

    if (!categoryDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const categoryData = categoryDoc.data();
    
    // Check if user owns this category
    if (categoryData.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      category: {
        id: categoryDoc.id,
        ...categoryData
      }
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category',
      error: error.message
    });
  }
};

// Create a new category
exports.createCategory = async (req, res) => {
  try {
    const { name, color, icon, description } = req.body;
    let imageUrl = null;
    let imageKey = null;

    // Handle image upload if present
    if (req.file) {
      try {
        const uploadResult = await uploadFile(req.file, 'categories');
        imageUrl = uploadResult.url;
        imageKey = uploadResult.key;
      } catch (uploadError) {
        console.error('Image upload failed:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Failed to upload image'
        });
      }
    }

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    // Check if category with same name already exists for this user
    const existingCategory = await db.collection('categories')
      .where('userId', '==', req.user.id)
      .where('name', '==', name.trim())
      .get();

    if (!existingCategory.empty) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }

    const categoryData = {
      userId: req.user.id,
      name: name.trim(),
      color: color || '#1976d2',
      icon: icon || '📦',
      description: description || '',
      imageUrl,
      imageKey,
      billCount: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const categoryRef = await db.collection('categories').add(categoryData);

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      category: {
        id: categoryRef.id,
        ...categoryData
      }
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create category',
      error: error.message
    });
  }
};

// Update a category
exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, color, icon, description } = req.body;
    let imageUrl = null;
    let imageKey = null;

    // Get existing category
    const categoryDoc = await db.collection('categories').doc(id).get();

    if (!categoryDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const categoryData = categoryDoc.data();

    // Check if user owns this category
    if (categoryData.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Handle image upload if present
    if (req.file) {
      try {
        // Delete old image if exists
        if (categoryData.imageKey) {
          try {
            await deleteFile(categoryData.imageKey);
          } catch (deleteError) {
            console.error('Failed to delete old image:', deleteError);
          }
        }

        // Upload new image
        const uploadResult = await uploadFile(req.file, 'categories');
        imageUrl = uploadResult.url;
        imageKey = uploadResult.key;
      } catch (uploadError) {
        console.error('Image upload failed:', uploadError);
        return res.status(400).json({
          success: false,
          message: 'Failed to upload image'
        });
      }
    }

    // Validate required fields
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Category name is required'
      });
    }

    // Check if category with same name already exists (excluding current category)
    const existingCategory = await db.collection('categories')
      .where('userId', '==', req.user.id)
      .where('name', '==', name.trim())
      .get();

    const categoryExists = existingCategory.docs.some(doc => doc.id !== id);
    if (categoryExists) {
      return res.status(400).json({
        success: false,
        message: 'Category with this name already exists'
      });
    }

    const updateData = {
      name: name.trim(),
      color: color || categoryData.color,
      icon: icon || categoryData.icon,
      description: description || categoryData.description,
      updatedAt: new Date()
    };

    // Add image data if new image was uploaded
    if (imageUrl && imageKey) {
      updateData.imageUrl = imageUrl;
      updateData.imageKey = imageKey;
    }

    await db.collection('categories').doc(id).update(updateData);

    res.json({
      success: true,
      message: 'Category updated successfully',
      category: {
        id,
        ...categoryData,
        ...updateData
      }
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update category',
      error: error.message
    });
  }
};

// Delete a category
exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Get existing category
    const categoryDoc = await db.collection('categories').doc(id).get();

    if (!categoryDoc.exists) {
      return res.status(404).json({
        success: false,
        message: 'Category not found'
      });
    }

    const categoryData = categoryDoc.data();

    // Check if user owns this category
    if (categoryData.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if category has associated bills
    const billsQuery = await db.collection('bills')
      .where('userId', '==', req.user.id)
      .where('category', '==', categoryData.name)
      .get();

    if (!billsQuery.empty) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete category with associated bills. Please reassign or delete the bills first.'
      });
    }

    // Delete associated image if exists
    if (categoryData.imageKey) {
      try {
        await deleteFile(categoryData.imageKey);
      } catch (deleteError) {
        console.error('Failed to delete category image:', deleteError);
      }
    }

    await db.collection('categories').doc(id).delete();

    res.json({
      success: true,
      message: 'Category deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete category',
      error: error.message
    });
  }
};

// Get category statistics
exports.getCategoryStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let billsQuery = db.collection('bills')
      .where('userId', '==', req.user.id);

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
    const statsArray = Object.values(categoryStats).sort((a, b) => b.totalAmount - a.totalAmount);

    res.json({
      success: true,
      stats: statsArray
    });
  } catch (error) {
    console.error('Error fetching category stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch category statistics',
      error: error.message
    });
  }
};

// Create default categories for a new user
exports.createDefaultCategories = async (userId) => {
  try {
    const defaultCategories = [
      {
        name: 'Food & Dining',
        color: '#FF6B6B',
        icon: '🍽️',
        description: 'Restaurants, groceries, and food delivery'
      },
      {
        name: 'Transportation',
        color: '#4ECDC4',
        icon: '🚗',
        description: 'Fuel, public transport, and vehicle maintenance'
      },
      {
        name: 'Shopping',
        color: '#45B7D1',
        icon: '🛍️',
        description: 'Clothing, electronics, and general shopping'
      },
      {
        name: 'Entertainment',
        color: '#96CEB4',
        icon: '🎬',
        description: 'Movies, games, and leisure activities'
      },
      {
        name: 'Bills & Utilities',
        color: '#FFEAA7',
        icon: '💡',
        description: 'Electricity, water, internet, and phone bills'
      },
      {
        name: 'Healthcare',
        color: '#DDA0DD',
        icon: '🏥',
        description: 'Medical expenses and health-related costs'
      },
      {
        name: 'Education',
        color: '#98D8C8',
        icon: '📚',
        description: 'Books, courses, and educational expenses'
      },
      {
        name: 'Travel',
        color: '#F7DC6F',
        icon: '✈️',
        description: 'Vacations, business trips, and travel expenses'
      },
      {
        name: 'Other',
        color: '#BDC3C7',
        icon: '📦',
        description: 'Miscellaneous expenses'
      }
    ];

    const batch = db.batch();

    defaultCategories.forEach(category => {
      const categoryRef = db.collection('categories').doc();
      batch.set(categoryRef, {
        userId,
        ...category,
        billCount: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    });

    await batch.commit();

    console.log(`Created ${defaultCategories.length} default categories for user ${userId}`);
  } catch (error) {
    console.error('Error creating default categories:', error);
    throw error;
  }
};
