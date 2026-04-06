const express = require('express');
const { 
  createContact,
  validateContactCreation
} = require('../controllers/ContactController');

const router = express.Router();

// Public route for contact form submissions (no authentication required)
router.route('/').post(validateContactCreation, createContact);

module.exports = router;