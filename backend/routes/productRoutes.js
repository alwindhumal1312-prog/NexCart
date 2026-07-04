const express = require('express');
const router = express.Router();
const {
  getProducts, getProductById, getFlashDeals, getBestSellers,
  getNewArrivals, getFeaturedProducts, getRelatedProducts,
  createProduct, updateProduct, deleteProduct,
} = require('../controllers/productController');
const { getProductReviews, addReview } = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

// Special routes (must come before /:id)
router.get('/flash-deals', getFlashDeals);
router.get('/best-sellers', getBestSellers);
router.get('/new-arrivals', getNewArrivals);
router.get('/featured', getFeaturedProducts);

// Main product routes
router.route('/').get(getProducts).post(protect, adminOnly, upload.array('images', 10), createProduct);
router.route('/:id').get(getProductById).put(protect, adminOnly, upload.array('images', 10), updateProduct).delete(protect, adminOnly, deleteProduct);
router.get('/:id/related', getRelatedProducts);

// Reviews
router.route('/:productId/reviews').get(getProductReviews).post(protect, addReview);

module.exports = router;
