import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';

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
}, {
  // model options go here
  sequelize,
  modelName: 'Ingredient',
},
);