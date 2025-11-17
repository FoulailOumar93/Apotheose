/* eslint-disable no-unused-vars */
import { Recipe, Ingredient, Media } from '../models/index.js';
import { HttpError, httpStatusCodes } from '../errors/http.errors.js';
import { recipeCreateSchema, recipeUpdateSchema } from '../schemas/recipe.schemas.js';
import { cast, col, where, Op } from 'sequelize';

export const recipeController = {

  // récupérer toutes les recipes (mais sans la liste de tous les ingrédients et instructions car informations superflues)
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
      // pas de query = sélection tronquée, on ne prendra que les entrées déjà validées avec les attributs çi-donnés
        whereClause = { is_validated: true };
        attributesClause = ['id','title','category','time','difficulty','img_url'];
    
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
            { instructions: query },
            where(cast(col('category'), 'text'), query), // on cast l'enum en format texte and on y applique la query
          ],
        };
      }

      // on fait la requête en utilisant les conditions définies par whereclause et attributeclause
      const recipes = await Recipe.findAll({ 
        where: whereClause,
        attributes: attributesClause,
      });
    
      // on retourne le résultat au client
      res.status(httpStatusCodes.OK).json(recipes);

    } catch (err) {
      return res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: err.message });
    }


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

      // get image file from validator
      const imageUrl = req.savedImageUrl || null;
      // get rest of the req.body from express-fileupload: everything is a string
      let data = { ...req.body };
    
      // --- Parse numbers ---
      if (data.time) data.time = parseInt(data.time, 10);
      if (data.difficulty) data.difficulty = parseInt(data.difficulty, 10);

      // --- Parse JSON arrays (they were stringified in FormData) ---
      if (data.ingredients) {
        try {
          data.ingredients = JSON.parse(data.ingredients);
        } catch (e) {
          return res.status(400).json({ error: 'Invalid ingredients format' });
        }
      } else {
        data.ingredients = [];
      }

      if (data.medias) {
        try {
          data.medias = JSON.parse(data.medias);
        } catch (e) {
          return res.status(400).json({ error: 'Invalid medias format' });
        }
      } else {
        data.medias = [];
      }


      // --- Validate with Joi ---
      const { error, value } = recipeCreateSchema.validate(data, {
        abortEarly: false,
        allowUnknown: true, // because image_file may exist
      });

      if (error) {
        const messages = error.details.map((d) => d.message);
        return res.status(400).json({ errors: messages });
      }


      // --- Create Recipe ---
      const recipe = await Recipe.create({
        ...value,
        img_url: imageUrl,
        validated_by: req.userId, // set by auth middleware
      });

      // --- Add associations ---
      for (const ing of value.ingredients) {
        await recipe.addIngredient(ing.id, {
          through: { quantity: ing.quantity, unit: ing.unit },
        });
      }

      for (const media of value.medias) {
        await recipe.addMedia(media.id);
      }

      return res.status(201).json(recipe);

    } catch (err) {
      console.error(err);
      return res.status(500).json({ error: err.message });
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