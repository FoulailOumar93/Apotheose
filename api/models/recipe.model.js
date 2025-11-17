import { Model, DataTypes, ENUM } from 'sequelize';
import { sequelize } from './sequelize.client.js';
import { User } from './user.model.js';

export class Recipe extends Model {}

Recipe.init({
  title: {
    type: DataTypes.STRING(50),
    allowNull: false, // le titre de la recette doit être renseigné
    unique: true, // pas de recette doublons
  },
  instructions: {
    type: DataTypes.TEXT,
    allowNull: false, // les instructions de préparation doivent être renseignées
  },
  time: {
    type: DataTypes.INTEGER(3), // temps de préparation en nb de minutes
  },
  difficulty: {
    type: DataTypes.FLOAT, // difficulté entre 1-10, peut ne pas être renseigné
  },
  image_url: {
    type: DataTypes.STRING, // lien vers le fichier public statique de l'image
  },
  category: {
    type: ENUM('entrée','plat','dessert','boisson'), // choix de catégorie
    allowNull: false,
  },
  is_validated: {
    type: DataTypes.BOOLEAN, // validée par un admin Y/N
    defaultValue: false,
    allowNull: false,
  },
  validated_by: {
    type: DataTypes.INTEGER, // l'id de l'user qui a validé la recette en question, clé étrangère de la table users
    references: {
      model: User,
      key: 'id',
    },
    allowNull: false,
  },
},
{
  // options du Model ici
  sequelize,
  modelName: 'Recipe',
},
);

// Recipe.hasOne(User); // une recette ne peut avoir été validée que par un seul User