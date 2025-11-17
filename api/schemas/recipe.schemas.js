import Joi from 'joi';
import { ingredientInRecipeSchema } from './ingredient.schemas.js';
import { mediaInRecipeSchema } from './media.schemas.js';

// For creating recipes — everything required
export const recipeCreateSchema = Joi.object({
  title: Joi.string().max(50).required(),
  instructions: Joi.string().required(),
  time: Joi.number().integer().positive().optional(),
  difficulty: Joi.number().min(1).max(10).precision(2).optional(),
  image_url: Joi.string().uri().optional().allow(null),
  category: Joi.string().valid('entrée', 'plat', 'dessert', 'boisson').required(),
  validated_by: Joi.number().integer().positive().required(),
  ingredients: Joi.array().items(ingredientInRecipeSchema).min(1).required(),
  medias: Joi.array().items(mediaInRecipeSchema).min(1).required(),
});

// For updating recipes — all fields optional
export const recipeUpdateSchema = Joi.object({
  title: Joi.string().max(50).optional(),
  instructions: Joi.string().optional(),
  time: Joi.number().integer().positive().optional(),
  difficulty: Joi.number().min(1).max(10).precision(2).optional(),
  image_url: Joi.string().uri().optional().allow(null),
  category: Joi.string().valid('entrée', 'plat', 'dessert', 'boisson').optional(),
  validated_by: Joi.number().integer().positive().optional(),
  ingredients: Joi.array().items(ingredientInRecipeSchema).optional(),
  medias: Joi.array().items(mediaInRecipeSchema).optional(),
});