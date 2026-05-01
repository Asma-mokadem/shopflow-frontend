import { Link } from "react-router-dom";

export default function ProductCard({ product }) {
  return (
    <div className="border rounded-lg p-4 shadow hover:shadow-md transition">
      {/* Image */}
      <img
        src={product.imageUrl || "https://via.placeholder.com/300x200?text=Produit"}
        alt={product.name}
        className="w-full h-48 object-cover rounded mb-3"
      />

      {/* Nom */}
      <h3 className="font-semibold text-lg">{product.name}</h3>

      {/* Prix */}
      <div className="mt-1">
        {product.promoPrice ? (
          <div className="flex gap-2 items-center">
            <span className="text-red-500 font-bold text-lg">
              {product.promoPrice} DT
            </span>
            <span className="text-gray-400 line-through text-sm">
              {product.price} DT
            </span>
            <span className="bg-red-100 text-red-600 text-xs px-1 rounded">
              PROMO
            </span>
          </div>
        ) : (
          <span className="text-blue-600 font-bold text-lg">
            {product.price} DT
          </span>
        )}
      </div>

      {/* Note moyenne */}
      {product.averageRating > 0 && (
        <div className="text-yellow-500 text-sm mt-1">
          {"★".repeat(Math.round(product.averageRating))}
          {"☆".repeat(5 - Math.round(product.averageRating))}
          <span className="text-gray-500 ml-1">
            ({product.reviewCount} avis)
          </span>
        </div>
      )}

      {/* Stock */}
      <p className="text-sm text-gray-500 mt-1">
        Stock : {product.stock > 0 ? product.stock : (
          <span className="text-red-500">Rupture</span>
        )}
      </p>

      {/* Bouton detail */}
      <Link
        to={`/products/${product.id}`}
        className="mt-3 block text-center bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
      >
        Voir le produit
      </Link>
    </div>
  );
}