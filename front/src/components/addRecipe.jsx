import { useState, useEffect } from 'react';
import { api } from '../services/api.service';

const AddRecipe = ({ open, onClose, onRecipeAdded }) => {
  const [formData, setFormData] = useState({
    title: '',
    ingredients: [{ id: '', quantity: '', unit: '' }],
    instructions: '',
    time: '',
    difficulty: 1,
    category: '',
    mediaId: '',
    image: null
  });
  const [medias, setMedias] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [availableIngredientsCategories, setAvailableIngredientsCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    { value: 'entrée', label: 'Entrée' },
    { value: 'plat', label: 'Plat principal' },
    { value: 'dessert', label: 'Dessert' },
    { value: 'boisson', label: 'Boisson' }
  ];


  // Charger la liste des médias et ingrédients au montage du composant
  useEffect(() => {
    const fetchData = async () => {
      console.log("open prop changed", open)
      try {
        const [allMedias, allIngredients] = await Promise.all([
          api.getAllMedias(),
          api.getAllIngredients()
        ]);
        setMedias(allMedias);
        setIngredients(allIngredients);
        const ingredientsCategoriesList = [];
        allIngredients.forEach(ingredient => {
          if(!ingredientsCategoriesList.includes(ingredient.culinary_profile)){
            ingredientsCategoriesList.push(ingredient.culinary_profile);
          }
        })
        console.log(ingredientsCategoriesList);
        setAvailableIngredientsCategories(ingredientsCategoriesList);
        console.log('Médias disponibles:', allMedias);
        console.log('Ingrédients disponibles:', allIngredients);
      } catch (err) {
        console.error('Erreur lors du chargement des données:', err);
      }
    };

    console.log("Fetching data...");
    fetchData();
      
  }, [open]);

  const handleChange = (e) => {
    const { name, value, type, files } = e.target;
    // Gérer les champs de type "file"
    if (type === 'file') {
      setFormData({
        ...formData,
        [name]: files[0]
      });

    } else if (type === 'number') {
      let numValue = Number(value);
      // s'assure que les champs numériques ne soient pas négatifs ou des strings
      if (name === 'difficulty') {
        numValue = Math.max(1, Math.min(10, numValue)); // clamp 1-10
      } else if (name === 'time') {
        numValue = Math.max(1, numValue); // min 1
      }
      setFormData({
        ...formData,
        [name]: numValue,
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
      console.log('Données du formulaire:', formData);
      
      // Vérifier si l'utilisateur est connecté
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Vous devez être connecté pour ajouter une recette.');
        return;
      }
      
      // Préparer les données au format attendu par le backend
      let submitData = new FormData();
      submitData.append('title', formData.title);
      submitData.append('instructions', formData.instructions);
      submitData.append('time', parseInt(formData.time));
      submitData.append('difficulty', parseInt(formData.difficulty));
      submitData.append('category', formData.category);
      // Pour FormData, les tableaux doivent être stringifiés
      submitData.append('ingredients', JSON.stringify(formData.ingredients));
      if (formData.mediaId) {
        submitData.append('medias', JSON.stringify([{ id: parseInt(formData.mediaId) }]));
      } else {
        submitData.append('medias', JSON.stringify([]));
      }

      if (formData.image) {
        submitData.append('image_file', formData.image); // Le fichier image avec le bon nom
      }

      console.log('Données préparées pour le backend:', submitData);

      const response = await api.createRecipe(submitData);
      console.log('Réponse reçue:', response);
      
      // Informer le composant parent qu'une recette a été ajoutée
      if (onRecipeAdded) {
        onRecipeAdded(response);
      }
      
      // Réinitialiser le formulaire et fermer la modal
      setFormData({
        title: '',
        ingredients: [{ id: '', quantity: '', unit: '' }],
        instructions: '',
        time: '',
        difficulty: 1,
        category: '',
        mediaId: '',
        image: null
      });
      onClose();
      
    } catch (err) {
      console.error('Erreur détaillée:', err);
      setError('Erreur lors de l\'ajout de la recette: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-orange-dark">Ajouter une recette</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          
          {/* Titre de la recette */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Titre de la recette *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            />
          </div>

          {/* Catégorie */}
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
              Catégorie *
            </label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            >
              <option value="">Sélectionnez une catégorie</option>
              {categories.map((cat) => (
                <option key={cat.value} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          {/* Temps de préparation */}
          <div>
            <label htmlFor="time" className="block text-sm font-medium text-gray-700 mb-1">
              Temps de préparation (en minutes) *
            </label>
            <input
              type="number"
              id="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
              min="1"
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            />
          </div>

          {/* Difficulté */}
          <div>
            <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-1">
              Difficulté (1-10) *
            </label>
            <input
              type="number"
              id="difficulty"
              name="difficulty"
              value={formData.difficulty}
              onChange={handleChange}
              required
              min="1"
              max="10"
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            />
          </div>

          {/* Ingrédients */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ingrédients *
            </label>

            {formData.ingredients.map((ing, index) => (
              <div key={index} className="flex flex-wrap gap-1 mb-2">
                {/* Dropdown for ingredient ID */}
                <select
                  value={ing.id}
                  className="p-2 w-40 border rounded"
                  required
                  placeholder="Choisissez un ingrédient"
                  onChange={(e) => {

                    const updated = [...formData.ingredients];

                    if (e.target.value === "autre") {
                      updated[index].is_new = true;
                      updated[index].id = 'autre';
                      updated[index].name = '';
                      updated[index].culinary_profile = '';
                    } else if (e.target.value === '') {
                      updated[index] = { id: '', quantity: '', unit: '' };
                    } else {
                      updated[index].is_new = false;
                      updated[index].id = parseInt(e.target.value);
                    }
                    setFormData({ ...formData, ingredients: updated });
                  }}
                >
                  <option value=''>Choisissez un ingrédient</option>
                  <option value="autre">AUTRE</option>
 
                  {/* On affiche les ingrédients existants groupés et triés par culinary_profile */}
                  {availableIngredientsCategories.map((category) => (
                    <optgroup key={category} label={category}>
                      {ingredients
                        .filter((i) => i.culinary_profile === category)
                        .map((i) => (
                          <option key={i.id} value={i.id}>
                            {i.name}
                          </option>
                        ))}
                    </optgroup>
                  ))}
                </select>

                {
                  /* New Ingredient Name */
                  ing.is_new ? 
                    <input
                      className="w-40 p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
                      type="text"
                      placeholder="Nom"
                      required
                      value={ing.name || ""}
                      onChange={(e) => {
                        const updated = [...formData.ingredients];
                        updated[index].name = e.target.value;
                        setFormData({ ...formData, ingredients: updated });
                      }}
                    />
                    :
                    null       
                }
                
                {
                  /* New Ingredient Culinary Profile */
                  ing.is_new ? 
                    <select
                      className="w-20 p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
                      value={ing.culinary_profile}
                      placeholder="Choisissez une catégorie"
                      onChange={(e) => {
                        const updated = [...formData.ingredients];
                        updated[index].culinary_profile = e.target.value;
                        setFormData({ ...formData, ingredients: updated });
                      }}
                    >
                      <option value=''>Type</option>
                      {availableIngredientsCategories.map(ingredientCategory => 
                        <option key={ingredientCategory} value={ingredientCategory}>{ingredientCategory}</option>
                      )}
                    </select>
                    :
                    null       
                }

                {/* Quantity */}
                <input
                  type="number"
                  placeholder="Qté"
                  value={ing.quantity}
                  required
                  onChange={(e) => {
                    const updated = [...formData.ingredients];
                    updated[index].quantity = parseFloat(e.target.value);
                    setFormData({ ...formData, ingredients: updated });
                  }}
                  className="w-20 p-2 border rounded"
                />

                {/* Unit */}
                <input
                  type="text"
                  placeholder="Unité"
                  value={ing.unit}
                  onChange={(e) => {
                    const updated = [...formData.ingredients];
                    updated[index].unit = e.target.value;
                    setFormData({ ...formData, ingredients: updated });
                  }}
                  className="w-24 p-2 border rounded"
                />


                <button
                  type="button"
                  onClick={() => {
                    setFormData({
                      ...formData,
                      ingredients: formData.ingredients.filter((_, i) => i !== index),
                    });
                  }}
                  className="px-2 py-1 bg-red-500 text-white rounded"
                >
                  –
                </button>

                
              </div>
            ))}

            <button
              type="button"
              onClick={() =>
                setFormData({
                  ...formData,
                  ingredients: [...formData.ingredients, { id: "", quantity: "", unit: "" }],
                })
              }
              className="mt-2 px-3 py-1 bg-green-500 text-white rounded"
            >
              + Ajouter un ingrédient
            </button>
          </div>

          {/* Instructions */}
          <div>
            <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-1">
              Instructions *
            </label>
            <textarea
              id="instructions"
              name="instructions"
              value={formData.instructions}
              onChange={handleChange}
              required
              rows="6"
              placeholder="Décrivez les étapes de préparation"
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            />
          </div>

          {/* Média associé */}
          <div>
            <label htmlFor="mediaId" className="block text-sm font-medium text-gray-700 mb-1">
              Média associé (optionnel)
            </label>
            <select
              id="mediaId"
              name="mediaId"
              value={formData.mediaId}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            >
              <option value="">Aucun média</option>
              {medias.map((media) => (
                <option key={media.id} value={media.id}>
                  {media.title} ({media.category})
                </option>
              ))}
            </select>
          </div>

          {/* Image */}
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700 mb-1">
              Photo de la recette
            </label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
            />
          </div>
          
          {/* Boutons */}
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
              {loading ? 'Ajout en cours...' : 'Ajouter la recette'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddRecipe;