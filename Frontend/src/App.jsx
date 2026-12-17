import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router';
import HomePage from './pages/HomePage';
import AdminHome from './pages/dashboard/AdminHome'
import AdminLogin from './components/dashboard/AdminLogin';
import Category from './pages/dashboard/Category';
import Product from './pages/dashboard/Product';

const App = () => {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route exact path="/" element={<HomePage/>} />
          <Route exact path="/dashboard" element={<AdminHome/>} />
          <Route exact path="/dashboard/AdminLogin" element={<AdminLogin/>}/>
          <Route exact path="/dashboard/Category" element={<Category/>} />
          <Route exact path="/dashboard/Product" element={<Product />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App