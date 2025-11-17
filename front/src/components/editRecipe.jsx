import { useState, useEffect } from "react";
import { api } from "../services/api.service";

const EditRecipe = ({ open, onClose, recipeId }) => {
  const [formData, setFormData] = useState({
    title: '',
    ingredients: [{ 
        id: '',
        name: '',
        quantity: '', 
        unit: '',
     }],
    instructions: '',
    time: '',
    difficulty: 1,
    category: '',
    mediaId: '',
    img_url: ''
  });
  const [medias, setMedias] = useState([]);
  const [ingredients, setIngredients] = useState([]);
  const [availableIngredientsCategories, setAvailableIngredientsCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(false);

    const categories = [
    { value: 'entrée', label: 'Entrée' },
    { value: 'plat', label: 'Plat principal' },
    { value: 'dessert', label: 'Dessert' },
    { value: 'boisson', label: 'Boisson' }
    ];


    // Récupérer les données de la recette quand le modal s'ouvre
  useEffect(() => {
    const fetchRecipeData = async () => {
      if (open && recipeId) {
        setLoadingData(true);
        setError('');
        try {
            const [ allMedias, allIngredients, recipeData ] = await Promise.all([
                api.getAllMedias(),
                api.getAllIngredients(),
                api.getRecipeById(recipeId),
        ]);

        console.log(recipeData);
        
        setMedias(allMedias);
        setIngredients(allIngredients);

        const ingredientsCategoriesList = [];
        allIngredients.forEach(ingredient => {
          if(!ingredientsCategoriesList.includes(ingredient.culinary_profile)){
            ingredientsCategoriesList.push(ingredient.culinary_profile);
          }
        })
        setAvailableIngredientsCategories(ingredientsCategoriesList);

          setFormData({
            title: recipeData.title || '',
            instructions: recipeData.instructions || '',
            category: recipeData.category || '',
            img_url: recipeData.img_url || '',
            time: recipeData.time,
            difficulty: recipeData.difficulty,
            ingredients: recipeData.ingredients.map((ing) => ({
                id: ing.id,
                name: ing.name,
                culinary_profile: ing.culinary_profile,
                quantity: ing.Recipe_Has_Ingredient?.quantity || '',
                unit: ing.Recipe_Has_Ingredient?.unit || '',
                is_new: false,
            })),
            mediaId: recipeData.medias[0].id,
          });
        } catch (err) {
          console.error('Erreur lors de la récupération de la recette:', err);
          setError('Erreur lors du chargement des données de la recette');
        } finally {
          setLoadingData(false);
        }
      }
    };

    fetchRecipeData();
  }, [open, recipeId]);

    // Réinitialiser le formulaire quand le modal se ferme
  useEffect(() => {
    if (!open) {
      setFormData({
        title: '',
        ingredients: [{ 
        id: '', 
        quantity: '', 
        unit: '',
    }],
        instructions: '',
        time: '',
        difficulty: 1,
        category: '',
        medias: [{id: ''}],
        img_url: ''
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
      if (recipeId) {
        // Créer FormData pour l'envoi
        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('instructions', formData.instructions);
        submitData.append('time', parseInt(formData.time));
        submitData.append('difficulty', parseInt(formData.difficulty));
        submitData.append('category', formData.category);
        // Pour FormData, les tableaux doivent être stringifiés
        submitData.append('ingredients', JSON.stringify(formData.ingredients));
        submitData.append('medias', JSON.stringify([{ id: parseInt(formData.mediaId) }]));
        
        // Ajouter le fichier image si sélectionné
        const fileInput = document.querySelector('input[name="image"]');
        if (fileInput && fileInput.files[0]) {
          submitData.append('image_file', fileInput.files[0]);
        }
        
        await api.updateRecipe(recipeId, submitData);
        console.log('Recette modifiée avec succès');
      }
      onClose();
    } catch (err) {
      console.error('Erreur lors de la modification:', err);
      
      // Essayer d'extraire plus de détails de l'erreur
      let errorMessage = 'Erreur lors de la modification de la recette.';
      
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
      <div className="bg-white p-6 rounded-lg shadow-xl w-max-md max-md mx-4">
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Ingrédients</label>
            {formData.ingredients.map((ing, index) => (
                <div key={index} className="flex gap-2 mb-2">
                {/* Dropdown for ingredient ID */}
                <select
                    value={ing.id}
                    className="w-50 p-2 border rounded"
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

                    {ingredients.map((i) => (
                    <option key={i.id} value={i.id}>{i.name}</option>
                    ))}
                </select>

                                {
                    /* New Ingredient Name */
                    ing.is_new ? 
                <input
                className="w-50 p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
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
                    className="w-50 p-2 border border-gray-300 rounded focus:border-orange-dark focus:outline-none"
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

export default EditRecipe;