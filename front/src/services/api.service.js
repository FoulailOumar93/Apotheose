import { httpRequester } from "./httpRequester.js";

export const api = {
  // Recipes endpoints
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  getNotValidRecipes,
  validateRecipe,

  // Medias endpoints
  getAllMedias,
  getMediaById,
  createMedia,
  updateMedia,
  deleteMedia,
  getNotValidMedias,
  validateMedia,

  // Ingredients endpoints
  getAllIngredients,
  getIngredientById,
  createIngredient,
  updateIngredient,
  deleteIngredient,
  getNotValidIngredients,
  getValidAndNotValidIngredients,
  validateIngredient,

  // Users endpoints
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  deleteMe,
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
  if (recipeData instanceof FormData) {
    return await httpRequester.patchFormData(`/recipes/${recipeId}`, recipeData);
  }
  return await httpRequester.patch(`/recipes/${recipeId}`, recipeData);
}

async function deleteRecipe(recipeId) {
  return await httpRequester.delete(`/recipes/${recipeId}`);
}

async function getNotValidRecipes() {
  return await httpRequester.get("/recipes?q=invalid");
}

async function validateRecipe(recipeId) {
  return await httpRequester.patch(`/recipes/${recipeId}`, { is_validated: true });
}

// === MEDIAS ===
async function getAllMedias() {
  return await httpRequester.get("/medias");
}

async function getMediaById(mediaId) {
  return await httpRequester.get(`/medias/${mediaId}`);
}

async function createMedia(mediaData) {
  // Si c'est un FormData (pour upload de fichiers), utiliser une méthode spéciale
  if (mediaData instanceof FormData) {
    return await httpRequester.postFormData("/medias", mediaData);
  }
  return await httpRequester.post("/medias", mediaData);
}

async function updateMedia(mediaId, mediaData) {
  // Vérifier si les données sont FormData (pour les uploads d'images)
  if (mediaData instanceof FormData) {
    return await httpRequester.patchFormData(`/medias/${mediaId}`, mediaData);
  } else {
    return await httpRequester.patch(`/medias/${mediaId}`, mediaData);
  }
}

async function deleteMedia(mediaId) {
  return await httpRequester.delete(`/medias/${mediaId}`);
}

async function getNotValidMedias() {
  return await httpRequester.get("/medias?q=invalid");
}

async function validateMedia(mediaId) {
  return await httpRequester.patch(`/medias/${mediaId}`, { is_validated: true });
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

async function getNotValidIngredients() {
  return await httpRequester.get("/ingredients?q=invalid");
}

async function getValidAndNotValidIngredients() {
  return await httpRequester.get("/ingredients?q=all");
}

async function validateIngredient(ingredientId) {
  return await httpRequester.patch(`/ingredients/${ingredientId}`, { is_validated: true });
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

async function deleteMe() {
  return await httpRequester.delete(`/users/me`);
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
  return await httpRequester.get(`/search?q=${encodeURIComponent(query)}`);
}
