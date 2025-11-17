import { Router } from 'express';
import { searchController } from '../controllers/search.controller.js';

export const searchRouter = Router();

// route GET /search qui prend en paramètre un critère '?q=CRITERE'
searchRouter.get('/', searchController.search);