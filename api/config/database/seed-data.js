import { sequelize, User, Media, Recipe, Ingredient } from '../../models/index.js';
import argon2 from 'argon2';

await sequelize.sync({ force: true }); // reset DB

async function seedDatabase() {
  try {
    // --- Users (10) ---
    const userData = [
      { username: 'cinedelices', password: 'Gr0sGourmand2025', role: 'admin', email: 'cine.delices@miam.com' },
      { username: 'emberfox', password: 'hunter2024', role: 'member', email: 'foxyfoxx@gmail.com' },
      { username: 'midnightowl', password: 'secure9876', role: 'member', email: 'oiseaudenuits@hotmail.fr' },
      { username: 'lunalatte', password: 'mocha123', role: 'member', email: 'coffee.break@miam.com' },
      { username: 'ironchef', password: 'bladecook99', role: 'admin', email: 'samuraibarbeuque@oishii.jp' },
      { username: 'spicequeen', password: 'curry2025', role: 'member', email: 'tacospicy@maxichaud.hot' },
      { username: 'breadmaster', password: 'baguette77', role: 'member', email: 'baguettesupreme45@boulan.ger' },
      { username: 'pixelchef', password: '8bitcuisine', role: 'member', email: '8bitcuisine@boop.fr' },
      { username: 'velvetknife', password: 'sharpdish', role: 'admin', email: 'couteau.tire@sharp.com' },
      { username: 'greenleaf', password: 'veganhero', role: 'member', email: 'vegan1sm4ever@gmail.fr' },
    ];

    // hash all passwords
    for (const user of userData) {
      user.password = await argon2.hash(user.password);
    }

    // now bulkCreate
    const users = await User.bulkCreate(userData, { returning: true });


    // --- Media (10) ---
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
        description: 'Une série thriller psycho-gastronomique.',
        img_url: 'picsum-2.jpg',
        release_date: new Date('2023-03-08'),
        category: 'série',
        is_validated: false,
        validated_by: users[0].id,
      },
      {
        title: 'La Saga des Fourchettes',
        description: 'Un animé juteux créé par des restaurateurs passionnés.',
        img_url: 'picsum-3.jpg',
        release_date: new Date('2021-07-21'),
        category: 'manga',
        is_validated: true,
        validated_by: users[1].id,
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
        description: 'Mini-série sur la boulangerie spatiale.',
        img_url: 'picsum-5.jpg',
        release_date: new Date('2024-09-01'),
        category: 'série',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Festin des Ombres',
        description: 'Un drame noir où la cuisine cache des secrets mortels.',
        img_url: 'picsum-6.jpg',
        release_date: new Date('2019-02-10'),
        category: 'film',
        is_validated: true,
        validated_by: users[2].id,
      },
      {
        title: 'Le Goût du Vide',
        description: 'Un essai expérimental animé autour de la faim et de l’espace.',
        img_url: 'picsum-1.jpg',
        release_date: new Date('2023-11-30'),
        category: 'manga',
        is_validated: true,
        validated_by: users[3].id,
      },
      {
        title: 'Salade Interdite',
        description: 'Comédie dramatique sur un légume tabou.',
        img_url: 'picsum-5.jpg',
        release_date: new Date('2022-06-14'),
        category: 'film',
        is_validated: true,
        validated_by: users[1].id,
      },
      {
        title: 'La Dernière Épice',
        description: 'Saga d’aventure où une épice rare pourrait sauver le monde.',
        img_url: 'picsum-2.jpg',
        release_date: new Date('2021-12-05'),
        category: 'série',
        is_validated: true,
        validated_by: users[4].id,
      },
      {
        title: 'Soupes & Secrets',
        description: 'Documentaire gastronomique sur la cuisine des peuples.',
        img_url: 'picsum-3.jpg',
        release_date: new Date('2020-03-20'),
        category: 'film',
        is_validated: true,
        validated_by: users[0].id,
      },
    ], { returning: true });



    // --- Recipes (10) ---
    const recipes = await Recipe.bulkCreate([
      {
        title: 'Quiche aux légumes du jardin',
        instructions: `
      1. Préchauffez le four à 180°C.
      2. Faites revenir les légumes coupés en dés dans une poêle avec un filet d’huile.
      3. Battez les œufs avec la crème, salez et poivrez.
      4. Disposez les légumes sur la pâte brisée, versez le mélange œufs-crème par-dessus.
      5. Enfournez pendant 35 minutes jusqu’à ce que la quiche soit dorée.
    `,
        time: 50,
        difficulty: 4.5,
        img_url: 'picsum-2.jpg',
        category: 'plat',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Mousse au chocolat onctueuse',
        instructions: `
      1. Faites fondre le chocolat au bain-marie.
      2. Séparez les blancs des jaunes d’œufs.
      3. Incorporez les jaunes au chocolat fondu hors du feu.
      4. Montez les blancs en neige ferme puis ajoutez-les délicatement à la préparation.
      5. Laissez reposer au réfrigérateur pendant 3 heures avant de servir.
    `,
        time: 25,
        difficulty: 6.5,
        img_url: 'picsum-4.jpg',
        category: 'dessert',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Soupe froide de concombre et menthe',
        instructions: `
      1. Épluchez et coupez les concombres en morceaux.
      2. Mixez-les avec le yaourt, la menthe et un filet de jus de citron.
      3. Salez, poivrez et laissez reposer au frais pendant 1 heure.
      4. Servez bien frais avec quelques feuilles de menthe pour décorer.
    `,
        time: 15,
        difficulty: 2,
        img_url: 'picsum-1.jpg',
        category: 'entrée',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Pizza Rustica',
        instructions: `
      1. Préparez une pâte fine maison ou utilisez une pâte à pizza prête à l’emploi.
      2. Étalez la sauce tomate sur toute la surface.
      3. Garnissez de mozzarella, légumes et herbes de Provence.
      4. Enfournez à 220°C pendant 15 minutes jusqu’à ce que la pâte soit croustillante.
    `,
        time: 35,
        difficulty: 5,
        img_url: 'picsum-5.jpg',
        category: 'plat',
        is_validated: true,
        validated_by: users[4].id,
      },
      {
        title: 'Tiramisu au café',
        instructions: `
      1. Trempez rapidement les biscuits à la cuillère dans le café refroidi.
      2. Mélangez les jaunes d’œufs avec le mascarpone jusqu’à obtenir une crème lisse.
      3. Montez les blancs en neige et incorporez-les à la crème délicatement.
      4. Alternez biscuits imbibés et crème dans un plat.
      5. Saupoudrez de cacao en poudre avant de mettre au frais 4 heures.
    `,
        time: 40,
        difficulty: 6,
        img_url: 'picsum-3.jpg',
        category: 'dessert',
        is_validated: false,
        validated_by: users[0].id,
      },
      {
        title: 'Curry de pois chiches épicé',
        instructions: `
      1. Faites revenir l’oignon, l’ail et le gingembre dans une poêle avec un peu d’huile.
      2. Ajoutez les épices (curry, cumin, coriandre) et laissez torréfier.
      3. Incorporez les pois chiches, tomates concassées et lait de coco.
      4. Laissez mijoter 20 minutes à feu doux.
      5. Servez avec du riz basmati.
    `,
        time: 40,
        difficulty: 5,
        img_url: 'picsum-6.jpg',
        category: 'plat',
        is_validated: true,
        validated_by: users[3].id,
      },
      {
        title: 'Salade méditerranéenne fraîcheur',
        instructions: `
      1. Coupez les tomates, concombres et poivrons en dés.
      2. Ajoutez des olives noires et de la feta émiettée.
      3. Arrosez d’huile d’olive, de jus de citron, sel, poivre et origan.
      4. Mélangez bien et servez frais.
    `,
        time: 10,
        difficulty: 1.5,
        img_url: 'picsum-7.jpg',
        category: 'entrée',
        is_validated: true,
        validated_by: users[2].id,
      },
      {
        title: 'Risotto crémeux aux champignons',
        instructions: `
      1. Faites revenir les champignons dans une poêle avec du beurre.
      2. Dans une casserole, faites chauffer le riz arborio avec de l’oignon et un filet d’huile.
      3. Ajoutez progressivement du bouillon chaud en remuant sans cesse.
      4. Incorporez les champignons, le parmesan râpé et un peu de crème.
    `,
        time: 45,
        difficulty: 7,
        img_url: 'picsum-8.jpg',
        category: 'plat',
        is_validated: true,
        validated_by: users[1].id,
      },
      {
        title: 'Clafoutis aux cerises',
        instructions: `
      1. Beurrez un plat et disposez-y les cerises dénoyautées.
      2. Mélangez les œufs, le sucre, la farine et le lait pour obtenir une pâte.
      3. Versez la préparation sur les cerises.
      4. Enfournez à 180°C pendant 35 minutes.
    `,
        time: 50,
        difficulty: 4,
        img_url: 'picsum-9.jpg',
        category: 'dessert',
        is_validated: true,
        validated_by: users[0].id,
      },
      {
        title: 'Bouillon asiatique parfumé',
        instructions: `
      1. Faites revenir ail, gingembre et oignon dans une casserole.
      2. Ajoutez bouillon de volaille, sauce soja et épices (anis étoilé, coriandre).
      3. Laissez mijoter 30 minutes pour infuser.
      4. Ajoutez des nouilles, champignons et légumes juste avant de servir.
    `,
        time: 35,
        difficulty: 3.5,
        img_url: 'picsum-10.jpg',
        category: 'entrée',
        is_validated: false,
        validated_by: users[5].id,
      },
    ], { returning: true });

    // --- Ingredients (19) ---
    const ingredients = await Ingredient.bulkCreate([
      { name: 'Courgette', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Carotte', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Œuf', culinary_profile: 'salé', is_validated: true, validated_by: users[0].id },
      { name: 'Crème fraîche', culinary_profile: 'salé', is_validated: true, validated_by: users[0].id },
      { name: 'Chocolat noir', culinary_profile: 'sucré', is_validated: true, validated_by: users[0].id },
      { name: 'Sucre en poudre', culinary_profile: 'sucré', is_validated: true, validated_by: users[0].id },
      { name: 'Concombre', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Menthe fraîche', culinary_profile: 'amer', is_validated: true, validated_by: users[0].id },
      { name: 'Tomate', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Mozzarella', culinary_profile: 'salé', is_validated: true, validated_by: users[0].id },
      { name: 'Mascarpone', culinary_profile: 'sucré', is_validated: true, validated_by: users[0].id },
      { name: 'Café fort', culinary_profile: 'amer', is_validated: true, validated_by: users[0].id },
      { name: 'Pois chiches', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Épices curry', culinary_profile: 'amer', is_validated: true, validated_by: users[0].id },
      { name: 'Champignons de Paris', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Riz arborio', culinary_profile: 'végétarien', is_validated: true, validated_by: users[0].id },
      { name: 'Cerises fraîches', culinary_profile: 'sucré', is_validated: true, validated_by: users[0].id },
      { name: 'Bouillon de volaille', culinary_profile: 'salé', is_validated: true, validated_by: users[0].id },
      { name: 'Cuisse de poulet', culinary_profile: 'viande', is_validated: false, validated_by: users[0].id},
    ], { returning: true });


    // --- Recipe ⇔ Ingredient associations ---
    await recipes[0].addIngredient(ingredients[0].id, { through: { quantity: 2, unit: 'pièce' } }); // Courgette
    await recipes[0].addIngredient(ingredients[1].id, { through: { quantity: 2, unit: 'pièce' } }); // Carotte
    await recipes[0].addIngredient(ingredients[2].id, { through: { quantity: 3, unit: 'pièce' } }); // Œuf
    await recipes[0].addIngredient(ingredients[3].id, { through: { quantity: 20, unit: 'cl' } });   // Crème fraîche

    await recipes[1].addIngredient(ingredients[4].id, { through: { quantity: 200, unit: 'g' } });   // Chocolat noir
    await recipes[1].addIngredient(ingredients[2].id, { through: { quantity: 3, unit: 'pièce' } }); // Œuf
    await recipes[1].addIngredient(ingredients[5].id, { through: { quantity: 50, unit: 'g' } });    // Sucre

    await recipes[2].addIngredient(ingredients[6].id, { through: { quantity: 2, unit: 'pièce' } }); // Concombre
    await recipes[2].addIngredient(ingredients[7].id, { through: { quantity: 5, unit: 'feuille' } }); // Menthe
    await recipes[2].addIngredient(ingredients[3].id, { through: { quantity: 10, unit: 'cl' } });   // Crème fraîche

    await recipes[3].addIngredient(ingredients[8].id, { through: { quantity: 3, unit: 'pièce' } }); // Tomate
    await recipes[3].addIngredient(ingredients[9].id, { through: { quantity: 200, unit: 'g' } });   // Mozzarella

    await recipes[4].addIngredient(ingredients[11].id, { through: { quantity: 20, unit: 'cl' } });  // Café
    await recipes[4].addIngredient(ingredients[10].id, { through: { quantity: 250, unit: 'g' } });  // Mascarpone
    await recipes[4].addIngredient(ingredients[2].id, { through: { quantity: 3, unit: 'pièce' } }); // Œuf
    await recipes[4].addIngredient(ingredients[5].id, { through: { quantity: 50, unit: 'g' } });    // Sucre

    await recipes[5].addIngredient(ingredients[12].id, { through: { quantity: 400, unit: 'g' } });  // Pois chiches
    await recipes[5].addIngredient(ingredients[13].id, { through: { quantity: 2, unit: 'c.à.s' } }); // Curry
    await recipes[5].addIngredient(ingredients[8].id, { through: { quantity: 2, unit: 'pièce' } }); // Tomate

    await recipes[6].addIngredient(ingredients[8].id, { through: { quantity: 2, unit: 'pièce' } }); // Tomate
    await recipes[6].addIngredient(ingredients[6].id, { through: { quantity: 1, unit: 'pièce' } }); // Concombre
    await recipes[6].addIngredient(ingredients[9].id, { through: { quantity: 100, unit: 'g' } });   // Mozzarella

    await recipes[7].addIngredient(ingredients[14].id, { through: { quantity: 250, unit: 'g' } });  // Champignons
    await recipes[7].addIngredient(ingredients[15].id, { through: { quantity: 200, unit: 'g' } });  // Riz arborio
    await recipes[7].addIngredient(ingredients[3].id, { through: { quantity: 10, unit: 'cl' } });   // Crème fraîche

    await recipes[8].addIngredient(ingredients[16].id, { through: { quantity: 300, unit: 'g' } });  // Cerises
    await recipes[8].addIngredient(ingredients[2].id, { through: { quantity: 2, unit: 'pièce' } }); // Œuf
    await recipes[8].addIngredient(ingredients[5].id, { through: { quantity: 50, unit: 'g' } });    // Sucre

    await recipes[9].addIngredient(ingredients[17].id, { through: { quantity: 50, unit: 'cl' } });  // Bouillon
    await recipes[9].addIngredient(ingredients[14].id, { through: { quantity: 100, unit: 'g' } });  // Champignons
    await recipes[9].addIngredient(ingredients[8].id, { through: { quantity: 1, unit: 'pièce' } }); // Tomate



    // --- Recipe ⇔ Media associations ---
    await recipes[0].addMedia(media[0]); // Quiche ⇔ Aux Framboises Nucléaires
    await recipes[1].addMedia(media[1]); // Mousse choc ⇔ Code Meringue
    await recipes[2].addMedia(media[2]); // Soupe concombre ⇔ Saga des Fourchettes
    await recipes[3].addMedia(media[3]); // Pizza ⇔ Pâtisserie Apocalypse
    await recipes[4].addMedia(media[4]); // Tiramisu ⇔ Les Croissants du Futur

    await recipes[5].addMedia(media[5]); // Curry pois chiches ⇔ Festin des Ombres
    await recipes[6].addMedia(media[6]); // Salade méditerranéenne ⇔ Le Goût du Vide
    await recipes[7].addMedia(media[7]); // Risotto champi ⇔ Salade Interdite
    await recipes[8].addMedia(media[8]); // Clafoutis cerise ⇔ La Dernière Épice
    await recipes[9].addMedia(media[9]); // Bouillon paysan ⇔ Soupes & Secrets


    console.log('✅ Database seeded successfully!');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await sequelize.close();
  }
}

seedDatabase();
