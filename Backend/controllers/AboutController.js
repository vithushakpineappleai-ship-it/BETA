const About = require('../models/About');

// @desc    Get about content
// @route   GET /api/about
// @access  Public
const getAboutContent = async (req, res) => {
  // TODO: Implement by team
};

// @desc    Create about content
// @route   POST /api/about
// @access  Private/Admin
const createAboutContent = async (req, res) => {
  // TODO: Implement by team
};

// @desc    Update about content
// @route   PUT /api/about/:id
// @access  Private/Admin
const updateAboutContent = async (req, res) => {
  // TODO: Implement by team
};

// @desc    Delete about content
// @route   DELETE /api/about/:id
// @access  Private/Admin
const deleteAboutContent = async (req, res) => {
  // TODO: Implement by team
};

module.exports = {
  getAboutContent,
  createAboutContent,
  updateAboutContent,
  deleteAboutContent
};