import { useState, useEffect } from "react";


import { api } from "../services/api.service";

const EditRecipe = ({ open, onClose, recipeId }) => {
  const [formData, setFormData] = useState({
    title: '',
    instructions: '',
    category: '',
    time: '',
    difficulty: 1,
    img_url: '',
    ingredients: [{ id: '', quantity: '', unit: '' }],
    medias: [],
    image: null
  });
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [error, setError] = useState('');
  const [ingredients, setIngredients] = useState([]);
  const [medias, setMedias] = useState([]);
  const [availableIngredientsCategories, setAvailableIngredientsCategories] = useState([]);

  const categories = [
    { value: 'entrée', label: 'Entrée' },
    { value: 'plat', label: 'Plat principal' },
    { value: 'dessert', label: 'Dessert' },
    { value: 'boisson', label: 'Boisson' }
  ];

  useEffect(() => {
    const fetchRecipeData = async () => {
      if (open && recipeId) {
        setLoadingData(true);
        setError('');
        try {
          const [recipeData, allIngredients, allMedias] = await Promise.all([
            api.getRecipeById(recipeId),
            api.getValidAndNotValidIngredients(),
            api.getAllMedias()
          ]);
          setIngredients(allIngredients);
          setMedias(allMedias);
          // Catégories d'ingrédients
          const ingredientsCategoriesList = [];
          allIngredients.forEach(ingredient => {
            if(!ingredientsCategoriesList.includes(ingredient.culinary_profile)){
              ingredientsCategoriesList.push(ingredient.culinary_profile);
            }
          });
          setAvailableIngredientsCategories(ingredientsCategoriesList);
          setFormData({
            title: recipeData.title || '',
            instructions: recipeData.instructions || '',
            category: recipeData.category || '',
            time: recipeData.time || '',
            difficulty: recipeData.difficulty || 1,
            img_url: recipeData.img_url || '',
            ingredients: recipeData.ingredients?.map(ing => ({
              id: ing.id,
              quantity: ing.Recipe_Has_Ingredient?.quantity || '',
              unit: ing.Recipe_Has_Ingredient?.unit || ''
            })) || [{ id: '', quantity: '', unit: '' }],
            medias: recipeData.medias?.map(m => m.id) || [],
            image: null
          });
        } catch (err) {
          setError('Erreur lors du chargement de la recette', err);
        } finally {
          setLoadingData(false);
        }
      }
    };
    fetchRecipeData();
  }, [open, recipeId]);

  useEffect(() => {
    if (!open) {
      setFormData({
        title: '',
        instructions: '',
        category: '',
        time: '',
        difficulty: 1,
        img_url: '',
        ingredients: [{ id: '', quantity: '', unit: '' }],
        medias: [],
        image: null
      });
      setError('');
    }
  }, [open]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (type === 'number') {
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
      setFormData({ ...formData, [name]: value });      
    }

  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      image: file
    }));
  };
  
  const handleIngredientChange = (index, field, value, type) => {
    const updated = [...formData.ingredients];
    if (type === 'number') {
      let numValue = parseFloat(value) || 1;
      if (field === 'quantity') numValue = Math.max(1, numValue); // minimum 1
      updated[index][field] = numValue;
    } else {
      updated[index][field] = value;
    }
    setFormData({ ...formData, ingredients: updated });
  }
  ;

  const handleMediaChange = (e) => {
    setFormData({ ...formData, medias: e.target.value ? [parseInt(e.target.value)] : [] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (recipeId) {
        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('instructions', formData.instructions);
        submitData.append('category', formData.category);
        submitData.append('time', formData.time);
        submitData.append('difficulty', formData.difficulty);
        submitData.append('ingredients', JSON.stringify(formData.ingredients));
        submitData.append('medias', JSON.stringify(formData.medias.map(id => ({ id }))));
        if (formData.image) {
          submitData.append('image_file', formData.image);
        }
        await api.updateRecipe(recipeId, submitData);
      }
      onClose();
    } catch (err) {
      let errorMessage = 'Erreur lors de la modification de la recette';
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
      <div className="bg-white p-4 rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-orange-dark">Modifier une recette</h2>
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
              <label className="block text-gray-700 font-medium mb-1">Instructions</label>
              <textarea
                name="instructions"
                value={formData.instructions}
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
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-medium mb-1">Difficulté</label>
              <input
                type="number"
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
              <label className="block text-sm font-medium text-gray-700 mb-1">Ingrédients *</label>
              {formData.ingredients.map((ing, index) => (
                <div key={index} className="flex flex-wrap gap-1 mb-2">
                  <select
                    value={ing.id}
                    className="p-2 w-40 border rounded"
                    required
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
                  {ing.is_new ? (
                    <input
                      className="w-40 p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
                      type="text"
                      placeholder="Nom"
                      required
                      value={ing.name || ""}
                      onChange={(e) => handleIngredientChange(index, 'name', e.target.value)}
                    />
                  ) : null}
                  {ing.is_new ? (
                    <select
                      className="w-20 p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
                      value={ing.culinary_profile}
                      onChange={(e) => handleIngredientChange(index, 'culinary_profile', e.target.value)}
                    >
                      <option value=''>Type</option>
                      {availableIngredientsCategories.map(ingredientCategory => 
                        <option key={ingredientCategory} value={ingredientCategory}>{ingredientCategory}</option>
                      )}
                    </select>
                  ) : null}
                  <input
                    type="number"
                    placeholder="Qté"
                    value={ing.quantity}
                    required
                    onChange={(e) => handleIngredientChange(index, 'quantity', parseFloat(e.target.value), e.target.type)}
                    className="w-20 p-2 border rounded"
                  />
                  <input
                    type="text"
                    placeholder="Unité"
                    value={ing.unit}
                    onChange={(e) => handleIngredientChange(index, 'unit', e.target.value)}
                    className="w-15 p-2 border rounded"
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
                  >–</button>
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
              >+ Ajouter un ingrédient</button>
            </div>
            {/* Média associé */}
            <div>
              <label htmlFor="medias" className="block text-sm font-medium text-gray-700 mb-1">Média associé (optionnel)</label>
              <select
                id="medias"
                name="medias"
                value={formData.medias[0] || ''}
                onChange={handleMediaChange}
                className="w-full p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
              >
                <option value="">Aucun média</option>
                {medias.map((media) => (
                  <option key={media.id} value={media.id}>{media.title} ({media.category})</option>
                ))}
              </select>
            </div>
            {/* Image */}
            <div>
              <label className="block text-gray-700 font-medium mb-1">Preview</label>
              {formData.img_url && (
                <img
                  className="w-full h-48 object-cover"
                  src={`${import.meta.env.VITE_API_BASE_URL}/img/${formData.img_url}`}
                />
              )}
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
  );
};

export default EditRecipe;
