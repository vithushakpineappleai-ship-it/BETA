const TeamMember = require('../models/TeamMember');
const fs = require('fs');
const path = require('path');

// @desc    Get all team members
// @route   GET /api/team
// @access  Public
const getTeamMembers = async (req, res) => {
   
  try {
    const teamMembers = await TeamMember.find({ isActive: true })
      .sort({ orderIndex: 1 }); 

    res.status(200).json(teamMembers);
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch team members',
      error: error.message
    });
  }
};

// @desc    Get team member by ID
// @route   GET /api/team/:id
// @access  Public
const getTeamMemberById = async (req, res) => {
  // TODO: Implement by team
  try {
    const member = await TeamMember.findById(req.params.id);
    if (!member)
      return res.status(404).json({ message: "Team member not found" });

    res.status(200).json(member);
  } catch (error) {
    res.status(500).json({ message: "Error fetching member", error });
  }
};

// @desc    Create team member
// @route   POST /api/team
// @access  Private/Admin
const createTeamMember = async (req, res) => {
  try {
    const { emName, position, description, linkedinUrl, imagePath,isActive,orderIndex} = req.body;
    
    // Construct image path if file was uploaded
    let finalImagePath = null;
    if (req.file) {
      const urlHelper = require('../utils/urlHelper');
      finalImagePath = urlHelper.getFileUrl(req.file.filename);
      
      // Validate image file exists and is valid on disk (since it was just uploaded)
      const fs = require('fs');
      const pathModule = require('path');
      const filePath = pathModule.join(__dirname, '..', 'uploads', req.file.filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(400).json({ 
          message: "Uploaded image file does not exist on disk" 
        });
      }
      
      // Read file and validate it's actually an image
      const fileBuffer = fs.readFileSync(filePath);
      if (!isImageFile(fileBuffer)) {
        // Clean up uploaded file if validation fails
        fs.unlinkSync(filePath);
        return res.status(400).json({ 
          message: "Uploaded file is not a valid image format" 
        });
      }
    }
    
    // Helper function to check if buffer contains valid image signature
    function isImageFile(buffer) {
      if (!buffer || buffer.length < 4) return false;
      
      // Check for common image file signatures (magic bytes)
      const signatures = [
        // JPEG
        [0xFF, 0xD8, 0xFF],
        // PNG
        [0x89, 0x50, 0x4E, 0x47],
        // GIF
        [0x47, 0x49, 0x46, 0x38],
        // BMP
        [0x42, 0x4D],
        // WebP
        [0x52, 0x49, 0x46, 0x46], // Actually checks for RIFF (WebP container)
      ];
      
      for (const sig of signatures) {
        let match = true;
        for (let i = 0; i < sig.length; i++) {
          if (buffer[i] !== sig[i]) {
            match = false;
            break;
          }
        }
        if (match) return true;
      }
      
      // Special check for JFIF files which might have JPEG signature
      if (buffer[0] === 0xFF && buffer[1] === 0xD8) return true;
      
      return false;
    }

    const Team = await TeamMember.create({
      emName , 
      position , 
      description,
      linkedinUrl,
      imagePath: finalImagePath,
      isActive,
      orderIndex


    });

    res.status(201).json({ message: "Team member added successfully", Team });
  } catch (error) {
    console.error('Error adding team member:', error);
    res.status(500).json({ message: "Error adding team member", error: error.message });
  }
};

// @desc    Update team member
// @route   PUT /api/team/:id
// @access  Private/Admin
const updateTeamMember = async (req, res) => {
  // TODO: Implement by team
  try {
    const { emName, position, description, linkedinUrl, imagePath,isActive,orderIndex } = req.body;
    const teamMember = await TeamMember.findById(req.params.id);

    if (!teamMember)
      return res.status(404).json({ message: "Team member not found" });

    if (req.file) {
      if (teamMember.imagePath) {
        const normalizedOldPath = path.join(
          __dirname,
          '..',
          teamMember.imagePath.replace(/^\/+/, '')
        );
        if (fs.existsSync(normalizedOldPath)) {
          fs.unlinkSync(normalizedOldPath); // delete old image
        }
      }
      
      const urlHelper = require('../utils/urlHelper');
      const newImagePath = urlHelper.getFileUrl(req.file.filename);
      
      // Validate image file exists and is valid on disk (since it was just uploaded)
      const fs = require('fs');
      const pathModule = require('path');
      const filePath = pathModule.join(__dirname, '..', 'uploads', req.file.filename);
      
      if (!fs.existsSync(filePath)) {
        return res.status(400).json({ 
          message: "Uploaded image file does not exist on disk" 
        });
      }
      
      // Read file and validate it's actually an image
      const fileBuffer = fs.readFileSync(filePath);
      if (!isImageFile(fileBuffer)) {
        // Clean up uploaded file if validation fails
        fs.unlinkSync(filePath);
        return res.status(400).json({ 
          message: "Uploaded file is not a valid image format" 
        });
      }
      
      teamMember.imagePath = newImagePath;
    }

    teamMember.emName = emName || teamMember.emName;
    teamMember.position = position || teamMember.position;
    teamMember.description = description || teamMember.description;
    teamMember.linkedinUrl = linkedinUrl || teamMember.linkedinUrl;
    teamMember.isActive = isActive !== undefined ? isActive : teamMember.isActive;
    teamMember.orderIndex = orderIndex !== undefined ? orderIndex : teamMember.orderIndex;

    await teamMember.save();

    res.status(200).json({ message: "Team member updated successfully", teamMember });
  } catch (error) {
    res.status(500).json({ message: "Error updating team member", error });
  }
};

// @desc    Delete team member
// @route   DELETE /api/team/:id
// @access  Private/Admin
const deleteTeamMember = async (req, res) => {
  try {
    const teamMember = await TeamMember.findById(req.params.id);
    if (!teamMember)
      return res.status(404).json({ message: "Team member not found" });

    if (teamMember.imagePath) {
      const normalizedPath = path.join(
        __dirname,
        '..',
        teamMember.imagePath.replace(/^\/+/, '')
      );
      if (fs.existsSync(normalizedPath)) {
        fs.unlinkSync(normalizedPath);
      }
    }


    await TeamMember.deleteOne();

    res.status(200).json({ message: "Team member deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting team member", error });
  }
};

module.exports = {
  getTeamMembers,
  getTeamMemberById,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember
};
