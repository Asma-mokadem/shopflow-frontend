import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Dashboard from "./pages/Dashboard";
import SellerProducts from "./pages/SellerProducts";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <div className="container mx-auto px-4 py-6">
          <Routes>

            {/* Pages publiques */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:id" element={<ProductDetail />} />

            {/* Pages CUSTOMER */}
            <Route path="/cart" element={
              <ProtectedRoute roles={["CUSTOMER"]}>
                <Cart />
              </ProtectedRoute>
            }/>
            <Route path="/orders" element={
              <ProtectedRoute roles={["CUSTOMER"]}>
                <Orders />
              </ProtectedRoute>
            }/>

            {/* Dashboard tous roles */}
            <Route path="/dashboard" element={
              <ProtectedRoute roles={["ADMIN", "SELLER", "CUSTOMER"]}>
                <Dashboard />
              </ProtectedRoute>
            }/>

            {/* Pages SELLER */}
            <Route path="/seller/products" element={
              <ProtectedRoute roles={["SELLER", "ADMIN"]}>
                <SellerProducts />
              </ProtectedRoute>
            }/>

          </Routes>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}