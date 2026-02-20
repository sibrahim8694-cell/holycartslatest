
import { Cart, Warehouse, Movement, MaintenanceRecord, BackupRecord, CartStatus, User, UserRole, AppSettings, AppSection } from './types';

const STORAGE_KEY = 'carts_management_db';

interface DbSchema {
  warehouses: Warehouse[];
  carts: Cart[];
  movements: Movement[];
  maintenance: MaintenanceRecord[];
  backups: BackupRecord[];
  users: User[];
  settings: AppSettings;
}

const INITIAL_SECTIONS: AppSection[] = [
  { id: 'dashboard', label: 'لوحة التحكم', icon: '📊', enabled: true, adminOnly: false },
  { id: 'carts', label: 'إدارة العربات', icon: '🛒', enabled: true, adminOnly: false },
  { id: 'transfer', label: 'نقل العربات', icon: '♿', enabled: true, adminOnly: false },
  { id: 'warehouses', label: 'المستودعات', icon: '🏢', enabled: true, adminOnly: false },
  { id: 'maintenance', label: 'الصيانة', icon: '🔧', enabled: true, adminOnly: false },
  { id: 'reports', label: 'التقارير', icon: '📈', enabled: true, adminOnly: false },
  { id: 'backup', label: 'النسخ الاحتياطي', icon: '💾', enabled: true, adminOnly: false },
  { id: 'users', label: 'المستخدمين', icon: '👤', enabled: true, adminOnly: true },
  { id: 'settings', label: 'الإعدادات', icon: '⚙️', enabled: true, adminOnly: false },
];

const INITIAL_DATA: DbSchema = {
  warehouses: [
    { id: 1, name: 'المستودع الرئيسي', capacity: 5000, current_count: 0, type: 'main', description: 'المستودع المركزي للعمليات' },
    { id: 2, name: 'مستودع الساحة الغربية', capacity: 2000, current_count: 0, type: 'sub', description: 'توزيع الجهة الغربية' },
    { id: 3, name: 'مستودع باب الفتح', capacity: 1500, current_count: 0, type: 'sub', description: 'توزيع الجهة الشمالية' },
    { id: 4, name: 'مستودع جسر الشبيكة', capacity: 1200, current_count: 0, type: 'sub', description: 'توزيع جهة أجياد' },
    { id: 5, name: 'ورشة الصيانة المركزية', capacity: 500, current_count: 0, type: 'maint', description: 'منطقة الإصلاح الرئيسية' }
  ],
  carts: [],
  movements: [],
  maintenance: [],
  backups: [],
  users: [
    { 
      id: 1, 
      username: 'admin', 
      name: 'سعود', 
      role: 'admin', 
      password: 'admin', 
      allowedSections: INITIAL_SECTIONS.map(s => s.id),
      canEdit: true,
      canDelete: true
    }
  ],
  settings: {
    appName: "نظام إدارة العربات - الحرم المكي",
    companyName: "الرئاسة العامة لشؤون المسجد الحرام والمسجد النبوي",
    megaEmail: "ssaud0319@gmail.com",
    megaPass: "saud2026",
    deletionPassword: "", 
    backupTime: "02:00",
    autoBackupEnabled: true,
    sections: INITIAL_SECTIONS
  }
};

export class Database {
  private data: DbSchema;

