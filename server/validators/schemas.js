import { z } from 'zod';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid id');
const image = z.object({ url: z.string().url(), publicId: z.string().optional(), alt: z.string().optional() });

export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1), remember: z.boolean().optional() });
export const forgotSchema = z.object({ email: z.string().email() });
export const resetSchema = z.object({ token: z.string().min(20), password: z.string().min(10, 'Use at least 10 characters') });

export const productSchema = z
  .object({
    name: z.string().min(2).max(160),
    description: z.string().max(5000).default(''),
    shortDescription: z.string().max(300).default(''),
    sku: z.string().min(2).max(60),
    category: objectId,
    images: z.array(image).max(10).default([]),
    price: z.coerce.number().min(0),
    compareAtPrice: z.coerce.number().min(0).optional().nullable(),
    variants: z
      .array(
        z.object({
          _id: objectId.optional(),
          size: z.string().max(30).default(''),
          color: z.string().max(30).default(''),
          sku: z.string().max(60).optional(),
          stock: z.coerce.number().int().min(0),
          priceOverride: z.coerce.number().min(0).optional().nullable(),
          isActive: z.boolean().default(true),
        })
      )
      .min(1, 'Add at least one variant (use a single blank-size variant for simple products)'),
    material: z.string().max(200).default(''),
    specifications: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })).default([]),
    tags: z.array(z.string()).default([]),
    isFeatured: z.boolean().default(false),
    isPublished: z.boolean().default(false),
    status: z.enum(['active', 'sold_out', 'archived']).default('active'),
    seoTitle: z.string().max(70).optional(),
    seoDescription: z.string().max(160).optional(),
  })
  .refine((p) => !p.compareAtPrice || p.compareAtPrice >= p.price, { path: ['compareAtPrice'], message: 'Original price must be higher than the sale price' });

export const categorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().max(80).optional(),
  description: z.string().max(500).default(''),
  group: z.enum(['clothing', 'handmade', 'other']).default('other'),
  image: z.object({ url: z.string().url().optional(), publicId: z.string().optional() }).optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().default(0),
});

export const bannerSchema = z.object({
  placement: z.enum(['hero', 'promo']).default('hero'),
  title: z.string().min(2).max(120),
  subtitle: z.string().max(300).optional(),
  buttonText: z.string().max(40).optional(),
  buttonLink: z.string().max(200).optional(),
  image: z.object({ url: z.string().url().optional(), publicId: z.string().optional() }).optional(),
  isActive: z.boolean().default(true),
  displayOrder: z.coerce.number().int().default(0),
});

export const reviewSchema = z.object({
  customerName: z.string().min(2).max(80),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  comment: z.string().min(5).max(600),
  isPublished: z.boolean().default(false),
});

export const settingsSchema = z.object({
  brandName: z.string().min(1).max(60),
  logo: z.object({ url: z.string().optional(), publicId: z.string().optional() }).optional(),
  favicon: z.object({ url: z.string().optional(), publicId: z.string().optional() }).optional(),
  whatsappNumber: z.string().regex(/^(\d{8,15})?$/, 'Digits only, with country code, no + or spaces (e.g. 923001234567)'),
  contactEmail: z.string().email().optional().or(z.literal('')),
  contactPhone: z.string().max(30).optional(),
  instagramUrl: z.string().url().optional().or(z.literal('')),
  facebookUrl: z.string().url().optional().or(z.literal('')),
  announcement: z.string().max(200).optional(),
  storeAddress: z.string().max(300).optional(),
  deliveryInfo: z.string().max(500).optional(),
  currency: z.string().min(2).max(5),
  lowStockThreshold: z.coerce.number().int().min(0),
  brandStory: z.string().max(1500).optional(),
});

export const inquirySchema = z.object({
  customerName: z.string().min(2).max(80),
  phone: z
    .string()
    .transform((s) => s.replace(/[\s()-]/g, ''))
    .refine((s) => /^\+?[1-9]\d{7,14}$/.test(s), 'Enter a valid phone number with country code, e.g. +923001234567'),
  email: z.string().email().optional().or(z.literal('')),
  deliveryAddress: z.string().min(8).max(300),
  notes: z.string().max(500).optional(),
  items: z
    .array(z.object({ productId: objectId, variantId: objectId, quantity: z.coerce.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['pending', 'contacted', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'unavailable']).optional(),
  internalNotes: z.string().max(2000).optional(),
  deliveryCharge: z.coerce.number().min(0).optional(),
});

export const stockAdjustSchema = z
  .object({
    variantId: objectId,
    change: z.coerce.number().int().optional(),
    set: z.coerce.number().int().min(0).optional(),
    reason: z.string().max(200).default('Manual adjustment'),
  })
  .refine((d) => (d.change !== undefined) !== (d.set !== undefined), { message: 'Send either "change" or "set"' });
