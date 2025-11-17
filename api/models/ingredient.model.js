import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';
import { User } from './user.model.js';

export class Ingredient extends Model {}

Ingredient.init({
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
  },
  culinary_profile: {
    // field options go here
    type: DataTypes.ENUM('viande','poisson','végétarien','sucré','salé','amer'),
    allowNull: false,
  },
  is_validated: {
    type: DataTypes.BOOLEAN, // validé par un admin Y/N
    defaultValue: false,
    allowNull: false,
  },
  validated_by: {
    type: DataTypes.INTEGER, // l'id de l'user qui a validé la soumission en question, clé étrangère de la table users
    references: {
      model: User,
      key: 'id',
    },
    allowNull: false,
  },
}, {
  // model options go here
  sequelize,
  modelName: 'Ingredient',
},
);