  constructor() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        this.data = { ...INITIAL_DATA, ...parsed };
      } catch (e) {
        this.data = INITIAL_DATA;
      }
    } else {
      this.data = INITIAL_DATA;
    }
    this.ensureDataIntegrity();
  }

  private ensureDataIntegrity() {
    if (!this.data.settings || !this.data.settings.sections) {
      this.data.settings = INITIAL_DATA.settings;
    }
    INITIAL_SECTIONS.forEach(is => {
      const existing = this.data.settings.sections.find(s => s.id === is.id);
      if (!existing) {
        this.data.settings.sections.push(is);
      } else {
        existing.icon = is.icon; 
      }
    });
    this.save();
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
  }

  getSettings() { return this.data.settings; }
  updateSettings(newSettings: Partial<AppSettings>) {
    this.data.settings = { ...this.data.settings, ...newSettings };
    this.save();
  }

  restoreData(jsonData: string) {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.carts && parsed.warehouses) {
        this.data = parsed;
        this.save();
        return true;
      }
    } catch (e) {
      console.error("Restore failed", e);
    }
    return false;
  }

  getUsers() { return this.data.users; }
  addUser(user: Omit<User, 'id'>) {
    const newUser = { ...user, id: Date.now() };
    this.data.users.push(newUser);
    this.save();
    return newUser;
  }
  updateUser(id: number, updates: Partial<User>) {
    const idx = this.data.users.findIndex(u => u.id === id);
    if (idx !== -1) {
      this.data.users[idx] = { ...this.data.users[idx], ...updates };
      this.save();
    }
  }
  deleteUser(id: number) {
    this.data.users = this.data.users.filter(u => u.id !== id);
    this.save();
  }

  getWarehouses() { return this.data.warehouses; }
  addWarehouse(wh: Omit<Warehouse, 'id' | 'current_count'>) {
    const newWh: Warehouse = { ...wh, id: Date.now(), current_count: 0 };
    this.data.warehouses.push(newWh);
    this.save();
    return newWh;
  }
  updateWarehouse(id: number, updates: Partial<Warehouse>) {
    const idx = this.data.warehouses.findIndex(w => w.id === id);
    if (idx !== -1) {
      this.data.warehouses[idx] = { ...this.data.warehouses[idx], ...updates };
      this.save();
    }
  }
  deleteWarehouse(id: number) {
    const hasCarts = this.data.carts.some(c => c.warehouse_id === id);
    if (hasCarts) return false;
    this.data.warehouses = this.data.warehouses.filter(w => w.id !== id);
    this.save();
    return true;
  }

  getCarts() { return this.data.carts; }
  addCart(serial: string, warehouseId: number, status: CartStatus, notes: string) {
    const newCart: Cart = {
      id: Date.now() + Math.random(),
      serial_number: serial,
      status,
      warehouse_id: warehouseId,
      last_updated: new Date().toISOString(),
      notes
    };
    this.data.carts.push(newCart);
    this.updateWarehouseCount(warehouseId);
    this.save();
    return newCart;
  }
  updateCart(id: number, updates: Partial<Cart>) {
    const idx = this.data.carts.findIndex(c => c.id === id);
    if (idx !== -1) {
      const oldWhId = this.data.carts[idx].warehouse_id;
      this.data.carts[idx] = { ...this.data.carts[idx], ...updates, last_updated: new Date().toISOString() };
      const newWhId = this.data.carts[idx].warehouse_id;
      if (oldWhId !== newWhId) {
        if (oldWhId) this.updateWarehouseCount(oldWhId);
        if (newWhId) this.updateWarehouseCount(newWhId);
      }
      this.save();
    }
  }
  deleteCart(id: number) {
    const cart = this.data.carts.find(c => c.id === id);
    if (cart) {
      const whId = cart.warehouse_id;
      this.data.carts = this.data.carts.filter(c => c.id !== id);
      if (whId) this.updateWarehouseCount(whId);
      this.save();
    }
  }

  moveCart(id: number, toWarehouseId: number, user: string) {
     this.moveCartsBulk([id], toWarehouseId, user);
  }

  moveCartsBulk(cartIds: number[], toWarehouseId: number, user: string) {
    const toWh = this.data.warehouses.find(w => w.id === toWarehouseId);
    if (!toWh) return;

    cartIds.forEach(id => {
      const cart = this.data.carts.find(c => c.id === id);
      if (cart) {
        const oldId = cart.warehouse_id;
        const fromWhName = this.data.warehouses.find(w => w.id === oldId)?.name || "غير محدد";
        cart.warehouse_id = toWarehouseId;
        cart.last_updated = new Date().toISOString();
        this.data.movements.push({
          id: Date.now() + Math.random(),
          cart_id: cart.id,
          serial_number: cart.serial_number,
          from_warehouse: fromWhName,
          to_warehouse: toWh.name,
          timestamp: new Date().toISOString(),
          user
        });
        if (oldId) this.updateWarehouseCount(oldId);
      }
    });
    this.updateWarehouseCount(toWarehouseId);
    this.save();
  }

  moveBySequence(prefix: string, quantity: number, toWarehouseId: number, user: string) {
    const matchingCarts = this.data.carts
      .filter(c => c.serial_number.toLowerCase().startsWith(prefix.toLowerCase()) && c.warehouse_id !== toWarehouseId)
      .slice(0, quantity);
    
    if (matchingCarts.length > 0) {
      this.moveCartsBulk(matchingCarts.map(c => c.id), toWarehouseId, user);
      return matchingCarts.length;
    }
    return 0;
  }

  updateWarehouseCount(warehouseId: number) {
    const warehouse = this.data.warehouses.find(w => w.id === warehouseId);
    if (warehouse) {
      warehouse.current_count = this.data.carts.filter(c => c.warehouse_id === warehouseId).length;
    }
  }

  getMaintenance() { return this.data.maintenance; }
  addMaintenance(cartId: number, type: string, description: string, cost: number) {
    const cart = this.data.carts.find(c => c.id === cartId);
    if (!cart) return;
    const record: MaintenanceRecord = {
      id: Date.now(),
      cart_id: cartId,
      serial_number: cart.serial_number,
      type,
      status: 'pending',
      description,
      entry_date: new Date().toISOString(),
      cost
    };
    cart.status = 'needs_maintenance';
    this.data.maintenance.push(record);
    this.save();
    return record;
  }
  updateMaintenance(id: number, updates: Partial<MaintenanceRecord>) {
    const idx = this.data.maintenance.findIndex(m => m.id === id);
    if (idx !== -1) {
      this.data.maintenance[idx] = { ...this.data.maintenance[idx], ...updates };
      this.save();
    }
  }
  completeMaintenance(id: number) {
    const record = this.data.maintenance.find(m => m.id === id);
    if (record) {
      record.status = 'completed';
      record.completion_date = new Date().toISOString();
      const cart = this.data.carts.find(c => c.id === record.cart_id);
      if (cart) cart.status = 'sound';
      this.save();
    }
  }
  deleteMaintenance(id: number) {
    this.data.maintenance = this.data.maintenance.filter(m => m.id !== id);
    this.save();
  }

  getBackups() { return this.data.backups; }
  addBackup(type: 'local' | 'cloud', fileName: string, size: string, status: 'completed' | 'failed', link?: string) {
    const backup: BackupRecord = { id: Date.now(), timestamp: new Date().toISOString(), file_name: fileName, type, size, status, link };
    this.data.backups.unshift(backup);
    this.save();
  }
  getMovements() { return this.data.movements; }
  exportFullData() { return JSON.stringify(this.data, null, 2); }
}

export const db = new Database();
