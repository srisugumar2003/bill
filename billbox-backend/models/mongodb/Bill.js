const { mongoose } = require('../../config/mongodb');
const { Schema } = mongoose;

const billSchema = new Schema({
  userId: { type: String, required: true },
  vendor: { type: String, default: 'Unknown Vendor' },
  amount: { type: Number, default: 0 },
  currency: { type: String, default: 'INR' },
  billDate: { type: Date },
  category: { type: String, default: 'uncategorized' },
  description: { type: String, default: '' },
  fileName: { type: String },
  fileKey: { type: String },
  fileUrl: { type: String },
  mimeType: { type: String },
  fileSize: { type: Number },
  ocr: {
    text: { type: String },
    confidence: { type: Number },
    processingTime: { type: Number }
  },
  status: { type: String, default: 'unpaid' }
}, { timestamps: true });

const Bill = mongoose.model('Bill', billSchema);

module.exports = Bill;
