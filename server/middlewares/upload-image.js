// Bai 2.2 - Multer: doc body multipart/form-data (form co file), luu file xuong server/uploads/,
// thong tin file nam o req.file. Ba cau hoi cua bai duoc tra loi trong ghi-chep.md.
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Chi nhan 4 loai anh. Gia tri la duoi file se dat cho file luu xuong dia:
// filename phai co duoi .png thi express.static moi tra Content-Type image/png.
const ALLOWED = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ALLOWED[file.mimetype]}`),
});

function fileFilter(req, file, cb) {
  if (!ALLOWED[file.mimetype]) {
    const err = new Error('Chỉ nhận ảnh png, jpg, gif, webp');
    err.status = 400;
    cb(err);
    return;
  }
  cb(null, true);
}

// limits.fileSize: qua 1MB thi Multer nem MulterError LIMIT_FILE_SIZE, chuyen toi error middleware.
// Multer tu xoa file dang ghi do khi gap loi.
const uploadImage = multer({ storage, fileFilter, limits: { fileSize: 1024 * 1024 } }).single('image');

module.exports = { uploadImage, UPLOAD_DIR };
