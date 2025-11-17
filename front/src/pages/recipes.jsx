import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Link } from 'react-router-dom';
//services
import { api } from '../services/api.service';

const Recipe = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAllRecipes = async () => {
      try {
        const data = await api.getAllRecipes();
        setRecipes(data);
      } catch (error) {
        setError('Erreur lors de la récupération des recettes');
        console.error('Erreur lors de la récupération des recettes:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllRecipes();
  }, []);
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
        <h2 className="text-4xl font-bold text-orange-dark mb-6">Liste des recettes</h2>
        {loading && <p>Chargement...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {!loading && !error && (
          <ul className="space-y-4">
            {recipes.map((recipe) => (
              <li className="flex flex-row items-center" key={recipe.id}>
                {recipe.title}
                <Link
                  href={`/recipes/${recipe.id}`}
                  className="btn text-white bg-orange-dark hover:bg-orange-clear focus:ring-4"
                >
                  Voir
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
  </main>
      <Footer />
    </>
  );
}
export default Recipe;