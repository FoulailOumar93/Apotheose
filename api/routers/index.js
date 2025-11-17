import { Router } from 'express';
import { getWelcomeResponse } from '../controllers/main.controller.js'; 

// voici nos routers
import { recipeRouter } from './recipe.router.js';
import { userRouter } from './user.router.js';
import { ingredientRouter } from './ingredient.router.js';
import { mediaRouter } from './media.router.js';
import { searchRouter } from './search.router.js';


// Le router principal : c'est celui qui regroupe les autres routers : c'est le point d'entrée de l'API
export const apiRouter = Router();

// On propose un petit JSON d'accueil sur la route `/` histoire d'etre convivial 🍻
apiRouter.get('/', getWelcomeResponse);

// voici le reste des routes sous forme apiRouter.use(endpoint, router)
apiRouter.use('/recipes', recipeRouter);
apiRouter.use('/users', userRouter);
apiRouter.use('/ingredients', ingredientRouter);
apiRouter.use('/medias', mediaRouter);
apiRouter.use('/search', searchRouter);