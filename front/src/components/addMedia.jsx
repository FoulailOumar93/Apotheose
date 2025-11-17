import { useState } from "react";
import { api } from "../services/api.service";

const AddMedia = ({ open, onClose, onMediaAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    image: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const categories = [
    { value: 'film', label: 'Film' },
    { value: 'série', label: 'Série' },
    { value: 'manga', label: 'Manga' }
  ];

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    if (type === 'file') {
      setFormData({
        ...formData,
        [name]: files[0] // Prendre le premier fichier sélectionné
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Vérifier si l'utilisateur est connecté
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Vous devez être connecté pour ajouter une oeuvre.');
        return;
      }

      let submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('category', formData.category);

      if (formData.image) {
        submitData.append('image_file', formData.image); // Le fichier image avec le bon nom
      }

      const response = await api.createMedia(submitData);

      if (onMediaAdded) {
        onMediaAdded(response);
      }

      // Réinitialiser le formulaire
      setFormData({
        title: '',
        description: '',
        category: '',
        image: null
      });
      onClose();
    } catch (err) {
      setError('Erreur lors de l\'ajout de l\'oeuvre. Veuillez réessayer.');
      console.error('Erreur lors de l\'ajout de l\'oeuvre:', err);
    } finally {
      setLoading(false);
    }
  };
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-orange-dark">Ajouter une oeuvre</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="text-red-500">{error}</div>
          )}
          <div>
            <label className="block text-gray-700">Titre</label>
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
            <label className="block text-gray-700">Description</label>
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
            <label className="block text-gray-700">Catégorie</label>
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
            <label className="block text-gray-700">Image (optionnel)</label>
            <input
              type="file"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            />
          </div>
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-orange-dark text-white rounded hover:bg-orange-clear disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Ajout en cours...' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddMedia;
