/* eslint-disable no-unused-vars */
import { HttpError, httpStatusCodes } from '../errors/http.errors.js'; 
import { Ingredient } from '../models/ingredient.model.js';
import { ingredientCreateSchema, ingredientUpdateSchema } from '../schemas/ingredient.schemas.js';

export const ingredientController = {

  // récupérer tous les ingredients existants (sans les recette associées)
  async getAll(req, res) {
    const ingredients = await Ingredient.findAll({
      attributes: ['id','name','culinary_profile'],
    });
    // envoyer le résultat en json au client
    res.status(httpStatusCodes.OK).json(ingredients);
  },
        
  // récupérer un ingrédient par son ID
  async getById(req, res) {
    // récupérer l'id
    const id = req.params.id;
    // récupérer l'ingrédient avec cet id
    const ingredient = await Ingredient.findByPk(id);
    // si l'ingrédient n'existe pas
    if (!ingredient) {
      // erreur explicite au client
      throw new HttpError('Ingrédient non trouvé', httpStatusCodes.NOT_FOUND);
    }
    // envoyer la réponse au client en json
    res.status(httpStatusCodes.OK).json(ingredient);
  },

  async create(req, res) {
    // validation du corps de la requête
    const { error, value } = ingredientCreateSchema.validate(req.body, { abortEarly: false });
    // si la validation échoue -> réponse 400 avec messages d'erreur
    if (error) {
      const messages = error.details.map((d) => d.message);
      return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
    }
    // on crée l'ingrédient avec la requête validée
    const ingredient = await Ingredient.create(value);
    // on renvoie le tout en json au client
    res.status(httpStatusCodes.CREATED).json(ingredient);
  },

  async update(req, res, next) {
    try {
      // validation du corps de la requete
      const { error, value } = ingredientUpdateSchema.validate(req.body, {
        abortEarly: false,
      });
      // Si la validation échoue --> une réponse avec les messages d'erreur
      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }
      // On cherche l'ingrédient par son ID (passé dans les paramètres de la requête)     
      const ingredient = await Ingredient.findByPk(req.params.id);
      if (!ingredient) {
        // Si l'ingrédient n'existe pas --> retourne une erreur 404
        return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'ingredient not found' });
      }
      // On met à jour l'ingrédient avec les nouvelles valeurs validées
      await ingredient.update(value);

      // on renvoie le tout en json au client
      res.status(httpStatusCodes.OK).json({ message: 'Ingrédient mis à jour avec succès', ingredient });

    } catch (err) {
      // si erreur, on log erreur --> retourne reponse 500
      console.error(err);
      res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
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
        return res.status(httpStatusCodes.NOT_FOUND).json({error: 'Utilisateur non trouvé.'});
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