import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const STATUS_LABELS = {
  PENDING:    "En attente",
  PAID:       "Paye",
  PROCESSING: "En traitement",
  SHIPPED:    "Expedie",
  DELIVERED:  "Livre",
  CANCELLED:  "Annule",
};

const STATUS_COLORS = {
  PENDING:    "bg-yellow-100 text-yellow-700",
  PAID:       "bg-blue-100 text-blue-700",
  PROCESSING: "bg-purple-100 text-purple-700",
  SHIPPED:    "bg-orange-100 text-orange-700",
  DELIVERED:  "bg-green-100 text-green-700",
  CANCELLED:  "bg-red-100 text-red-700",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const role = user.role.toLowerCase();
      const res = await api.get(`/dashboard/${role}`);
      setStats(res.data);
    } catch (err) {
      setError("Erreur lors du chargement");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;
  if (error) return <div className="text-center py-20 text-red-500">{error}</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">
        Dashboard — {user.role}
      </h1>

      {/*  ADMIN */}
      {user.role === "ADMIN" && stats && (
        <div>
          {/* Cartes stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Clients"
              value={stats.totalCustomers}
              color="blue"
              icon="👥"
            />
            <StatCard
              title="Vendeurs"
              value={stats.totalSellers}
              color="purple"
              icon="🏪"
            />
            <StatCard
              title="Commandes"
              value={stats.totalOrders}
              color="orange"
              icon="📦"
            />
            <StatCard
              title="Chiffre d'affaires"
              value={`${stats.totalRevenue?.toFixed(2)} DT`}
              color="green"
              icon="💰"
            />
          </div>

          {/* Top produits */}
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-bold text-lg mb-4">
              Top 5 Meilleures Ventes
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="text-left py-2">Produit</th>
                  <th className="text-right py-2">Ventes</th>
                </tr>
              </thead>
              <tbody>
                {stats.topProducts?.map((p, i) => (
                  <tr key={p.id} className="border-b hover:bg-gray-50">
                    <td className="py-2">
                      <span className="text-gray-400 mr-2">#{i + 1}</span>
                      {p.name}
                    </td>
                    <td className="text-right py-2 font-semibold">
                      {p.salesCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SELLER */}
      {user.role === "SELLER" && stats && (
        <div>
          {/* Cartes stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              title="Mes Produits"
              value={stats.totalProducts}
              color="blue"
              icon="📦"
            />
            <StatCard
              title="Commandes"
              value={stats.totalOrders}
              color="orange"
              icon="🛒"
            />
            <StatCard
              title="En attente"
              value={stats.pendingOrders}
              color="yellow"
              icon="⏳"
            />
            <StatCard
              title="Revenus"
              value={`${stats.totalRevenue?.toFixed(2)} DT`}
              color="green"
              icon="💰"
            />
          </div>

          {/* Mes produits avec alertes stock */}
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-bold text-lg mb-4">Mes Produits</h2>
            {stats.myProducts?.length === 0 ? (
              <p className="text-gray-400">Aucun produit</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-gray-500">
                    <th className="text-left py-2">Produit</th>
                    <th className="text-right py-2">Prix</th>
                    <th className="text-right py-2">Stock</th>
                    <th className="text-right py-2">Ventes</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.myProducts?.map((p) => (
                    <tr key={p.id} className="border-b hover:bg-gray-50">
                      <td className="py-2">
                        {p.name}
                        {p.lowStock && (
                          <span className="ml-2 text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                            Stock faible !
                          </span>
                        )}
                      </td>
                      <td className="text-right py-2">{p.price} DT</td>
                      <td className={`text-right py-2 font-semibold ${
                        p.stock < 5 ? "text-red-500" : "text-green-600"
                      }`}>
                        {p.stock}
                      </td>
                      <td className="text-right py-2">{p.salesCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* CUSTOMER */}
      {user.role === "CUSTOMER" && stats && (
        <div>
          {/* Cartes stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <StatCard
              title="Total Commandes"
              value={stats.totalOrders}
              color="blue"
              icon="📦"
            />
            <StatCard
              title="En cours"
              value={stats.activeOrders}
              color="orange"
              icon="🚚"
            />
            <StatCard
              title="Livrees"
              value={stats.totalOrders - stats.activeOrders}
              color="green"
              icon="✅"
            />
          </div>

          {/* Dernieres commandes */}
          <div className="bg-white rounded-xl border p-6">
            <h2 className="font-bold text-lg mb-4">
              Dernieres Commandes
            </h2>
            {stats.recentOrders?.length === 0 ? (
              <p className="text-gray-400">Aucune commande</p>
            ) : (
              <div className="space-y-3">
                {stats.recentOrders?.map((order) => (
                  <div key={order.id}
                    className="flex justify-between items-center
                      border rounded-lg p-3 hover:bg-gray-50">
                    <div>
                      <p className="font-semibold">{order.orderNumber}</p>
                      <p className="text-gray-400 text-sm">
                        {new Date(order.createdAt).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs
                        font-medium ${STATUS_COLORS[order.status]}`}>
                        {STATUS_LABELS[order.status]}
                      </span>
                      <p className="font-bold text-blue-600 mt-1">
                        {order.totalAmount?.toFixed(2)} DT
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Composant carte statistique
function StatCard({ title, value, color, icon }) {
  const colors = {
    blue:   "bg-blue-50 border-blue-200 text-blue-700",
    green:  "bg-green-50 border-green-200 text-green-700",
    orange: "bg-orange-50 border-orange-200 text-orange-700",
    purple: "bg-purple-50 border-purple-200 text-purple-700",
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-700",
    red:    "bg-red-50 border-red-200 text-red-700",
  };

  return (
    <div className={`rounded-xl border p-5 ${colors[color]}`}>
      <div className="text-3xl mb-2">{icon}</div>
      <p className="text-sm font-medium opacity-75">{title}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}