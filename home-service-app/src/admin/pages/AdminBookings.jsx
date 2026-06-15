import React, { useState } from 'react';
import AdminLayout from '../components/AdminLayout';
import DataTable from '../components/DataTable';
import { fetchAdminBookings, updateAdminBooking } from '../adminApi';
import { toast } from 'react-toastify';

const AdminBookings = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [status, setStatus] = useState('booked');

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'service_name', label: 'Service' },
    { key: 'provider_name', label: 'Provider' },
    { key: 'customer_email', label: 'Customer' },
    { key: 'status', label: 'Status', sortable: true, render: (r) => (
      <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
        r.status === 'completed' ? 'bg-green-100 text-green-700' :
        r.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-purple-100 text-purple-700'
      }`}>{r.status}</span>
    )},
    { key: 'date', label: 'Date', sortable: true },
    { key: 'service_price', label: 'Price', render: (r) => `Rs.${r.service_price}` },
    { key: 'rating', label: 'Rating', render: (r) => r.rating ? `${r.rating}★` : '—' },
  ];

  const handleSave = async () => {
    if (!selected) return;
    try {
      await updateAdminBooking(selected.id, { status });
      toast.success('Booking updated');
      setSelected(null);
    } catch {
      toast.error('Failed to update booking');
    }
  };

  return (
    <AdminLayout title="Booking Management">
      <div className="mb-4 flex gap-2">
        {['', 'booked', 'completed', 'cancelled'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
              statusFilter === s ? 'bg-purple-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-purple-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        fetchData={fetchAdminBookings}
        filters={statusFilter ? { status: statusFilter } : {}}
        onRowClick={(row) => { setSelected(row); setStatus(row.status); }}
      />

      {selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6 max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Booking #{selected.id}</h3>
            <div className="space-y-2 text-sm mb-4">
              <p><strong>Service:</strong> {selected.service_name}</p>
              <p><strong>Customer:</strong> {selected.name} ({selected.customer_email})</p>
              <p><strong>Location:</strong> {selected.location}</p>
              <p><strong>Date:</strong> {selected.date} at {selected.time}</p>
              {selected.cancellation_reason && <p className="text-red-600"><strong>Cancel reason:</strong> {selected.cancellation_reason}</p>}
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full px-4 py-2.5 border rounded-xl">
                <option value="booked">Booked</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSelected(null)} className="flex-1 py-2.5 border rounded-xl">Close</button>
              <button onClick={handleSave} className="flex-1 py-2.5 bg-purple-600 text-white rounded-xl">Update</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminBookings;
