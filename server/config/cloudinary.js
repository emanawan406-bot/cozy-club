import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

cloudinary.config(env.cloudinary);
export const cloudinaryReady = () => Boolean(env.cloudinary.cloud_name && env.cloudinary.api_key && env.cloudinary.api_secret);
export default cloudinary;
