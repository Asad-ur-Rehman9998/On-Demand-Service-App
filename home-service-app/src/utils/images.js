import { resolveMediaUrl } from './authToken';

export const LOGO_SRC = '/house.png';
export const DEFAULT_SERVICE_IMAGE = '/default-service.svg';
export const DEFAULT_PROFILE_IMAGE = '/default-profile.svg';

export function getServiceImageUrl(source) {
  if (!source) return DEFAULT_SERVICE_IMAGE;

  if (typeof source === 'string') {
    return resolveMediaUrl(source) || DEFAULT_SERVICE_IMAGE;
  }

  const thumbnail = resolveMediaUrl(source.thumbnail);
  if (thumbnail) return thumbnail;

  const firstGallery = source.gallery_images?.[0];
  const galleryUrl =
    typeof firstGallery === 'string'
      ? resolveMediaUrl(firstGallery)
      : resolveMediaUrl(firstGallery?.image);

  return galleryUrl || DEFAULT_SERVICE_IMAGE;
}

export function getProfileImageUrl(path) {
  return resolveMediaUrl(path) || DEFAULT_PROFILE_IMAGE;
}
