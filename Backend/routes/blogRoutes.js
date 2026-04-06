const express = require('express');
const { getBlogs, getBlogById, getAllBlogsAdmin, createBlog, updateBlog, deleteBlog } = require('../controllers/BlogController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');
const { validateCreateBlog, validateUpdateBlog, sanitizeBlogInput } = require('../middlewares/blogValidation');

const router = express.Router();

router.route('/').get(getBlogs).post(adminProtect, upload.single('featuredImage'), validateCreateBlog, sanitizeBlogInput, createBlog);
router.route('/admin').get(adminProtect, getAllBlogsAdmin);
router.route('/:id').get(getBlogById).put(adminProtect, upload.single('featuredImage'), validateUpdateBlog, sanitizeBlogInput, updateBlog).delete(adminProtect, deleteBlog);

module.exports = router;