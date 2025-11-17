import { httpRequester } from "./httpRequester.js";

export const api = {
  // Recipes endpoints
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,

  // Medias endpoints
  getAllMedias,
  getMediaById,
  createMedia,
  updateMedia,
  deleteMedia,

  // Ingredients endpoints
  getAllIngredients,
  getIngredientById,
  createIngredient,
  updateIngredient,
  deleteIngredient,

  // Users endpoints
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  register,
  login,

  // Searchbar endpoints
  search,
};

// === RECIPES ===
async function getAllRecipes() {
  return await httpRequester.get("/recipes");
}

async function getRecipeById(recipeId) {
  return await httpRequester.get(`/recipes/${recipeId}`);
}

async function createRecipe(recipeData) {
  // Si c'est un FormData (pour upload de fichiers), utiliser une méthode spéciale
  if (recipeData instanceof FormData) {
    return await httpRequester.postFormData("/recipes", recipeData);
  }
  return await httpRequester.post("/recipes", recipeData);
}

async function updateRecipe(recipeId, recipeData) {
  return await httpRequester.patch(`/recipes/${recipeId}`, recipeData);
}

async function deleteRecipe(recipeId) {
  return await httpRequester.delete(`/recipes/${recipeId}`);
}

// === MEDIAS ===
async function getAllMedias() {
  return await httpRequester.get("/medias");
}

async function getMediaById(mediaId) {
  return await httpRequester.get(`/medias/${mediaId}`);
}

async function createMedia(mediaData) {
  return await httpRequester.post("/medias", mediaData);
}

async function updateMedia(mediaId, mediaData) {
  return await httpRequester.patch(`/medias/${mediaId}`, mediaData);
}

async function deleteMedia(mediaId) {
  return await httpRequester.delete(`/medias/${mediaId}`);
}

// === INGREDIENTS ===
async function getAllIngredients() {
  return await httpRequester.get("/ingredients");
}

async function getIngredientById(ingredientId) {
  return await httpRequester.get(`/ingredients/${ingredientId}`);
}

async function createIngredient(ingredientData) {
  return await httpRequester.post("/ingredients", ingredientData);
}

async function updateIngredient(ingredientId, ingredientData) {
  return await httpRequester.patch(`/ingredients/${ingredientId}`, ingredientData);
}

async function deleteIngredient(ingredientId) {
  return await httpRequester.delete(`/ingredients/${ingredientId}`);
}

// === USERS ===
async function getAllUsers() {
  return await httpRequester.get("/users");
}

async function getUserById(userId) {
  return await httpRequester.get(`/users/${userId}`);
}

async function createUser(userData) {
  return await httpRequester.post("/users", userData);
}

async function updateUser(userId, userData) {
  return await httpRequester.patch(`/users/${userId}`, userData);
}

async function deleteUser(userId) {
  return await httpRequester.delete(`/users/${userId}`);
}

// === AUTH ===
async function register(signupData) {
  return await httpRequester.post("/users/register", signupData);
}

async function login(loginData) {
  return await httpRequester.post("/users/login", loginData);
}

// === SEARCHBAR ===

async function search(query) {
  return await httpRequester.get(`/search`, {params: { q: query }
  });
}
