import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import Footer from '../components/Footer';

const HomePage = () => {
  return (
    <>
      <Navbar />
      <main className="flex-grow">
        <Hero />
      </main>
      <Footer />
    </>
  )
}
export default HomePage;

