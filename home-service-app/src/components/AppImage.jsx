import React, { useEffect, useState } from 'react';

const AppImage = ({ src, alt, fallback, className = '', loading = 'lazy', onError, ...props }) => {
  const resolvedFallback = fallback || '';
  const [imgSrc, setImgSrc] = useState(src || resolvedFallback);

  useEffect(() => {
    setImgSrc(src || resolvedFallback);
  }, [src, resolvedFallback]);

  const handleError = (event) => {
    if (resolvedFallback && imgSrc !== resolvedFallback) {
      setImgSrc(resolvedFallback);
    }
    onError?.(event);
  };

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      loading={loading}
      decoding="async"
      onError={handleError}
      {...props}
    />
  );
};

export default AppImage;
