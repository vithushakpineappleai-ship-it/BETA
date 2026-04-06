const express = require('express');
const { getAboutContent, createAboutContent, updateAboutContent, deleteAboutContent } = require('../controllers/AboutController');
const { adminProtect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/').get(getAboutContent).post(adminProtect, createAboutContent);
router.route('/:id').put(adminProtect, updateAboutContent).delete(adminProtect, deleteAboutContent);

module.exports = router;