import { useState } from 'react';

const Searchbar = ({ onSearch }) => {
  const [query, setQuery] = useState(""); // query -> valeur du champ utilisateur , setQuery mets à jour la valeur

  const handleSearch = async (e) => {
    e.preventDefault(); // pas de rechargement de page pendant la soumission du formulaire

    if (!query.trim()) {  // trim c'est pour filtrer si qqch de non vide a été tapé
      alert("Veuillez entrer un terme de recherche.");
      return;
    }

    // Passer la query au composant parent
    if (onSearch) {
      onSearch(query);
    }

    try {
      console.log(' Recherche lancée pour:', query);
      console.log(' URL de base API:', import.meta.env.VITE_API_BASE_URL);
    } catch (error) {
      console.error(" Erreur lors de la recherche :", error);
    }
  };

  return (
    <> {/* Fragment nécessaire pour encapsuler plusieurs éléments sans div supplémentaire */}

      {/* handleSearch est le gestionnaire de soumission */}
      <form onSubmit={handleSearch} className="flex w-full justify-center p-4"> 
        <input
          id="search-input"
          value={query} // champ pour React
          type="text"
          onChange={(e) => setQuery(e.target.value)} // onChange met à jour query chaque fois que l'utilisateur tape quelque chose
          placeholder="Rechercher une recette ou une oeuvre..."
          className="w-full max-w-2xl rounded-full border border-gray-300 p-2 focus:border-orange-dark focus:outline-none"
        />
        <button 
          type="submit" // bouton qui déclenche le handleSearch
          className="btn bg-orange-clear text-white hover:bg-orange-dark mx-2"
        >
          Rechercher
        </button>
      </form>
    </>
  );
};

export default Searchbar;
