import { Model, DataTypes } from 'sequelize';
import { sequelize } from './sequelize.client.js';
import { Recipe } from './recipe.model.js';
import { Media } from './media.model.js';

export class Recipe_Seen_In extends Model {}

Recipe_Seen_In.init({
  recipe_id: {
    type: DataTypes.INTEGER,
    references: {
      model: Recipe,
      key: 'id',
    },
  },
  media_id: {
    type: DataTypes.INTEGER,
    references: {
      model: Media,
      key: 'id',
    },
  },
}, {
  // model options go here
  sequelize,
  tableName: 'recipe_seen_in',
},
);