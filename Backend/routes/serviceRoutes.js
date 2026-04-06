const express = require('express');
const { getMainServices, getMainServiceById, createMainService, updateMainService, deleteMainService } = require('../controllers/MainServiceController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.route('/').get(getMainServices).post(adminProtect, upload.single('icon'), createMainService);
router.route('/:id').get(getMainServiceById).put(adminProtect, upload.single('icon'), updateMainService).delete(adminProtect, deleteMainService);

module.exports = router;
