const fs = require('fs');
const path = require('path');
const multer = require('multer');
const AppError = require('../utils/AppError');

const customUploadDir = path.join(__dirname, '..', 'uploads', 'custom');
const useMemoryStorage = Boolean(process.env.VERCEL || process.env.BLOB_READ_WRITE_TOKEN);

if (!useMemoryStorage) {
  fs.mkdirSync(customUploadDir, { recursive: true });
}

const storage = useMemoryStorage
  ? multer.memoryStorage()
  : multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, customUploadDir);
      },
      filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        const safeName = path
          .basename(file.originalname, ext)
          .replace(/[^a-zA-Z0-9_-]/g, '_')
          .slice(0, 40);
        cb(null, `${safeName}_${Date.now()}_${Math.round(Math.random() * 1e6)}${ext}`);
      },
    });

const fileFilter = (req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only JPG, PNG, WEBP, and GIF image files are allowed.', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB max per file
  },
});

module.exports = upload;
