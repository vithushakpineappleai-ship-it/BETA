const mongoose = require('mongoose');

const techStackSchema = mongoose.Schema(
  {
    technology: {
      type: String,
      required: [true, 'Please add technology name'],
      trim: true,
      unique: true,          // optional: prevent duplicates
    },
    category: {
      type: String,
      required: [true, 'Please select a category'],
      trim: true,
      enum: [
        'Frontend', 'Backend', 'Database', 'DevOps', 'Mobile', 
        'Cloud', 'AI/ML', 'Testing', 'Others'
      ], // optional - restrict allowed values
    },
    image: {
      type: String,          // URL to the uploaded image
      default: '',
    },
    // createdBy: {
    //   type: mongoose.Schema.Types.ObjectId,
    //   ref: 'User',
    //   required: true,
    // },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('TechStack', techStackSchema);