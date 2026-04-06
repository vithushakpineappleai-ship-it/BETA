const express = require('express');
const { getClientReviews, getAllClientReviews, getClientReviewById, createClientReview, updateClientReview, deleteClientReview } = require('../controllers/ClientReviewController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

const uploadClientPhoto = (req, res, next) => {
  upload.single('clientPhoto')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.route('/').get(getClientReviews).post(adminProtect, uploadClientPhoto, createClientReview);
router.route('/:id').get(getClientReviewById).put(adminProtect, uploadClientPhoto, updateClientReview).delete(adminProtect, deleteClientReview);

module.exports = router;
