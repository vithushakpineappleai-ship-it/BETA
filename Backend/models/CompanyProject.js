const mongoose = require('mongoose');

const companyProjectSchema = new mongoose.Schema({
  projectName: {
    type: String,
    required: true
  },
  caption: {
    type: String,
    required: false
  },
  googlePlayLink: {
    type: String,
    required: false
  },
  appStoreLink: {
    type: String,
    required: false
  },
  projectPhoto: {
    type: String,
    required: false
  },
  qrCode: {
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

module.exports = mongoose.model('CompanyProject', companyProjectSchema);