const express = require('express');
const { getCompanyProjects, getCompanyProjectById, createCompanyProject, updateCompanyProject, deleteCompanyProject } = require('../controllers/CompanyProjectController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

const uploadCompanyProjectFiles = (req, res, next) => {
  upload.fields([
    { name: 'projectPhoto', maxCount: 1 },
    { name: 'qrCode', maxCount: 1 }
  ])(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.route('/').get(getCompanyProjects).post(adminProtect, uploadCompanyProjectFiles, createCompanyProject);
router.route('/:id').get(getCompanyProjectById).put(adminProtect, uploadCompanyProjectFiles, updateCompanyProject).delete(adminProtect, deleteCompanyProject);

module.exports = router;
