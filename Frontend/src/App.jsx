import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router';
import HomePage from './pages/HomePage';
import AdminHome from './pages/dashboard/AdminHome'
import AdminLogin from './components/dashboard/AdminLogin';
import Category from './pages/dashboard/Category';
import Product from './pages/dashboard/Product';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CartPage from './pages/CartPage';
import NotFound from './pages/NotFound';
import ScrollToTop from './components/ScrollToTop';

const App = () => {
  return (
    <>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route exact path="/" element={<HomePage/>} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route exact path="/dashboard" element={<AdminHome/>} />
          <Route exact path="/dashboard/AdminLogin" element={<AdminLogin/>}/>
          <Route exact path="/dashboard/Category" element={<Category/>} />
          <Route exact path="/dashboard/Product" element={<Product />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App