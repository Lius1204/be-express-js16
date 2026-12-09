function notFound(req, res) {
  res.status(404).json({ message: 'Không tìm thấy route' });
}

function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ message: 'Body không phải JSON hợp lệ' });
    return;
  }
  // Multer: file qua limits.fileSize (LIMIT_FILE_SIZE) hoac sai field (LIMIT_UNEXPECTED_FILE).
  if (err.name === 'MulterError') {
    res.status(400).json({ message: err.code === 'LIMIT_FILE_SIZE' ? 'Ảnh tối đa 1MB' : err.message });
    return;
  }
  // Loi do fileFilter tu nem ra (sai loai file).
  if (err.status === 400) {
    res.status(400).json({ message: err.message });
    return;
  }
  if (res.headersSent) return next(err);
  console.error(err);
  res.status(500).json({ message: 'Lỗi server' });
}

module.exports = { notFound, errorHandler };
