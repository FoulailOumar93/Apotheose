/* eslint-disable no-unused-vars */
// on importe nos models
import { User } from './user.model.js';
import { Recipe } from './recipe.model.js';
import { Ingredient } from './ingredient.model.js';
import { Media } from './media.model.js';

//on importe nos associations
import { Recipe_Has_Ingredient } from './recipe_has_ingredient.model.js';
import { Recipe_Seen_In } from './recipe_seen_in.model.js';

// on importe notre client sequelize
import { sequelize } from './sequelize.client.js';

// Associations

Ingredient.belongsToMany(Recipe, {
  through: Recipe_Has_Ingredient,
  foreignKey: 'ingredient_id',
  otherKey: 'recipe_id',
  as: 'recipes', // ingredient.getRecipes()
  onDelete: 'CASCADE', // efface les associations ingrédient <> recettes lorsqu'un ingrédient est supprimé
});

Recipe.belongsToMany(Ingredient, {
  through: Recipe_Has_Ingredient,
  foreignKey: 'recipe_id',
  otherKey: 'ingredient_id',
  as: 'ingredients', // recipe.addIngredients()
  onDelete: 'CASCADE', // efface les associations recette <> ingrédients lorsqu'une recette est supprimée
});

Recipe.belongsToMany(Media, { 
  through: Recipe_Seen_In,
  foreignKey: 'recipe_id',
  otherKey: 'media_id',
  as: 'medias', // recipe.addMedia()
  onDelete: 'CASCADE', // efface les associations recette <> médias lorsqu'une recette est supprimée
});

Media.belongsToMany(Recipe, { 
  through: Recipe_Seen_In,
  foreignKey: 'media_id',
  otherKey: 'recipe_id',
  as: 'recipes',
  onDelete: 'CASCADE', // efface les associations média <> recettes lorsqu'un média est supprimé
});

// Export global (entry point) pour avoir accès à tous les models en un seul import de index.js dans les controllers
export { User, Recipe, Ingredient, Media, Recipe_Has_Ingredient, Recipe_Seen_In, sequelize };

// TEST DE DB
async function testQuery() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connection OK!');

    // Fetch one recipe with ingredients and media
    const recipe = await Recipe.findOne({
      where: { id: 1 },
      include: {
        model: Ingredient,
        as: 'ingredients',
      },
    });

    console.log('Recipe found:');
    console.log(JSON.stringify(recipe, null, 2));
  } catch (err) {
    console.error('❌ Test query error:', err);
  } finally {
    await sequelize.close();
  }
}

// testQuery();