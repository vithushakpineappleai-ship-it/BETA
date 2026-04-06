const express = require('express');
const { getJobs, getJobById, createJob, updateJob, deleteJob } = require('../controllers/JobController');
const { adminProtect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.route('/jobs').get(getJobs).post(adminProtect, createJob);
router.route('/jobs/:id').get(getJobById).put(adminProtect, updateJob).delete(adminProtect, deleteJob);

module.exports = router;