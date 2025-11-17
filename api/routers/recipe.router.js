import { Router } from 'express';
import { checkId } from '../middlewares/check-id.middleware.js';
import { handleImageUpload } from '../middlewares/file-upload.middleware.js';
import { recipeController } from '../controllers/recipe.controller.js';
import { isAuthed } from '../middlewares/is-authed.middleware.js';
import { isAdmin } from '../middlewares/is-admin.middleware.js';
import { getUserRole } from '../middlewares/get-user-role.middleware.js';


export const recipeRouter = Router();

// get all recipes
recipeRouter.get('/', getUserRole, recipeController.getAll);

// get a recipe by id (includes ingredient data in response, see controller)
recipeRouter.get('/:id', checkId, recipeController.getById);

// example de route post avec un middleware de validation pour les fichiers uploadés
recipeRouter.post('/', isAuthed, handleImageUpload('image_file'), recipeController.create);

// mettre a jour les recettes par id
recipeRouter.patch('/:id', checkId, isAuthed, isAdmin, handleImageUpload('image_file'), recipeController.update);

// supprimer une recette par son id
recipeRouter.delete('/:id', checkId, isAuthed, isAdmin, recipeController.deleteById);

// demander les recettes non-validées pour traitement en backoffice
recipeRouter.get('/validate', isAuthed, isAdmin, recipeController.getAllInvalid);