import { Recipe, Ingredient, Media } from '../models/index.js';
import { HttpError, httpStatusCodes } from '../errors/http.errors.js';
import { recipeCreateSchema, recipeUpdateSchema } from '../schemas/recipe.schemas.js';

export const recipeController = {

  // récupérer toutes les recipes (mais sans la liste de tous les ingrédients et instructions car informations superflues)
  async getAll(req, res) {
    const recipes = await Recipe.findAll({
      where: { is_validated: true },
      attributes: ['id','title','category','time','difficulty','image_url'],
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
        { model: Ingredient,  // on inclut les ingrédients via la table de jonction
          as: 'ingredients', 
          through: { attributes: ['quantity','unit'] } }, // on inclut notamment les quantités/unités pour les ingrédients
        {
          model: Media, // on inclut les médias via la table de jonction
          as: 'medias',
          attributes: ['title'], // seulement via leur titre
        },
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
        return res.status(httpStatusCodes.BAD_REQUEST).json({ errors: messages });
      }

      const data = value;

      // --- Create Recipe ---
      const recipe = await Recipe.create({
        ...data,
        image_url: req.savedImageUrl || null, // ✅ corrected
        validated_by: req.userId,             // ✅ make sure middleware sets this
      });

      // --- Link ingredients ---
      if (data.ingredients) {
        for (const ing of data.ingredients) {
          await recipe.addIngredient(ing.id, {
            through: { quantity: ing.quantity, unit: ing.unit },
          });
        }
      }

      // --- Link medias ---
      if (data.medias) {
        for (const media of data.medias) {
          await recipe.addMedia(media.id);
        }
      }

      res.status(httpStatusCodes.CREATED).json(recipe);

    } catch (err) {
      console.error('❌ Impossible de créer la recette:', err);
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

      // --- Update recipe if provided ---
      if (value.recipes) {
        await recipe.setrecipe(value.recipes.map((m) => m.id));
      }

      res.status(httpStatusCodes.OK).json({ message: 'Recette mise à jour avec succès', recipe });

    } catch (err) {
      console.error(err);
      res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
    }
  },

  // effacer une recette par son id
  async deleteById(req, res, next) {
    try {
      // recuperer l'id avec req params, le transformer en entier avec parseINT
      const recipeId = parseInt(req.params.id, 10);
      // je verifie que l'entier est < 0, si non -> erreur 400
      if (isNaN(recipeId) || recipeId <= 0) {
        return res.status(httpStatusCodes.BAD_REQUEST).json({ error: 'Requête invalide'});
      }
      // findByPk cherche si la recipe existe dans la bdd, si non -> 404
      const recipe = await Recipe.findByPk(recipeId);
      if (!recipe) {
        return res.status(httpStatusCodes.NOT_FOUND).json({error: 'Recette non trouvée.'});
      }
      // s'il existe, alors class.destroy -> reponse statut 204 (No content)
      await Recipe.destroy({ where: { id: recipeId } });
      res.status(httpStatusCodes.OK).json({ message: 'Recette effacée avec succès', recipe });
    } 
    // si erreur -> envoyée au middleware de gestion d'erreur!
    catch (err) {
      next(err);
    }
  },
  
  // récupérer toutes les soumissions de recette à valider ou compléter
  async getAllInvalid(req, res) {
    const recipes = await Recipe.findAll({
      where: { is_validated: false },
      include: [
        { model: Ingredient,  // on inclut les ingrédients via la table de jonction
          as: 'ingredients', 
          through: { attributes: ['quantity','unit'] } }, // on inclut notamment les quantités/unités pour les ingrédients
        {
          model: Media, // on inclut les médias via la table de jonction
          as: 'medias',
        },
      ],
    });
    // envoyer le résultat en json au client
    res.status(httpStatusCodes.OK).json(recipes);
  },
};