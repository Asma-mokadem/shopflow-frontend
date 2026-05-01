import { useEffect, useState } from "react";
import api from "../api/axios";

const STATUS_COLORS = {
  PENDING:    "bg-yellow-100 text-yellow-700",
  PAID:       "bg-blue-100 text-blue-700",
  PROCESSING: "bg-purple-100 text-purple-700",
  SHIPPED:    "bg-orange-100 text-orange-700",
  DELIVERED:  "bg-green-100 text-green-700",
  CANCELLED:  "bg-red-100 text-red-700",
};

const STATUS_LABELS = {
  PENDING:    "En attente",
  PAID:       "Paye",
  PROCESSING: "En traitement",
  SHIPPED:    "Expedie",
  DELIVERED:  "Livre",
  CANCELLED:  "Annule",
};

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/orders/my");
      setOrders(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (orderId) => {
    if (!window.confirm("Annuler cette commande ?")) return;
    try {
      await api.put(`/orders/${orderId}/cancel`);
      setMessage("Commande annulee avec succes");
      fetchOrders();
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.response?.data || "Erreur");
    }
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Mes Commandes</h1>

      {message && (
        <div className="bg-blue-100 text-blue-700 p-3 rounded mb-4">
          {message}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">📦</p>
          <p>Aucune commande pour l'instant</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id}
              className="bg-white border rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <p className="font-bold text-lg">{order.orderNumber}</p>
                  <p className="text-gray-400 text-sm">
                    {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium
                  ${STATUS_COLORS[order.status]}`}>
                  {STATUS_LABELS[order.status]}
                </span>
              </div>

              {/* Articles */}
              <div className="border-t pt-3 mb-3">
                {order.items?.map((item, i) => (
                  <div key={i}
                    className="flex justify-between text-sm text-gray-600 py-1">
                    <span>
                      {item.productName} x {item.quantity}
                    </span>
                    <span>{item.subtotal?.toFixed(2)} DT</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-500">
                    Livraison : {order.shippingAddress}
                  </p>
                  <p className="font-bold text-lg text-blue-600">
                    Total : {order.totalAmount?.toFixed(2)} DT
                  </p>
                </div>
                {(order.status === "PENDING" || order.status === "PAID") && (
                  <button
                    onClick={() => handleCancel(order.id)}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 text-sm"
                  >
                    Annuler
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}