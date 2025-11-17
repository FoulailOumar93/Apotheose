import { Router } from 'express';
import { ingredientController } from '../controllers/ingredient.controller.js';
import { isAuthed } from '../middlewares/is-authed.middleware.js';
import { checkId } from '../middlewares/check-id.middleware.js';

export const ingredientRouter = Router();


// recupere les ingredients
ingredientRouter.get('/', ingredientController.getAll);

// recupere les ingredients par id
ingredientRouter.get('/:id', checkId, ingredientController.getById);

// creer des ingredients
ingredientRouter.post('/', ingredientController.create);

// mettre a jour les ingredients by id
ingredientRouter.patch('/:id', checkId, isAuthed, ingredientController.update);

