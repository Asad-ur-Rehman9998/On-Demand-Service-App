import React, { useEffect, useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import StatCard from '../components/StatCard';
import { fetchDashboardStats } from '../adminApi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchDashboardStats().then((res) => setStats(res.data)).catch(console.error);
  }, []);

  if (!stats) {
    return (
      <AdminLayout title="Dashboard">
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
        <StatCard label="Total Users" value={stats.total_users} icon="👥" color="purple" />
        <StatCard label="Total Providers" value={stats.total_providers} icon="🔧" color="blue" />
        <StatCard label="Total Services" value={stats.total_services} icon="📋" color="green" />
        <StatCard label="Total Bookings" value={stats.total_bookings} icon="📅" color="orange" />
        <StatCard label="Revenue (Completed)" value={`Rs.${stats.revenue}`} icon="💰" color="pink" />
        <StatCard label="Unread Messages" value={stats.unread_messages} icon="✉️" color="purple" />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Recent Activity</h3>
        </div>
        <div className="divide-y divide-gray-50">
          {stats.recent_activities?.length > 0 ? (
            stats.recent_activities.map((log) => (
              <div key={log.id} className="px-6 py-4 flex items-start gap-4 hover:bg-gray-50/50">
                <div className="w-2 h-2 mt-2 rounded-full bg-purple-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800">{log.description}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {log.action} · {log.user_email} · {new Date(log.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <p className="px-6 py-8 text-center text-gray-400 text-sm">No recent activity</p>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
