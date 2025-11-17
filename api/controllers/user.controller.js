import Joi from 'joi';
import jwt from 'jsonwebtoken';
import argon2 from 'argon2';
import { HttpBadRequestError, HttpConflictError, HttpError, httpStatusCodes, HttpUnauthorizedError } from '../errors/http.errors.js';
import { User } from '../models/index.js';

export const userController = {

  async getAll(req, res) {
    const users = await User.findAll({
      attributes: ['username'],
    });
      // envoyer le résultat en json au client
    res.status(httpStatusCodes.OK).json(users);
  },
    
  async register(req, res) {
    // Définir un schéma de validation (que l'on peut extraire dans le dossier `api/schemas`)
    const registerUserSchema = Joi.object({
      username: Joi.string().min(1).required(), // - username est une string d'au moins 1 caractère, obligatoire
      email: Joi.string().regex(/^((?!\.)[\w-_.]*[^.])(@\w+)(\.\w+(\.\w+)?[^.\W])$/).required(), // email, avec régex à la clé
      password: Joi.string().min(8).regex(/[0-9]/).regex(/[a-z]/).regex(/[A-Z]/).required(), // - password : au moins 8 caractères, 1 chiffre, 1 majuscule, 1 minuscule
      confirm: Joi.ref('password'), // référence les contraintes du champ password
    });

    // Valider le body
    const { username, email, password, confirm } = Joi.attempt(req.body, registerUserSchema); // Si la validation plante, alors l'erreur (ValidationError) est transmise au 'errorMiddleware' pour traitement et renvoie d'une 400
    
    // Vérifier que le MDP + CONFIRM correspondent, sinon 400 (Bad Request)
    if (password !== confirm) {
      throw new HttpBadRequestError('Le mot de passe et sa confirmation ne correspondent pas'); // Cette erreur est également transmise au errorMiddleware pour traitement et envoie du status code approprié
    }

    // Vérifier si le username n'est pas déjà pris, sinon 409 (Conflict)
    const alreadyExistingUser = await User.findOne({ where: { username } }); // User | null
    if (alreadyExistingUser) {
      throw new HttpConflictError('Ce pseudo est déjà utilisé');
    }

    // Hacher le mot de passe à l'aide de argon2
    const hashedPassword = await argon2.hash(password);

    // Enregistre l'utilisateur en BDD via le modèle User
    const createdUser = await User.create({
      username: username,
      email: email,
      password: hashedPassword,
      role: 'member',
    });

    // Le renvoyer au client (note : si possible sans renvoyer le mot de passe haché par sécurité)
    res.status(httpStatusCodes.CREATED).json({
      id: createdUser.id,
      username: createdUser.username,
      created_at: createdUser.created_at,
      updated_at: createdUser.updated_at,
    });
  },

  async login(req, res) {
    // Récupérer le body (username + mdp) et le valider
    const loginUserSchema = Joi.object({
      username: Joi.string().required(),
      password: Joi.string().required(), // Pas besoin de valider plus que ça, de toutes manières le mdp va être comparé à l'étape après
    });

    const { username, password } = Joi.attempt(req.body, loginUserSchema);

    // Récupérer l'utilisateur en BDD
    // - SI KO : 401 : mauvais couple username/mdp
    const user = await User.findOne({ where: { username }}); // { id, username, password, created_at, updated_at }
    if (!user) {
      throw new HttpUnauthorizedError('Le pseudo et le mot de passe ne correspondent pas');
    }

    // Comparer le MDP stocké (hashé) avec le MPD fourni
    // - SI KO : 401 : mauvais couple username/mdp
    const isMatching = await argon2.verify(user.password, password);
    if (! isMatching) {
      throw new HttpUnauthorizedError('Le pseudo et le mot de passe ne correspondent pas');
    }


    // Générer le token d'accès JWT : 
    // - Payload : { userId + username }
    // - Durée de vie : 1h
    // - Signer : clé secrète à générer et à stocker dans le .env
    const token = jwt.sign(
      { userId: user.id, username: user.username, role: user.role }, // Payload = charge utile
      process.env.JWT_SECRET, // Signature
      { expiresIn: '1h' },
    );

    // On renvoie le token ainsi que le user
    res.json({
      token,
      user: {
        id: user.id,
        role: user.role,
        username: user.username,
        created_at: user.created_at,
        updated_at: user.updated_at,
      } });
  },

  async getCurrentUserInfo(req, res) {
    // Puisque le middleware isAuthed est placé AVANT ce controleur,
    // Alors, j'ai accès a priori à la variable `req.userId` contenant l'ID de l'utilisateur qui fait la requête
    const userId = req.userId;

    // On récupère le user (sans son mdp)
    const user = await User.findByPk(userId, { attributes: { exclude: ['password'] }});

    // On le renvoie
    res.json(user);
  },

  async deleteById(req, res, next) {
    try {
      // recuperer l'id avec req params, le transformer en entier avec parseINT
      const userId = parseInt(req.params.id, 10);
      // je verifie que l'entier est < 0, si non -> erreur 400
      if (isNaN(userId) || userId <= 0) {
        return res.status(httpStatusCodes.BAD_REQUEST).json({ error: 'ID est invalide, ça doit etre un entier positif)'});
      }
      // findByPk cherche si l'utilisateur existe dans la bdd, si non -> 404
      const user = await User.findByPk(userId);
      if (!user) {
        return res.status(httpStatusCodes.NOT_FOUND).json({error: 'Utilisateur non trouvé.'});
      }
      // s'il existe, alors User.destroy -> reponse statut 204 (No content)
      await User.destroy({ where: { id: userId } });
      res.status(httpStatusCodes.OK).json({ message: 'Utilisateur effacé avec succès', user});
    } 
    // si erreur -> envoyée au middleware de gestion d'erreur!
    catch (err) {
      next(err);
    }
  },
  // if password matches -> update password proposition de 3 champs inputs, type votre mot de passe actual

  // n'a aucune autre fonction que de changer le champ 'role' d'un utilisateur donné en 'admin' en bdd
  async makeAdmin(req, res) {

    const username = req.body; // qui est l'utilisateur à éditer ?

    // Récupérer l'utilisateur en BDD qui a ce username
    const user = await User.findOne({ 
      where: username,
      attributes: { exclude: ['password']},
    });
    if (!user) {
      throw new HttpError('Utilisateur non trouvé' , httpStatusCodes.NOT_FOUND);
    }

    // s'il existe alors on change uniquement son role en 'admin' via sequelize
    await User.update(
      { role: 'admin' },
    );

    // on renvoie au client
    res.status(httpStatusCodes.OK).json(user);
  },

  async deleteMe(req, res, next) {
      try {
        console.log('🗑️ Début suppression utilisateur, ID:', req.userId);
        const userId = req.userId;  // Récupérer l'ID de l'utilisateur authentifié depuis le middleware isAuthed
        
        // findByPk cherche si l'utilisateur existe dans la bdd, si non -> 404
        const user = await User.findByPk(userId);

        if (!user) {
          return res.status(httpStatusCodes.NOT_FOUND).json({error: 'Utilisateur non trouvé.'});
        }
        // s'il existe, alors User.destroy -> reponse statut 204 (No content)
        await User.destroy({ where: { id: userId } });
        res.status(httpStatusCodes.OK).json({ message: 'Votre compte a été effacé avec succès', user});
      } 
      // si erreur -> envoyée au middleware de gestion d'erreur!
      catch (err) {
        console.error('❌ Erreur lors de la suppression utilisateur:', err);
        next(err);
      }
    },
};
