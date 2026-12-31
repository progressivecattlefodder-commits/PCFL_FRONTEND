import axios, { AxiosInstance } from 'axios';

import type { ApiResponse, Category, CompanyDetails, GalleryItem } from '@/types';
import type { PaginationMeta } from '@/components/admin/Pagination';
import { uploadImageKit as uploadImageKitFlow, type ImageArea } from './imagekit-upload';

// Keep browser requests on this origin. Next's rewrite forwards /api/* to NestJS,
// so callers avoid direct cross-origin traffic and CORS differences between www.
const BASE_URL = '';

/**
 * Generic record used for flexible API payloads.
 */
type ApiData = Record<string, unknown>;
export type PageRequest = { page: number; limit: number };
export type PaginatedResponse<T> = ApiResponse<T[]> & { pagination: PaginationMeta };
export type { ImageArea } from './imagekit-upload';

/**
 * User Role & Entity Types
 *
 * These are kept exported from this file for compatibility
 * with any existing code importing them from '@/lib/api'.
 */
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
  honorifics?: string | null;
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

export interface TeamMember {
  id: string;
  full_name: string;
  title: string;
  display_order: number;
  is_published: boolean;
  honorifics?: string | null;
  bio?: string;
  image_url?: string;
  translations?: { ne?: Record<string, unknown> };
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

export interface DashboardStats {
  total_products: number;
  published_products: number;
  total_gallery_items: number;
  total_employees: number;
  active_employees: number;
}

export interface ContactInfo {
  phone: string;
  phone_cor: string;
  phone_pro: string;
  email: string;
  address: string;
  address_cor: string;
  address_pro: string;
  social: {
    facebook?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
    tiktok?: string;
    twitter?: string;
  };
  tagline: string;
  metadata?: Record<string, unknown>;
}

export interface LoginResponse {
  user: User;
}

/**
 * API Client Implementation
 */
// Nest returns category relations as objects; the site still displays their names.
function normalizeCategoryItem<T extends { category?: string | { id: string; name: string } | null; category_id?: string | null }>(item: T): T {
  if (!item || typeof item.category !== 'object' || item.category === null) return item;
  return { ...item, category_id: item.category_id ?? item.category.id, category: item.category.name };
}

function normalizeCategoryResponse<T>(response: T): T {
  const result = response as T & { data?: unknown };
  if (Array.isArray(result.data)) result.data = result.data.map(normalizeCategoryItem);
  else if (result.data && typeof result.data === 'object') result.data = normalizeCategoryItem(result.data);
  return response;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: BASE_URL,
      timeout: 90_000,
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Handle unauthorized responses globally
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          if (
            typeof window !== 'undefined' &&
            window.location.pathname.startsWith('/admin')
          ) {
            window.location.href = '/auth/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // ============================================================
  // IMAGEKIT UPLOADS
  // ============================================================

  async uploadImageKit(area: ImageArea, file: File): Promise<{ fileId: string; url: string }> {
    return uploadImageKitFlow(this.client, area, file);
  }

  // ============================================================
  // AUTH
  // ============================================================

  async login(
    emailOrCredentials:
      | string
      | Record<string, string>,
    password?: string
  ) {
    let credentials: Record<
      string,
      string
    >;

    if (
      typeof emailOrCredentials ===
      'string'
    ) {
      credentials = {
        email: emailOrCredentials,
        password: password || '',
      };
    } else {
      credentials = emailOrCredentials;
    }

    const response =
      await this.client.post(
        '/api/auth/login',
        credentials
      );

    return response.data;
  }

  async logout() {
    const response =
      await this.client.post(
        '/api/auth/logout'
      );

    return response.data;
  }

  async getMe() {
    const response =
      await this.client.get(
        '/api/auth/me'
      );

    return response.data;
  }

  // ============================================================
  // PUBLIC ENDPOINTS
  // ============================================================

  async getHero() {
    const response =
      await this.client.get(
        '/api/public/hero'
      );

    return response.data;
  }

  async getBoardMembers() {
    const response =
      await this.client.get(
        '/api/public/board_members'
      );

    return response.data;
  }

  async getPublicTeamMembers() {
    const response = await this.client.get('/api/public/team_members');
    return response.data;
  }

  async getPublicEmployees() {
    const response =
      await this.client.get(
        '/api/public/employees'
      );

    return response.data;
  }

  async getPublicProducts() {
    const response = await this.client.get('/api/public/products');
    return normalizeCategoryResponse(response.data);
  }

  async getPublicCategories(kind: 'product' | 'gallery'): Promise<ApiResponse<Category[]>> {
    const response = await this.client.get(`/api/public/${kind}-categories`);
    return response.data;
  }

  async getPublicProduct(
    slug: string
  ) {
    const response =
      await this.client.get(
        `/api/public/products/${encodeURIComponent(
          slug
        )}`
      );

    return normalizeCategoryResponse(response.data);
  }

  async getPublicGallery(): Promise<
    ApiResponse<GalleryItem[]>
  > {
    const response =
      await this.client.get(
        '/api/public/gallery'
      );

    return normalizeCategoryResponse(response.data) as ApiResponse<GalleryItem[]>;
  }

  async getContent(key: string) {
    const response =
      await this.client.get(
        `/api/public/content/${encodeURIComponent(
          key
        )}`
      );

    return response.data;
  }

  async getAbout() {
    const response =
      await this.client.get(
        '/api/public/about'
      );

    return response.data;
  }

  async getContactInfo() {
    const response =
      await this.client.get(
        '/api/public/contact-info'
      );

    return response.data;
  }

  async getCompanyDetails(): Promise<ApiResponse<CompanyDetails>> {
    const response = await this.client.get('/api/public/company-details');
    return response.data;
  }

  // ============================================================
  // ADMIN ENDPOINTS
  // ============================================================

  async getStats() {
    const response =
      await this.client.get(
        '/api/admin/stats'
      );

    return response.data;
  }

  async getQrAnalytics() {
    const response = await this.client.get('/api/admin/qr');
    return response.data;
  }

  async updateQrTarget(newTargetUrl: string) {
    const response = await this.client.put('/api/admin/qr', {
      new_target_url: newTargetUrl,
    });
    return response.data;
  }

  async updateHero(
    data: ApiData
  ) {
    const response =
      await this.client.put(
        '/api/admin/hero',
        data
      );

    return response.data;
  }

  async getAdminCompanyDetails(): Promise<ApiResponse<CompanyDetails>> {
    const response = await this.client.get('/api/admin/company-details');
    return response.data;
  }

  async updateCompanyDetails(data: Omit<CompanyDetails, 'id' | 'updated_at'>): Promise<ApiResponse<CompanyDetails>> {
    const response = await this.client.put('/api/admin/company-details', data);
    return response.data;
  }

  // ============================================================
  // BOARD MEMBERS
  // ============================================================

  async getAdminBoardMembers(params: PageRequest): Promise<PaginatedResponse<BoardMember>> {
    const response =
      await this.client.get(
        '/api/admin/board_members', { params }
      );

    return response.data;
  }

  async getBoardMemberOrder(): Promise<ApiResponse<BoardMember[]>> {
    const response = await this.client.get('/api/admin/board_members/order');
    return response.data;
  }

  async reorderBoardMembers(ids: string[]): Promise<ApiResponse<{ ids: string[] }>> {
    const response = await this.client.put('/api/admin/board_members/order', { ids });
    return response.data;
  }

  async createBoardMember(
    data: ApiData
  ) {
    const response =
      await this.client.post(
        '/api/admin/board_members',
        data
      );

    return response.data;
  }

  async updateBoardMember(
    id: string | number,
    data: ApiData
  ) {
    const response =
      await this.client.put(
        `/api/admin/board_members/${id}`,
        data
      );

    return response.data;
  }

  async deleteBoardMember(
    id: string | number
  ) {
    const response =
      await this.client.delete(
        `/api/admin/board_members/${id}`
      );

    return response.data;
  }

  // ============================================================
  // TEAM MEMBERS
  // ============================================================

  async getAdminTeamMembers(params: PageRequest): Promise<PaginatedResponse<TeamMember>> {
    const response = await this.client.get('/api/admin/team_members', { params });
    return response.data;
  }

  async getTeamMemberOrder(): Promise<ApiResponse<TeamMember[]>> {
    const response = await this.client.get('/api/admin/team_members/order');
    return response.data;
  }

  async reorderTeamMembers(ids: string[]): Promise<ApiResponse<{ ids: string[] }>> {
    const response = await this.client.put('/api/admin/team_members/order', { ids });
    return response.data;
  }

  async createTeamMember(data: ApiData) {
    const response = await this.client.post('/api/admin/team_members', data);
    return response.data;
  }

  async updateTeamMember(id: string | number, data: ApiData) {
    const response = await this.client.put(`/api/admin/team_members/${id}`, data);
    return response.data;
  }

  async deleteTeamMember(id: string | number) {
    const response = await this.client.delete(`/api/admin/team_members/${id}`);
    return response.data;
  }

  // ============================================================
  // PRODUCTS
  // ============================================================

  async getAdminProducts(params: PageRequest): Promise<PaginatedResponse<Product>> {
    const response =
      await this.client.get(
        '/api/admin/products', { params }
      );

    return normalizeCategoryResponse(response.data);
  }

  async createProduct(
    data: ApiData
  ) {
    const response =
      await this.client.post(
        '/api/admin/products',
        data
      );

    return response.data;
  }

  async updateProduct(
    id: string | number,
    data: ApiData
  ) {
    const response =
      await this.client.put(
        `/api/admin/products/${id}`,
        data
      );

    return response.data;
  }

  async deleteProduct(
    id: string | number
  ) {
    const response =
      await this.client.delete(
        `/api/admin/products/${id}`
      );

    return response.data;
  }

  // ============================================================
  // CATEGORY MANAGEMENT
  // ============================================================

  private categoryPath(kind: 'product' | 'gallery') {
    return `/api/admin/${kind}-categories`;
  }

  async getAdminCategories(kind: 'product' | 'gallery', params: PageRequest): Promise<PaginatedResponse<Category>> {
    const response = await this.client.get(this.categoryPath(kind), { params });
    return response.data;
  }

  async createCategory(kind: 'product' | 'gallery', data: Pick<Category, 'name' | 'slug'> & Partial<Pick<Category, 'description' | 'sort_order'>>): Promise<ApiResponse<Category>> {
    const response = await this.client.post(this.categoryPath(kind), data);
    return response.data;
  }

  async updateCategory(kind: 'product' | 'gallery', id: string, data: Partial<Pick<Category, 'name' | 'slug' | 'description' | 'sort_order'>>): Promise<ApiResponse<Category>> {
    const response = await this.client.put(`${this.categoryPath(kind)}/${id}`, data);
    return response.data;
  }

  async deleteCategory(kind: 'product' | 'gallery', id: string): Promise<ApiResponse<unknown>> {
    const response = await this.client.delete(`${this.categoryPath(kind)}/${id}`);
    return response.data;
  }

  // GALLERY
  // ============================================================

  async getAdminGallery(params: PageRequest): Promise<PaginatedResponse<GalleryItem>> {
    const response =
      await this.client.get(
        '/api/admin/gallery', { params }
      );

    return normalizeCategoryResponse(response.data) as PaginatedResponse<GalleryItem>;
  }

  async createGalleryItem(
    data: Partial<GalleryItem>
  ): Promise<
    ApiResponse<GalleryItem>
  > {
    const response =
      await this.client.post(
        '/api/admin/gallery',
        data
      );

    return response.data;
  }

  async updateGalleryItem(
    id: string | number,
    data: Partial<GalleryItem>
  ): Promise<
    ApiResponse<GalleryItem>
  > {
    const response =
      await this.client.put(
        `/api/admin/gallery/${id}`,
        data
      );

    return response.data;
  }

  async deleteGalleryItem(
    id: string | number
  ): Promise<
    ApiResponse<null>
  > {
    const response =
      await this.client.delete(
        `/api/admin/gallery/${id}`
      );

    return response.data;
  }

  // ============================================================
  // CONTENT
  // ============================================================

  async getAdminContent(params: PageRequest): Promise<PaginatedResponse<ContentBlock>> {
    const response =
      await this.client.get(
        '/api/admin/content', { params }
      );

    return response.data;
  }

  async updateContent(
    key: string,
    data: ApiData
  ) {
    const response =
      await this.client.put(
        `/api/admin/content/${encodeURIComponent(
          key
        )}`,
        data
      );

    return response.data;
  }

  // ============================================================
  // EMPLOYEES
  // ============================================================

  async getEmployees(params: PageRequest): Promise<PaginatedResponse<User>> {
    const response =
      await this.client.get(
        '/api/admin/employees', { params }
      );

    return response.data;
  }

  async createEmployee(
    data: FormData | ApiData
  ) {
    const isFormData =
      data instanceof FormData;

    const response =
      await this.client.post(
        '/api/admin/employees',
        data,
        {
          headers: isFormData
            ? {
                'Content-Type':
                  'multipart/form-data',
              }
            : {},
        }
      );

    return response.data;
  }

  async updateEmployee(
    id: string | number,
    data: FormData | ApiData
  ) {
    const isFormData =
      data instanceof FormData;

    const response =
      await this.client.put(
        `/api/admin/employees/${id}`,
        data,
        {
          headers: isFormData
            ? {
                'Content-Type':
                  'multipart/form-data',
              }
            : {},
        }
      );

    return response.data;
  }

  async deleteEmployee(
    id: string | number
  ) {
    const response =
      await this.client.delete(
        `/api/admin/employees/${id}`
      );

    return response.data;
  }

  async resetEmployeePassword(
    id: string | number,
    newPassword: string
  ) {
    const response =
      await this.client.post(
        `/api/admin/employees/${id}/reset-password`,
        {
          new_password: newPassword,
        }
      );

    return response.data;
  }
}

export const api =
  new ApiClient();

export default api;
