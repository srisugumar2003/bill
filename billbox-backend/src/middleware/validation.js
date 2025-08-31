const Joi = require('joi');

// Category validation schema
const categorySchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .required()
    .messages({
      'string.empty': 'Category name is required',
      'string.min': 'Category name must be at least 1 character long',
      'string.max': 'Category name cannot exceed 50 characters',
      'any.required': 'Category name is required'
    }),
  
  color: Joi.string()
    .pattern(/^#[0-9A-F]{6}$/i)
    .optional()
    .messages({
      'string.pattern.base': 'Color must be a valid hex color (e.g., #FF6B6B)'
    }),
  
  icon: Joi.string()
    .max(10)
    .optional()
    .messages({
      'string.max': 'Icon cannot exceed 10 characters'
    }),
  
  description: Joi.string()
    .max(200)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 200 characters'
    })
});

// Category update validation schema (all fields optional)
const categoryUpdateSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(1)
    .max(50)
    .optional()
    .messages({
      'string.empty': 'Category name cannot be empty',
      'string.min': 'Category name must be at least 1 character long',
      'string.max': 'Category name cannot exceed 50 characters'
    }),
  
  color: Joi.string()
    .pattern(/^#[0-9A-F]{6}$/i)
    .optional()
    .messages({
      'string.pattern.base': 'Color must be a valid hex color (e.g., #FF6B6B)'
    }),
  
  icon: Joi.string()
    .max(10)
    .optional()
    .messages({
      'string.max': 'Icon cannot exceed 10 characters'
    }),
  
  description: Joi.string()
    .max(200)
    .optional()
    .allow('')
    .messages({
      'string.max': 'Description cannot exceed 200 characters'
    })
});

// Validation middleware for creating categories
const validateCategory = (req, res, next) => {
  const { error, value } = categorySchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  }

  // Replace request body with validated data
  req.body = value;
  next();
};

// Validation middleware for updating categories
const validateCategoryUpdate = (req, res, next) => {
  const { error, value } = categoryUpdateSchema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true
  });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errorMessages
    });
  }

  // Replace request body with validated data
  req.body = value;
  next();
};

// ID validation middleware
const validateId = (req, res, next) => {
  const { id } = req.params;
  
  if (!id || id.trim() === '') {
    return res.status(400).json({
      success: false,
      message: 'Category ID is required'
    });
  }

  next();
};

module.exports = {
  validateCategory,
  validateCategoryUpdate,
  validateId
};
