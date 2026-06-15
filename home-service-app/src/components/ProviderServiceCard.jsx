import React from 'react';
import { useNavigate } from 'react-router-dom';
import AppImage from './AppImage';
import Badge from './ui/Badge';
import { DEFAULT_SERVICE_IMAGE, getServiceImageUrl } from '../utils/images';

const ProviderServiceCard = ({ service }) => {
  const navigate = useNavigate();

  return (
    <article
      onClick={() => navigate(`/provider/services/${service.id}/edit`)}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden cursor-pointer hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
    >
      <AppImage
        src={getServiceImageUrl(service)}
        alt={service.name}
        fallback={DEFAULT_SERVICE_IMAGE}
        className="w-full h-44 object-cover"
      />
      <div className="p-5">
        <Badge>{service.category}</Badge>
        <h3 className="text-lg font-bold text-gray-900 mt-2">{service.name}</h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{service.description}</p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-50">
          <span className="text-purple-700 font-bold">Rs.{service.price}</span>
          <span className="text-xs text-gray-400">{service.duration_minutes} min</span>
        </div>
      </div>
    </article>
  );
};

export default ProviderServiceCard;
