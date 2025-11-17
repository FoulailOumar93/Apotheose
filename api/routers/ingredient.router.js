import { Router } from 'express';
import { ingredientController } from '../controllers/ingredient.controller.js';
import { isAuthed } from '../middlewares/is-authed.middleware.js';
import { checkId } from '../middlewares/check-id.middleware.js';
import { isAdmin } from '../middlewares/is-admin.middleware.js';
import { getUserRole } from '../middlewares/get-user-role.middleware.js';

export const ingredientRouter = Router();


// recupere les ingredients
ingredientRouter.get('/', getUserRole, ingredientController.getAll);

// recupere les ingredients par id
ingredientRouter.get('/:id', checkId, getUserRole, ingredientController.getById);

// creer des ingredients
ingredientRouter.post('/', isAuthed, ingredientController.create);

// mettre a jour les ingredients by id
ingredientRouter.patch('/:id', checkId, isAuthed, isAdmin, ingredientController.update);

// delete un ingredient par son id
ingredientRouter.delete('/:id', checkId, isAuthed, isAdmin, ingredientController.deleteById);