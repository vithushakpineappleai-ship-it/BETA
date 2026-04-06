const TechStack = require('../models/TechStack');
const asyncHandler = require('express-async-handler'); // recommended to use

// @desc    Get all tech stacks
// @route   GET /api/tech-stack
// @access  Public
const getTechStacks = asyncHandler(async (req, res) => {
  const techStacks = await TechStack.find({})
    .sort({ createdAt: -1 }); // newest first

  res.json(techStacks);
});

// @desc    Get single tech stack by ID
// @route   GET /api/tech-stack/:id
// @access  Public
const getTechStackById = asyncHandler(async (req, res) => {
  const techStack = await TechStack.findById(req.params.id);

  if (!techStack) {
    res.status(404);
    throw new Error('Technology not found');
  }

  res.json(techStack);
});

// @desc    Create new tech stack entry
// @route   POST /api/tech-stack
// @access  Private/Admin
const createTechStack = asyncHandler(async (req, res) => {
  const { technology, category } = req.body;

  if (!technology || !category) {
    res.status(400);
    throw new Error('Technology name and category are required');
  }

  // Check if technology already exists (optional but recommended)
  const techExists = await TechStack.findOne({ technology: technology.trim() });
  if (techExists) {
    res.status(400);
    throw new Error('This technology already exists');
  }

  const urlHelper = require('../utils/urlHelper');
  const imagePath = req.file ? urlHelper.getFileUrl(req.file.filename) : (req.body.image || '');

  const techStack = await TechStack.create({
    technology: technology.trim(),
    category: category.trim(),
    image: imagePath,
    // createdBy: req.user._id,   // ← uncomment if you want to track who added it
  });

  if (techStack) {
    res.status(201).json(techStack);
  } else {
    res.status(400);
    throw new Error('Invalid tech stack data');
  }
});

// @desc    Update tech stack
// @route   PUT /api/tech-stack/:id
// @access  Private/Admin
const updateTechStack = asyncHandler(async (req, res) => {
  const techStack = await TechStack.findById(req.params.id);

  if (!techStack) {
    res.status(404);
    throw new Error('Technology not found');
  }

  // Only update fields that are sent
  techStack.technology = req.body.technology?.trim() || techStack.technology;
  techStack.category   = req.body.category?.trim()   || techStack.category;
  if (req.file) {
    const urlHelper = require('../utils/urlHelper');
    techStack.image = urlHelper.getFileUrl(req.file.filename);
  } else if (req.body.image) {
    techStack.image = req.body.image;
  }

  const updatedTech = await techStack.save();

  res.json(updatedTech);
});

// @desc    Delete tech stack
// @route   DELETE /api/tech-stack/:id
// @access  Private/Admin
const deleteTechStack = asyncHandler(async (req, res) => {
  const techStack = await TechStack.findById(req.params.id);

  if (!techStack) {
    res.status(404);
    throw new Error('Technology not found');
  }

  await techStack.deleteOne(); // or .remove() in older mongoose

  res.json({ 
    success: true, 
    message: 'Technology removed successfully' 
  });
});

module.exports = {
  getTechStacks,
  getTechStackById,
  createTechStack,
  updateTechStack,
  deleteTechStack
};
