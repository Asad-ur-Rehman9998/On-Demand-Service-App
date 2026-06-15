import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { FaArrowLeft } from 'react-icons/fa';
import AppImage from './AppImage';
import Button from './ui/Button';
import Card from './ui/Card';
import { DEFAULT_SERVICE_IMAGE, getServiceImageUrl } from '../utils/images';

const ALLOWED_SERVICES = ['Cleaning', 'Repair', 'Painting', 'Shifting', 'Plumbing', 'Electric'];
const fieldClass = 'w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all';

const ServiceForm = ({ editingService = null, onSuccess = () => {}, setEditingService = () => {} }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', description: '', price: '', duration_minutes: '', thumbnail: null, gallery: [], category: '',
  });
  const [existingThumbnail, setExistingThumbnail] = useState(null);
  const [existingGallery, setExistingGallery] = useState([]);

  useEffect(() => {
    if (editingService) {
      setForm({
        name: editingService.name,
        description: editingService.description,
        price: editingService.price,
        duration_minutes: editingService.duration_minutes,
        thumbnail: null, gallery: [],
        category: editingService.category || '',
      });
      setExistingThumbnail(editingService.thumbnail ? getServiceImageUrl(editingService.thumbnail) : null);
      setExistingGallery(editingService.gallery_images || []);
    }
  }, [editingService]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleThumbnailChange = (e) => {
    setForm((prev) => ({ ...prev, thumbnail: e.target.files[0] }));
    setExistingThumbnail(null);
  };

  const handleGalleryChange = (e) => {
    setForm((prev) => ({ ...prev, gallery: [...prev.gallery, ...Array.from(e.target.files)] }));
  };

  const resetForm = () => {
    setForm({ name: '', description: '', price: '', duration_minutes: '', thumbnail: null, gallery: [], category: '' });
    setExistingThumbnail(null);
    setExistingGallery([]);
  };

  const handleDelete = async () => {
    if (!editingService || !window.confirm('Are you sure you want to delete this service?')) return;
    try {
      const token = localStorage.getItem('firebaseIdToken');
      await axios.delete(`http://127.0.0.1:8000/api/delete-service/${editingService.id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Service deleted!');
      resetForm();
      setEditingService?.(null);
      onSuccess();
    } catch {
      toast.error('Failed to delete service.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('firebaseIdToken');
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('description', form.description);
    formData.append('price', form.price);
    formData.append('duration_minutes', form.duration_minutes);
    formData.append('category', form.category);
    if (form.thumbnail) formData.append('thumbnail', form.thumbnail);
    form.gallery.forEach((file) => formData.append('gallery', file));

    try {
      const url = editingService
        ? `http://127.0.0.1:8000/api/update-service/${editingService.id}/`
        : 'http://127.0.0.1:8000/api/add-service/';
      await axios({
        method: editingService ? 'put' : 'post',
        url, data: formData,
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${token}` },
      });
      toast.success(editingService ? 'Service updated!' : 'Service created!');
      resetForm();
      setEditingService?.(null);
      onSuccess();
    } catch {
      toast.error('Error saving service.');
    }
  };

  return (
    <Card className="p-6 sm:p-8 max-w-3xl mx-auto">
      <button type="button" onClick={() => navigate('/provider')} className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-800 font-medium mb-6">
        <FaArrowLeft /> Back to Dashboard
      </button>

      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        {editingService ? 'Edit Service' : 'Add New Service'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Service Name</label>
          <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Enter service name" className={fieldClass} required />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
          <select name="category" value={form.category} onChange={handleChange} className={fieldClass} required>
            <option value="">Select a category</option>
            {ALLOWED_SERVICES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} className={fieldClass} rows="4" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Price (Rs.)</label>
            <input type="number" name="price" value={form.price} onChange={handleChange} className={fieldClass} required />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Duration (minutes)</label>
            <input type="number" name="duration_minutes" value={form.duration_minutes} onChange={handleChange} className={fieldClass} required />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Thumbnail</label>
          <input type="file" accept="image/*" onChange={handleThumbnailChange} className="text-sm text-gray-500" />
          {existingThumbnail && (
            <AppImage src={existingThumbnail} alt="Thumbnail" fallback={DEFAULT_SERVICE_IMAGE} className="mt-3 w-32 h-32 object-cover rounded-xl shadow-sm" />
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">Gallery Images</label>
          <input type="file" accept="image/*" multiple onChange={handleGalleryChange} className="text-sm text-gray-500" />
          <div className="mt-3 flex flex-wrap gap-3">
            {existingGallery.map((img) => (
              <AppImage key={img.id} src={img.image} alt="Gallery" fallback={DEFAULT_SERVICE_IMAGE} className="w-24 h-24 object-cover rounded-xl shadow-sm" />
            ))}
            {form.gallery.map((file, idx) => (
              <AppImage key={`new-${idx}`} src={URL.createObjectURL(file)} alt="New" fallback={DEFAULT_SERVICE_IMAGE} className="w-24 h-24 object-cover rounded-xl border-2 border-dashed border-purple-300" />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button type="submit">{editingService ? 'Update Service' : 'Add Service'}</Button>
          {editingService && <Button type="button" variant="danger" onClick={handleDelete}>Delete Service</Button>}
        </div>
      </form>
    </Card>
  );
};

export default ServiceForm;
