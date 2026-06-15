import React, { useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import DataTable from '../components/DataTable';
import { fetchAdminUsers, updateAdminUser } from '../adminApi';
import { toast } from 'react-toastify';

const AdminUsers = () => {
  const [selected, setSelected] = useState(null);
  const [role, setRole] = useState('customer');
  const [isActive, setIsActive] = useState(true);

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'role', label: 'Role', sortable: true, render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r.role === 'admin' ? 'bg-purple-100 text-purple-700' : r.role === 'provider' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{r.role}</span>
    )},
    { key: 'is_provider', label: 'Provider', render: (r) => r.is_provider ? 'Yes' : 'No' },
    { key: 'is_active', label: 'Active', render: (r) => r.is_active ? '✅' : '❌' },
    { key: 'date_joined', label: 'Joined', sortable: true, sortKey: 'date_joined', render: (r) => new Date(r.date_joined).toLocaleDateString() },
  ];

  const handleRowClick = (row) => {
    setSelected(row);
    setRole(row.role);
    setIsActive(row.is_active);
  };

  const handleSave = async () => {
    if (!selected) return;
    try {
      await updateAdminUser(selected.id, { role, is_active: isActive });
      toast.success('User updated');
      setSelected(null);
    } catch {
      toast.error('Failed to update user');
    }
  };

  return (
    <AdminLayout title="User Management">
      <DataTable columns={columns} fetchData={fetchAdminUsers} onRowClick={handleRowClick} defaultOrdering="-date_joined" />

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">Edit User: {selected.email}</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-2.5 border rounded-xl">
                  <option value="customer">Customer</option>
                  <option value="provider">Provider</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="active" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                <label htmlFor="active" className="text-sm">Active account</label>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setSelected(null)} className="flex-1 py-2.5 border rounded-xl text-gray-600 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} className="flex-1 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700">Save</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminUsers;
