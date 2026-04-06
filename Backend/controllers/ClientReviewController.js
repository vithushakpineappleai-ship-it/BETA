const ClientReview = require('../models/ClientReview');
const fs = require('fs');
const path = require('path');

// @desc    Get all client reviews
// @route   GET /api/client-reviews
// @access  Public
const getClientReviews = async (req, res) => {
  // TODO: Implement by team
  try {
        const client = await ClientReview.find()
          .sort({ createdAt: -1 }); 
    
        res.status(200).json(client);
      } catch (error) {
        res.status(500).json({
          message: 'Failed to fetch client reviews',
          error: error.message
        });
      }
};

// @desc    Get all client reviews (admin)
// @route   GET /api/client-reviews/admin
// @access  Private/Admin
const getAllClientReviews = async (req, res) => {
  // TODO: Implement by team
  try {
        const client = await ClientReview.find()
          .sort({ createdAt: -1 });
    
        res.status(200).json(client);
      } catch (error) {
        res.status(500).json({
          message: 'Failed to fetch client reviews',
          error: error.message
        });
      }
};

// @desc    Get client review by ID
// @route   GET /api/client-reviews/:id
// @access  Public
const getClientReviewById = async (req, res) => {
  // TODO: Implement by team
  try {
        const client = await ClientReview.findById(req.params.id);
        if (!client)
          return res.status(404).json({ message: "Client review not found" });
    
        res.status(200).json(client);
      } catch (error) {
        res.status(500).json({ message: "Error fetching client review", error });
      }
};

// @desc    Create client review
// @route   POST /api/client-reviews
// @access  Private/Admin
const createClientReview = async (req, res) => {
  // TODO: Implement by team
  try {
        const { name, role, clientPhoto, review, timestamps } = req.body;
        const urlHelper = require('../utils/urlHelper');
        const image = req.file ? urlHelper.getFileUrl(req.file.filename) : null;
        
        const client = await ClientReview.create({
          name , 
          role,
          clientPhoto: image,
          review,
          timestamps
         
      
        });
        
        res.status(201).json({ message: "Client review added successfully", client });
      } catch (error) {
        res.status(500).json({ message: "Error adding client review", error });
      }
};

// @desc    Update client review
// @route   PUT /api/client-reviews/:id
// @access  Private/Admin
const updateClientReview = async (req, res) => {
  // TODO: Implement by team
  try {
        const { name, role, clientPhoto, review, timestamps } = req.body;
        const client = await ClientReview.findById(req.params.id);
    
        if (!client)
          return res.status(404).json({ message: "Client review not found" });
    
        if (req.file) {
          if (client.clientPhoto) {
            const normalizedOldPath = path.join(
              __dirname,
              '..',
              client.clientPhoto.replace(/^\/+/, '')
            );
            if (fs.existsSync(normalizedOldPath)) {
              fs.unlinkSync(normalizedOldPath); // delete old image
            }
          }
          const urlHelper = require('../utils/urlHelper');
          client.clientPhoto = urlHelper.getFileUrl(req.file.filename);
        }
    
        client.name = name || client.name;
        client.role = role || client.role;
        client.review = review || client.review;
        client.timestamps = timestamps || client.timestamps;
    
        await client.save();
    
        res.status(200).json({ message: "Client review updated successfully", client });
      } catch (error) {
        res.status(500).json({ message: "Error updating client review", error });
      }
};

// @desc    Delete client review
// @route   DELETE /api/client-reviews/:id
// @access  Private/Admin
const deleteClientReview = async (req, res) => {
  // TODO: Implement by team
  try {
        const client = await ClientReview.findById(req.params.id);
        if (!client)
          return res.status(404).json({ message: "Client review not found" });
    
        if (client.clientPhoto) {
          const normalizedPath = path.join(
            __dirname,
            '..',
            client.clientPhoto.replace(/^\/+/, '')
          );
          if (fs.existsSync(normalizedPath)) {
            fs.unlinkSync(normalizedPath);
          }
        }
    
        await ClientReview.deleteOne({ _id: req.params.id });
    
        res.status(200).json({ message: "Client review deleted successfully" });
      } catch (error) {
        res.status(500).json({ message: "Error deleting client review", error });
      }
};

module.exports = {
  getClientReviews,
  getAllClientReviews,
  getClientReviewById,
  createClientReview,
  updateClientReview,
  deleteClientReview
};
