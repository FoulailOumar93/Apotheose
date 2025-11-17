import Joi from 'joi';

// putting an ingredient in the base ingredient table
export const ingredientSchema = Joi.object({
  name: Joi.string().max(25).required(),
  culinary_profile: Joi.string().valid('viande','poisson','végétarien','sucré','salé').required(),
});

// Validation schema for RECIPE HAS INGREDIENT
export const ingredientInRecipeSchema = Joi.object({
  id: Joi.number().integer().positive().required(), // must match an existing ingredient id
  quantity: Joi.number().positive().required(),     // cannot be zero or negative
  unit: Joi.string().max(25).required(),           // unit of measurement
});