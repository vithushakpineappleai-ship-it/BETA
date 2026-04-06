const MainService = require('../models/MainService');
const path = require('path');
const fs = require('fs');

// @desc    Get all main services
// @route   GET /api/services
// @access  Public
const getMainServices = async (req, res) => {
  try {
    const services = await MainService.find().sort({ createdAt: -1 });
    res.json(services);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get single main service by ID
// @route   GET /api/services/:id
// @access  Public
const getMainServiceById = async (req, res) => {
  try {
    const service = await MainService.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }
    res.json(service);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new main service
// @route   POST /api/services
// @access  Private/Admin
const createMainService = async (req, res) => {
  try {
    const { name, description } = req.body;
    const urlHelper = require('../utils/urlHelper');

    if (!name || !description) {
      return res.status(400).json({ message: 'Name and description are required' });
    }

    let icon = '';
    if (req.file) {
      // For local storage: generate full URL for uploaded file
      icon = urlHelper.getFileUrl(req.file.filename);
      // If using cloud → icon = req.file.path or req.file.location (S3)
    }

    const service = await MainService.create({
      name,
      description,
      icon,
    });

    res.status(201).json(service);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update main service
// @route   PUT /api/services/:id
// @access  Private/Admin
const updateMainService = async (req, res) => {
  try {
    const service = await MainService.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    const { name, description } = req.body;

    service.name = name || service.name;
    service.description = description || service.description;

    if (req.file) {
      // Optional: delete old icon
      if (service.icon && service.icon.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, '..', service.icon);
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      const urlHelper = require('../utils/urlHelper');
      service.icon = urlHelper.getFileUrl(req.file.filename);
    }

    const updatedService = await service.save();
    res.json(updatedService);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete main service
// @route   DELETE /api/services/:id
// @access  Private/Admin
const deleteMainService = async (req, res) => {
  try {
    const service = await MainService.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Optional: delete icon file
    if (service.icon && service.icon.startsWith('/uploads/')) {
      const filePath = path.join(__dirname, '..', service.icon);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await service.deleteOne();
    res.json({ message: 'Service removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getMainServices,
  getMainServiceById,
  createMainService,
  updateMainService,
  deleteMainService,
};