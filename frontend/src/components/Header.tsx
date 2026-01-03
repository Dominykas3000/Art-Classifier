import { Link, useLocation, useNavigate } from "react-router-dom";
import { PiPaintBrushHouseholdFill } from "react-icons/pi";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../constants";

const Header = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const token = localStorage.getItem(ACCESS_TOKEN);

  const paths = [
    { name: "Home", href: "/" },
    { name: "List", href: "/art" },
    { name: "Upload", href: "/art/new" },
  ];
  // shadow backdrop-blur-xl
  return (
    <header className=" z-50 sticky top-0 w-full border-b border-base-black bg-white">
      <div className="mx-4 py-4 md:max-w-6xl mx-auto border-x border-base-black flex items-center justify-between">
        <div className="px-4 ">
          <PiPaintBrushHouseholdFill size={30} />
        </div>

        <div className="w-10 text-nowrap">
          <Link to="/" className="hover:no-underline">
            <h1>Art Clasificator</h1>
          </Link>
        </div>
        <nav className="px-4 text-base-black">
          <div className="flex flex-row gap-4 font-semibold text-lg">
            {paths.map((path) => (
              <Link
                key={path.href}
                to={path.href}
                className={` ${
                  location.pathname === path.href ? "underline" : ""
                }`}
              >
                {path.name}
              </Link>
            ))}
            {token ? (
              <button
                type="button"
                className="hover:underline"
                onClick={() => {
                  localStorage.removeItem(ACCESS_TOKEN);
                  localStorage.removeItem(REFRESH_TOKEN);
                  navigate("/", { replace: true });
                }}
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className={location.pathname === "/login" ? "underline" : ""}
              >
                Login
              </Link>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;
