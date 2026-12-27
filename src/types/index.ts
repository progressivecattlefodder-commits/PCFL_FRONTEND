export type UserRole = 'superadmin' | 'admin';

export interface User {
  id: string;
  email: string;
  full_name: string;
  full_name_ne?: string;
  title: string;
  title_ne?: string;
  role: UserRole;
  is_active: boolean;
  avatar_url?: string;
  created_at: string;
  last_login?: string;
}

export interface BoardMember {
  id: string;
  full_name: string;
  title: string;
  bio?: string;
  translations?: { ne?: Record<string, unknown> };
  image_url?: string;
  sort_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description?: string;
  category: string;
  category_id?: string;
  image_url?: string;
  is_published: boolean;
  sort_order: number;
  features: string[];
  translations?: { ne?: Record<string, unknown> };
  created_at: string;
  updated_at: string;
  created_by: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  description?: string;
  image_url: string;
  category?: string;
  category_id?: string | null;
  translations?: { ne?: Record<string, unknown> };
  sort_order: number;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
  created_by?: string;
}

export interface ContentBlock {
  id: string;
  key: string;
  title: string;
  content: string;
  content_type: string;
  metadata: Record<string, unknown>;
  translations?: { ne?: Record<string, unknown> };
  is_published: boolean;
  updated_at: string;
  updated_by?: string;
}

export interface HeroSection {
  id: string;
  heading: string;
  subheading: string;
  description: string;
  primary_cta_text: string;
  primary_cta_link: string;
  secondary_cta_text: string;
  secondary_cta_link: string;
  translations?: { ne?: Record<string, unknown> };
  background_image_url?: string;
  is_active: boolean;
  updated_at: string;
}

export interface CompanyDetails {
  id: number;
  office_location: string;
  primary_email: string;
  secondary_emails: string[];
  contact_numbers: string[];
  social_links: Record<string, string>;
  updated_at: string;
}

export interface DashboardStats {
  total_products: number;
  published_products: number;
  total_gallery_items: number;
  total_employees: number;
  active_employees: number;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface LoginResponse {
  user: User;
}

export interface ContactInfo {
  phone: string;
  phone_cor: string;
  phone_pro: string;
  email: string;
  address_cor: string;
  address_pro: string;
  address: string;
  social: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    tiktok?: string;
    twitter?: string;
  };
  tagline: string;
}
