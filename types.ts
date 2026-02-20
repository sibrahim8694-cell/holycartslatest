
export type CartStatus = 'sound' | 'needs_maintenance' | 'damaged';
export type UserRole = 'admin' | 'staff';

export interface User {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  password?: string;
  allowedSections?: string[]; 
  canEdit?: boolean;    
  canDelete?: boolean;  
}

export interface AppSection {
  id: string;
  label: string;
  icon: string;
  enabled: boolean;
  adminOnly: boolean;
}

export interface Warehouse {
  id: number;
  name: string;
  capacity: number;
  current_count: number;
  type: string;
  description: string;
}

export interface Cart {
  id: number;
  serial_number: string;
  status: CartStatus;
  warehouse_id: number | null;
  last_updated: string;
  notes: string;
}

export interface Movement {
  id: number;
  cart_id: number;
  serial_number: string;
  from_warehouse: string | null;
  to_warehouse: string;
  timestamp: string;
  user: string;
}

export interface MaintenanceRecord {
  id: number;
  cart_id: number;
  serial_number: string;
  type: string;
  status: 'pending' | 'in_progress' | 'completed';
  description: string;
  entry_date: string;
  completion_date?: string;
  cost: number;
}

export interface BackupRecord {
  id: number;
  timestamp: string;
  file_name: string;
  type: 'local' | 'cloud';
  size: string;
  status: 'completed' | 'failed';
  link?: string;
}

export interface AppSettings {
  appName: string;
  companyName: string;
  megaEmail: string;
  megaPass: string;
  deletionPassword?: string; // كلمة سر الحذف
  backupTime: string; 
  autoBackupEnabled: boolean;
  sections: AppSection[];
}
