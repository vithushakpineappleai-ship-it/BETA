const mongoose = require('mongoose');

const clientReviewSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  role: {
    type: String,
    required: true
  },
  clientPhoto: {
    type: String,
    required: false
  },
  review: {
    type: String,
    required: false
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('ClientReview', clientReviewSchema);