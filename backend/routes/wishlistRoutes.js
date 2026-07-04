const express = require('express');
const router = express.Router();
const { getWishlist, toggleWishlist, removeFromWishlist } = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getWishlist).post(protect, toggleWishlist);
router.delete('/:productId', protect, removeFromWishlist);

module.exports = router;
