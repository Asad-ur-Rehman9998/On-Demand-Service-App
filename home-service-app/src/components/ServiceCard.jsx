import React from 'react';
import { Link } from 'react-router-dom';
import AppImage from './AppImage';
import Badge from './ui/Badge';
import { DEFAULT_SERVICE_IMAGE, getServiceImageUrl } from '../utils/images';

const ServiceCard = ({ service }) => (
  <Link to={`/services/${service.id}`} className="group block">
    <article className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="relative overflow-hidden">
        <AppImage
          src={getServiceImageUrl(service)}
          alt={service.name}
          fallback={DEFAULT_SERVICE_IMAGE}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3">
          <Badge>{service.category || 'Service'}</Badge>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 group-hover:text-purple-700 transition-colors line-clamp-1">
          {service.name}
        </h3>
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{service.description}</p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
          <span className="text-purple-700 font-bold text-lg">Rs.{service.price}</span>
          {service.provider_name && (
            <span className="text-xs text-gray-400 truncate max-w-[50%]">{service.provider_name}</span>
          )}
        </div>
      </div>
    </article>
  </Link>
);

export default ServiceCard;
