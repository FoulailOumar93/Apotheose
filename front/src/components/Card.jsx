import { Link } from "react-router-dom";
import { PiChefHatLight } from "react-icons/pi";
import { CiClock1 } from "react-icons/ci";

const Card = ({ items, type }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 w-full">
      {items.map((item) => (
        <Link
          key={item.id}
          to={`/${type}/${item.id}`}
          className="card bg-amber-50 border border-orange-clear shadow-lg hover:shadow-xl transition-shadow duration-300 p-5 rounded-lg flex flex-col"
        >
          <img
            src={`${import.meta.env.VITE_API_BASE_URL}/img/${item.img_url}`}
            alt={item.title}
            className="w-full h-48 object-cover rounded-md mb-4"
          />
          <h5 className="card-title text-orange-dark text-lg font-bold mb-2">
            {item.title}
          </h5>
          {type === "recipes" && (
            <>
              <p className="flex flew-row justify-between font-normal text-gray-700 dark:text-gray-400 mb-2">
                <CiClock1 />{item.time} min <span>|</span><PiChefHatLight />{item.difficulty}/10               
              </p>
              <p className="font-normal capitalize text-gray-700 dark:text-gray-400 mb-2">
                {item.category}
              </p>
            </>
          )}
          {type === "medias" && (
            <>
            <p className="font-normal text-gray-700 dark:text-gray-400 mb-2">
              {item.description}
              </p>
              <p className="font-normal capitalize text-gray-700 dark:text-gray-400 mb-2">
              {item.category}
            </p>
            </>
          )}
        </Link>
      ))}
    </div>
  );
};

export default Card;
