import { Routes, Route } from "react-router-dom";

import AdminLogin from "../pages/Auth/AdminLogin";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import VerifyOTP from "../pages/Auth/VerifyOTP";
import ResetPassword from "../pages/Auth/ResetPassword";
import Users from "../pages/Users/Users";
import Dashboard from "../pages/Dashboard/Dashboard";
import Products from "../pages/Products/Products";
import AddProduct from "../pages/Products/AddProduct";
import EditProduct from "../pages/Products/EditProduct";
import ProductDetails from "../pages/Products/ProductDetails";
import Categories from "../pages/Categories/Categories";
import AddCategory from "../pages/Categories/AddCategory";
import Inventory from "../pages/Inventory/Inventory";
import EditCategory from "../pages/Categories/EditCategory";
import Orders from "../pages/Orders/Orders";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import OrderDetails from "../pages/Orders/OrderDetails";
import UserDetails from "../pages/Users/UserDetails";
import Analytics from "../pages/Analytics/Analytics";
import AdminDetails from "../pages/AdminDetails/AdminDetails";
const AdminRoutes = () => {
  return (
    <Routes>
      {/* Public Admin Auth Pages */}
      <Route index element={<AdminLogin />} />
      <Route path="login" element={<AdminLogin />} />
      <Route path="forgot-password" element={<ForgotPassword />} />
      <Route path="verify-otp" element={<VerifyOTP />} />
      <Route path="reset-password" element={<ResetPassword />} />

      {/* Protected Admin Pages */}
      <Route element={<ProtectedRoute />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="products" element={<Products />} />
        <Route path="products/add" element={<AddProduct />} />
        <Route path="products/:id" element={<ProductDetails />} />
        <Route path="categories" element={<Categories />} />
        <Route path="categories/add" element={<AddCategory />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="categories/:id/edit" element={<EditCategory />} />
        <Route path="products/:id/edit" element={<EditProduct />} />
        <Route path="orders" element={<Orders />} />
        <Route path="orders/:id" element={<OrderDetails />} />
        <Route path="users/:id" element={<UserDetails />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="details" element={<AdminDetails />} />
      </Route>
    </Routes>
  );
};

export default AdminRoutes;
