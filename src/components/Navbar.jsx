import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="bg-blue-600 text-white px-6 py-3 flex justify-between items-center">
      {/* Logo */}
      <Link to="/" className="text-xl font-bold">
        ShopFlow
      </Link>

      {/* Liens navigation */}
      <div className="flex gap-4 items-center">
        <Link to="/products" className="hover:underline">
          Produits
        </Link>

        {/* Liens CUSTOMER */}
        {user && user.role === "CUSTOMER" && (
          <>
            <Link to="/cart" className="hover:underline">
              Panier
            </Link>
            <Link to="/orders" className="hover:underline">
              Mes Commandes
            </Link>
          </>
        )}

        {/* Liens SELLER */}
        {user && user.role === "SELLER" && (
          <Link to="/seller/products" className="hover:underline">
            Mes Produits
          </Link>
        )}

        {/* Dashboard pour tous les connectes */}
        {user && (
          <Link to="/dashboard" className="hover:underline">
            Dashboard
          </Link>
        )}

        {/* Non connecte */}
        {!user ? (
          <>
            <Link to="/login" className="hover:underline">
              Connexion
            </Link>
            <Link to="/register" className="hover:underline">
              Inscription
            </Link>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <span className="text-sm bg-blue-800 px-2 py-1 rounded">
              {user.role}
            </span>
            <span className="text-sm">{user.firstName}</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-sm"
            >
              Deconnexion
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}