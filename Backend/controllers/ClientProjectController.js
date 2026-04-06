const ClientProject = require('../models/ClientProject');
const fs = require("fs");
const path = require("path");

// @desc    Get all client projects
// @route   GET /api/client-projects
// @access  Public
const getClientProjects = async (req, res) => {
  // TODO: Implement by team
  try {
          const projects = await ClientProject.find()
            .sort({ createdAt: -1 });
      
          res.status(200).json(projects);
        } catch (error) {
          res.status(500).json({
            message: 'Failed to fetch client projects',
            error: error.message
          });
        }
};

// @desc    Get client project by ID
// @route   GET /api/client-projects/:id
// @access  Public
const getClientProjectById = async (req, res) => {
  // TODO: Implement by team
  try {
          const project = await ClientProject.findById(req.params.id);
          if (!project) {
            return res.status(404).json({ message: 'Client project not found' });
          }
          res.status(200).json(project);
        } catch (error) {
          res.status(500).json({
            message: 'Failed to fetch client project',
            error: error.message
          });
        }
};

// @desc    Create client project
// @route   POST /api/client-projects
// @access  Private/Admin
const createClientProject = async (req, res) => {
  // TODO: Implement by team
    try {
          const { name, category, website, description } = req.body;
          const newProject = await ClientProject.create({
             projectName: name,
             projectCategory: category,
             projectWebsite: website,
             description,
             projectLogo: req.file ? (() => {
               const urlHelper = require('../utils/urlHelper');
               return urlHelper.getFileUrl(req.file.filename);
             })() : null,
          });
          res.status(201).json({ message: "Client project added successfully", savedProject: newProject });
      } catch (error) {
        console.error('Error creating client project:', error);
        res.status(500).json({ message: "Error adding client project", error: error.message });
      }
};

// @desc    Update client project
// @route   PUT /api/client-projects/:id
// @access  Private/Admin

const updateClientProject = async (req, res) => {
  try {
    const project = await ClientProject.findById(req.params.id);
    if (!project)
      return res.status(404).json({ message: "Project not found" });

    const { name, category, website, description } = req.body;

    // Handle logo update
    if (req.file) {
      if (project.projectLogo) {
        const oldPath = path.join(
          __dirname,
          "..",
          project.projectLogo.replace(/^\/+/, '')
        );
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      const urlHelper = require('../utils/urlHelper');
      project.projectLogo = urlHelper.getFileUrl(req.file.filename);
    }

    project.projectName = name || project.projectName;
    project.projectCategory = category || project.projectCategory;
    project.projectWebsite = website || project.projectWebsite;
    project.description = description || project.description;

    const updatedProject = await project.save();

    res.status(200).json({
      message: "Project updated successfully",
      updatedProject,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};


// @desc    Delete client project
// @route   DELETE /api/client-projects/:id
// @access  Private/Admin
const deleteClientProject = async (req, res) => {
  // TODO: Implement by team
  try {
    const project = await ClientProject.findById(req.params.id);
    if (!project)
      return res.status(404).json({ message: "Project not found" });

    if (project.projectLogo) {
      const oldPath = path.join(
        __dirname,
        "..",
        project.projectLogo.replace(/^\/+/, '')
      );
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    await project.deleteOne();

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting project" });
  }
};

module.exports = {
  getClientProjects,
  getClientProjectById,
  createClientProject,
  updateClientProject,
  deleteClientProject
};
