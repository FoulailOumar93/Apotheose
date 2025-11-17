import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import Card from '../components/Card';
//services
import { api } from '../services/api.service';

const Recipe = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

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
  
  const handleCardClick = (id) => {
    console.log(`id de la recette cliqué ${id}`);
    navigate(`/recipe/${id}`);
  }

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
        <h2 className="text-4xl font-bold text-orange-dark mb-6 text-center">Liste des recettes</h2>
        
        {/* composant Card! */}
        <Card 
        items={recipes} 
        type="recipes"
        onCardClick={(id) => handleCardClick(id, 'recipes')} 
        />
        {loading && <p>Chargement...</p>}
        {error && <p className="text-red-500">{error}</p>}
      </div>
    </main>
      <Footer />
    </>
  );
}
export default Recipe;