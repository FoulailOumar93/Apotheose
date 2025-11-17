import Button from './Button';
const Hero = () => {
  return (
    <div className="flex w-full relative">
      <div className="bg-yellow-clear rounded-br-[350px] absolute z-10 h-64 w-64 items-center justify-center flex">
        <img className="" src="/images/logo.svg" alt="" />
      </div>
      <div className="bg-beige w-full flex flex-col items-center justify-center px-64 relative z-0 h-64">
        <div className="align-items-start">
          <h1 className="py-3 ml-5 text-4xl text-orange-dark/90 font-bold">La cuisine rencontre l'écran</h1>
          <p className="py-2 text-2xl text-orange-dark">Recrée les plats cultes de tes films et séries préférés</p>
          <Button color="bg-orange-dark" textColor="text-white" text="Explorer les recettes" />
          <Button color="bg-orange-clear" textColor="text-white" text="Découvrir les oeuvres" />
        </div>
      </div>
    </div>
  );
};

export default Hero;