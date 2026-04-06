const Product = require('../models/Product');
const fs = require("fs");


// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res) => {
  // TODO: Implement by team
  try {
      const products = await Product.find()
        .sort({ createdAt: -1 }); 
  
      res.status(200).json(products);
    } catch (error) {
      res.status(500).json({
        message: 'Failed to fetch products',
        error: error.message
      });
    }
};

// @desc    Get product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  // TODO: Implement by team
  try {
      const product = await Product.findById(req.params.id);
      if (!product)
        return res.status(404).json({ message: "Product not found" });
  
      res.status(200).json(product);
    } catch (error) {
      res.status(500).json({ message: "Error fetching product", error });
    }
};

// @desc    Create product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res) => {
  try {
    const { productName, productWebsite } = req.body;
    
    // If using multer, file is in req.file
    const urlHelper = require('../utils/urlHelper');
    const productPhoto = req.file ? urlHelper.getFileUrl(req.file.filename) : null;

    if (!productName) {
      return res.status(400).json({ message: "Product name is required" });
    }

    const product = await Product.create({
      productName,
      productWebsite,
      productPhoto
    });

    res.status(201).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Error adding product",
      error: err
    });
  }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res) => {
  // TODO: Implement by team
   try {
      const { productName, productWebsite, timestamps } = req.body;
      const product = await Product.findById(req.params.id);
  
      if (!product)
        return res.status(404).json({ message: "Product not found" });
  
      if (req.file) {
        const oldPath = product.productPhoto ? product.productPhoto.replace(/^\/+/, "") : null;
        if (oldPath && fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath); // delete old image
        }
        const urlHelper = require('../utils/urlHelper');
        product.productPhoto = urlHelper.getFileUrl(req.file.filename);
      }
  
      product.productName = productName || product.productName;
      product.productWebsite = productWebsite || product.productWebsite;
      product.timestamps = timestamps || product.timestamps;
  
      await product.save();
  
      res.status(200).json({ message: "Product updated successfully", product });
    } catch (error) {
      res.status(500).json({ message: "Error updating product", error });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res) => {
  // TODO: Implement by team
  try {
      const product = await Product.findById(req.params.id);
      if (!product)
        return res.status(404).json({ message: "Product not found" });
  
      if (product.productPhoto && fs.existsSync(product.productPhoto)) {
        fs.unlinkSync(product.productPhoto);
      }
  
      await Product.deleteOne({ _id: req.params.id });
  
      res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
      res.status(500).json({ message: "Error deleting product", error });
    }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
