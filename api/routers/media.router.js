import { Router } from 'express';
import { checkId } from '../middlewares/check-id.middleware.js';
import { mediaController } from '../controllers/media.controller.js';
import { isAuthed } from '../middlewares/is-authed.middleware.js';
import { handleImageUpload } from '../middlewares/file-upload.middleware.js';
import { isAdmin } from '../middlewares/is-admin.middleware.js';
import { getUserRole } from '../middlewares/get-user-role.middleware.js';

export const mediaRouter = Router();

// recupere les medias
mediaRouter.get('/', getUserRole, mediaController.getAll);

// recupere les medias par id
mediaRouter.get('/:id', checkId, getUserRole, mediaController.getById);

// creer des medias
mediaRouter.post('/', isAuthed, handleImageUpload('image_file'), mediaController.create);

// mettre a jour les medias by id
mediaRouter.patch('/:id', checkId , isAuthed, isAdmin, handleImageUpload('image_file'), mediaController.update);

// supprimer un media by id
mediaRouter.delete('/:id', checkId , isAuthed, isAdmin, mediaController.deleteById);
