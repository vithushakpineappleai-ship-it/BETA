const Job = require('../models/Job');

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find()
      .sort({ createdAt: -1 })           // newest first
      .select('-__v');                   // optional: hide version key

    res.json(jobs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get single job by ID
// @route   GET /api/jobs/:id
// @access  Public
const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).select('-__v');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Invalid job ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a new job posting
// @route   POST /api/jobs
// @access  Private/Admin
const createJob = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      skillsRequirements = [], 
      keyResponsibilities = [], 
      benefits = [] 
    } = req.body;

    // Basic validation
    if (!title || !description) {
      return res.status(400).json({ 
        message: 'Title and description are required' 
      });
    }

    const job = new Job({
      title,
      description,
      skillsRequirements,
      keyResponsibilities,
      benefits,
      // Optional: add postedBy if you have user auth
      // postedBy: req.user._id,
      // company: req.user.company || 'Your Company Name'
    });

    const createdJob = await job.save();
    
    res.status(201).json(createdJob);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update a job
// @route   PUT /api/jobs/:id
// @access  Private/Admin
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Only update fields that are provided in request body
    const { 
      title, 
      description, 
      skillsRequirements, 
      keyResponsibilities, 
      benefits 
    } = req.body;

    if (title !== undefined) job.title = title;
    if (description !== undefined) job.description = description;
    if (skillsRequirements !== undefined) job.skillsRequirements = skillsRequirements;
    if (keyResponsibilities !== undefined) job.keyResponsibilities = keyResponsibilities;
    if (benefits !== undefined) job.benefits = benefits;

    const updatedJob = await job.save();
    
    res.json(updatedJob);
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Invalid job ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a job
// @route   DELETE /api/jobs/:id
// @access  Private/Admin
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    await job.deleteOne();  // modern Mongoose v6+ way
    // await Job.findByIdAndDelete(req.params.id); // alternative

    res.json({ message: 'Job removed successfully' });
  } catch (error) {
    console.error(error);
    if (error.name === 'CastError') {
      return res.status(404).json({ message: 'Invalid job ID' });
    }
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob
};