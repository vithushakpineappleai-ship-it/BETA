const express = require('express');
const { getTechStacks, getTechStackById, createTechStack, updateTechStack, deleteTechStack } = require('../controllers/TechStackController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

const uploadTechIcon = (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.route('/').get(getTechStacks).post(adminProtect, uploadTechIcon, createTechStack);
router.route('/:id').get(getTechStackById).put(adminProtect, uploadTechIcon, updateTechStack).delete(adminProtect, deleteTechStack);

module.exports = router;
