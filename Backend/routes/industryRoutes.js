const express = require('express');
const {
  getIndustries,
  getIndustryById,
  createIndustry,
  updateIndustry,
  deleteIndustry
} = require('../controllers/IndustryController');

const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware'); // 👈 REQUIRED

const router = express.Router();

router
  .route('/')
  .get(getIndustries)
  .post(upload.single('image'), adminProtect, createIndustry); // 👈 FIXED

router
  .route('/:id')
  .get(getIndustryById)
  .put(upload.single('image'), adminProtect, updateIndustry) // 👈 FIXED
  .delete(adminProtect, deleteIndustry);

module.exports = router;