const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters'],
    match: [/^[a-zA-Z0-9\s\-\.\']+[a-zA-Z0-9\s\-\.\']*$/, 'Name contains invalid characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  mobileNumber: {
    type: String,
    trim: true,
    maxlength: [25, 'Phone number cannot exceed 25 characters'],
    match: [/^[0-9+\-\s\(\)]+$/, 'Phone number contains invalid characters']
  },
  serviceSelected: {
    type: String,
    required: [true, 'Service selection is required'],
    trim: true,
    minlength: [1, 'Service cannot be empty']
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [10, 'Message must be at least 10 characters']
  },
  status: {
    type: String,
    enum: {
      values: ['new', 'in_progress', 'resolved'],
      message: 'Status must be one of: new, in_progress, resolved'
    },
    default: 'new'
  }
}, {
  timestamps: true
});

// Indexes for better query performance
contactSchema.index({ email: 1 });
contactSchema.index({ status: 1 });
contactSchema.index({ createdAt: -1 });
contactSchema.index({ name: 'text', email: 'text', serviceSelected: 'text' });

// Prevent duplicate submissions from same email within 24 hours
contactSchema.index({ email: 1, createdAt: 1 }, { 
  partialFilterExpression: { 
    createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } 
  } 
});

module.exports = mongoose.model('Contact', contactSchema);