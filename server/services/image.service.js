import cloudinary, { cloudinaryReady } from '../config/cloudinary.js';
import { ApiError } from '../utils/ApiError.js';

export function uploadBuffer(buffer, folder = 'cozy-club') {
  if (!cloudinaryReady()) throw new ApiError(503, 'Image storage (Cloudinary) is not configured on the server');
  return new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder, resource_type: 'image', transformation: [{ width: 1600, crop: 'limit' }, { quality: 'auto', fetch_format: 'auto' }] }, (err, r) =>
        err ? reject(err) : resolve({ url: r.secure_url, publicId: r.public_id })
      )
      .end(buffer);
  });
}
export async function destroyImages(publicIds = []) {
  if (!cloudinaryReady()) return;
  await Promise.allSettled(publicIds.filter(Boolean).map((id) => cloudinary.uploader.destroy(id)));
}
