import { useState, useEffect } from "react";
import { useNavigate } from 'react-router-dom';
// components
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AddRecipe from '../components/addRecipe';
import AddMedia from "../components/addMedia";
import IsNotValide from "../components/isNotValide";
// services

const MemberPage = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [showAddRecipe, setShowAddRecipe] = useState(false);
  const [showAddMedia, setShowAddMedia] = useState(false);

  useEffect(() => {
    // Vérifier si l'utilisateur est connecté
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      // Rediriger vers l'accueil si pas connecté
      navigate('/');
      return;
    }

    setUser(JSON.parse(userData));
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/');
  };

  const handleRecipeAdded = (newRecipe) => {
    // Optionnel : traiter la nouvelle recette ajoutée
    console.log('Nouvelle recette ajoutée:', newRecipe);
    // Vous pouvez afficher un message de succès ici
  };

  if (!user) {
    return <div className="flex justify-center items-center min-h-screen">Chargement...</div>;
  }

  return (
    <>
      <Navbar />
      <div className="main-content">
        <main>
          <div className="container mx-auto px-4 py-8">
          <h2 className="text-4xl font-bold text-orange-dark mb-6">
            Bienvenue, {user.username} !
          </h2>
          
          <div className="max-w-2xl mx-auto">
            <div className="bg-white p-6 rounded-lg shadow-lg mb-6">
              <h3 className="text-xl font-semibold text-orange-dark mb-4">Informations du compte</h3>
              <div className="space-y-2">
                <p><span className="font-medium">Nom d'utilisateur :</span> {user.username}</p>
                <p><span className="font-medium">Rôle :</span> {user.role}</p>
                <p><span className="font-medium">Membre depuis :</span> {new Date(user.created_at).toLocaleDateString()}</p>
              </div>
            </div>
            {/* Espace membre */}
            <div className="bg-amber-50 p-6 rounded-lg shadow-lg mb-6">
              <h3 className="text-xl font-semibold text-orange-dark mb-4">Espace membre</h3>
              <p className="text-gray-700 mb-4">
                Bienvenue dans votre espace membre. Ici, vous pouvez gérer vos recettes, vos médias et vos informations personnelles.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <a href="/recipes" className="block text-white bg-orange-clear text-center py-3 rounded hover:bg-orange-dark hover:text-white transition-colors">
                  Mes recettes
                </a>
                <a href="/medias" className="block text-white bg-orange-clear text-center py-3 rounded hover:bg-orange-dark hover:text-white transition-colors">
                  Mes médias
                </a>
              </div>
            </div>
            {/* Actions membres */}
            <div className="text-center">
              <button 
                className="btn bg-orange-clear text-white hover:bg-orange-dark mx-2"
                onClick={() => setShowAddRecipe(true)}
              >
                Ajouter une recette
              </button>
              <button 
              className="btn bg-orange-clear text-white hover:bg-orange-dark mx-2"
              onClick={() => setShowAddMedia(true)}
              >Ajouter un média</button>
              <button
                onClick={handleLogout}
                className="bg-orange-dark text-white px-6 py-2 rounded hover:bg-orange-clear transition-colors"
              >
                Se déconnecter
              </button>
            </div>

          </div>
        {user.role === 'admin' && <IsNotValide />}
        </div>
        </main>
      </div>
      <Footer />
      <AddRecipe 
        open={showAddRecipe} 
        onClose={() => setShowAddRecipe(false)} 
        onRecipeAdded={handleRecipeAdded} 
      />
      <AddMedia
        open={showAddMedia}
        onClose={() => setShowAddMedia(false)}
      />
    </>
  );
};
export default MemberPage;