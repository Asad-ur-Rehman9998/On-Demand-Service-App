import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  FaChartBar, FaUsers, FaConciergeBell, FaCalendarCheck,
  FaEnvelope, FaHistory, FaSignOutAlt, FaHome,
} from 'react-icons/fa';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: FaChartBar, end: true },
  { to: '/admin/users', label: 'Users', icon: FaUsers },
  { to: '/admin/services', label: 'Services', icon: FaConciergeBell },
  { to: '/admin/bookings', label: 'Bookings', icon: FaCalendarCheck },
  { to: '/admin/messages', label: 'Messages', icon: FaEnvelope },
  { to: '/admin/activity', label: 'Activity Logs', icon: FaHistory },
];

const AdminLayout = ({ children, title }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminAccessToken');
    localStorage.removeItem('adminRefreshToken');
    navigate('/admin/login');
  };

  const isActive = (path, end) =>
    end ? location.pathname === path : location.pathname.startsWith(path);

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-purple-900 via-purple-800 to-purple-900 text-white transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 border-b border-purple-700/50">
          <h1 className="text-xl font-bold">Admin Panel</h1>
          <p className="text-xs text-purple-300 mt-1">On-Demand Services</p>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive(item.to, item.end)
                  ? 'bg-white/15 text-white'
                  : 'text-purple-200 hover:bg-white/10 hover:text-white'
              }`}
            >
              <item.icon className="text-lg" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-purple-700/50 space-y-1">
          <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-purple-200 hover:bg-white/10">
            <FaHome /> Back to Site
          </Link>
          <button type="button" onClick={handleLogout} className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm text-red-300 hover:bg-white/10">
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-gray-200 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button type="button" className="lg:hidden p-2 text-gray-600" onClick={() => setSidebarOpen(true)}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-8 overflow-auto">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
