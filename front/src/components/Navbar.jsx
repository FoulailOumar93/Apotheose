import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Login from "./Login";
import Register from "./Register";
const Navbar = () => {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Vérifier l'état de connexion au chargement du composant
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    
    if (token && userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // Fonction de déconnexion
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    navigate('/');
  };

  // Fonction appelée après une connexion réussie
  const handleLoginSuccess = (userData) => {
    setUser(userData);
  };

  return (
    <>
<div className="navbar bg-orange-clear shadow-sm p-2">
  <div className="navbar-start">
    <div className="dropdown">
      <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="white"> <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" /> </svg>
      </div>
      <ul
        tabIndex={0}
        className="menu menu-sm dropdown-content bg-base-100 rounded-box z-1 mt-3 w-52 p-2 shadow">
        <li><Link to={"/"} className="text-orange-dark">Accueil</Link></li>
        <li><Link to={"/recipes"} className="text-orange-dark">Recettes</Link></li>
        <li><Link to={"/medias"} className="text-orange-dark">Oeuvres</Link></li>
        <li><Link to={"/about"} className="text-orange-dark">À propos</Link></li>
        {user && <li><Link to={"/member"} className="text-orange-dark">Mon espace</Link></li>}
        
        {/* Séparateur */}
        <li><hr className="my-2" /></li>
        
        {/* Actions utilisateur dans le dropdown mobile */}
        {user ? (
          <>
            <li><span className="text-orange-dark font-bold">Bonjour, {user.username}</span></li>
            <li>
              <button 
                className="text-red-600 hover:bg-red-100" 
                onClick={handleLogout}
              >
                Se déconnecter
              </button>
            </li>
          </>
        ) : (
          <>
            <li>
              <button className="text-orange-dark" onClick={() => setShowLogin(true)}>
                Se connecter
              </button>
            </li>
            <li>
              <button className="text-orange-dark" onClick={() => setShowRegister(true)}>
                S'inscrire
              </button>
            </li>
          </>
        )}
      </ul>
    </div>
    <img className="w-16" src="/images/logo.svg" alt="" />
    <Link to={"/"} className="btn btn-ghost text-white text-xl">CinéDélices</Link>
  </div>
  <div className="navbar-center hidden lg:flex">
    <ul className="menu menu-horizontal px-1">
        <li ><Link className="text-orange-dark font-bold" to={"/"} >Accueil</Link></li>
        <li ><Link className="text-orange-dark font-bold" to={"/recipes"}>Recettes</Link></li>
        <li ><Link className="text-orange-dark font-bold" to={"/medias"}>Oeuvres</Link></li>
        <li ><Link className="text-orange-dark font-bold" to={"/about"}>À propos</Link></li>
        {user && <li><Link className="text-orange-dark font-bold" to={"/member"}>Mon espace</Link></li>}


        
    </ul>
  </div>
  <div className="navbar-end hidden lg:flex">
    {user ? (
      // Utilisateur connecté : afficher nom d'utilisateur et bouton déconnexion
      <>
        <span className="text-white mr-4 font-bold">Bonjour, {user.username}</span>
        <button 
          className="btn text-white bg-red-500 hover:bg-red-600 mx-2" 
          onClick={handleLogout}
        >
          Se déconnecter
        </button>
      </>
    ) : (
      // Utilisateur non connecté : afficher boutons connexion et inscription
      <>
        <button className="btn text-white bg-orange-dark mx-2" onClick={() => setShowLogin(true)}>Se connecter</button>
        <button className="btn text-white bg-orange-dark mx-2" onClick={() => setShowRegister(true)}>S'inscrire</button>
      </>
    )}
  </div>
</div>
<Login 
  open={showLogin} 
  onClose={() => setShowLogin(false)}
  onLoginSuccess={handleLoginSuccess}
/>
<Register
  open={showRegister}
  onClose={() => setShowRegister(false)}
  onRegisterSuccess={handleLoginSuccess}
/>
    </>
  );
};

export default Navbar;