const express = require('express');
const router = express.Router();
const {
  getDashboardStats, getAllUsers, updateUser, deleteUser,
  getAllOrders, updateOrderStatus, getInventory,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// All admin routes require auth + admin role
router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/inventory', getInventory);
router.route('/users').get(getAllUsers);
router.route('/users/:id').put(updateUser).delete(deleteUser);
router.route('/orders').get(getAllOrders);
router.route('/orders/:id').put(updateOrderStatus);

module.exports = router;
