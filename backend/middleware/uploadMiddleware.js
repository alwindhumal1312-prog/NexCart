const multer = require('multer');
const path = require('path');

// Use memory storage so we can forward to Cloudinary if configured
const storage = multer.memoryStorage();

// Disk storage fallback (saves to uploads/ folder)
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, webp, gif)'), false);
  }
};

// Memory upload (for Cloudinary)
const uploadMemory = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Disk upload (local fallback)
const uploadDisk = multer({
  storage: diskStorage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

// Auto-select based on Cloudinary config
const upload = process.env.CLOUDINARY_CLOUD_NAME ? uploadMemory : uploadDisk;

module.exports = { upload };
