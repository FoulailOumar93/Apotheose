// middleware/uploadImage.js
export const handleImageUpload = (fieldName = 'image_file') => {
  return async (req, res, next) => {
    try {
      if (!req.files?.[fieldName]) return next(); // no file uploaded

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

      // NOTE : LES CHEMINS DE FICHIERS SONT TEMPORAIRES JUSQU A CE QUE LE DOSSIER PUBLIC SOIT EN PLACE
      
      await image.mv(`../public/img/${filename}`);

      // Attach the final URL to req object
      req.savedImageUrl = `../public/img/${filename}`;

      next();
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Image upload failed' });
    }
  };
};
