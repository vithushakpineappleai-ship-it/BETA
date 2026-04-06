const mongoose = require('mongoose');

const industrySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Industry name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      //   ↓ REMOVE unique: true from here
    },
    image: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

// Only this one — case-insensitive unique
industrySchema.index(
  { name: 1 },
  {
    unique: true,
    collation: { locale: 'en', strength: 2 }
  }
);

module.exports = mongoose.model('Industry', industrySchema);