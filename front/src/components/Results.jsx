import { useState, useEffect } from 'react';
import { api } from "../services/api.service";
// useState stock une valeur et la met à jour dans mon composant 
// useEffect fais quelque chose quand le composant s'affiche ou quand une valeur change

const Results = ({ query }) => {
  const [results, setResults] = useState([]); // resultat de la recherche 
  const [loading, setLoading] = useState(false); // état de chargement
  const [error, setError] = useState(null); // état d'erreur

  useEffect(() => {
    const fetchResults = async () => {
      if (!query || !query.trim()) { // si la query est vide, ne pas faire de requête
        setResults([]); // vider les résultats
        setError(null); // reset des erreurs
        return;       
      }

      setLoading(true); // début du chargement
      setError(null); // reset de l'erreur avant la nouvelle recherche

      try {
        const response = await api.search(query); // appel à l'API avec la query
        setResults(response.results); // stocker les résultats
      } catch (err) {
        console.error('Erreur lors de la recherche:', err); // console log des erreurs
        setError('Erreur lors de la recherche. Veuillez reessayer.'); // message d'erreur
        setResults([]); // vider les resultats en cas des erreurs
      } finally {
        setLoading(false); // fin du chargement
      }
    };

    fetchResults(); // appeler la fonction de recherche
  }, [query]); // elle se déclenche à chaque changement de query
	
  return (
    <ul>
      {loading && <li>Chargement...</li>} 
      {error && <li style={{ color: 'red' }}>{error}</li>} 
      {!loading && !error && results.length === 0 && query && query.trim() !== '' && (
        <li>Aucun résultat trouvé pour "{query}"</li>
      )}
      {results.map((result) => (
        <li key={result.id}>{result.title}</li> // afficher les résultats
      ))}
    </ul>
  );
};

	
	export default Results;