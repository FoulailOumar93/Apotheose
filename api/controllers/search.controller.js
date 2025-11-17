import { cast,col, where, Op } from 'sequelize';
import { Recipe, Media } from '../models/index.js';
import { httpStatusCodes } from '../errors/http.errors.js';

export const searchController = {

  async search(req, res) {
    try {
      const { q } = req.query; // ( paramètre '?q=critere' dans l'url)
      if (!q) {
        return res.status(httpStatusCodes.BAD_REQUEST).json({ error: 'Un critère de recherche est obligatoire.' });
      }

      // notre query utilise l'opérateur ILIKE en postgres et sera utilisée pour chercher dans tous nos Models de BDD
      const query = {
        [Op.iLike]: `%${q}%`,
      };

      // on cherche dans nos recettes
      const recipes = await Recipe.findAll({
        where: {
          is_validated: true, // Seulement les recettes validées
          [Op.or]: [
            { title: query },
            { instructions: query },
            where(cast(col('category'), 'text'), query), // on cast l'enum en format texte and on y applique la query
          ],
        },
        attributes: ['id', 'title', 'category', 'img_url'], // on récupère uniquement l'id, titre et catégorie des résultats des recettes pour affichage
      });

      // on cherche dans nos médias
      const media = await Media.findAll({
        where: {
          is_validated: true, // Seulement les médias validés
          [Op.or]: [
            { title: query },
            { description: query },
            where(cast(col('category'), 'text'), query), // on cast l'enum en format texte and on y applique la query
          ],
        },
        attributes: ['id', 'title', 'category', 'img_url'],
      });

      // on tag et on combine les résultats dans un json
      const results = [
        ...recipes.map((r) => ({ type: 'recipe', ...r.toJSON() })),
        ...media.map((m) => ({ type: 'media', ...m.toJSON() })),
      ];

      res.json({ query: q, count: results.length, results }); // on renvoie le json des résultats au client

    } catch (err) {
      console.error('❌ Erreur lors de la recherche :', err);
      res.status(httpStatusCodes.INTERNAL_SERVER_ERROR).json({ error: 'Erreur interne du serveur.' });
    }
  },

};


