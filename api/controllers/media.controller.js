 
import { HttpError, httpStatusCodes } from '../errors/http.errors.js';
import { Media } from '../models/media.model.js';
import { mediaCreateSchema, mediaUpdateSchema } from '../schemas/media.schemas.js';

export const mediaController = {

  // --- Get all validated media ---
  async getAll(req, res, next) {
    try {
      const medias = await Media.findAll({
        where: { is_validated: true },
        attributes: ['id', 'title', 'release_date', 'img_url', 'category'],
      });
      res.status(httpStatusCodes.OK).json(medias);
    } catch (err) {
      next(err);
    }
  },
        
  // --- Get media by ID ---
  async getById(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        throw new HttpError('ID invalide', httpStatusCodes.BAD_REQUEST);
      }

      const media = await Media.findByPk(id);
      if (!media) {
        throw new HttpError('Média non trouvé', httpStatusCodes.NOT_FOUND);
      }

      res.status(httpStatusCodes.OK).json(media);
    } catch (err) {
      next(err);
    }
  },

  // --- Create media ---
  async create(req, res, next) {
    try {
      // --- Validate body with Joi ---
      const { error, value } = mediaCreateSchema.validate(req.body, { abortEarly: false, allowUnknown: true });
      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }
      const data = value;

      // --- Create media record ---
      const media = await Media.create({ 
        ...data,
        img_url: req.savedImageUrl || null,
        validated_by: req.userId });
      
      res.status(httpStatusCodes.CREATED).json(media);
    } catch (err) {
      next(err);
    }
  },

  // --- Update media ---
  async update(req, res, next) {
    try {
      const id = req.params.id;
      const media = await Media.findByPk(id);
      if (!media) {
        throw new HttpError('Média non trouvé', httpStatusCodes.NOT_FOUND);
      }

      // --- Validate body ---
      const { error, value } = mediaUpdateSchema.validate(req.body, { abortEarly: false, allowUnknown: true });
      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }

      const data = value;

      // --- Update record ---
      await media.update(data);
      res.status(httpStatusCodes.OK).json(media);
    } catch (err) {
      next(err);
    }
  },

  // --- Delete media ---
  async deleteById(req, res, next) {
    try {
      const id = req.params.id;
      const media = await Media.findByPk(id);
      if (!media) {
        throw new HttpError('Média non trouvé', httpStatusCodes.NOT_FOUND);
      }
      await media.destroy();
      res.status(httpStatusCodes.NO_CONTENT).send();
    } catch (err) {
      next(err);
    }
  },

};