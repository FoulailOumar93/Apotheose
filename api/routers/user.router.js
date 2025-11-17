import { Router } from 'express';
import { userController } from '../controllers/user.controller.js';
import { isAuthed } from '../middlewares/is-authed.middleware.js';
import { isAdmin } from '../middlewares/is-admin.middleware.js';
import { checkId } from '../middlewares/check-id.middleware.js';

export const userRouter = Router();

// recup la liste de tous les users (TODO Johann)
userRouter.get('/', isAuthed, isAdmin, userController.getAll);

// Supprimer son propre compte (DOIT être AVANT /:id pour éviter les conflits)
userRouter.delete('/me', isAuthed, userController.deleteMe);

// Supprimer un utilisateur par ID (TODO Johann)
userRouter.delete('/:id', checkId, isAuthed, isAdmin, userController.deleteById);
// user s'enregistre
userRouter.post('/register', userController.register);

// user se connecte
userRouter.post('/login', userController.login);

// user se déconnecte
// userRouter.post('/logout', userController.logout);

// user a oublié son mdp!
// userRouter.post('/forgotPassword', userController.forgotPassword);

// user change son mdp!
// userRouter.post('/changePassword', userController.changePassword);

// mettre a jour ses informations perso
// userRouter.put('/:id', isAuthed, userController.update);

// donner l'accès admin à un utilisateur (réservé admin uniquement)
userRouter.put('/role/:id', checkId, isAuthed, isAdmin, userController.makeAdmin);