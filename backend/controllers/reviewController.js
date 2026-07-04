const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @desc    Get reviews for a product
// @route   GET /api/products/:productId/reviews
// @access  Public
const getProductReviews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find({ product: req.params.productId })
      .populate('user', 'name avatar')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ product: req.params.productId }),
  ]);

  res.json({ success: true, reviews, total, page, pages: Math.ceil(total / limit) });
});

// @desc    Add review
// @route   POST /api/products/:productId/reviews
// @access  Private
const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  // Check if user already reviewed
  const existing = await Review.findOne({ user: req.user._id, product: product._id });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this product');
  }

  // Check for verified purchase
  const purchasedOrder = await Order.findOne({
    user: req.user._id,
    'items.product': product._id,
    status: 'Delivered',
  });

  const review = await Review.create({
    user: req.user._id,
    product: product._id,
    rating: req.body.rating,
    title: req.body.title,
    comment: req.body.comment,
    isVerifiedPurchase: !!purchasedOrder,
  });

  const populatedReview = await Review.findById(review._id).populate('user', 'name avatar');
  res.status(201).json({ success: true, review: populatedReview });
});

// @desc    Update review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to update this review');
  }

  review.rating = req.body.rating || review.rating;
  review.title = req.body.title || review.title;
  review.comment = req.body.comment || review.comment;
  await review.save();

  await Review.updateProductRatings(review.product);
  res.json({ success: true, review });
});

// @desc    Delete review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('Not authorized');
  }

  const productId = review.product;
  await review.deleteOne();
  await Review.updateProductRatings(productId);

  res.json({ success: true, message: 'Review deleted' });
});

module.exports = { getProductReviews, addReview, updateReview, deleteReview };
