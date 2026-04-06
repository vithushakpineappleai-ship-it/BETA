const mongoose = require('mongoose');

const teamMemberSchema = new mongoose.Schema({
  emName: {
    type: String,
    required: true
  },
  position: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: false
  },
  linkedinUrl: {
    type: String,
    required: false
  },
  imagePath: {
    type: String,
    required: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  orderIndex: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('TeamMember', teamMemberSchema);