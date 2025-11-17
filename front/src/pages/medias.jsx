import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useNavigate } from 'react-router-dom';
import  Card  from '../components/Card';
//services
import { api } from '../services/api.service';

const Media = () => {
  const [medias, setMedia] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAllMedia = async () => {
      try {
        const data = await api.getAllMedias();
        setMedia(data);
      } catch (error) {
        setError('Erreur lors de la récupération des médias');
        console.error('Erreur lors de la récupération des médias:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllMedia();
  }, []);
  
  const handleCardClick = (id) => {
    console.log(`id du média cliqué, ${id}`);
    navigate(`/medias/${id}`);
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
        <h2 className="text-4xl font-bold text-orange-dark mb-6 text-center">Liste des oeuvres</h2>
        
        {/* composant Card! */} 
        <Card 
          items={medias} 
          type="medias"
          onCardClick={(id) => handleCardClick(id, 'medias')}
        />       
        {loading && <p>Chargement...</p>}
        {error && <p className="text-red-500">{error}</p>}
        </div>
      </main>
      <Footer />
    </>
  );
}
export default Media;