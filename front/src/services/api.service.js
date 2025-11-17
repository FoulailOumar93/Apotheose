import { httpRequester } from "./httpRequester.js";

export const api = {
  getAllRecipes,
  createRecipe,
  deleteRecipe,
  updateRecipe,


  createMedia,
  deleteMedia,
  updateMedia,
  

  register,
  login,
};

async function getAllRecipes() {
  return await httpRequester.get("/lists/expanded");
}

async function createRecipe(list) {
  return await httpRequester.post("/lists", list);
}

async function deleteRecipe(listId) {
  return await httpRequester.delete(`/lists/${listId}`);
}

async function updateRecipe(listId, listData) {
  return await httpRequester.patch(`/lists/${listId}`, listData);
}

async function createMedia(card) {
  return await httpRequester.post(`/cards`, card);
}

async function deleteMedia(cardId) {
  return await httpRequester.delete(`/cards/${cardId}`);
}

async function updateMedia(cardId, cardData) {
  return await httpRequester.patch(`/cards/${cardId}`, cardData);
}

async function register(signupData) {
  return await httpRequester.post(`/auth/register`, signupData);
}

async function login(loginData) {
  return await httpRequester.post(`/auth/login`, loginData);
}


