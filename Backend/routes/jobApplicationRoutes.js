const express = require('express');
const { getJobApplications, getJobApplicationById, getJobApplicationsByJob, createJobApplication, updateJobApplication, deleteJobApplication } = require('../controllers/JobApplicationController');
const { adminProtect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.route('/').get(adminProtect, getJobApplications).post(upload.single('resume'), createJobApplication);
router.route('/job/:jobId').get(adminProtect, getJobApplicationsByJob);
router.route('/:id').get(adminProtect, getJobApplicationById).put(adminProtect, updateJobApplication).delete(adminProtect, deleteJobApplication);

module.exports = router;
