
const Hero = () => {
  return (
    <div className="hero">
      <div className="hero-content flex-col lg:flex-row w-full justify-between">
        <div className="bg-yellow-clear rounded-br-[350px]">
          <img
          src="/images/logo.svg"
          className="max-w-sm"
        />
        </div>


        <div>
          <h1 className="text-5xl font-bold text-orange-dark">La cuisine rencontre l'écran</h1>
          <p className="py-6 text-orange-dark">Recrée les plats cultes de tes films et séries préférés</p>
        </div>

      </div>
    </div>
  );
};

export default Hero;