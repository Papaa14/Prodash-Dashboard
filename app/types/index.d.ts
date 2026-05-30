import type { AvatarProps } from "@nuxt/ui";

export type UserStatus = "subscribed" | "unsubscribed" | "bounced";
export type SaleStatus = "paid" | "failed" | "refunded";
export type TenantStatus = 'active' | 'trial' | 'suspended' | 'expired';

export interface User {
  id: number;
  name: string;
  email: string;
  avatar?: AvatarProps;
  status: UserStatus;
  location: string;
}
export interface ApiResponse<T> {
  success: boolean
  data: T
  error: string | null
  message: string
}
export interface Company {
  id: number;
  company_name: string;
  plan_id: number;
  email: string;
  name: string;
  password: string;
  phone: string;
  address: string;
  avatar?: AvatarProps;
  status: string;
}
export interface AuthUser {
  id: number
  name: string
  email: string
  role: string
  tenant_id: number
}
export interface Plan {
  id: number
  name: string
  description: string
  price: string
  billing_cycle: string
  max_clients: number
  is_active: boolean
  is_free_trial: boolean
  trial_days: number
}

export interface Tenant {
  id: number
  company_name: string
  email: string
  phone: string
  address: string
  logo: string | null
  voucher_prefix: string
  plan_id: number
  trial_ends_at: string | null
  subscription_ends_at: string | null
  status: TenantStatus
  data: Record<string, any> | null
  created_at: string
  updated_at: string
  plan: Plan 
}


export interface Mail {
  id: number;
  unread?: boolean;
  from: User;
  subject: string;
  body: string;
  date: string;
}

export interface Member {
  name: string;
  username: string;
  role: "member" | "owner";
  avatar: AvatarProps;
}

export interface Stat {
  title: string;
  icon: string;
  value: number | string;
  variation: number;
  formatter?: (value: number) => string;
}

export interface Sale {
  id: string;
  date: string;
  status: SaleStatus;
  email: string;
  amount: number;
}

export interface Notification {
  id: number;
  unread?: boolean;
  sender: User;
  body: string;
  date: string;
}

export type Period = "daily" | "weekly" | "monthly";

export interface Range {
  start: Date;
  end: Date;
}
