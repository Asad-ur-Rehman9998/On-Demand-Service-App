import React, { useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import DataTable from '../components/DataTable';
import { fetchActivityLogs } from '../adminApi';

const ACTION_OPTIONS = [
  '', 'USER_SIGNUP', 'USER_LOGIN', 'USER_LOGOUT', 'PROFILE_UPDATE', 'PASSWORD_CHANGE',
  'SERVICE_CREATE', 'SERVICE_UPDATE', 'SERVICE_DELETE', 'BOOKING_CREATE',
  'BOOKING_CANCEL', 'REVIEW_SUBMIT', 'ADMIN_ACTION', 'CONTACT_MESSAGE',
];

const AdminActivityLogs = () => {
  const [actionFilter, setActionFilter] = useState('');

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'action', label: 'Action', sortable: true, render: (r) => (
      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-mono">{r.action}</span>
    )},
    { key: 'description', label: 'Description' },
    { key: 'user_email', label: 'User' },
    { key: 'ip_address', label: 'IP' },
    { key: 'created_at', label: 'Time', sortable: true, sortKey: 'created_at', render: (r) => new Date(r.created_at).toLocaleString() },
  ];

  return (
    <AdminLayout title="Activity Logs">
      <div className="mb-4">
        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm bg-white"
        >
          {ACTION_OPTIONS.map((a) => (
            <option key={a || 'all'} value={a}>{a || 'All Actions'}</option>
          ))}
        </select>
      </div>
      <DataTable
        columns={columns}
        fetchData={fetchActivityLogs}
        filters={actionFilter ? { action: actionFilter } : {}}
      />
    </AdminLayout>
  );
};

export default AdminActivityLogs;
