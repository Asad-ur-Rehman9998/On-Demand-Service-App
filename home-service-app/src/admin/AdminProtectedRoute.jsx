import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { fetchAdminMe } from './adminApi';

const AdminProtectedRoute = ({ children }) => {
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const token = localStorage.getItem('adminAccessToken');
    if (!token) {
      setStatus('denied');
      return;
    }
    fetchAdminMe()
      .then(() => setStatus('allowed'))
      .catch(() => setStatus('denied'));
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
      </div>
    );
  }

  if (status === 'denied') {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
