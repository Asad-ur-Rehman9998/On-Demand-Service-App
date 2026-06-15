import React from 'react';
import AdminLayout from '../components/AdminLayout';
import DataTable from '../components/DataTable';
import { fetchAdminMessages, updateAdminMessage, deleteAdminMessage } from '../adminApi';
import { toast } from 'react-toastify';

const AdminMessages = () => {
  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'is_read', label: 'Read', render: (r) => (
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); toggleRead(r); }}
        className={`px-2 py-1 rounded-full text-xs font-semibold ${r.is_read ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}
      >
        {r.is_read ? 'Read' : 'Unread'}
      </button>
    )},
    { key: 'created_at', label: 'Date', sortable: true, sortKey: 'created_at', render: (r) => new Date(r.created_at).toLocaleString() },
    {
      key: 'actions',
      label: '',
      render: (r) => (
        <button type="button" onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }} className="text-red-500 text-xs hover:underline">Delete</button>
      ),
    },
  ];

  const toggleRead = async (msg) => {
    try {
      await updateAdminMessage(msg.id, { is_read: !msg.is_read });
      toast.success('Message updated');
      window.location.reload();
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      await deleteAdminMessage(id);
      toast.success('Message deleted');
      window.location.reload();
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <AdminLayout title="Contact Messages">
      <DataTable
        columns={columns}
        fetchData={fetchAdminMessages}
        onRowClick={(row) => alert(`${row.subject}\n\nFrom: ${row.name} <${row.email}>\n\n${row.message}`)}
      />
    </AdminLayout>
  );
};

export default AdminMessages;
