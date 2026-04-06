const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Blog title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true
  },
  author: {
    type: String,
    required: [true, 'Author is required'],
    trim: true
  },
  tags: {
    type: [String],  // Changed to array of strings
    default: [],
    validate: {
      validator: function(tags) {
        return tags.length <= 20; // Maximum 20 tags
      },
      message: 'A blog cannot have more than 20 tags'
    }
  },
  publishDate: {
    type: Date,
    required: false,
    default: Date.now
  },
  description: {
    type: String,
    required: false,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  content: {
    type: String,
    required: [true, 'Blog content is required']
  },
  featuredImage: {
    type: String,
    required: false
  },
  images: [{
    url: String,
    filename: String
  }],
  isPublished: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  },
  likes: {
    type: Number,
    default: 0
  },
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  }
}, {
  timestamps: true
});

// Pre-save middleware to generate slug
blogSchema.pre('save', function(next) {
  if (this.isModified('title') || this.isNew) {
    // Generate base slug from title
    let baseSlug = this.title.toLowerCase().replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    
    // If slug is empty or would be empty, use a default
    if (!baseSlug) {
      baseSlug = 'blog-' + Date.now();
    }
    
    this.slug = baseSlug;
  }
  next();
});

// Ensure unique slugs by adding a post-save hook
blogSchema.post('save', async function(doc) {
  if (!doc.slug) {
    // If somehow slug is still null, generate a unique one
    const BlogModel = this.constructor;
    const uniqueSlug = 'blog-' + doc._id.toString();
    await BlogModel.findByIdAndUpdate(doc._id, { slug: uniqueSlug });
  }
});

// Index for better search performance
blogSchema.index({ title: 'text', content: 'text', tags: 'text' });

// Virtual for reading time
blogSchema.virtual('readingTime').get(function() {
  const wordsPerMinute = 200;
  const text = this.content || '';
  const wordCount = text.split(' ').length;
  return Math.ceil(wordCount / wordsPerMinute);
});

module.exports = mongoose.model('Blog', blogSchema);