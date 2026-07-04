const asyncHandler = require('express-async-handler');
const Wishlist = require('../models/Wishlist');

// @desc    Get wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate(
    'products',
    'name images price discountPrice ratings numReviews stock isActive'
  );

  res.json({ success: true, wishlist: wishlist || { products: [] } });
});

// @desc    Toggle product in wishlist (add if not present, remove if present)
// @route   POST /api/wishlist
// @access  Private
const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  let wishlist = await Wishlist.findOne({ user: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [productId] });
    return res.json({ success: true, added: true, wishlist });
  }

  const isPresent = wishlist.products.includes(productId);
  if (isPresent) {
    wishlist.products = wishlist.products.filter((p) => p.toString() !== productId);
  } else {
    wishlist.products.push(productId);
  }

  await wishlist.save();
  res.json({ success: true, added: !isPresent, wishlist });
});

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (wishlist) {
    wishlist.products = wishlist.products.filter((p) => p.toString() !== req.params.productId);
    await wishlist.save();
  }
  res.json({ success: true, message: 'Removed from wishlist' });
});

module.exports = { getWishlist, toggleWishlist, removeFromWishlist };
