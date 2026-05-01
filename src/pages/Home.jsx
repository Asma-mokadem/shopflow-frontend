import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

export default function Home() {
  const [topProducts, setTopProducts] = useState([]);
  const [saleProducts, setSaleProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [topRes, saleRes, catRes] = await Promise.all([
          api.get("/products/top-selling"),
          api.get("/products/on-sale"),
          api.get("/categories"),
        ]);
        setTopProducts(topRes.data);
        setSaleProducts(saleRes.data);
        setCategories(catRes.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">Chargement...</div>
    );
  }

  return (
    <div>
      {/* Banniere */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-xl p-10 mb-8 text-center">
        <h1 className="text-4xl font-bold mb-3">Bienvenue sur ShopFlow</h1>
        <p className="text-lg mb-5">Decouvrez nos meilleurs produits</p>
        <Link
          to="/products"
          className="bg-white text-blue-600 font-semibold px-6 py-2 rounded-full hover:bg-gray-100"
        >
          Voir le catalogue
        </Link>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">Categories</h2>
          <div className="flex gap-3 flex-wrap">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.id}`}
                className="bg-blue-100 text-blue-700 px-4 py-2 rounded-full hover:bg-blue-200"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Produits en promotion */}
      {saleProducts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4 text-red-600">
            Promotions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {saleProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* Top ventes */}
      {topProducts.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-bold mb-4">
            Meilleures ventes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {topProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}