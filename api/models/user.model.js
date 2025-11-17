import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';
import { Recipe } from './recipes.model.js';

export class User extends Model {}

User.init({
  username: {
    type: DataTypes.STRING,
    allowNull: false, // le nom d'utilisateur doit être renseigné
    unique: true, // pas de doublons
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false, // on doit avoir un mdp
  },
  role: {
    type: DataTypes.ENUM('member', 'admin'), // le rôle entre membre ou admin
    allowNull: false,
    defaultValue: 'member', // un user est créé par défaut en tant que membre
  },
},
{
  // options du Model ici
  sequelize,
  modelName: 'User',
},
);

User.hasMany(Recipe); // un seul User peut avoir validé plusieurs Recipes