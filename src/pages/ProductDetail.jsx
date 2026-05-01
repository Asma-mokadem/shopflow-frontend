import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Formulaire avis
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewMsg, setReviewMsg] = useState("");

  useEffect(() => {
    fetchProduct();
    fetchReviews();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);
      setProduct(res.data);
    } catch (err) {
      setError("Produit non trouve");
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await api.get(`/reviews/product/${id}`);
      setReviews(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "CUSTOMER") {
      setError("Seuls les clients peuvent ajouter au panier");
      return;
    }
    try {
      await api.post("/cart/items", {
        productId: product.id,
        quantity: quantity,
      });
      setMessage("Produit ajoute au panier !");
      setError("");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setError(err.response?.data || "Erreur");
    }
  };

  const handleAddReview = async (e) => {
    e.preventDefault();
    try {
      await api.post("/reviews", {
        productId: product.id,
        rating: rating,
        comment: comment,
      });
      setReviewMsg("Avis soumis ! En attente de validation.");
      setComment("");
      setRating(5);
    } catch (err) {
      setReviewMsg(err.response?.data || "Erreur");
    }
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;
  if (!product) return <div className="text-center py-20">Produit non trouve</div>;

  const price = product.promoPrice || product.price;

  return (
    <div className="max-w-4xl mx-auto">

      {/* Produit principal */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">

        {/* Image */}
        <img
          src={product.imageUrl || "https://via.placeholder.com/400x400?text=Produit"}
          alt={product.name}
          className="w-full rounded-xl shadow"
        />

        {/* Infos */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

          <p className="text-gray-500 mb-4">{product.description}</p>

          {/* Prix */}
          <div className="mb-4">
            {product.promoPrice ? (
              <div className="flex gap-3 items-center">
                <span className="text-3xl font-bold text-red-500">
                  {product.promoPrice} DT
                </span>
                <span className="text-gray-400 line-through text-xl">
                  {product.price} DT
                </span>
              </div>
            ) : (
              <span className="text-3xl font-bold text-blue-600">
                {product.price} DT
              </span>
            )}
          </div>

          {/* Note */}
          {product.averageRating > 0 && (
            <div className="text-yellow-500 mb-3">
              {"★".repeat(Math.round(product.averageRating))}
              {"☆".repeat(5 - Math.round(product.averageRating))}
              <span className="text-gray-500 ml-2 text-sm">
                {product.averageRating?.toFixed(1)} / 5
                ({product.reviewCount} avis)
              </span>
            </div>
          )}

          {/* Categories */}
          <div className="flex gap-2 flex-wrap mb-4">
            {product.categories?.map((cat, i) => (
              <span key={i}
                className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                {cat}
              </span>
            ))}
          </div>

          {/* Stock */}
          <p className="text-sm mb-4">
            Stock :{" "}
            {product.stock > 0 ? (
              <span className="text-green-600 font-semibold">
                {product.stock} disponible(s)
              </span>
            ) : (
              <span className="text-red-500 font-semibold">
                Rupture de stock
              </span>
            )}
          </p>

          {/* Messages */}
          {message && (
            <div className="bg-green-100 text-green-600 p-2 rounded mb-3 text-sm">
              {message}
            </div>
          )}
          {error && (
            <div className="bg-red-100 text-red-600 p-2 rounded mb-3 text-sm">
              {error}
            </div>
          )}

          {/* Quantite + Ajouter panier */}
          {product.stock > 0 && (
            <div className="flex gap-3 items-center">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value))}
                className="w-20 border rounded-lg px-3 py-2 text-center"
              />
              <button
                onClick={handleAddToCart}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Ajouter au panier
              </button>
            </div>
          )}

          <p className="text-sm text-gray-400 mt-3">
            Vendu par : {product.sellerName}
          </p>
        </div>
      </div>

      {/* Avis clients */}
      <div className="border-t pt-8">
        <h2 className="text-xl font-bold mb-4">
          Avis clients ({reviews.length})
        </h2>

        {reviews.length === 0 ? (
          <p className="text-gray-400 mb-6">Aucun avis pour ce produit.</p>
        ) : (
          <div className="space-y-4 mb-6">
            {reviews.map((review) => (
              <div key={review.id}
                className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold">{review.customerName}</span>
                  <span className="text-yellow-500">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </span>
                </div>
                <p className="text-gray-600 text-sm">{review.comment}</p>
                <p className="text-gray-400 text-xs mt-1">
                  {new Date(review.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Formulaire avis - seulement pour CUSTOMER */}
        {user && user.role === "CUSTOMER" && (
          <div className="bg-blue-50 rounded-lg p-6">
            <h3 className="font-semibold mb-3">Laisser un avis</h3>
            {reviewMsg && (
              <div className="bg-blue-100 text-blue-700 p-2 rounded mb-3 text-sm">
                {reviewMsg}
              </div>
            )}
            <form onSubmit={handleAddReview} className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Note</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(parseInt(e.target.value))}
                  className="border rounded px-3 py-2"
                >
                  <option value={5}>★★★★★ Excellent</option>
                  <option value={4}>★★★★☆ Bien</option>
                  <option value={3}>★★★☆☆ Moyen</option>
                  <option value={2}>★★☆☆☆ Mauvais</option>
                  <option value={1}>★☆☆☆☆ Tres mauvais</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">Commentaire</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder="Votre avis..."
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                Envoyer l'avis
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}