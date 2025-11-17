import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';
import { Recipe } from './recipe.model.js';
import { Ingredient } from './ingredient.model.js';

export class Recipe_Has_Ingredient extends Model {}

Recipe_Has_Ingredient.init({
  recipe_id: {
    type: DataTypes.INTEGER,
    references: {
      model: Recipe,
      key: 'id',
    },
  },
  ingredient_id: {
    type: DataTypes.INTEGER,
    references: {
      model: Ingredient,
      key: 'id',
    },
  },
  quantity: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  unit: {
    type: DataTypes.STRING(25),
  },
}, {
  // model options go here
  sequelize,
  tableName: 'recipe_has_ingredient',
},
);