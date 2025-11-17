import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <div className="hero justify-between">

      <div className="hero-content flex-col lg:flex-row w-full justify-between p-0">

        <div className="sm:bg-yellow-clear sm:rounded-br-[350px] sm:w-96">
          <img
          src="/images/logo.svg"
          className="sm:max-w sm:h-96 w-48"
        />
        </div>

        <div className="text-center lg:text-left p-5 sm:p-10">
          <h1 className="text-3xl sm:text-5xl font-bold text-orange-dark my-2">La cuisine rencontre l'écran</h1>
          <p className="text-xl sm:text-3xl font-medium text-orange-dark my-2">Recrée les plats cultes de tes films et séries préférés</p>
          <div className="mt-5">
            <Link
            to={"/recipes"} 
            className="px-3 py-2 btn bg-orange-dark/90 border-0 hover:bg-orange-clear text-white mx-3 hidden sm:inline">
            Explorer les recettes
            </Link>
            <Link
            to={"/medias"} 
            className="px-3 py-2 btn bg-orange-dark/90 border-0 hover:bg-orange-clear text-white mx-3 hidden sm:inline">
            Voir les oeuvres
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Hero;