const Searchbar = () => {
  return (
    <div className="flex w-full justify-center p-4">
      <input
        type="text"
        placeholder="Rechercher une recette ou une oeuvre..."
        className="w-full max-w-2xl rounded-full border border-gray-300 p-2 focus:border-orange-dark focus:outline-none"
      />
    </div>
  );
}
export default Searchbar;