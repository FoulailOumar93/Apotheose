import { sequelize, User, Media, Recipe, Ingredient } from '../../models/index.js';

await sequelize.sync({ force: true }); // reset DB

async function seedDatabase() {
  try {
    // --- Users ---
    const users = await User.bulkCreate([
      { username: 'cinedelices', password: 'Gr0sGourmand2025', role: 'admin' },
      { username: 'emberfox', password: 'hunter2024', role: 'member' },
      { username: 'midnightowl', password: 'secure9876', role: 'member' },
      { username: 'lunalatte', password: 'mocha123', role: 'member' },
      { username: 'ironchef', password: 'bladecook99', role: 'admin' },
    ], { returning: true });

    // --- Media ---
    const media = await Media.bulkCreate([
      {
        title: 'Aux Framboises Nucléaires',
        description: 'Un film de science-fiction alléchant.',
        img_url: 'picsum-1.jpg',
        release_date: new Date('2022-11-15'),
        category: 'film',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Code Meringue',
        description: 'Une série thriller psycho-gastronomique',
        img_url: 'picsum-2.jpg',
        release_date: new Date('2023-03-08'),
        category: 'série',
        is_validated: false,
        validated_by: users[0].id,
      },
      {
        title: 'La Saga des Fourchettes',
        description: 'Un animé juteux créé par des restaurateurs passionés.',
        img_url: 'picsum-3.jpg',
        release_date: new Date('2021-07-21'),
        category: 'manga',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Pâtisserie Apocalypse',
        description: 'Film dramatique où la survie passe par le sucre.',
        img_url: 'picsum-4.jpg',
        release_date: new Date('2020-05-12'),
        category: 'film',
        is_validated: true,
        validated_by: users[4].id,
      },
      {
        title: 'Les Croissants du Futur',
        description: 'Une mini-série sur la boulangerie spatiale.',
        img_url: 'picsum-5.jpg',
        release_date: new Date('2024-09-01'),
        category: 'série',
        is_validated: true,
        validated_by: users[0].id,
      },
    ], { returning: true });

    // --- Recipes ---
    const recipes = await Recipe.bulkCreate([
      {
        title: 'Quiche aux légumes du jardin',
        instructions: `1. Préchauffez le four à 180°C.
          2. Faites revenir les légumes en dés.
          3. Battez les œufs avec la crème, salez et poivrez.
          4. Disposez sur la pâte et enfournez.`,
        time: 50,
        difficulty: 4.5,
        image_url: 'picsum-2.jpg',
        category: 'plat',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Mousse au chocolat onctueuse',
        instructions: `1. Faites fondre le chocolat.
          2. Incorporez les jaunes.
          3. Montez les blancs en neige.
          4. Mélangez délicatement et laissez reposer.`,
        time: 25,
        difficulty: 6.5,
        image_url: 'picsum-4.jpg',
        category: 'dessert',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Soupe froide de concombre et menthe',
        instructions: `1. Mixez concombres et yaourt.
          2. Ajoutez la menthe, citron, sel, poivre.
          3. Reposez au frais et servez.`,
        time: 15,
        difficulty: 2,
        image_url: 'picsum-1.jpg',
        category: 'entrée',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Pizza Rustica',
        instructions: `1. Préparez une pâte fine.
          2. Garnissez de sauce tomate, mozzarella, et légumes.
          3. Enfournez à 220°C pendant 15 min.`,
        time: 35,
        difficulty: 5,
        image_url: 'picsum-5.jpg',
        category: 'plat',
        is_validated: true,
        validated_by: users[4].id,
      },
      {
        title: 'Tiramisu au café',
        instructions: `1. Trempez les biscuits dans le café.
          2. Montez le mascarpone avec les œufs.
          3. Alternez biscuits et crème.
          4. Saupoudrez de cacao.`,
        time: 40,
        difficulty: 6,
        image_url: 'picsum-3.jpg',
        category: 'dessert',
        is_validated: false,
        validated_by: users[0].id,
      },
    ], { returning: true });

    // --- Ingredients ---
    const ingredients = await Ingredient.bulkCreate([
      { name: 'Courgette', culinary_profile: 'végétarien' },
      { name: 'Carotte', culinary_profile: 'végétarien' },
      { name: 'Oeuf', culinary_profile: 'salé' },
      { name: 'Chocolat noir', culinary_profile: 'sucré' },
      { name: 'Concombre', culinary_profile: 'végétarien' },
      { name: 'Menthe fraîche', culinary_profile: 'végétarien' },
      { name: 'Crème fraîche', culinary_profile: 'salé' },
      { name: 'Pâte brisée', culinary_profile: 'salé' },
      { name: 'Mozzarella', culinary_profile: 'salé' },
      { name: 'Biscuit à la cuillère', culinary_profile: 'sucré' },
      { name: 'Mascarpone', culinary_profile: 'sucré' },
      { name: 'Café', culinary_profile: 'amer' },
    ], { returning: true });

    // --- Link Ingredients to Recipes ---
    await recipes[0].addIngredient(ingredients[0], { through: { quantity: 2, unit: 'pcs' } }); // Courgette
    await recipes[0].addIngredient(ingredients[1], { through: { quantity: 3, unit: 'pcs' } }); // Carotte
    await recipes[0].addIngredient(ingredients[2], { through: { quantity: 4, unit: 'pcs' } }); // Oeuf
    await recipes[0].addIngredient(ingredients[6], { through: { quantity: 200, unit: 'ml' } }); // Crème fraîche
    await recipes[0].addIngredient(ingredients[7], { through: { quantity: 1, unit: 'pâte' } }); // Pâte brisée

    await recipes[1].addIngredient(ingredients[3], { through: { quantity: 200, unit: 'g' } }); // Chocolat noir
    await recipes[1].addIngredient(ingredients[2], { through: { quantity: 3, unit: 'pcs' } }); // Oeuf

    await recipes[2].addIngredient(ingredients[4], { through: { quantity: 2, unit: 'pcs' } }); // Concombre
    await recipes[2].addIngredient(ingredients[5], { through: { quantity: 10, unit: 'feuilles' } }); // Menthe
    await recipes[2].addIngredient(ingredients[6], { through: { quantity: 150, unit: 'ml' } }); // Crème fraîche

    await recipes[3].addIngredient(ingredients[7], { through: { quantity: 1, unit: 'pâte' } }); // Pâte brisée
    await recipes[3].addIngredient(ingredients[8], { through: { quantity: 200, unit: 'g' } }); // Mozzarella
    await recipes[3].addIngredient(ingredients[1], { through: { quantity: 2, unit: 'pcs' } }); // Carotte

    await recipes[4].addIngredient(ingredients[9], { through: { quantity: 12, unit: 'pcs' } }); // Biscuits
    await recipes[4].addIngredient(ingredients[10], { through: { quantity: 250, unit: 'g' } }); // Mascarpone
    await recipes[4].addIngredient(ingredients[11], { through: { quantity: 200, unit: 'ml' } }); // Café
    await recipes[4].addIngredient(ingredients[2], { through: { quantity: 3, unit: 'pcs' } }); // Oeuf

    // --- Link Recipes to Media ---
    await recipes[0].addMedia(media[0]);
    await recipes[1].addMedia(media[1]);
    await recipes[2].addMedia(media[2]);
    await recipes[3].addMedia(media[3]);
    await recipes[4].addMedia(media[4]);

    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await sequelize.close();
  }
}

seedDatabase();
