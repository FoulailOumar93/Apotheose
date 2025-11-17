import { useState, useEffect } from "react";
import { api } from "../services/api.service";

const EditMedia = ({ open, onClose, mediaId }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    release_date: '',
    img_url: ''
  });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { value: 'film', label: 'Film' },
    { value: 'série', label: 'Série' },
    { value: 'manga', label: 'Manga' }
  ];

  // Récupérer les données du média quand le modal s'ouvre
  useEffect(() => {
    const fetchMediaData = async () => {
      if (open && mediaId) {
        setLoadingData(true);
        setError('');
        try {
          const mediaData = await api.getMediaById(mediaId);
          setFormData({
            title: mediaData.title || '',
            description: mediaData.description || '',
            category: mediaData.category || '',
            release_date: mediaData.release_date ? mediaData.release_date.split('T')[0] : '',
            img_url: mediaData.img_url || ''
          });
        } catch (err) {
          console.error('Erreur lors de la récupération du média:', err);
          setError('Erreur lors du chargement des données du média');
        } finally {
          setLoadingData(false);
        }
      }
    };

    fetchMediaData();
  }, [open, mediaId]);

  // Réinitialiser le formulaire quand le modal se ferme
  useEffect(() => {
    if (!open) {
      setFormData({
        title: '',
        description: '',
        category: '',
        release_date: '',
        img_url: '',
      });
      setError('');
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    // Gérer le changement de fichier si nécessaire
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      image: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      if (mediaId) {
        // Créer FormData pour l'envoi
        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('description', formData.description);
        submitData.append('category', formData.category);
        
        // Ajouter la date seulement si elle existe
        if (formData.release_date) {
          submitData.append('release_date', formData.release_date);
        }
        
        // Ajouter le fichier image si sélectionné
        const fileInput = document.querySelector('input[name="image"]');
        if (fileInput && fileInput.files[0]) {
          submitData.append('image_file', fileInput.files[0]);
        }
        
        await api.updateMedia(mediaId, submitData);
        console.log('Média modifié avec succès');
      }
      onClose();
    } catch (err) {
      console.error('Erreur lors de la modification:', err);
      
      // Essayer d'extraire plus de détails de l'erreur
      let errorMessage = 'Erreur lors de la modification du média';
      
      if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;
  
  return (
    <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-orange-dark">Modifier une oeuvre</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>
        
        {loadingData && (
          <div className="text-center py-4">
            <p className="text-orange-dark">Chargement des données...</p>
          </div>
        )}
        {!loadingData && (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="text-red-500 bg-red-100 p-3 rounded">{error}</div>
            )}
            <div>
              <label className="block text-gray-700 font-medium mb-1">Titre</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
                rows="4"
              ></textarea>
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Catégorie</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              >
                <option value="">Sélectionner une catégorie</option>
                {categories.map((cat) => (
                  <option key={cat.value} value={cat.value}>{cat.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Temps de préparation</label>
              <input
                type="number"
                id="time"
                name="time"
                min="1"
                value={formData.time}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Difficulté</label>
              <input
                type="number"
                id="time"
                name="time"
                min="1"
                max="10"
                value={formData.time}
                onChange={handleChange}
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Preview</label>
              <img
              className="w-full h-48 object-cover"
              src={`${import.meta.env.VITE_API_BASE_URL}/img/${formData.img_url}`}
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Image</label>
              <input
                type="file"
                name="image"
                onChange={handleFileChange}
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              />
            </div>
            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
              >Annuler</button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-orange-dark text-white rounded hover:bg-orange-clear disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Modification...' : 'Modifier'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
};
export default EditMedia;