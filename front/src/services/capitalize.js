export const util = {
  capitalizeFirstLetter,
};

function capitalizeFirstLetter(str) {
  if (!str) return ""; // gestion des cas vides/null
  return str.charAt(0).toUpperCase() + str.slice(1);
}
