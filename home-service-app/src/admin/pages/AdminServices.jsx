import React from 'react';
import AdminLayout from '../components/AdminLayout';
import DataTable from '../components/DataTable';
import { fetchAdminServices, deleteAdminService } from '../adminApi';
import { toast } from 'react-toastify';

const AdminServices = () => {
  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Service', sortable: true },
    { key: 'category', label: 'Category', sortable: true },
    { key: 'provider_name', label: 'Provider' },
    { key: 'price', label: 'Price', sortable: true, render: (r) => `Rs.${r.price}` },
    { key: 'bookings_count', label: 'Bookings' },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); handleDelete(r); }}
          className="text-red-600 hover:text-red-800 text-xs font-semibold"
        >
          Delete
        </button>
      ),
    },
  ];

  const handleDelete = async (service) => {
    if (!window.confirm(`Delete service "${service.name}"?`)) return;
    try {
      await deleteAdminService(service.id);
      toast.success('Service deleted');
      window.location.reload();
    } catch {
      toast.error('Failed to delete service');
    }
  };

  return (
    <AdminLayout title="Service Management">
      <DataTable columns={columns} fetchData={fetchAdminServices} defaultOrdering="-id" />
    </AdminLayout>
  );
};

export default AdminServices;
