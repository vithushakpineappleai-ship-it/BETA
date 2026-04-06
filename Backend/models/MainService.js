const mongoose = require('mongoose');

const mainServiceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: 1000,
    },
    icon: {
      type: String,
      default: '', // e.g. "/uploads/icon-123456.png"
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MainService', mainServiceSchema);