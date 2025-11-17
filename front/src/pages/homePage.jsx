import { useState, useEffect } from 'react';
// components
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Footer from '../components/Footer';
import Searchbar from '../components/Searchbar';
import Results from '../components/Results';
// icons
import { PiChefHatLight } from "react-icons/pi";
import { CiClock1 } from "react-icons/ci";
// services
import { api } from '../services/api.service';
import { Link } from 'react-router-dom';

const HomePage = () => {

  const [recipes, setRecipes] = useState([]);
  const [medias, setMedias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchLatestRecipes = async () => {
      try {
        const allRecipes = await api.getAllRecipes();
        // Prendre les 5 dernières recettes
        const latestRecipes = allRecipes.slice(-5).reverse();
        setRecipes(latestRecipes);
      } catch (err) {
        setError('Erreur lors du chargement des recettes');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    const fetchLatestMedias = async () => {
      try {
        const allMedias = await api.getAllMedias();
        // Prendre les 5 dernières oeuvres
        const latestMedias = allMedias.slice(-5).reverse();
        setMedias(latestMedias);
      } catch (err) {
        setError('Erreur lors du chargement des oeuvres');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchLatestRecipes();
    fetchLatestMedias();
  }, []);

  return (
    <>
      <Navbar />
      <div className="main-content">
        <main className="mb-5">
          <Hero />
          <Searchbar onSearch={setSearchQuery} />
          {searchQuery && <Results query={searchQuery} />}
          {/* Section des dernières recettes */}
          <section className="container mx-auto px-4 py-12">
            <h2 className="text-3xl font-bold text-orange-dark mb-8 text-center">
              Dernières recettes ajoutées
            </h2>
            {loading && (
              <div className="text-center py-8">
                <p className="text-orange-dark">Chargement des recettes...</p>
              </div>
            )}
            {error && (
              <div className="text-center py-8">
                <p className="text-red-500">{error}</p>
              </div>
            )}
            {!loading && !error && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 w-full">
                {recipes.map((recipe) => (
                  <Link 
                    key={recipe.id} 
                    to={`/recipes/${recipe.id}`} 
                    className="card !bg-amber-50 !border-orange-clear shadow-lg hover:shadow-xl transition-shadow duration-300 p-5"
                  >
                    <img 
                      src={`${import.meta.env.VITE_API_BASE_URL}/img/${recipe.img_url}`} 
                      alt={recipe.title}
                      className="w-full h-48 object-cover"
                    />
                    <h5 className="card-title text-orange-dark mb-2">
                      {recipe.title}
                    </h5>
                    <p className="flex flew-row justify-between font-normal text-gray-700 dark:text-gray-400 mb-2">
                      <span className="flex flew-row"><CiClock1 /> {recipe.time} min</span>
                      <span>|</span>
                      <span className="flex flew-row"><PiChefHatLight />{recipe.difficulty}/10</span>
                    </p>
                    <p className="font-normal capitalize text-gray-700 dark:text-gray-400">
                      {(recipe.category)}
                    </p>
                  </Link>
                ))}
              </div>
            )}

            {!loading && !error && recipes.length === 0 && (
              <div className="text-center py-8">
                <p className="text-orange-dark">Aucune recette trouvée.</p>
              </div>
            )}
          </section>
          {/* Fin section des dernières recettes */}
          {/* Section des dernières oeuvres */}
          <section className="container mx-auto px-4 py-12">
            <h2 className="text-3xl font-bold text-orange-dark mb-8 text-center">
              Dernières oeuvres ajoutées
            </h2>
            {loading && (
              <div className="text-center py-8">
                <p className="text-orange-dark">Chargement des oeuvres...</p>
              </div>
            )}
            {error && (
              <div className="text-center py-8">
                <p className="text-red-500">{error}</p>
              </div>
            )}
            {!loading && !error && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 w-full">
                {medias.map((media) => (
                  <Link
                    key={media.id}
                    to={`/medias/${media.id}`}
                    className="card w-full !bg-amber-50 !border-orange-clear shadow-lg hover:shadow-xl transition-shadow duration-300 p-5"
                  >
                    <img
                      src={`${import.meta.env.VITE_API_BASE_URL}/img/${media.img_url}`}
                      alt={media.title}
                      className="w-full h-48 object-cover"
                    />
                    <h5 className="text-xl font-bold tracking-tight text-orange-dark mb-2">
                      {media.title}
                    </h5>
                    <p className="font-normal capitalize text-gray-700 dark:text-gray-400">
                      {(media.category)}
                    </p>
                  </Link>
                ))}
              </div>
            )}
            {!loading && !error && medias.length === 0 && (
              <div className="text-center py-8">
                <p className="text-orange-dark">Aucune oeuvre trouvée.</p>
              </div>
            )}
          </section>
          {/* Fin section des dernières oeuvres */}
        </main>
      </div>
      <Footer />
    </>
  )
}
export default HomePage;

