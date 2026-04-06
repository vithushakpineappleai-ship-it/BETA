const express = require('express');
const { 
  getContacts, 
  getContactById, 
  updateContact, 
  deleteContact,
  getContactStats,
  validateContactUpdate
} = require('../controllers/ContactController');
const { adminProtect } = require('../middlewares/authMiddleware');

const router = express.Router();

// Admin routes only
router.route('/').get(adminProtect, getContacts);
router.route('/stats').get(adminProtect, getContactStats);
router.route('/:id').get(adminProtect, getContactById).put(adminProtect, validateContactUpdate, updateContact).delete(adminProtect, deleteContact);

module.exports = router;