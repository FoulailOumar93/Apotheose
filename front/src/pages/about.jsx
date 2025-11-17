import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const About = () => {
    return (
        <>
            <Navbar />
            <main className="flex-grow">
                <div className="container mx-auto px-4 py-8">
                    <h1 className="text-4xl font-bold text-orange-dark mb-6">À propos de CinéDélices</h1>
                    <p className="text-lg text-gray-700 mb-4">
                        Bienvenue sur CinéDélices, votre destination ultime pour découvrir des recettes inspirées par vos films et séries préférés. Que vous soyez un cinéphile passionné ou un amateur de cuisine, notre plateforme vous offre une expérience unique en combinant le meilleur des deux mondes.
                    </p>
                    <p className="text-lg text-gray-700 mb-4">
                        Chez CinéDélices, nous croyons que la nourriture et le cinéma sont deux formes d'art qui se complètent parfaitement. C'est pourquoi nous avons créé une collection soigneusement sélectionnée de recettes qui capturent l'essence des plats emblématiques vus à l'écran. Des repas réconfortants aux desserts décadents, chaque recette est conçue pour vous transporter dans l'univers de vos films et séries préférés.
                    </p>
                    <p className="text-lg text-gray-700 mb-4">
                        Notre équipe de passionnés travaille sans relâche pour vous offrir des recettes authentiques, faciles à suivre et délicieuses. Nous collaborons également avec des chefs talentueux et des experts culinaires pour garantir que chaque plat que vous préparez chez vous est à la hauteur de vos attentes.
                    </p>
                    <p className="text-lg text-gray-700 mb-4">
                        En plus de nos recettes, nous proposons également des critiques de films, des recommandations de visionnage et des articles sur les tendances culinaires liées au cinéma. Notre objectif est de créer une communauté où les amateurs de cinéma et de cuisine peuvent se connecter, partager leurs expériences et s'inspirer mutuellement.
                    </p>
                    <p className="text-lg text-gray-700 mb-4">
                        Merci de faire partie de l'aventure CinéDélices. Nous espérons que vous trouverez autant de plaisir à explorer nos recettes que nous en avons à les créer pour vous. Préparez-vous à vivre une expérience culinaire cinématographique inoubliable !
                    </p>
                </div>
            </main>
            <Footer />
        </>
    );
};

export default About;