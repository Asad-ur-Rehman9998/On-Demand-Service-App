import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from './pages/Home';
import Category from './pages/Category';
import Login from './pages/Login';
import ServiceDetail from './pages/ServiceDetail';
import ProviderDashboard from './pages/ProviderDashboard';
import About from './pages/About';
import AllServices from './pages/AllServices';
import AddServicePage from './pages/AddServicePage';
import ServiceFormWrapper from './components/ServiceFormWrapper';
import ProviderServiceFormPage from './pages/ProviderServiceFormPage';
import MyBookings from './pages/MyBookings';
import ProviderBookings from './pages/ProviderBookings';
import ProviderCategory from './pages/ProviderCategory';
import ProviderAllServices from './pages/ProviderAllServices';
import AdminProtectedRoute from './admin/AdminProtectedRoute';
import AdminLogin from './admin/pages/AdminLogin';
import AdminDashboard from './admin/pages/AdminDashboard';
import AdminUsers from './admin/pages/AdminUsers';
import AdminServices from './admin/pages/AdminServices';
import AdminBookings from './admin/pages/AdminBookings';
import AdminMessages from './admin/pages/AdminMessages';
import AdminActivityLogs from './admin/pages/AdminActivityLogs';

const App = () => (
  <Router>
    <ToastContainer position="top-center" autoClose={2500} theme="colored" />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/category/:name" element={<Category />} />
      <Route path="/login" element={<Login />} />
      <Route path="/services/:id" element={<ServiceDetail />} />
      <Route path="/about" element={<About />} />
      <Route path="/services" element={<AllServices />} />
      <Route path="/profile" element={<div className="p-8 text-center text-gray-600">My Profile Page</div>} />
      <Route path="/bookings" element={<MyBookings />} />
      <Route path="/provider" element={<ProviderDashboard />} />
      <Route path="/provider/services" element={<ProviderDashboard />} />
      <Route path="/provider/category/:name" element={<ProviderCategory />} />
      <Route path="/provider/services/add" element={<AddServicePage />} />
      <Route path="/provider/services/:serviceId/edit" element={<ServiceFormWrapper />} />
      <Route path="/provider/add-service" element={<ProviderServiceFormPage />} />
      <Route path="/provider/bookings" element={<ProviderBookings />} />
      <Route path="/provider/servicess" element={<ProviderAllServices />} />

      {/* Admin routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
      <Route path="/admin/users" element={<AdminProtectedRoute><AdminUsers /></AdminProtectedRoute>} />
      <Route path="/admin/services" element={<AdminProtectedRoute><AdminServices /></AdminProtectedRoute>} />
      <Route path="/admin/bookings" element={<AdminProtectedRoute><AdminBookings /></AdminProtectedRoute>} />
      <Route path="/admin/messages" element={<AdminProtectedRoute><AdminMessages /></AdminProtectedRoute>} />
      <Route path="/admin/activity" element={<AdminProtectedRoute><AdminActivityLogs /></AdminProtectedRoute>} />
      <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
    </Routes>
  </Router>
);

export default App;
