import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { api } from '../services/api.service';

const Media = () => {
  const [media, setMedia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();

  useEffect(() => {
    const fetchMedia = async () => {
      try {
        const data = await api.getMediaById(id);
        setMedia(data);
      } catch (error) {
        setError('Error fetching media:', error);
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchMedia();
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

          {media && (
            <div className="max-w-4xl mx-auto">
              <h1 className="text-4xl font-bold text-orange-dark mb-6">{media.title}</h1>

              {media.img_url && (
                <img
                  src={`${import.meta.env.VITE_API_BASE_URL}/img/${media.img_url}`}
                  alt={media.title}
                  className="w-full h-64 object-cover rounded-lg mb-6"
                />
              )}
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h2 className="text-2xl font-semibold text-orange-dark mb-4">Informations</h2>
                  <p className="mb-2"><strong>Catégorie:</strong> {media.category}</p>
                  <p className="mb-2"><strong>Description:</strong> {media.description}</p>
                </div>

                {media.medias && media.medias.length > 0 && (
                  <div>
                    <h2 className="text-2xl font-semibold text-orange-dark mb-4">Vu dans</h2>
                    <ul>
                      {media.medias.map((media, index) => (
                        <li key={index} className="mb-1">🎬 {media.title}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
export default Media;