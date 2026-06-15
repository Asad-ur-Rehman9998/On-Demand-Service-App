import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { onAuthStateChanged } from 'firebase/auth';
import { toast } from 'react-toastify';
import { FaCamera } from 'react-icons/fa';
import { auth } from '../firebase';
import { getAuthToken, resolveMediaUrl } from '../utils/authToken';
import { DEFAULT_PROFILE_IMAGE } from '../utils/images';
import AppImage from './AppImage';
import Button from './ui/Button';

const fieldClass = 'w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/30 focus:border-purple-500 transition-all';

const ProviderProfileForm = ({ onClose }) => {
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');
  const [location, setLocation] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [existingProfile, setExistingProfile] = useState(null);
  const [profileImage, setProfileImage] = useState(null);
  const [newImageFile, setNewImageFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;
        const res = await axios.get('http://127.0.0.1:8000/api/profile/', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data?.id) {
          setExistingProfile(res.data);
          setFullName(res.data.full_name || '');
          setBio(res.data.bio || '');
          setLocation(res.data.location || '');
          setEmail(res.data.email || '');
          setPhone(res.data.phone || '');
          setProfileImage(resolveMediaUrl(res.data.profile_picture));
        }
      } catch (err) {
        if (err.response?.status !== 401 && err.response?.status !== 403) {
          console.error('Profile fetch error:', err);
        }
      }
    };
    const unsubscribe = onAuthStateChanged(auth, (user) => { if (user) fetchProfile(); });
    return () => unsubscribe();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setNewImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setProfileImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append('full_name', fullName);
    form.append('bio', bio);
    form.append('location', location);
    form.append('email', email);
    form.append('phone', phone);
    if (newImageFile) form.append('profile_picture', newImageFile);

    const token = await getAuthToken();
    if (!token) { toast.error('Please log in again'); return; }

    try {
      const isUpdate = existingProfile?.id;
      await axios({
        method: isUpdate ? 'put' : 'post',
        url: isUpdate ? 'http://127.0.0.1:8000/api/update-profile/' : 'http://127.0.0.1:8000/api/create-profile/',
        data: form,
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Profile saved successfully!');
      onClose?.();
    } catch {
      toast.error('Failed to save profile');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-col items-center">
        <button
          type="button"
          className="relative w-28 h-28 rounded-full bg-purple-50 overflow-hidden shadow-md ring-4 ring-purple-100"
          onClick={() => fileInputRef.current.click()}
        >
          {profileImage ? (
            <AppImage src={profileImage} alt="Profile" fallback={DEFAULT_PROFILE_IMAGE} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-purple-400 text-sm font-medium">Upload Photo</div>
          )}
          <div className="absolute bottom-1 right-1 bg-white p-1.5 rounded-full shadow">
            <FaCamera className="text-purple-600 text-sm" />
          </div>
        </button>
        <input type="file" accept="image/*" onChange={handleImageChange} ref={fileInputRef} className="hidden" />
      </div>

      {[
        { label: 'Full Name', value: fullName, set: setFullName, type: 'text', placeholder: 'Your Name' },
        { label: 'Email', value: email, set: setEmail, type: 'email', placeholder: 'Email address' },
        { label: 'Phone', value: phone, set: setPhone, type: 'tel', placeholder: 'Phone number' },
        { label: 'Location', value: location, set: setLocation, type: 'text', placeholder: 'City, State' },
      ].map((f) => (
        <div key={f.label}>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">{f.label}</label>
          <input type={f.type} value={f.value} onChange={(e) => f.set(e.target.value)} placeholder={f.placeholder} required className={fieldClass} />
        </div>
      ))}

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Bio</label>
        <textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell us about yourself" required className={fieldClass} rows={3} />
      </div>

      <Button type="submit" className="w-full">Save Profile</Button>
    </form>
  );
};

export default ProviderProfileForm;
