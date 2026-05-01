import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Cart() {
  const navigate = useNavigate();
  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState("");
  const [ordering, setOrdering] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const res = await api.get("/cart");
      setCart(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId, quantity) => {
    try {
      const res = await api.put(`/cart/items/${itemId}?quantity=${quantity}`);
      setCart(res.data);
    } catch (err) {
      setError(err.response?.data || "Erreur");
    }
  };

  const handleRemoveItem = async (itemId) => {
    try {
      const res = await api.delete(`/cart/items/${itemId}`);
      setCart(res.data);
    } catch (err) {
      setError(err.response?.data || "Erreur");
    }
  };

  const handleOrder = async () => {
    if (!address.trim()) {
      setError("Veuillez entrer une adresse de livraison");
      return;
    }
    setOrdering(true);
    try {
      const res = await api.post("/orders", {
        shippingAddress: address,
      });
      setMessage(
        `Commande passee ! Numero : ${res.data.orderNumber}`
      );
      setCart(null);
      setTimeout(() => navigate("/orders"), 3000);
    } catch (err) {
      setError(err.response?.data || "Erreur lors de la commande");
    } finally {
      setOrdering(false);
    }
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Mon Panier</h1>

      {message && (
        <div className="bg-green-100 text-green-700 p-4 rounded-lg mb-4">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-red-100 text-red-600 p-3 rounded mb-4 text-sm">
          {error}
        </div>
      )}

      {!cart || cart.items?.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">🛒</p>
          <p>Votre panier est vide</p>
        </div>
      ) : (
        <>
          {/* Liste articles */}
          <div className="space-y-4 mb-6">
            {cart.items.map((item) => (
              <div key={item.itemId}
                className="flex items-center gap-4 bg-white border rounded-lg p-4">
                <img
                  src={item.productImage ||
                    "https://via.placeholder.com/80x80?text=P"}
                  alt={item.productName}
                  className="w-20 h-20 object-cover rounded"
                />
                <div className="flex-1">
                  <p className="font-semibold">{item.productName}</p>
                  <p className="text-blue-600 font-bold">
                    {item.unitPrice} DT
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      handleUpdateQuantity(item.itemId, item.quantity - 1)
                    }
                    className="w-8 h-8 border rounded text-gray-600 hover:bg-gray-100"
                  >
                    -
                  </button>
                  <span className="w-8 text-center">{item.quantity}</span>
                  <button
                    onClick={() =>
                      handleUpdateQuantity(item.itemId, item.quantity + 1)
                    }
                    className="w-8 h-8 border rounded text-gray-600 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>
                <p className="font-bold w-24 text-right">
                  {item.subtotal?.toFixed(2)} DT
                </p>
                <button
                  onClick={() => handleRemoveItem(item.itemId)}
                  className="text-red-400 hover:text-red-600 ml-2"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* Total + Commande */}
          <div className="bg-gray-50 rounded-xl p-6">
            <div className="flex justify-between text-xl font-bold mb-4">
              <span>Total</span>
              <span className="text-blue-600">
                {cart.totalAmount?.toFixed(2)} DT
              </span>
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">
                Adresse de livraison
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Ex: 12 Rue de la Paix, Tunis"
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>
            <button
              onClick={handleOrder}
              disabled={ordering}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
            >
              {ordering ? "Commande en cours..." : "Commander maintenant"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}