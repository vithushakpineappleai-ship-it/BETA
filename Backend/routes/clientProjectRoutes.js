const express = require('express');
const { getClientProjects, getClientProjectById, createClientProject, updateClientProject, deleteClientProject } = require('../controllers/ClientProjectController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

const uploadClientProjectLogo = (req, res, next) => {
  upload.single('projectLogo')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

router.route('/').get(getClientProjects).post(adminProtect, uploadClientProjectLogo, createClientProject);
router.route('/:id').get(getClientProjectById).put(adminProtect, uploadClientProjectLogo, updateClientProject).delete(adminProtect, deleteClientProject);

module.exports = router;
