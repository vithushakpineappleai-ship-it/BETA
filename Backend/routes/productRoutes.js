const express = require('express');
const { getProducts, getProductById, createProduct, updateProduct, deleteProduct } = require('../controllers/ProductController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

const uploadProductPhoto = (req, res, next) => {
  upload.single('photo')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.route('/').get(getProducts).post(adminProtect, uploadProductPhoto, createProduct);
router.route('/:id').get(getProductById).put(adminProtect, uploadProductPhoto, updateProduct).delete(adminProtect, deleteProduct);

module.exports = router;
