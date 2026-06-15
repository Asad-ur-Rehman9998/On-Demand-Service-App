import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Menu, Transition } from '@headlessui/react';
import { Bars3Icon, XMarkIcon, UserCircleIcon } from '@heroicons/react/24/solid';
import { FaUser, FaExchangeAlt } from 'react-icons/fa';
import { onAuthStateChanged } from 'firebase/auth';
import axios from 'axios';
import { auth } from '../firebase';
import { getAuthToken, resolveMediaUrl } from '../utils/authToken';
import { DEFAULT_PROFILE_IMAGE, LOGO_SRC } from '../utils/images';
import AppImage from './AppImage';
import ProviderProfileForm from './ProviderProfileForm';
import Modal from './ui/Modal';

const ProviderNavbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profileImage, setProfileImage] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const fetchImage = async () => {
    try {
      const token = await getAuthToken();
      if (!token) {
        setProfileImage(null);
        return;
      }
      const res = await axios.get('http://127.0.0.1:8000/api/profile/', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfileImage(resolveMediaUrl(res.data?.profile_picture));
    } catch (err) {
      if (err.response?.status !== 401 && err.response?.status !== 403) {
        console.error('Profile fetch error:', err);
      }
      setProfileImage(null);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) fetchImage();
      else setProfileImage(null);
    });
    return () => unsubscribe();
  }, []);

  const menuItems = [
    { name: 'Dashboard', path: '/provider', onClick: () => navigate('/provider') },
    { name: 'Services', path: '/provider/servicess', onClick: () => navigate('/provider/servicess') },
    { name: 'Bookings', path: '/provider/bookings', onClick: () => navigate('/provider/bookings') },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className="bg-white/95 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <button
              type="button"
              onClick={() => navigate('/provider')}
              className="flex items-center gap-2.5"
            >
              <AppImage src={LOGO_SRC} alt="Provider panel" className="h-9 w-auto" loading="eager" />
              <div className="text-left hidden sm:block">
                <span className="text-lg font-bold text-purple-700 block leading-tight">Provider Panel</span>
                <span className="text-xs text-gray-400">Manage your business</span>
              </div>
            </button>

            <div className="hidden md:flex items-center gap-1">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={item.onClick}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive(item.path)
                      ? 'bg-purple-100 text-purple-700'
                      : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
                  }`}
                >
                  {item.name}
                </button>
              ))}

              <Menu as="div" className="relative ml-3">
                <Menu.Button className="p-1 rounded-full hover:ring-2 hover:ring-purple-200 transition-all">
                  {profileImage ? (
                    <AppImage
                      src={profileImage}
                      alt="Profile"
                      fallback={DEFAULT_PROFILE_IMAGE}
                      className="w-9 h-9 rounded-full object-cover ring-2 ring-purple-500 ring-offset-2"
                    />
                  ) : (
                    <UserCircleIcon className="w-9 h-9 text-gray-400" />
                  )}
                </Menu.Button>
                <Transition
                  enter="transition ease-out duration-100"
                  enterFrom="transform scale-95 opacity-0"
                  enterTo="transform scale-100 opacity-100"
                  leave="transition ease-in duration-75"
                  leaveFrom="transform scale-100 opacity-100"
                  leaveTo="transform scale-95 opacity-0"
                >
                  <Menu.Items className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-gray-100 shadow-xl py-1 z-20">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          type="button"
                          onClick={() => setShowProfileModal(true)}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm ${active ? 'bg-purple-50 text-purple-700' : 'text-gray-700'}`}
                        >
                          <FaUser className="text-purple-600" /> My Profile
                        </button>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          type="button"
                          onClick={() => navigate('/')}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm ${active ? 'bg-purple-50 text-purple-700' : 'text-gray-700'}`}
                        >
                          <FaExchangeAlt className="text-purple-600" /> Switch to Customer
                        </button>
                      )}
                    </Menu.Item>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>

            <button
              type="button"
              className="md:hidden p-2 text-gray-600 rounded-lg"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 px-4 py-4 space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => { item.onClick(); setMobileMenuOpen(false); }}
                className={`block w-full text-left px-4 py-3 rounded-xl text-sm font-medium ${
                  isActive(item.path) ? 'bg-purple-100 text-purple-700' : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                {item.name}
              </button>
            ))}
            <button type="button" onClick={() => { setShowProfileModal(true); setMobileMenuOpen(false); }} className="flex items-center gap-3 w-full px-4 py-3 text-sm text-gray-700 rounded-xl hover:bg-gray-50">
              <FaUser className="text-purple-600" /> My Profile
            </button>
            <button type="button" onClick={() => navigate('/')} className="flex items-center gap-3 w-full px-4 py-3 text-sm text-gray-700 rounded-xl hover:bg-gray-50">
              <FaExchangeAlt className="text-purple-600" /> Switch to Customer
            </button>
          </div>
        )}
      </nav>

      {showProfileModal && (
        <Modal title="My Profile" onClose={() => setShowProfileModal(false)} size="lg">
          <ProviderProfileForm
            onClose={() => {
              setShowProfileModal(false);
              fetchImage();
            }}
          />
        </Modal>
      )}
    </>
  );
};

export default ProviderNavbar;
