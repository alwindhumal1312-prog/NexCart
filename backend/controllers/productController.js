const asyncHandler = require('express-async-handler');
const slugify = require('slugify');
const Product = require('../models/Product');
const Category = require('../models/Category');
const ApiFeatures = require('../utils/apiFeatures');
const { uploadToCloudinary } = require('../config/cloudinary');

// @desc    Get all products (with search, filter, sort, pagination)
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const baseQuery = Product.find({ isActive: true }).populate('category', 'name slug');

  const features = new ApiFeatures(baseQuery, req.query)
    .search()
    .filter()
    .sort()
    .paginate();

  const countFeatures = new ApiFeatures(Product.find({ isActive: true }), req.query)
    .search()
    .filter();

  const [products, totalCount] = await Promise.all([
    features.query,
    countFeatures.query.countDocuments(),
  ]);

  res.json({
    success: true,
    count: products.length,
    total: totalCount,
    page: features.page,
    pages: Math.ceil(totalCount / features.limit),
    products,
  });
});

// @desc    Get single product by ID or slug
// @route   GET /api/products/:id
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const query = req.params.id.match(/^[0-9a-fA-F]{24}$/)
    ? { _id: req.params.id }
    : { slug: req.params.id };

  const product = await Product.findOne({ ...query, isActive: true }).populate('category', 'name slug');

  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json({ success: true, product });
});

// @desc    Get flash deals
// @route   GET /api/products/flash-deals
// @access  Public
const getFlashDeals = asyncHandler(async (req, res) => {
  const products = await Product.find({
    isFlashDeal: true,
    isActive: true,
    flashDealEndsAt: { $gt: new Date() },
  })
    .populate('category', 'name slug')
    .limit(10)
    .sort('-createdAt');

  res.json({ success: true, products });
});

// @desc    Get best sellers
// @route   GET /api/products/best-sellers
// @access  Public
const getBestSellers = asyncHandler(async (req, res) => {
  const products = await Product.find({ isBestSeller: true, isActive: true })
    .populate('category', 'name slug')
    .limit(12)
    .sort('-ratings');

  res.json({ success: true, products });
});

// @desc    Get new arrivals
// @route   GET /api/products/new-arrivals
// @access  Public
const getNewArrivals = asyncHandler(async (req, res) => {
  const products = await Product.find({ isNewArrival: true, isActive: true })
    .populate('category', 'name slug')
    .limit(12)
    .sort('-createdAt');

  res.json({ success: true, products });
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true })
    .populate('category', 'name slug')
    .limit(8)
    .sort('-ratings');

  res.json({ success: true, products });
});

// @desc    Get related products
// @route   GET /api/products/:id/related
// @access  Public
const getRelatedProducts = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true,
  })
    .populate('category', 'name slug')
    .limit(8)
    .sort('-ratings');

  res.json({ success: true, products: related });
});

// @desc    Create product (Admin)
// @route   POST /api/products
// @access  Admin
const createProduct = asyncHandler(async (req, res) => {
  const body = { ...req.body };
  body.slug = slugify(body.name, { lower: true, strict: true });

  // Handle image uploads
  const images = [];
  if (req.files && req.files.length > 0) {
    for (const file of req.files) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const { url, publicId } = await uploadToCloudinary(file.buffer, 'nexcart/products');
        images.push({ url, publicId });
      } else {
        images.push({ url: `/uploads/${file.filename}` });
      }
    }
  }
  body.images = images;

  const product = await Product.create(body);
  res.status(201).json({ success: true, product });
});

// @desc    Update product (Admin)
// @route   PUT /api/products/:id
// @access  Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const updates = { ...req.body };
  if (updates.name) updates.slug = slugify(updates.name, { lower: true, strict: true });

  // Handle new image uploads
  if (req.files && req.files.length > 0) {
    const newImages = [];
    for (const file of req.files) {
      if (process.env.CLOUDINARY_CLOUD_NAME) {
        const { url, publicId } = await uploadToCloudinary(file.buffer, 'nexcart/products');
        newImages.push({ url, publicId });
      } else {
        newImages.push({ url: `/uploads/${file.filename}` });
      }
    }
    updates.images = [...(product.images || []), ...newImages];
  }

  const updatedProduct = await Product.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, product: updatedProduct });
});

// @desc    Delete product (Admin)
// @route   DELETE /api/products/:id
// @access  Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Soft delete
  product.isActive = false;
  await product.save();

  res.json({ success: true, message: 'Product deleted successfully' });
});

module.exports = {
  getProducts,
  getProductById,
  getFlashDeals,
  getBestSellers,
  getNewArrivals,
  getFeaturedProducts,
  getRelatedProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};
