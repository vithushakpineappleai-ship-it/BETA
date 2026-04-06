const mongoose = require('mongoose');

const productSectionSchema = new mongoose.Schema({
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  sectionTitle: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  features: [{
    title: String,
    description: String
  }],
  order: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ProductSection', productSectionSchema);