import { Navbar as FlowNavbar, NavbarBrand, NavbarCollapse, NavbarLink, NavbarToggle } from "flowbite-react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <>
      <FlowNavbar fluid rounded className="!bg-orange-clear">
        <NavbarBrand as={Link} href="/">
        <img src="/images/logo.svg" className="mr-3 h-6 sm:h-9" alt="Flowbite React Logo" />
        <span className="self-center whitespace-nowrap text-xl font-semibold text-white">Ciné Délice</span>
      </NavbarBrand>
      <NavbarToggle />
      <NavbarCollapse>
        <NavbarLink href="#">
          Accueil
        </NavbarLink>
        <NavbarLink as={Link} href="#">
          Recettes
        </NavbarLink>
        <NavbarLink href="#">Oeuvres</NavbarLink>

      </NavbarCollapse>
    </FlowNavbar>
    </>
  );
};

export default Navbar;