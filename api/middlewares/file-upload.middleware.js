// middlewares/file-upload.middleware.js
import path from 'path';

export function handleImageUpload(fieldName = 'image_file') {
  return async (req, res, next) => {
    try {
      // If no file was uploaded, just skip
      if (!req.files || !req.files[fieldName]) {
        return next();
      }

      const image = req.files[fieldName];

      // --- Validate type ---
      if (!image.mimetype.startsWith('image/')) {
        return res.status(400).json({ error: 'Only image files are allowed.' });
      }

      // --- Validate size ---
      const MAX_SIZE = 2 * 1024 * 1024; // 2MB
      if (image.size > MAX_SIZE) {
        return res.status(400).json({ error: 'Image file size exceeds 2MB.' });
      }

      // --- Save file ---
      const filename = `${Date.now()}-${image.name}`;
      const uploadPath = path.join('./public/img', filename);

      await image.mv(uploadPath);

      // Attach URL for later use in controller
      req.savedImageUrl = `${filename}`;

      next();
    } catch (err) {
      console.error('Image upload error:', err);
      return res.status(500).json({ error: 'Image upload failed' });
    }
  };
}
