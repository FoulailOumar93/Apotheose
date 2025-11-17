 
import { Recipe, Ingredient, Media, sequelize } from '../models/index.js';
import { HttpError, httpStatusCodes } from '../errors/http.errors.js';
import { recipeCreateSchema, recipeUpdateSchema } from '../schemas/recipe.schemas.js';
import { ingredientCreateSchema } from '../schemas/ingredient.schemas.js';
import { cast, col, where, Op } from 'sequelize';

export const recipeController = {

  // récupérer toutes les recipes (mais sans la liste de tous les ingrédients et instructions car informations superflues)
  async getAll(req, res, next) {
    try {
      const { q } = req.query; // on regarde le paramètre '?q=critere' dans l'url
      // on crée une variable stockant la query comme clause WHERE de notre requête en BDD à venir
      let whereClause;
      // on crée une variable stockant de possibles clauses pour les champs demandés, par défaut on prendra tout
      let attributesClause;
      // notre query utilise l'opérateur ILIKE en postgres et sera utilisée pour chercher dans notre BDD

      const query = {
        [Op.iLike]: `%${q}%`, // pour faire une recherche partielle, on entoure la query de %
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
      next(err);
    }
  },
    
  // récupérer une recipe par id (avec la liste des ingrédients)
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
      
      // récupérer la recipe avec cet id
      const recipe = await Recipe.findOne({
        where: whereClause,
        include: [
          { model: Ingredient,  // on inclut les ingrédients via la table de jonction
            as: 'ingredients', 
            through: { attributes: ['quantity','unit'] } }, // on inclut notamment les quantités/unités pour les ingrédients
          {
            model: Media, // on inclut les médias via la table de jonction
            as: 'medias',
            attributes: ['title'], // seulement via leur titre
          },
        ],
      });
      // si la recipe n'existe pas
      if (!recipe) {
        // erreur explicite au client
        return res.status(httpStatusCodes.NOT_FOUND).json({error: 'Recette non trouvée'});
      }
      // envoyer la recipe au client en json
      res.status(httpStatusCodes.OK).json(recipe);

    } catch (err) {
      next(err);
    }
  },

  // créer une nouvelle recipe
  async create(req, res, next) {

    const t = await sequelize.transaction();

    try {
      // --- Parse fields from multipart/form-data ---
      const data = {
        title: req.body.title,
        instructions: req.body.instructions,
        time: req.body.time ? parseInt(req.body.time, 10) : undefined,
        difficulty: req.body.difficulty ? parseInt(req.body.difficulty, 10) : undefined,
        category: req.body.category,
        // JSON fields: sent as strings in FormData
        ingredients: req.body.ingredients ? JSON.parse(req.body.ingredients) : undefined,
        medias: req.body.medias ? JSON.parse(req.body.medias) : undefined,
        is_validated: req.body.is_validated || false,
      };

      if (Array.isArray(data.ingredients)) {
      // on doit récupérer, valider et créer de nouveaux ingrédients pour tout ingrédient recu portant la propriété "is_new"
        for (let i = 0; i < data.ingredients.length; i++) {
        // si l'ingrédient est inconnu
          if (data.ingredients[i].is_new) {
            // Extraire seulement les champs nécessaires pour créer l'ingrédient
            const ingredientData = {
              name: data.ingredients[i].name,
              culinary_profile: data.ingredients[i].culinary_profile,
            };
            const { error, value } = ingredientCreateSchema.validate(ingredientData, { abortEarly: false }); // on valide au préalable les données pour le nouvel ingrédient
            if (error) {
              await t.rollback();
              return next(error);
            }

            // on crée le nouvel ingrédient une fois validé
            const newIng = await Ingredient.create({
              name: value.name,
              culinary_profile: value.culinary_profile,
              validated_by: req.userId, // utilisateur fourni par isAuthed
            }, { transaction: t });

            // ensuite on màj l'objet data avec les nouveaux ingrédients ainsi créés
            data.ingredients[i] = {
              id: newIng.dataValues.id,
              culinary_profile: data.ingredients[i].culinary_profile,
              quantity: data.ingredients[i].quantity, 
              unit: data.ingredients[i].unit,
              validated_by: req.userId,
              is_new: false,
            };
          }
        }        
      }

      // on valide avec Joi les données complètes y compris la liste des ingredients màj
      const { error, value } = recipeCreateSchema.validate(data, {
        abortEarly: false,
        allowUnknown: true, //  y compris le fichier image s'il y est
      });

      if (error) {
        await t.rollback();
        return next(error);
      }

      // on fait la requête de  création en sequelize
      const recipe = await Recipe.create({
        ...value,
        img_url: req.savedImageUrl || null, // vient du middleware d'upload de fichier
        validated_by: req.userId, // utilisateur fourni par isAuthed
      }, { transaction: t });

      // ajout des associations
      for (const ing of value.ingredients) {
        await recipe.addIngredient(ing.id, {
          through: { quantity: ing.quantity, unit: ing.unit },
          transaction: t,
        });
      }

      for (const media of value.medias) {
        await recipe.addMedias([media.id], { transaction: t });
      }

      await t.commit();
      return res.status(httpStatusCodes.CREATED).json(recipe);

    } catch (err) {
      await t.rollback();
      next(err);
    }
  },

  // màj une recipe
  async update(req, res, next) {
    console.log('=== DEBUT UPDATE RECIPE ===');
    console.log('req.params:', req.params);
    console.log('req.body:', req.body);
    console.log('req.files:', req.files);
    console.log('req.savedImageUrl:', req.savedImageUrl);
    
    // --- on va chercher la recette et les ingrédients ---
    const recipe = await Recipe.findByPk(req.params.id,
      { include: [
        { model: Ingredient,
          as: 'ingredients',
          through: { attributes: ['quantity','unit'] },
        },
        {
          model: Media, // on inclut les médias via la table de jonction
          as: 'medias',
          attributes: ['title'], // seulement via leur titre
        },
      ],
      });

    if (!recipe) {
      return res.status(httpStatusCodes.NOT_FOUND).json({ error: 'Recette non trouvée' });
    }
    
    console.log('Recipe trouvée:', recipe.id, recipe.title);
    const t = await sequelize.transaction(); // pour pouvoir cascader les validations d'ingrédients
    try {
      // on récupère les données du front (si elles existent)
      const data = {
        title: req.body.title,
        instructions: req.body.instructions,
        time: req.body.time ? parseInt(req.body.time, 10) : undefined,
        difficulty: req.body.difficulty ? parseInt(req.body.difficulty, 10) : undefined,
        category: req.body.category,
        // JSON fields: sent as strings in FormData
        ingredients: req.body.ingredients ? JSON.parse(req.body.ingredients) : undefined,
        medias: req.body.medias ? JSON.parse(req.body.medias) : undefined,
        is_validated: req.body.is_validated || false,
      };
      
      console.log('Data parsée:', JSON.stringify(data, null, 2));

      if (Array.isArray(data.ingredients) && data.ingredients !== undefined) { // si on a des nouveaux ingrédients
        // on doit récupérer, valider et créer de nouveaux ingrédients pour tout ingrédient recu portant la propriété "is_new"
        for (let i = 0; i < data.ingredients.length; i++) {
        // si l'ingrédient est inconnu
          if (data.ingredients[i].is_new) {
            // Extraire seulement les champs nécessaires pour créer l'ingrédient
            const ingredientData = {
              name: data.ingredients[i].name,
              culinary_profile: data.ingredients[i].culinary_profile,
            };
            const { error, value } = ingredientCreateSchema.validate(ingredientData, {abortEarly: false}); // on valide au préalable les données pour le nouvel ingrédient

            if (error) {
              await t.rollback();
              return next(error);
            }

            // on crée le nouvel ingrédient une fois validé
            const newIngredient = await Ingredient.create({
              name: value.name,
              culinary_profile: value.culinary_profile,
              is_validated: data.is_validated,
              validated_by: req.userId,
            }, { transaction: t });

            // ensuite on màj l'objet data avec les nouveaux ingrédients ainsi créés et leurs quantités / unités
            data.ingredients[i] = {
              id: newIngredient.dataValues.id,
              quantity: data.ingredients[i].quantity, 
              unit: data.ingredients[i].unit,
              culinary_profile: data.ingredients[i].culinary_profile,
              is_validated: data.is_validated,
              validated_by: data.ingredients[i].validated_by,
            };
          }
        }        
      }

      // --- Validation Joi ---
      const { error, value } = recipeUpdateSchema.validate(data, {
        abortEarly: false,
        allowUnknown: true, // allow image_file from upload middleware
      });

      if (error) {
        await t.rollback();
        return next(error);
      }

      // --- on màj les champs de la recette ---
      const updateFields = {
        ...value,
        validated_by: req.userId,
      };
      
      // Seulement mettre à jour l'image si une nouvelle a été uploadée
      if (req.savedImageUrl !== undefined) {
        updateFields.img_url = req.savedImageUrl;
      }
      
      await recipe.update(updateFields, { transaction: t });

      // on refait les assocs
      if (Array.isArray(value.ingredients)) {
        // D'abord nettoyer les associations existantes
        await recipe.setIngredients([], { transaction: t });
        
        // Puis recréer avec quantités et unités
        for (const ing of value.ingredients) {
          await recipe.addIngredient(ing.id, {
            through: { quantity: ing.quantity, unit: ing.unit },
            transaction: t,
          });
        }
      }

      if (Array.isArray(value.medias)) {
        console.log('value.medias avant traitement:', JSON.stringify(value.medias, null, 2));
        const mediaIds = value.medias.map((m) => m.id).filter((id) => id != null && typeof id === 'number');
        console.log('mediaIds après filtrage:', mediaIds);
        
        // D'abord supprimer toutes les associations existantes
        const existingMedias = await recipe.getMedias({ transaction: t });
        if (existingMedias.length > 0) {
          await recipe.removeMedias(existingMedias, { transaction: t });
        }
        
        // Ensuite ajouter les nouveaux médias s'il y en a
        if (mediaIds.length > 0) {
          await recipe.addMedias(mediaIds, { transaction: t });
        }
      }

      if (data.is_validated) { // si la recette entière est validée, s'assurer que tous les ingrédients le soient
        // fetch all associated ingredients from DB
        const allIngredients = await recipe.getIngredients({ transaction: t });
        const ingredientIds = allIngredients.map((i) => i.id);

        if (ingredientIds.length > 0) {
          await Ingredient.update(
            { is_validated: true, validated_by: req.userId },
            { where: { id: ingredientIds }, transaction: t },
          );
        }
      }

      // on commit et on ferme la transaction
      console.log(recipe);
      await t.commit();

      // on récupère la recette màj finie et on la renvoie
      const updatedRecipe = await Recipe.findByPk(req.params.id, {
        include: [
          { model: Ingredient, as: 'ingredients', through: { attributes: ['quantity','unit'] } },
          { model: Media, as: 'medias', attributes: ['title'] },
        ],
      });
      res.status(httpStatusCodes.OK).json({ message: 'Recette mise à jour avec succès', updatedRecipe });

    } catch (err) {
      console.error(err);
      await t.rollback();
      next(err);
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

};