/* eslint-disable no-unused-vars */
import { Recipe, recipe, Media } from '../models/index.js';
import { HttpError, httpStatusCodes } from '../errors/http.errors.js';
import { recipeCreateSchema, recipeUpdateSchema } from '../schemas/recipe.schemas.js';

export const recipeController = {

  // récupérer toutes les recipes (mais sans la liste de tous les ingrédients et instructions car informations superflues)
  async getAll(req, res) {
    const recipes = await Recipe.findAll({
      where: { is_validated: true },
      attributes: ['title','category','time','difficulty','image_url'],
    });
    // envoyer le résultat en json au client
    res.status(httpStatusCodes.OK).json(recipes);
  },
    
  // récupérer une recipe par id (avec la liste des ingrédients)
  async getById(req, res) {
    // récupérer l'id de la recipe souhaitée
    const id = req.params.id;
    // récupérer la recipe avec cet id
    const recipe = await Recipe.findByPk(id, {       
      include: [
        { model: recipe,
          as: 'recipes',
          attributes: ['name'],
          through: { attributes: ['quantity','unit'] } },
        { model: Media, 
          as: 'medias', 
          attributes: ['title'],
          through: { attributes: [] } }, // exclude junction fields for media
      ] } );
    // si la recipe n'existe pas
    if (!recipe) {
    // erreur explicite au client
      throw new HttpError('recipe non trouvée', httpStatusCodes.NOT_FOUND);
    }
    // envoyer la recipe au client en json
    res.status(httpStatusCodes.OK).json(recipe);
  },

  // créer une nouvelle recipe
  async create(req, res) {

    try {
      // --- Validate request body ---
      const { error, value } = recipeCreateSchema.validate(req.body, {
        abortEarly: false,
        allowUnknown: true, // allow extra fields like image_file
      });

      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(400).json({ errors: messages });
      }

      const data = value;

      // --- Create Recipe ---
      const recipe = await Recipe.create({
        ...data,
        img_url: req.savedImageUrl || null,
        validated_by: req.userId, // from isAuthed
      });

      // --- Link recipes ---
      for (const ing of data.recipes) {
        await recipe.addrecipe(ing.id, {
          through: { quantity: ing.quantity, unit: ing.unit },
        });
      }


      for (const media of data.medias) {
        await recipe.addMedia(media.id); // uses Recipe_Seen_In internally
      }

      res.status(httpStatusCodes.CREATED).json(recipe);

    // if error
    } catch (err) {
      console.error(err);
      res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
    }
  },

  // màj une recipe

  async update(req, res) {
    try {
    // --- Validate request body ---
      const { error, value } = recipeUpdateSchema.validate(req.body, {
        abortEarly: false,
        allowUnknown: true, // allow extra fields like image_file
      });

      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }

      // --- Fetch recipe ---
      const recipe = await Recipe.findByPk(req.params.id);
      if (!recipe) {
        return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'Recipe not found' });
      }

      // --- Handle optional image upload ---
      if (req.files?.image_file) {
        const image = req.files.image_file;

        if (!image.mimetype.startsWith('image/')) {
          return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'Only image files are allowed.' });
        }

        const MAX_SIZE = 2 * 1024 * 1024; // 2MB
        if (image.size > MAX_SIZE) {
          return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'Image file size exceeds 2MB.' });
        }

        const filename = `${Date.now()}-${image.name}`;
        // NOTE : LES CHEMINS DE STOCKAGE DES FICHIERS IMAGE SONT TEMPORAIRES EN ATTENDANT LE VRAI DOSSIER PUBLIC
        await image.mv(`./uploads/${filename}`);
        value.img_url = `/uploads/${filename}`;
      }

      // --- Update recipe fields ---
      await recipe.update(value);

      // --- Update recipes if provided ---
      if (value.recipes) {
        await recipe.setrecipes([]); // clear previous
        for (const ing of value.recipes) {
          await recipe.addrecipe(ing.id, {
            through: { quantity: ing.quantity, unit: ing.unit },
          });
        }
      }

      // --- Update media if provided ---
      if (value.medias) {
        await recipe.setMedia(value.medias.map((m) => m.id));
      }

      res.status(httpStatusCodes.OK).json({ message: 'Recipe updated successfully', recipe });

    } catch (err) {
      console.error(err);
      res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
    }
  },


  async deleteById(req, res, next) {
    try {
      // recuperer l'id avec req params, le transformer en entier avec parseINT
      const recipeId = parseInt(req.params.id, 10);
      // je verifie que l'entier est < 0, si non -> erreur 400
      if (isNaN(recipeId) || recipeId <= 0) {
        return res.status(400).json({ error: 'ID est invalide, ça doit etre un entier positif)'});
      }
      // findByPk cherche si la recipe existe dans la bdd, si non -> 404
      const recipe = await Recipe.findByPk(recipeId);
      if (!recipe) {
        return res.status(404).json({error: 'Utilisateur non trouvé.'});
      }
      // s'il existe, alors class.destroy -> reponse statut 204 (No content)
      await Recipe.destroy({ where: { id: recipeId } });
      res.status(204).send();
    } 
    // si erreur -> envoyée au middleware de gestion d'erreur!
    catch (err) {
      next(err);
    }
  },
  
};