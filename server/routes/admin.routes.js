import { Router } from 'express';
import { asyncHandler as h } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.js';
import { protect, requireRole } from '../middleware/auth.js';
import { loginLimiter, resetLimiter } from '../middleware/rateLimit.js';
import { upload } from '../middleware/upload.js';
import * as S from '../validators/schemas.js';
import * as A from '../controllers/auth.controller.js';
import * as P from '../controllers/product.controller.js';
import * as C from '../controllers/content.controller.js';
import * as I from '../controllers/inquiry.controller.js';
import * as V from '../controllers/inventory.controller.js';
import * as D from '../controllers/dashboard.controller.js';

const r = Router();
// auth (public)
r.post('/login', loginLimiter, validate(S.loginSchema), h(A.login));
r.post('/forgot-password', resetLimiter, validate(S.forgotSchema), h(A.forgotPassword));
r.post('/reset-password', resetLimiter, validate(S.resetSchema), h(A.resetPassword));

// everything below requires an authenticated admin
r.use(protect, requireRole('owner', 'admin'));
r.post('/logout', A.logout);
r.get('/me', A.me);
r.get('/dashboard', h(D.stats));

r.get('/products', h(P.adminList));
r.post('/products', validate(S.productSchema), h(P.adminCreate));
r.get('/products/:id', h(P.adminOne));
r.put('/products/:id', validate(S.productSchema), h(P.adminUpdate));
r.delete('/products/:id', h(P.adminDelete));

r.get('/categories', h(C.catList));
r.post('/categories', validate(S.categorySchema), h(C.catCreate));
r.put('/categories/:id', validate(S.categorySchema), h(C.catUpdate));
r.delete('/categories/:id', h(C.catDelete));

r.get('/inventory', h(V.list));
r.get('/inventory/low-stock', h(V.lowStock));
r.get('/inventory/history', h(V.history));
r.put('/inventory/:id', validate(S.stockAdjustSchema), h(V.adjust));

r.get('/inquiries', h(I.adminList));
r.get('/inquiries/:id', h(I.adminOne));
r.put('/inquiries/:id', validate(S.inquiryUpdateSchema), h(I.adminUpdate));
r.delete('/inquiries/:id', h(I.adminDelete));

r.get('/banners', h(C.banners.list));
r.post('/banners', validate(S.bannerSchema), h(C.banners.create));
r.put('/banners/:id', validate(S.bannerSchema), h(C.banners.update));
r.delete('/banners/:id', h(C.banners.remove));

r.get('/reviews', h(C.reviews.list));
r.post('/reviews', validate(S.reviewSchema), h(C.reviews.create));
r.put('/reviews/:id', validate(S.reviewSchema), h(C.reviews.update));
r.delete('/reviews/:id', h(C.reviews.remove));

r.get('/settings', h(C.settingsGet));
r.put('/settings', validate(S.settingsSchema), h(C.settingsUpdate));

r.post('/upload', upload.array('images', 10), h(C.uploadImages));
r.post('/upload/delete', h(C.deleteImage));
export default r;
