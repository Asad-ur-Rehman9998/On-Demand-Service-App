import React from 'react';
import Slider from 'react-slick';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';
import { useNavigate } from 'react-router-dom';
import AppImage from './AppImage';
import Button from './ui/Button';
import { DEFAULT_SERVICE_IMAGE, getServiceImageUrl } from '../utils/images';
import 'slick-carousel/slick/slick.css';
import 'slick-carousel/slick/slick-theme.css';

const AboutUsSection = ({ services }) => {
  const { ref, inView } = useInView({ triggerOnce: true });
  const navigate = useNavigate();
  const hasServices = services.length > 0;

  const stats = [
    { label: 'Active Users', value: 12000 },
    { label: 'Total Services', value: services.length },
    { label: 'Subscribed Providers', value: 400 },
    { label: 'Monthly Visits', value: 25000 },
  ];

  const sliderSettings = {
    dots: true,
    infinite: hasServices && services.length > 3,
    speed: 600,
    slidesToShow: 3,
    slidesToScroll: 1,
    autoplay: hasServices,
    autoplaySpeed: 4000,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 2 } },
      { breakpoint: 640, settings: { slidesToShow: 1 } },
    ],
  };

  return (
    <section className="py-16 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">About Us</h2>
          <p className="mt-4 text-gray-600 max-w-2xl mx-auto leading-relaxed">
            On-Demand Services connects customers with trusted local providers. From plumbing to AC repair,
            we help you find, book, and trust home services quickly and reliably.
          </p>
        </div>

        {hasServices ? (
          <Slider {...sliderSettings}>
            {services.map((service) => (
              <div key={service.id} className="px-3">
                <article
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden cursor-pointer hover:shadow-xl transition-all duration-300"
                  onClick={() => navigate(`/services/${service.id}`)}
                >
                  <AppImage
                    src={getServiceImageUrl(service)}
                    alt={service.name}
                    fallback={DEFAULT_SERVICE_IMAGE}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-gray-900">{service.name}</h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{service.description}</p>
                  </div>
                </article>
              </div>
            ))}
          </Slider>
        ) : (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-200">
            <p className="text-gray-500 mb-4">Services will appear here as providers join the platform.</p>
            <Button onClick={() => navigate('/services')}>Explore Services</Button>
          </div>
        )}

        <div ref={ref} className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mt-14">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 p-6 text-center shadow-sm hover:shadow-md transition-shadow">
              <p className="text-2xl sm:text-3xl font-bold text-purple-600">
                {inView && <CountUp end={stat.value} duration={2} separator="," suffix={i !== 1 ? '+' : ''} />}
              </p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutUsSection;
