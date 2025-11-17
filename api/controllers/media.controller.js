import { HttpError, httpStatusCodes } from '../errors/http.errors.js';
import { Media } from '../models/media.model.js';
import { mediaCreateSchema, mediaUpdateSchema } from '../schemas/media.schemas.js';
import { cast, col, where, Op } from 'sequelize';

export const mediaController = {

  // GET ALL
  async getAll(req, res) {
    try {
      const { q } = req.query; // on regarde le paramètre '?q=critere' dans l'url
      // on crée une variable stockant la query comme clause WHERE de notre requête en BDD à venir
      let whereClause;
      // on crée une variable stockant de possibles clauses pour les champs demandés, par défaut on prendra tout
      let attributesClause;
      // notre query utilise l'opérateur ILIKE en postgres et sera utilisée pour chercher dans notre BDD
      const query = {
        [Op.iLike]: `%${q}%`,
      };

      if (!q) {
      // pas de query = sélection tronquées, on ne prendra que les entrées déjà validées avec les attributs çi-donnés
        whereClause = { is_validated: true };
        attributesClause = ['id','title','category','release_date','img_url'];

      } else if ((q === 'invalid' || q === 'all') && req.userRole !== 'admin') {
        return res.status(httpStatusCodes.UNAUTHORIZED).json(req.user);
      } 
      else if (q === 'invalid') {
        whereClause = { is_validated: false };
      } 
      else if (q === 'all') {
        whereClause = {};
      }
      else {
        whereClause = {
          [Op.or]: [
            { title: query },
            { description: query },
            where(cast(col('category'), 'text'), query), // on cast l'enum en format texte and on y applique la query
          ],
        };
      }

      // on fait la requête en utilisant les conditions définies par whereclause et attributeclause
      const medias = await Media.findAll({ 
        where: whereClause,
        attributes: attributesClause,
      });

      // on retourne le résultat au client
      return res.status(httpStatusCodes.OK).json(medias);

    } catch (err) {
      return res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
    }
  },
        
  // --- Get media by ID ---
  async getById(req, res) {
    try {

      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(httpStatusCodes.BAD_REQUEST).json({ error: 'ID invalide' });
      }

      //

      const media = await Media.findByPk(id);
      if (!media) {
        throw new HttpError('Média non trouvé', httpStatusCodes.NOT_FOUND);
      }

      res.status(httpStatusCodes.OK).json(media);
      
    } catch (err) {
      res.status(500).json({ error: err.message });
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