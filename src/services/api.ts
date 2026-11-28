import { request } from '@umijs/max';

/** 后端统一响应结构 */
export interface ApiResponse<T> {
  result: number;
  error_msg: string;
  data: T;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  current: number;
  pageSize: number;
}

export type Role = 'admin' | 'user';

export interface CurrentUser {
  id: string;
  /** 用户账号（登录用） */
  username: string;
  /** 用户名 */
  name: string;
  role: Role;
}

export interface User extends CurrentUser {
  status: 'active' | 'disabled';
  created_at: string;
}

/** 1 快手 2 抖音 */
export type AppType = 1 | 2;

export interface UserBrief {
  id: string;
  username: string;
  name: string;
}

export interface Company {
  id: string;
  /** 10 位公司编号，系统自动生成 */
  company_no: string;
  name: string;
  user_id: string;
  user: UserBrief | null;
  contact: string;
  contact_phone: string;
  /** 快手 secret，非必填 */
  ks_secret: string;
  /** 抖音 secret，非必填 */
  dy_secret: string;
  created_at: string;
}

export interface Application {
  id: string;
  name: string;
  type: AppType;
  app_id: string;
  /** 仅超级管理员可见 */
  app_secret?: string;
  company_id: string;
  company: { id: string; name: string; company_no: string; user: UserBrief | null } | null;
  remark: string;
  created_at: string;
}

export const TOKEN_KEY = 'crm_token';

// ---------- 认证 ----------
export const login = (body: { username: string; password: string }) =>
  request<ApiResponse<{ token: string; user: CurrentUser }>>('/api/auth/login', {
    method: 'POST',
    data: body,
    skipErrorHandler: true,
  });

export const getCurrentUser = () =>
  request<ApiResponse<CurrentUser>>('/api/auth/current', { skipErrorHandler: true });

export const logout = () => request<ApiResponse<boolean>>('/api/auth/logout', { method: 'POST' });

// ---------- 用户 ----------
export const listUsers = (params: Record<string, any>) =>
  request<ApiResponse<PageResult<User>>>('/api/users', { params });

export const userOptions = () =>
  request<ApiResponse<{ label: string; value: string }[]>>('/api/users/options');

export const createUser = (data: Partial<User> & { password: string }) =>
  request<ApiResponse<User>>('/api/users', { method: 'POST', data });

export const updateUser = (id: string, data: Partial<User> & { password?: string }) =>
  request<ApiResponse<User>>(`/api/users/${id}`, { method: 'PUT', data });

export const deleteUser = (id: string) =>
  request<ApiResponse<boolean>>(`/api/users/${id}`, { method: 'DELETE' });

// ---------- 公司 ----------
export const listCompanies = (params: Record<string, any>) =>
  request<ApiResponse<PageResult<Company>>>('/api/companies', { params });

export const companyOptions = (params?: { user_id?: string }) =>
  request<ApiResponse<{ label: string; value: string }[]>>('/api/companies/options', { params });

export const createCompany = (data: Partial<Company>) =>
  request<ApiResponse<Company>>('/api/companies', { method: 'POST', data });

export const updateCompany = (id: string, data: Partial<Company>) =>
  request<ApiResponse<Company>>(`/api/companies/${id}`, { method: 'PUT', data });

export const deleteCompany = (id: string) =>
  request<ApiResponse<boolean>>(`/api/companies/${id}`, { method: 'DELETE' });

// ---------- 应用 ----------
export const listApplications = (params: Record<string, any>) =>
  request<ApiResponse<PageResult<Application>>>('/api/applications', { params });

export const getApplication = (id: string) =>
  request<ApiResponse<Application>>(`/api/applications/${id}`);

export const createApplication = (data: Partial<Application>) =>
  request<ApiResponse<Application>>('/api/applications', { method: 'POST', data });

export const updateApplication = (id: string, data: Partial<Application>) =>
  request<ApiResponse<Application>>(`/api/applications/${id}`, { method: 'PUT', data });

export const deleteApplication = (id: string) =>
  request<ApiResponse<boolean>>(`/api/applications/${id}`, { method: 'DELETE' });
