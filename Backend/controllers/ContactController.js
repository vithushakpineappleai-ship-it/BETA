const Contact = require('../models/Contact');
const { sendSuccessResponse, sendErrorResponse, sendValidationErrorResponse } = require('../utils/apiResponse');
const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Validation rules for contact creation
const validateContactCreation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z0-9\s\-\.\']+[a-zA-Z0-9\s\-\.\']*$/)
    .withMessage('Name contains invalid characters'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('phone')
    .optional({ checkFalsy: true })
    .isLength({ min: 9, max: 15 })
    .withMessage('Phone number must be between 9 and 15 digits')
    .matches(/^[0-9+\-\s\(\)]+$/)
    .withMessage('Phone number contains invalid characters'),
  body('service')
    .trim()
    .isLength({ min: 1 })
    .withMessage('Service selection is required'),
  body('message')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Message must be at least 10 characters long'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationErrorResponse(res, errors.array());
    }
    next();
  }
];

// Validation rules for contact updates
const validateContactUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z0-9\s\-\.\']+[a-zA-Z0-9\s\-\.\']*$/)
    .withMessage('Name contains invalid characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email address'),
  body('phone')
    .optional({ checkFalsy: true })
    .isLength({ min: 10, max: 20 })
    .withMessage('Phone number must be between 10 and 20 characters')
    .matches(/^[0-9+\-\s\(\)]+$/)
    .withMessage('Phone number contains invalid characters'),
  body('service')
    .optional()
    .trim()
    .isLength({ min: 1 })
    .withMessage('Service cannot be empty'),
  body('message')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Message must be at least 10 characters long'),
  body('status')
    .optional()
    .isIn(['new', 'in_progress', 'resolved'])
    .withMessage('Status must be one of: new, in_progress, resolved'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return sendValidationErrorResponse(res, errors.array());
    }
    next();
  }
];

// @desc    Get all contacts with pagination and filtering
// @route   GET /api/contacts
// @access  Private/Admin
const getContacts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;
    
    // Build filter object
    let filter = {};
    if (status) {
      filter.status = status;
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { serviceSelected: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Calculate pagination
    const skip = (page - 1) * limit;
    
    // Get contacts with pagination
    const contacts = await Contact.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    // Get total count
    const total = await Contact.countDocuments(filter);
    
    const totalPages = Math.ceil(total / limit);
    
    const data = {
      contacts,
      pagination: {
        currentPage: page,
        totalPages,
        totalContacts: total,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    };
    
    sendSuccessResponse(res, data, 'Contacts retrieved successfully');
  } catch (error) {
    console.error('Error fetching contacts:', error);
    sendErrorResponse(res, 'Failed to fetch contacts', 500);
  }
};

// @desc    Get contact by ID
// @route   GET /api/contacts/:id
// @access  Private/Admin
const getContactById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendErrorResponse(res, 'Invalid contact ID', 400);
    }
    
    const contact = await Contact.findById(id);
    
    if (!contact) {
      return sendErrorResponse(res, 'Contact not found', 404);
    }
    
    sendSuccessResponse(res, contact, 'Contact retrieved successfully');
  } catch (error) {
    console.error('Error fetching contact:', error);
    sendErrorResponse(res, 'Failed to fetch contact', 500);
  }
};

// @desc    Create contact (public endpoint for website form submissions)
// @route   POST /api/contacts
// @access  Public
const createContact = async (req, res) => {
  try {
    const { name, email, phone, service, message } = req.body;
    
    // Check if contact with same email already exists (recent submission)
    const existingContact = await Contact.findOne({ 
      email: email,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } // Last 24 hours
    });
    
    if (existingContact) {
      return sendErrorResponse(res, 'A contact submission from this email already exists within the last 24 hours', 400);
    }
    
    // Create new contact
    const contact = new Contact({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      mobileNumber: phone ? phone.trim() : undefined,
      serviceSelected: service.trim(),
      message: message.trim()
    });
    
    const savedContact = await contact.save();
    
    sendSuccessResponse(res, savedContact, 'Contact submission received successfully', 201);
  } catch (error) {
    console.error('Error creating contact:', error);
    
    // Handle duplicate email error
    if (error.code === 11000) {
      return sendErrorResponse(res, 'A contact with this email already exists', 400);
    }
    
    sendErrorResponse(res, 'Failed to submit contact form', 500);
  }
};

// @desc    Update contact
// @route   PUT /api/contacts/:id
// @access  Private/Admin
const updateContact = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, service, message, status } = req.body;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendErrorResponse(res, 'Invalid contact ID', 400);
    }
    
    // Build update object
    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (email !== undefined) updateData.email = email.toLowerCase().trim();
    if (phone !== undefined) updateData.mobileNumber = phone ? phone.trim() : undefined;
    if (service !== undefined) updateData.serviceSelected = service.trim();
    if (message !== undefined) updateData.message = message.trim();
    if (status !== undefined) updateData.status = status;
    
    const contact = await Contact.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );
    
    if (!contact) {
      return sendErrorResponse(res, 'Contact not found', 404);
    }
    
    sendSuccessResponse(res, contact, 'Contact updated successfully');
  } catch (error) {
    console.error('Error updating contact:', error);
    
    // Handle duplicate email error
    if (error.code === 11000) {
      return sendErrorResponse(res, 'A contact with this email already exists', 400);
    }
    
    sendErrorResponse(res, 'Failed to update contact', 500);
  }
};

// @desc    Delete contact
// @route   DELETE /api/contacts/:id
// @access  Private/Admin
const deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return sendErrorResponse(res, 'Invalid contact ID', 400);
    }
    
    const contact = await Contact.findByIdAndDelete(id);
    
    if (!contact) {
      return sendErrorResponse(res, 'Contact not found', 404);
    }
    
    sendSuccessResponse(res, null, 'Contact deleted successfully');
  } catch (error) {
    console.error('Error deleting contact:', error);
    sendErrorResponse(res, 'Failed to delete contact', 500);
  }
};

// @desc    Get contact statistics
// @route   GET /api/contacts/stats
// @access  Private/Admin
const getContactStats = async (req, res) => {
  try {
    const totalContacts = await Contact.countDocuments();
    const newContacts = await Contact.countDocuments({ status: 'new' });
    const inProgressContacts = await Contact.countDocuments({ status: 'in_progress' });
    const resolvedContacts = await Contact.countDocuments({ status: 'resolved' });
    
    // Get recent contacts (last 7 days)
    const recentContacts = await Contact.find({
      createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    }).sort({ createdAt: -1 }).limit(5);
    
    const data = {
      total: totalContacts,
      byStatus: {
        new: newContacts,
        in_progress: inProgressContacts,
        resolved: resolvedContacts
      },
      recent: recentContacts
    };
    
    sendSuccessResponse(res, data, 'Contact statistics retrieved successfully');
  } catch (error) {
    console.error('Error fetching contact stats:', error);
    sendErrorResponse(res, 'Failed to fetch contact statistics', 500);
  }
};

module.exports = {
  getContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact,
  getContactStats,
  validateContactCreation,
  validateContactUpdate
};