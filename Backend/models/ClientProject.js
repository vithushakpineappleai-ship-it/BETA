const mongoose = require('mongoose');

const clientProjectSchema = new mongoose.Schema({
  projectName: {
    type: String,
    required: true
  },
  projectCategory: {
    type: String,
    required: false
  },
  projectLogo: {
    type: String,
    required: false
  },
  projectWebsite: {
    type: String,
    required: false
  },
  description: {
    type: String,
    required: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ClientProject', clientProjectSchema);