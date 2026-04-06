const JobApplication = require('../models/JobApplication');
const Job = require('../models/Job');
const mongoose = require('mongoose');

// ────────────────────────────────────────────────
//   GET ALL JOB APPLICATIONS (Admin only)
// ────────────────────────────────────────────────
const getJobApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find()
      .populate('appliedJobId', 'title description') // match schema field name
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    console.error('Get all applications error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ────────────────────────────────────────────────
//   GET SINGLE APPLICATION BY ID (Admin only)
// ────────────────────────────────────────────────
const getJobApplicationById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID' });
    }

    const application = await JobApplication.findById(req.params.id)
      .populate('appliedJobId', 'title description');

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      data: application,
    });
  } catch (error) {
    console.error('Get application by ID error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ────────────────────────────────────────────────
//   GET APPLICATIONS FOR A SPECIFIC JOB (Admin only)
// ────────────────────────────────────────────────
const getJobApplicationsByJob = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.jobId)) {
      return res.status(400).json({ success: false, message: 'Invalid job ID' });
    }

    const applications = await JobApplication.find({ appliedJobId: req.params.jobId })
      .populate('appliedJobId', 'title description')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    console.error('Get applications by job error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ────────────────────────────────────────────────
//   CREATE NEW JOB APPLICATION (Public)
// ────────────────────────────────────────────────
const createJobApplication = async (req, res) => {
  try {
    const {
      appliedJobId: appliedJobIdRaw,
      jobId,
      firstName,
      lastName,
      address,
      district,
      emailAddress,
      mobileNumber,
      linkedinLink,
      portfolioLink,
      languages,
    } = req.body;

    const appliedJobId = Array.isArray(appliedJobIdRaw)
      ? appliedJobIdRaw[0]
      : (appliedJobIdRaw || jobId || "");
    let appliedJobIdStr = appliedJobId.toString().trim();
    const idMatch = appliedJobIdStr.match(/[a-f\d]{24}/i);
    if (idMatch) {
      appliedJobIdStr = idMatch[0];
    }

    // Required field validation
    if (!appliedJobIdStr || !mongoose.Types.ObjectId.isValid(appliedJobIdStr)) {
      return res.status(400).json({ success: false, message: 'Valid job ID is required' });
    }

    if (!firstName?.trim() || !lastName?.trim() || !emailAddress?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'First name, last name and email address are required',
      });
    }

    // Check if the job exists
    const job = await Job.findById(appliedJobIdStr);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Prevent duplicate applications
    const existing = await JobApplication.findOne({
      appliedJobId: appliedJobIdStr,
      emailAddress: emailAddress.toLowerCase().trim(),
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job with this email',
      });
    }

    // ──────────────────────────────
    //    HANDLE RESUME UPLOAD
    // ──────────────────────────────
    let resumePath = null;
    let resumeOriginalName = null;

    if (req.file) {
      resumePath = req.file.path;                    // local path: ./uploads/xxx.pdf
      resumeOriginalName = req.file.originalname;    // original filename
      // If later using Cloudinary: resumePath = req.file.secure_url;
    }

    // Create the application
    const application = await JobApplication.create({
      appliedJobId: appliedJobIdStr,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      address: address?.trim() || undefined,
      district: district?.trim() || undefined,
      emailAddress: emailAddress.toLowerCase().trim(),
      mobileNumber: mobileNumber?.trim() || undefined,
      linkedinLink: linkedinLink?.trim() || undefined,
      portfolioLink: portfolioLink?.trim() || undefined,
      languages: languages?.trim() || undefined,
      resumePath,
      resumeOriginalName,
      // status defaults to 'pending'
    });

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application,
    });
  } catch (error) {
    console.error('Create application error:', error);

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: Object.values(error.errors).map(e => e.message),
      });
    }

    // Multer file type error
    if (error.message.includes('Images and documents only!')) {
      return res.status(400).json({
        success: false,
        message: 'Only PDF, Word documents, or images are allowed',
      });
    }

    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ────────────────────────────────────────────────
//   UPDATE APPLICATION STATUS (Admin only)
// ────────────────────────────────────────────────
const updateJobApplication = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID' });
    }

    const { status, adminNotes } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const validStatuses = ['pending', 'reviewed', 'shortlisted', 'interview', 'rejected', 'hired'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${validStatuses.join(', ')}`,
      });
    }

    const application = await JobApplication.findByIdAndUpdate(
      req.params.id,
      {
        status,
        adminNotes: adminNotes?.trim() || undefined,
      },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Application updated successfully',
      data: application,
    });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// ────────────────────────────────────────────────
//   DELETE APPLICATION (Admin only)
// ────────────────────────────────────────────────
const deleteJobApplication = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid application ID' });
    }

    const application = await JobApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ success: false, message: 'Application not found' });
    }

    await application.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Application deleted successfully',
    });
  } catch (error) {
    console.error('Delete application error:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = {
  getJobApplications,
  getJobApplicationById,
  getJobApplicationsByJob,
  createJobApplication,
  updateJobApplication,
  deleteJobApplication,
};
