import { Footer as FlowFooter, FooterCopyright, FooterLink, FooterLinkGroup } from "flowbite-react";

const Footer = () => {
  return (
    <FlowFooter container className="!bg-orange-clear bottom-0">
      <FooterCopyright href="#" by="Flowbite™" year={2025} />
      <FooterLinkGroup>
        <FooterLink href="#">About</FooterLink>
        <FooterLink href="#">Contact</FooterLink>
      </FooterLinkGroup>
    </FlowFooter>
  );
}

export default Footer;