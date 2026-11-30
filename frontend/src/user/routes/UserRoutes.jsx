import { Routes, Route } from "react-router-dom";

import Landing from "../pages/Landing/Landing";
import Login from "../pages/Auth/Login";
import Signup from "../pages/Auth/Signup";
import ForgotPassword from "../pages/Auth/ForgotPassword";
import VerifyOTP from "../pages/Auth/VerifyOTP";
import ResetPassword from "../pages/Auth/ResetPassword";
import VerifyEmail from "../pages/Auth/VerifyEmail";
import Home from "../pages/Home/Home";
import Profile from "../pages/Profile/Profile";
import EditProfile from "../pages/EditProfile/EditProfile";
import Books from "../pages/Books/Books";
import BookDetails from "../pages/BookDetails/BookDetails";
import BestSellers from "../pages/Books/BestSellers";
import Cart from "../pages/Cart/Cart";
import Wishlist from "../pages/Wishlist/Wishlist";
import Checkout from "../pages/Checkout/Checkout";
import OrderSuccess from "../pages/OrderSuccess/OrderSuccess";
import Orders from "../pages/Orders/Orders";
import ReferAndEarn from "../pages/ReferAndEarn/ReferAndEarn";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import PublicRoute from "../components/PublicRoute/PublicRoute";
import AboutUs from "../pages/AboutUs/AboutUs";
import Offers from "../pages/Books/Offers";
import OrderDetails from "../pages/Orders/OrderDetails";
import SavedAddresses from "../pages/Profile/SavedAddresses";
import PasswordSecurity from "../pages/Profile/PasswordSecurity";
import OurJourney from "../pages/OurJourney/OurJourney";

const UserRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Landing />} />

      <Route element={<PublicRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
      </Route>

      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify-otp" element={<VerifyOTP />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/books" element={<Books />} />
      <Route path="/bestsellers" element={<BestSellers />} />
      <Route path="/offers" element={<Offers />} />
      <Route path="/books/:id" element={<BookDetails />} />
      <Route path="/home" element={<Home />} />
      <Route path="/wishlist" element={<Wishlist />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/our-journey" element={<OurJourney />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/profile" element={<Profile />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetails />} />
        <Route path="/profile/security" element={<PasswordSecurity />} />
        <Route path="/profile/refer" element={<ReferAndEarn />} />
        <Route path="/profile/addresses" element={<SavedAddresses />} />
      </Route>
    </Routes>
  );
};

export default UserRoutes;
