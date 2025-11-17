/* eslint-disable no-unused-vars */
import { HttpError, httpStatusCodes } from '../errors/http.errors.js'; 
import { Ingredient } from '../models/ingredient.model.js';
import { ingredientSchema } from '../schemas/ingredient.schemas.js';

export const ingredientController = {

  // récupérer toutes les recettes (mais sans la liste de tous les ingrédients et instructions car informations superflues)
  async getAll(req, res) {
    const ingredients = await Ingredient.findAll({
      attributes: ['name','culinary_profile'],
    });
    // envoyer le résultat en json au client
    res.status(httpStatusCodes.OK).json(ingredients);
  },
        
  // récupérer un ingrédient par id
  async getById(req, res) {
    // récupérer l'id
    const id = req.params.id;
    // récupérer la recette avec cet id
    const ingredient = await Ingredient.findByPk(id);
    // si la recette n'existe pas
    if (!ingredient) {
      // erreur explicite au client
      throw new HttpError('Ingrédient non trouvé', httpStatusCodes.NOT_FOUND);
    }
    // envoyer au client en json
    res.status(httpStatusCodes.OK).json(ingredient);
  },

  async create(req, res) {
    const data = ingredientSchema.validate(req.body);

    const ingredient = await Ingredient.create({data});
    
    res.status(httpStatusCodes.CREATED).json(ingredient);
  },

  async update(req, res, next) {
    try {
      
      // validation du corps de la requete
      const { error, value } = ingredientInRecipeSchema.validate(req.body, {
        abortEarly: false,
        allowUnknown: true, // allow extra fields like image_file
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
  
      // vérifie si un fichier image a été envoyé dans la requete
      if (req.files?.image_file) {
        const image = req.files.image_file;
        // On vérifie que le type MIME du fichier commence bien par 'image/' (pour s'assurer que c'est une image).
        if (!image.mimetype.startsWith('image/')) {
          return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'Only image files are allowed.' });
        }
        // On vérifie que la taille du fichier ne dépasse pas 2 Mo
        const MAX_SIZE = 2 * 1024 * 1024; // 2MB
        if (image.size > MAX_SIZE) {
          return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'Image file size exceeds 2MB.' });
        }
        // On génère un nom de fichier unique pour éviter les conflits
        const filename = `${Date.now()}-${image.name}`;
        // NOTE : LES CHEMINS DE STOCKAGE DES FICHIERS IMAGE SONT TEMPORAIRES EN ATTENDANT LE VRAI DOSSIER PUBLIC
        // On déplace le fichier vers le dossier d'uploads (chemin temporaire ici)
        await image.mv(`./uploads/${filename}`);
        // On met à jour l'URL de l'image dans les données à sauvegarder
        value.img_url = `/uploads/${filename}`;
      }
  
      // On met à jour l'ingrédient avec les nouvelles valeurs validées
      await ingredient.update(value);
  
      // Mise a jour des ingredients liés.
      // Si la requête contient une liste d'ingrédients --> met à jour les relations
      if (value.ingredients) {
        //  supprime les relations existantes.
        await ingredient.setingredients([]); 
        // --> ajoute les nouvelles relations avec les quantités et unités
        for (const ing of value.ingredients) {
          await ingredient.addingredient(ing.id, {
            through: { quantity: ing.quantity, unit: ing.unit },
          });
        }
      }
  
      // mis a j des medias liés si la requete trouve une liste de medias
      if (value.medias) {
        // associe les medias à l'ingredient via leur id
        await ingredient.setMedia(value.medias.map((m) => m.id));
      }
      // succes --> message de mise à jour 
      res.status(httpStatusCodes.OK).json({ message: 'ingredient a été mis à jour avec succès', ingredient });
  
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
        return res.status(400).json({ error: 'ID est invalide, ça doit etre un entier positif)'});
      }
      // findByPk cherche si l'ingredient existe dans la bdd, si non -> 404
      const ingredient = await User.findByPk(ingredientId);
      if (!ingredient) {
        return res.status(404).json({error: 'Utilisateur non trouvé.'});
      }
      // s'il existe, alors class.destroy -> reponse statut 204 (No content)
      await Ingredient.destroy({ where: { id: ingredientId } });
      res.status(204).send();
    } 
    // si erreur -> envoyée au middleware de gestion d'erreur!
    catch (err) {
      next(err);
    }
  },
};