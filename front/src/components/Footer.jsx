
const Footer = () => {
  return (
    <footer className="footer bg-orange-clear sm:footer-horizontal footer-center text-base-content p-4 fixed bottom-0 w-full mt-5">
      <aside>
        <p className="text-white">Copyright © {new Date().getFullYear()} - All right reserved by ACME Industries Ltd</p>
      </aside>
    </footer>
  );
}

export default Footer;