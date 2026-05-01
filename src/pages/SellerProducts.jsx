import { useEffect, useState } from "react";
import api from "../api/axios";

export default function SellerProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const emptyForm = {
    name: "",
    description: "",
    price: "",
    promoPrice: "",
    stock: "",
    imageUrl: "",
    categoryIds: [],
  };
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    fetchMyProducts();
    fetchCategories();
  }, []);

  const fetchMyProducts = async () => {
    try {
      const res = await api.get("/products/my");
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await api.get("/categories");
      setCategories(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCategoryChange = (catId) => {
    const id = parseInt(catId);
    if (form.categoryIds.includes(id)) {
      setForm({
        ...form,
        categoryIds: form.categoryIds.filter((c) => c !== id),
      });
    } else {
      setForm({ ...form, categoryIds: [...form.categoryIds, id] });
    }
  };

  const handleEdit = (product) => {
    setEditProduct(product);
    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      promoPrice: product.promoPrice || "",
      stock: product.stock,
      imageUrl: product.imageUrl || "",
      categoryIds: [],
    });
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    // Preparer les donnees
    const data = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      promoPrice: form.promoPrice ? parseFloat(form.promoPrice) : null,
      stock: parseInt(form.stock),
      imageUrl: form.imageUrl,
      categoryIds: form.categoryIds,
    };

    try {
      if (editProduct) {
        await api.put(`/products/${editProduct.id}`, data);
        setMessage("Produit modifie avec succes !");
      } else {
        await api.post("/products", data);
        setMessage("Produit ajoute avec succes !");
      }
      setShowForm(false);
      setEditProduct(null);
      setForm(emptyForm);
      fetchMyProducts();
    } catch (err) {
      setError(err.response?.data || "Erreur");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Desactiver ce produit ?")) return;
    try {
      await api.delete(`/products/${id}`);
      setMessage("Produit desactive");
      fetchMyProducts();
    } catch (err) {
      setError(err.response?.data || "Erreur");
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditProduct(null);
    setForm(emptyForm);
    setError("");
  };

  if (loading) return <div className="text-center py-20">Chargement...</div>;

  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Mes Produits</h1>
        {!showForm && (
          <button
            onClick={() => { setShowForm(true); setEditProduct(null);
              setForm(emptyForm); }}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            + Ajouter un produit
          </button>
        )}
      </div>

      {/* Messages */}
      {message && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4">
          {message}
        </div>
      )}
      {error && (
        <div className="bg-red-100 text-red-600 p-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* Formulaire ajout / modification */}
      {showForm && (
        <div className="bg-white border rounded-xl p-6 mb-6 shadow-sm">
          <h2 className="font-bold text-lg mb-4">
            {editProduct ? "Modifier le produit" : "Nouveau produit"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Nom du produit *
                </label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  URL Image
                </label>
                <input
                  type="text"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Prix (DT) *
                </label>
                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  required
                  min="0"
                  step="0.01"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Prix promo (DT)
                </label>
                <input
                  type="number"
                  name="promoPrice"
                  value={form.promoPrice}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="Optionnel"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Stock *
                </label>
                <input
                  type="number"
                  name="stock"
                  value={form.stock}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>
            </div>

            {/* Categories */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Categories
              </label>
              <div className="flex gap-3 flex-wrap">
                {categories.map((cat) => (
                  <label key={cat.id}
                    className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.categoryIds.includes(cat.id)}
                      onChange={() => handleCategoryChange(cat.id)}
                      className="rounded"
                    />
                    <span className="text-sm">{cat.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Boutons */}
            <div className="flex gap-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
              >
                {editProduct ? "Modifier" : "Ajouter"}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Liste produits */}
      {products.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <p className="text-5xl mb-4">📦</p>
          <p>Vous n'avez pas encore de produits</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div key={product.id}
              className="bg-white border rounded-xl p-4 shadow-sm">
              <img
                src={product.imageUrl ||
                  "https://via.placeholder.com/300x150?text=Produit"}
                alt={product.name}
                className="w-full h-36 object-cover rounded-lg mb-3"
              />
              <h3 className="font-semibold text-lg">{product.name}</h3>

              <div className="mt-1 mb-2">
                {product.promoPrice ? (
                  <div className="flex gap-2 items-center">
                    <span className="text-red-500 font-bold">
                      {product.promoPrice} DT
                    </span>
                    <span className="text-gray-400 line-through text-sm">
                      {product.price} DT
                    </span>
                  </div>
                ) : (
                  <span className="text-blue-600 font-bold">
                    {product.price} DT
                  </span>
                )}
              </div>

              <div className="flex justify-between items-center text-sm mb-3">
                <span className={`font-medium ${
                  product.stock < 5 ? "text-red-500" : "text-green-600"
                }`}>
                  Stock : {product.stock}
                  {product.stock < 5 && " ⚠️"}
                </span>
                <span className="text-gray-400">
                  {product.salesCount} ventes
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(product)}
                  className="flex-1 bg-yellow-400 text-white py-1.5 rounded-lg
                    hover:bg-yellow-500 text-sm font-medium"
                >
                  Modifier
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  className="flex-1 bg-red-500 text-white py-1.5 rounded-lg
                    hover:bg-red-600 text-sm font-medium"
                >
                  Desactiver
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}