import { useState, useEffect } from "react";
import { api } from "../services/api.service";
import EditMedia from "./editMedia";
import EditRecipe from "./editRecipe";

const IsNotValide = () => {
  const [showEditMedia, setShowEditMedia] = useState(false);
  const [showEditRecipe, setShowEditRecipe] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState(null);
  const [selectedRecipeId, setSelectedRecipeId] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [medias, setMedias] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNotValidData = async () => {
      try {
        setLoading(true);
        // Récupération des recettes non validées
        const recipesData = await api.getNotValidRecipes();
        setRecipes(recipesData);
        
        // Récupération des médias non validés
        const mediasData = await api.getNotValidMedias();
        setMedias(mediasData);

        // Récupération des ingrédients non validés
        const ingredientsData = await api.getNotValidIngredients();
        // console.log('Ingrédients recus:', ingredientsData)
        setIngredients(ingredientsData);
        
      } catch (error) {
        console.error(" Erreur lors de la récupération des données non validées :", error);
        setError("Erreur lors du chargement des données");
      } finally {
        setLoading(false);
      }
    };

    fetchNotValidData();
  }, []);

  const handleValidateRecipe = async (recipeId) => {
    try {
      await api.validateRecipe(recipeId);
      // Retirer la recette validée de la liste
      setRecipes(recipes.filter(recipe => recipe.id !== recipeId));

    } catch (error) {
      console.error("Erreur lors de la validation de la recette :", error);
      setError("Erreur lors de la validation");
    }
  };

  const handleValidateMedia = async (mediaId) => {
    try {
      await api.validateMedia(mediaId);
      // Retirer le média validé de la liste
      setMedias(medias.filter(media => media.id !== mediaId));
    } catch (error) {
      console.error("Erreur lors de la validation du média :", error);
      setError("Erreur lors de la validation");
    }
  };

    const handleValidateIngredient = async (ingredientId) => {
    try {
      await api.validateIngredient(ingredientId);
      // Retirer l'ingrédient validé de la liste
      setIngredients(ingredients.filter(ingredient => ingredient.id !== ingredientId));
    } catch (error) {
      console.error("Erreur lors de la validation de l'ingrédient :", error);
      setError("Erreur lors de la validation");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-4xl font-bold text-orange-dark mb-8">Éléments à valider</h1>
      
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Section Recettes */}
      <div className="w-full max-w-4xl mb-8">
        <h2 className="text-2xl font-semibold text-orange-dark mb-4">
          Recettes non validées ({recipes.length})
        </h2>
        {recipes.length === 0 ? (
          <p className="text-gray-600 italic">Aucune recette en attente de validation</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {recipes.map((recipe) => (
              <div key={recipe.id} className="p-4 bg-white rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-orange-dark mb-2">{recipe.title}</h3>
                <div className="mb-3 text-sm text-gray-600">
                  <p><strong>Catégorie:</strong> {recipe.category}</p>
                  <p><strong>Temps:</strong> {recipe.time} min</p>
                  <p><strong>Difficulté:</strong> {recipe.difficulty}/10</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleValidateRecipe(recipe.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    Valider
                  </button>
                  <button
                      onClick={() => {
                      setSelectedRecipeId(recipe.id);
                      setShowEditRecipe(true);
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
        <EditRecipe 
        open={showEditRecipe} 
        onClose={() => {
          setShowEditRecipe(false);
          setSelectedRecipeId(null);
        }} 
        recipeId={selectedRecipeId}
      />

      {/* Section Médias */}
      <div className="w-full max-w-4xl mb-8">
        <h2 className="text-2xl font-semibold text-orange-dark mb-4">
          Œuvres non validées ({medias.length})
        </h2>
        {medias.length === 0 ? (
          <p className="text-gray-600 italic">Aucune œuvre en attente de validation</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {medias.map((media) => (
              <div key={media.id} className="p-4 bg-white rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-orange-dark mb-2">{media.title}</h3>
                <div className="mb-3 text-sm text-gray-600">
                  <p><strong>Catégorie:</strong> {media.category}</p>
                  {media.release_date && (
                    <p><strong>Date de sortie:</strong> {new Date(media.release_date).toLocaleDateString()}</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleValidateMedia(media.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    Valider
                  </button>
                  <button
                    onClick={() => {
                      setSelectedMediaId(media.id);
                      setShowEditMedia(true);
                    }}
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <EditMedia 
        open={showEditMedia} 
        onClose={() => {
          setShowEditMedia(false);
          setSelectedMediaId(null);
        }} 
        mediaId={selectedMediaId}
      />
          
      {/* Section Ingrédients */}
      <div className="w-full max-w-4xl mb-8">
        <h2 className="text-2xl font-semibold text-orange-dark mb-4">
          Ingrédients non validés ({ingredients.length})
        </h2>
        {ingredients.length === 0 ? (
          <p className="text-gray-600 italic">Aucun ingrédient en attente de validation</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">

            {ingredients.map((ing) => (
              <div key={ing.id} className="p-4 bg-white rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-orange-dark mb-2">{ing.name}</h3>
                <div className="mb-3 text-sm text-gray-600">
                  <p><strong>Catégorie:</strong> {ing.culinary_profile}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleValidateIngredient(ing.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                  >
                    Valider
                  </button>
                  <button
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 text-sm"
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default IsNotValide;