import { config } from '../config';

export const generateImageUrl = (filename: string | null): string | null => {
  if (!filename) return null;

  const baseUrl =
    config.NODE_ENV === 'development'
      ? `http://localhost:${config.PORT}`
      : process.env.API_BASE_URL || `http://localhost:${config.PORT}`;

  return `${baseUrl}/uploads/${filename}`;
};

export const getImageFilename = (fullUrl: string | null): string | null => {
  if (!fullUrl) return null;

  const parts = fullUrl.split('/uploads/');
  return parts.length > 1 ? parts[1] : null;
};
