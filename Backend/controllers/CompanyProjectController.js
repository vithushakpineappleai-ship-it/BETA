const CompanyProject = require('../models/CompanyProject');

// @desc    Get all company projects
// @route   GET /api/company-projects
// @access  Public
const getCompanyProjects = async (req, res) => {
  // TODO: Implement by team
  try {
          const company = await CompanyProject.find()
            .sort({ createdAt: -1 });
      
          res.status(200).json(company);
        } catch (error) {
          res.status(500).json({
            message: 'Failed to fetch company projects',
            error: error.message
          });
        }
};

// @desc    Get company project by ID
// @route   GET /api/company-projects/:id
// @access  Public
const getCompanyProjectById = async (req, res) => {
  // TODO: Implement by team
  try {
          const company = await CompanyProject.findById(req.params.id);
          if (!company) {
            return res.status(404).json({ message: 'Company project not found' });
          }
          res.status(200).json(company);
        } catch (error) {
          res.status(500).json({
            message: 'Failed to fetch company project',
            error: error.message
          });
        }
};

// @desc    Create company project
// @route   POST /api/company-projects
// @access  Private/Admin
const createCompanyProject = async (req, res) => {
  // TODO: Implement by team
  try {
    const {
      projectName,
      caption,
      googlePlayLink,
      appStoreLink,
      description,
      isActive
    } = req.body;

    const urlHelper = require('../utils/urlHelper');
    const projectPhoto = req.files?.projectPhoto
      ? urlHelper.getFileUrl(req.files.projectPhoto[0].filename)
      : null;

    const qrCode = req.files?.qrCode
      ? urlHelper.getFileUrl(req.files.qrCode[0].filename)
      : null;

    const newProject = new CompanyProject({
      projectName,
      caption,
      googlePlayLink,
      appStoreLink,
      projectPhoto,
      qrCode,
      description,
      isActive
    });

    const savedProject = await newProject.save();

    res.status(201).json({
      message: "Company project added successfully",
      savedProject
    });

  } catch (error) {
    console.error("Error adding company project:", error);
    res.status(500).json({
      message: "Error adding company project",
      error: error.message
    });
  }
};


// @desc    Update company project
// @route   PUT /api/company-projects/:id
// @access  Private/Admin
const updateCompanyProject = async (req, res) => {
  // TODO: Implement by team
  try {
    const project = await CompanyProject.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    const {
      projectName,
      caption,
      googlePlayLink,
      appStoreLink,
      description,
      isActive
    } = req.body;

    project.projectName = projectName || project.projectName;
    project.caption = caption || project.caption;
    project.googlePlayLink = googlePlayLink || project.googlePlayLink;
    project.appStoreLink = appStoreLink || project.appStoreLink;
    project.description = description || project.description;
    project.isActive = isActive ?? project.isActive;

    if (req.files?.projectPhoto) {
      const urlHelper = require('../utils/urlHelper');
      project.projectPhoto = urlHelper.getFileUrl(req.files.projectPhoto[0].filename);
    }

    if (req.files?.qrCode) {
      const urlHelper = require('../utils/urlHelper');
      project.qrCode = urlHelper.getFileUrl(req.files.qrCode[0].filename);
    }

    const updatedProject = await project.save();

    res.json({
      message: "Project updated successfully",
      updatedProject
    });

  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// @desc    Delete company project
// @route   DELETE /api/company-projects/:id
// @access  Private/Admin
const deleteCompanyProject = async (req, res) => {
  // TODO: Implement by team
  try {
          const project = await CompanyProject.findById(req.params.id);
          if (!project) {
            return res.status(404).json({ message: 'Company project not found' });
          }
          await CompanyProject.findByIdAndDelete(req.params.id);
          res.status(200).json({ message: "Company project deleted successfully" });
        } catch (error) {
          res.status(500).json({ message: "Error deleting company project", error });
        }
};

module.exports = {
  getCompanyProjects,
  getCompanyProjectById,
  createCompanyProject,
  updateCompanyProject,
  deleteCompanyProject
};