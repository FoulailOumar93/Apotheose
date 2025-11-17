import "./App.css";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Card from "./components/Card";
import Footer from "./components/Footer";
import Searchbar from "./components/Searchbar";

const recipes = [
  {
    slug: "ramen",
    title: "Ramen Ichiraku",
    emoji: "🍜",
    movie: "Naruto",
    year: "2002",
  },
  {
    slug: "biryani",
    title: "Biryani",
    emoji: "🍛",
    movie: "Kaithi",
    year: "2019",
  },
  {
    slug: "tarte",
    title: "Tarte aux cerises",
    emoji: "🥧",
    movie: "Twin Peaks",
    year: "1990",
  },
  {
    slug: "krusty-burger",
    title: "Krusty Burger",
    emoji: "🍔",
    movie: "The Simpsons",
    year: "1989",
  },
  {
    slug: "butterbeer",
    title: "Butterbeer",
    emoji: "🍺",
    movie: "Harry Potter",
    year: "2001",
  },
];

function App() {
  return (
    <>
      <Navbar />
      <main className="flex flex-col p-6">
        <Hero />
        <Searchbar />

        {/* Cartes générées automatiquement */}
        <section className="grid grid-cols-3 gap-6 mt-6">
          {recipes.map((r) => (
            <Card key={r.slug} {...r} />
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}

export default App;
