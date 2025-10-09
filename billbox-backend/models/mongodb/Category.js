const { mongoose } = require('../../config/mongodb');
const { Schema } = mongoose;

const categorySchema = new Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, default: '' },
  color: { type: String, default: '#000000' }
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
