import { z } from "zod";
export const registerSchema = z.object({ name: z.string().min(2), email: z.string().email().optional(), phone: z.string().min(8).optional(), password: z.string().min(6) }).refine((d) => d.email || d.phone, { message: "Email or phone is required" });
export const loginSchema = z.object({ email: z.string().optional(), phone: z.string().optional(), password: z.string().min(1) });
export const profileSchema = z.object({ name: z.string().min(2).optional(), phone: z.string().min(8).optional(), locale: z.enum(["KM", "EN"]).optional() });
export const productSchema = z.object({ nameEn: z.string().min(2), nameKm: z.string().min(2), categoryId: z.string(), brandId: z.string().optional(), descriptionEn: z.string().optional(), descriptionKm: z.string().optional(), isFeatured: z.boolean().optional() });
export const variantSchema = z.object({ sku: z.string().min(2), size: z.string().optional(), color: z.string().optional(), priceCents: z.number().int().min(0), compareAtCents: z.number().int().min(0).optional(), stock: z.number().int().min(0) });
export const checkoutSchema = z.object({ addressId: z.string().optional(), paymentMethod: z.enum(["CASH", "ABA", "KHQR", "ACLEDA", "CARD"]), promoCode: z.string().optional(), note: z.string().optional() });
export const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().max(1000).optional() });
