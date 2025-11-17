
const Searchbar = () => {
  return (
    <div className="flex w-full justify-center p-4">
      <input
        type="text"
        placeholder="Rechercher une recette ou une oeuvre..."
        className="w-full max-w-2xl rounded-full border border-gray-300 p-2 focus:border-orange-dark focus:outline-none"
      />
    <button className="btn bg-orange-clear text-white hover:bg-orange-dark mx-2">Rechercher</button>
    </div>
  );
}
export default Searchbar;