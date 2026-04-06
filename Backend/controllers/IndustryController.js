const Industry = require('../models/Industry');
const asyncHandler = require('express-async-handler');

// @desc    Get all industries
// @route   GET /api/industries
// @access  Public
const getIndustries = asyncHandler(async (req, res) => {
  const industries = await Industry.find({})
    .sort({ name: 1 }); // alphabetical order by name

  res.json(industries);
});

// @desc    Get single industry by ID
// @route   GET /api/industries/:id
// @access  Public..
const getIndustryById = asyncHandler(async (req, res) => {
  const industry = await Industry.findById(req.params.id);

  if (!industry) {
    res.status(404);
    throw new Error('Industry not found');
  }

  res.json(industry);
});

// @desc    Create new industry
// @route   POST /api/industries
// @access  Private/Admin
const createIndustry = asyncHandler(async (req, res) => {
  const { name } = req.body;

  if (!name || !name.trim()) {
    res.status(400);
    throw new Error("Industry name is required");
  }

  const trimmedName = name.trim();

  const industryExists = await Industry.findOne({
    name: { $regex: new RegExp(`^${trimmedName}$`, "i") },
  });

  if (industryExists) {
    res.status(400);
    throw new Error("This industry already exists");
  }

  const industry = await Industry.create({
    name: trimmedName,
    image: req.file ? (() => {
      const urlHelper = require('../utils/urlHelper');
      return urlHelper.getFileUrl(req.file.filename);
    })() : "",
  });

  res.status(201).json(industry);
});


// @desc    Update industry
// @route   PUT /api/industries/:id
// @access  Private/Admin
const updateIndustry = asyncHandler(async (req, res) => {
  const industry = await Industry.findById(req.params.id);

  if (!industry) {
    res.status(404);
    throw new Error("Industry not found");
  }

  if (req.body.name) {
    const newName = req.body.name.trim();

    const duplicate = await Industry.findOne({
      name: { $regex: new RegExp(`^${newName}$`, "i") },
      _id: { $ne: industry._id },
    });

    if (duplicate) {
      res.status(400);
      throw new Error("Another industry with this name already exists");
    }

    industry.name = newName;
  }

  // ✅ Use req.file instead of req.body.image
  if (req.file) {
    const urlHelper = require('../utils/urlHelper');
    industry.image = urlHelper.getFileUrl(req.file.filename);
  }

  const updatedIndustry = await industry.save();

  res.json(updatedIndustry);
});


// @desc    Delete industry
// @route   DELETE /api/industries/:id
// @access  Private/Admin
const deleteIndustry = asyncHandler(async (req, res) => {
  const industry = await Industry.findById(req.params.id);

  if (!industry) {
    res.status(404);
    throw new Error('Industry not found');
  }

  await industry.deleteOne();

  res.json({
    success: true,
    message: 'Industry removed successfully'
  });
});

module.exports = {
  getIndustries,
  getIndustryById,
  createIndustry,
  updateIndustry,
  deleteIndustry
};