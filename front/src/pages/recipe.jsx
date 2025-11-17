import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
//services
import { api } from '../services/api.service';

const Recipe = () => {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams(); // Récupère l'ID depuis l'URL

  useEffect(() => { 
    const fetchRecipe = async () => {
      try {
        const data = await api.getRecipeById(id);
        setRecipe(data);
      } catch (error) {
        setError('Erreur lors de la récupération de la recette');
        console.error('Erreur lors de la récupération de la recette:', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchRecipe();
    }
  }, [id]);
  
  return (
    <>
      <Navbar />
      <main className="flex-grow">
        <div className="container mx-auto px-4 py-8">
          {loading && (
            <div className="text-center py-8">
              <p className="text-orange-dark">Chargement de la recette...</p>
            </div>
          )}

          {error && (
            <div className="text-center py-8">
              <p className="text-red-500">{error}</p>
            </div>
          )}

          {recipe && (
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold text-orange-dark mb-6">{recipe.title}</h1>
              
              {recipe.img_url && (
                <img 
                  src={`${import.meta.env.VITE_API_BASE_URL}/img/${recipe.img_url}`} 
                  alt={recipe.title}
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-2xl font-semibold text-orange-dark mb-4">Informations</h2>
                  <p className="mb-2"><strong>Catégorie:</strong> {recipe.category}</p>
                  <p className="mb-2"><strong>Temps:</strong> {recipe.time} minutes</p>
                  <p className="mb-2"><strong>Difficulté:</strong> {recipe.difficulty}/10</p>
                </div>
                
                {recipe.medias && recipe.medias.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-semibold text-orange-dark mb-4">Vu dans</h2>
                    <ul>
                      {recipe.medias.map((media, index) => (
                        <li key={index} className="mb-1">🎬 {media.title}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h2 className="text-2xl font-semibold text-orange-dark mb-2">Ingrédients</h2>
                  <ul className="divide-y divide-gray-200 border rounded-md max-w-sm mx-auto px-2 py-2">
                    {recipe.ingredients.map((ing, index) => (
                      <li key={index} className="flex justify-between items-center px-4 py-2">
                        <span className="font-medium">{ing.name}</span>
                        <span>
                          {ing.Recipe_Has_Ingredient?.quantity}
                          {" "}
                          {ing.Recipe_Has_Ingredient?.unit}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h2 className="text-2xl font-semibold text-orange-dark mb-2">Instructions</h2>
                  <p className="whitespace-pre-line">{recipe.instructions}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
export default Recipe;