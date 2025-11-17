/* eslint-disable no-unused-vars */
import { HttpError, httpStatusCodes } from '../errors/http.errors.js'; 
import { Ingredient } from '../models/ingredient.model.js';
import { ingredientCreateSchema, ingredientUpdateSchema } from '../schemas/ingredient.schemas.js';
import { cast, col, where, Op } from 'sequelize';

export const ingredientController = {

  // GET (avec query possible)
  async getAll(req, res, next) {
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
      // pas de query = sélection tronquée, on ne prendra que les entrées déjà validées avec les attributs çi-donnés
        whereClause = { is_validated: true };
        attributesClause = ['id','name','culinary_profile'];
    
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
            { name: query },
            where(cast(col('culinary_profile'), 'text'), query), // on cast l'enum en format texte and on y applique la query
          ],
        };
      }

      // on fait la requête en utilisant les conditions définies par whereclause et attributeclause
      const ingredients = await Ingredient.findAll({ 
        where: whereClause,
        attributes: attributesClause,
      });
    
      // on retourne le résultat au client
      res.status(httpStatusCodes.OK).json(ingredients);

    } catch (err) {
      next(err);
    }
  },
        
  // GET BY ID
  async getById(req, res, next) {
    try {

      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        throw new HttpError('ID invalide', httpStatusCodes.BAD_REQUEST);
      }

      let whereClause = { id };

      // les utilisateurs invités n'ont accès qu'aux entrées déjà validées
      if (req.userRole !== 'admin') {
        whereClause.is_validated = true ;
      }
      
      // récupérer l'entrée' avec cet id
      const ingredient = await Ingredient.findOne({
        where: whereClause,
      });
      // si n'existe pas
      if (!ingredient) {
        // erreur explicite au client
        return res.status(httpStatusCodes.NOT_FOUND).json({error: 'Ingrédient non trouvé'});
      }
      // envoyer la ingredient au client en json
      res.status(httpStatusCodes.OK).json(ingredient);

    } catch (err) {
      next(err);
    }
  },

  async create(req, res, next) {
    try {
      // --- parse received initial data ---
      const data = {
        name: req.body.name,
        culinary_profile: req.body.culinary_profile,
      };

      // validation du corps de la requête
      const { error, value } = ingredientCreateSchema.validate(data, { abortEarly: false });
      // si la validation échoue -> réponse 400 avec messages d'erreur
      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }
      // on crée l'ingrédient avec la requête validée
      const ingredient = await Ingredient.create({
        ...value,
        validated_by: req.userId,  
      });
      // on renvoie le tout en json au client
      res.status(httpStatusCodes.CREATED).json(ingredient);

    } catch (err) {
      next();
    }

  },

  async update(req, res, next) {
    const ingredient = await Ingredient.findByPk(req.params.id);
    if (!ingredient) {
      throw new HttpError('Ingrédient non trouvé', httpStatusCodes.NOT_FOUND);
    }

    try {

      // --- parse received initial data ---
      const data = {
        name: req.body.name,
        culinary_profile: req.body.culinary_profile,
        is_validated: req.body.is_validated,
        validated_by: req.userId,
      };

      // validation du corps de la requête
      const { error, value } = ingredientUpdateSchema.validate(data, { abortEarly: false, allowUnknown: true });

      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }

      // màj avec la requête validée par Joi
      await ingredient.update(value);

      // on renvoie le tout en json au client
      res.status(httpStatusCodes.OK).json(ingredient);

    } catch (err) {
      next(err);
    }
  },

  async deleteById(req, res, next) {
    try {
      // recuperer l'id avec req params, le transformer en entier avec parseINT
      const ingredientId = parseInt(req.params.id, 10);
      // je verifie que l'entier est < 0, si non -> erreur 400
      if (isNaN(ingredientId) || ingredientId <= 0) {
        return res.status(httpStatusCodes.BAD_REQUEST).json({ error: 'ID invalide'});
      }
      // findByPk cherche si l'ingredient existe dans la bdd, si non -> 404
      const ingredient = await Ingredient.findByPk(ingredientId);
      if (!ingredient) {
        return res.status(httpStatusCodes.NOT_FOUND).json({error: 'ingrédient non trouvé.'});
      }
      // s'il existe, alors class.destroy -> reponse statut 204 (No content)
      await Ingredient.destroy({ where: { id: ingredientId } });
      res.status(httpStatusCodes.OK).json({ message: 'Ingrédient effacé avec succès', ingredient });
    } 
    // si erreur -> envoyée au middleware de gestion d'erreur!
    catch (err) {
      next(err);
    }
  },
};