import { supabase } from './supabase';
import { Cart, Warehouse, Movement, MaintenanceRecord, BackupRecord, CartStatus, User, AppSettings } from './types';

/**
 * كلاس إدارة قاعدة البيانات - نسخة Supabase
 * تم الحفاظ على أسماء الدوال مع تحويلها إلى async/await
 * وإضافة نظام تخزين مؤقت (In-memory Cache) لتقليل الطلبات.
 */
export class Database {
  private cache: {
    warehouses: Warehouse[];
    carts: Cart[];
    movements: Movement[];
    maintenance: MaintenanceRecord[];
    backups: BackupRecord[];
    users: User[];
    settings: AppSettings | null;
  } = {
    warehouses: [],
    carts: [],
    movements: [],
    maintenance: [],
    backups: [],
    users: [],
    settings: null,
  };

  constructor() {}

  /**
   * جلب كافة البيانات من Supabase لتحديث التخزين المؤقت
   */
  async load(): Promise<void> {
    const [wh, ct, mv, mn, bk, us, st] = await Promise.all([
      supabase.from('warehouses').select('*'),
      supabase.from('carts').select('*'),
      supabase.from('movements').select('*'),
      supabase.from('maintenance').select('*'),
      supabase.from('backups').select('*'),
      supabase.from('users').select('*'),
      supabase.from('settings').select('*').single()
    ]);

    this.cache = {
      warehouses: wh.data || [],
      carts: ct.data || [],
      movements: mv.data || [],
      maintenance: mn.data || [],
      backups: bk.data || [],
      users: us.data || [],
      settings: st.data || null
    };
  }

  async getSettings(): Promise<AppSettings> {
    if (!this.cache.settings) await this.load();
    return this.cache.settings!;
  }

  async updateSettings(newSettings: Partial<AppSettings>): Promise<void> {
    const { error } = await supabase.from('settings').update(newSettings).eq('id', 1);
    if (!error) {
      if (this.cache.settings) {
        this.cache.settings = { ...this.cache.settings, ...newSettings };
      }
    }
  }

  async restoreData(jsonData: string): Promise<boolean> {
    try {
      const parsed = JSON.parse(jsonData);
      if (parsed.carts && parsed.warehouses) {
        // حذف البيانات القديمة (تبسيط للعملية)
        await Promise.all([
          supabase.from('carts').delete().neq('id', 0),
          supabase.from('warehouses').delete().neq('id', 0),
          supabase.from('movements').delete().neq('id', 0),
          supabase.from('maintenance').delete().neq('id', 0),
          supabase.from('users').delete().neq('id', 0),
        ]);
        
        // إدراج البيانات المستعادة
        await Promise.all([
          supabase.from('warehouses').insert(parsed.warehouses),
          supabase.from('carts').insert(parsed.carts),
          supabase.from('movements').insert(parsed.movements),
          supabase.from('maintenance').insert(parsed.maintenance),
          supabase.from('users').insert(parsed.users),
          supabase.from('settings').update(parsed.settings).eq('id', 1)
        ]);
        await this.load();
        return true;
      }
    } catch (e) {
      console.error("Restore failed", e);
    }
    return false;
  }

  async getUsers(): Promise<User[]> {
    if (this.cache.users.length === 0) await this.load();
    return this.cache.users;
  }

  async addUser(user: Omit<User, 'id'>): Promise<User> {
    const { data, error } = await supabase.from('users').insert([user]).select().single();
    if (data) {
      this.cache.users.push(data);
      return data;
    }
    throw error;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<void> {
    const { error } = await supabase.from('users').update(updates).eq('id', id);
    if (!error) {
      const idx = this.cache.users.findIndex(u => u.id === id);
      if (idx !== -1) this.cache.users[idx] = { ...this.cache.users[idx], ...updates };
    }
  }

  async deleteUser(id: number): Promise<void> {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (!error) this.cache.users = this.cache.users.filter(u => u.id !== id);
  }

  async getWarehouses(): Promise<Warehouse[]> {
    if (this.cache.warehouses.length === 0) await this.load();
    return this.cache.warehouses;
  }

  async addWarehouse(wh: Omit<Warehouse, 'id' | 'current_count'>): Promise<Warehouse> {
    const newWh = { ...wh, current_count: 0 };
    const { data, error } = await supabase.from('warehouses').insert([newWh]).select().single();
    if (data) {
      this.cache.warehouses.push(data);
      return data;
    }
    throw error;
  }

  async updateWarehouse(id: number, updates: Partial<Warehouse>): Promise<void> {
    const { error } = await supabase.from('warehouses').update(updates).eq('id', id);
    if (!error) {
      const idx = this.cache.warehouses.findIndex(w => w.id === id);
      if (idx !== -1) this.cache.warehouses[idx] = { ...this.cache.warehouses[idx], ...updates };
    }
  }

  async deleteWarehouse(id: number): Promise<boolean> {
    const hasCarts = this.cache.carts.some(c => c.warehouse_id === id);
    if (hasCarts) return false;
    const { error } = await supabase.from('warehouses').delete().eq('id', id);
    if (!error) {
      this.cache.warehouses = this.cache.warehouses.filter(w => w.id !== id);
      return true;
    }
    return false;
  }

  async getCarts(): Promise<Cart[]> {
    if (this.cache.carts.length === 0) await this.load();
    return this.cache.carts;
  }

  async addCart(serial: string, warehouseId: number, status: CartStatus, notes: string): Promise<Cart> {
    const newCart: Omit<Cart, 'id'> = {
      serial_number: serial,
      status,
      warehouse_id: warehouseId,
      last_updated: new Date().toISOString(),
      notes
    };
    const { data, error } = await supabase.from('carts').insert([newCart]).select().single();
    if (data) {
      this.cache.carts.push(data);
      await this.updateWarehouseCount(warehouseId);
      return data;
    }
    throw error;
  }

  async updateCart(id: number, updates: Partial<Cart>): Promise<void> {
    const idx = this.cache.carts.findIndex(c => c.id === id);
    if (idx !== -1) {
      const oldWhId = this.cache.carts[idx].warehouse_id;
      const { data, error } = await supabase.from('carts').update({ ...updates, last_updated: new Date().toISOString() }).eq('id', id).select().single();
      if (data) {
        this.cache.carts[idx] = data;
        const newWhId = data.warehouse_id;
        if (oldWhId !== newWhId) {
          if (oldWhId) await this.updateWarehouseCount(oldWhId);
          if (newWhId) await this.updateWarehouseCount(newWhId);
        }
      }
    }
  }

  async deleteCart(id: number): Promise<void> {
    const cart = this.cache.carts.find(c => c.id === id);
    if (cart) {
      const whId = cart.warehouse_id;
      const { error } = await supabase.from('carts').delete().eq('id', id);
      if (!error) {
        this.cache.carts = this.cache.carts.filter(c => c.id !== id);
        if (whId) await this.updateWarehouseCount(whId);
      }
    }
  }

  async moveCartsBulk(cartIds: number[], toWarehouseId: number, user: string): Promise<void> {
    const toWh = this.cache.warehouses.find(w => w.id === toWarehouseId);
    if (!toWh) return;

    const oldWhIds = new Set<number>();

    for (const id of cartIds) {
      const cart = this.cache.carts.find(c => c.id === id);
      if (cart) {
        if (cart.warehouse_id) oldWhIds.add(cart.warehouse_id);
        const fromWhName = this.cache.warehouses.find(w => w.id === cart.warehouse_id)?.name || "غير محدد";
        
        const { data: updatedCart } = await supabase.from('carts').update({ 
          warehouse_id: toWarehouseId, 
          last_updated: new Date().toISOString() 
        }).eq('id', id).select().single();

        if (updatedCart) {
          const idx = this.cache.carts.findIndex(c => c.id === id);
          this.cache.carts[idx] = updatedCart;
          
          const movement: Omit<Movement, 'id'> = {
            cart_id: id,
            serial_number: cart.serial_number,
            from_warehouse: fromWhName,
            to_warehouse: toWh.name,
            timestamp: new Date().toISOString(),
            user
          };
          const { data: newMov } = await supabase.from('movements').insert([movement]).select().single();
          if (newMov) this.cache.movements.push(newMov);
        }
      }
    }
    
    for (const oldId of oldWhIds) await this.updateWarehouseCount(oldId);
    await this.updateWarehouseCount(toWarehouseId);
  }

  async moveBySequence(prefix: string, quantity: number, toWarehouseId: number, user: string): Promise<number> {
    const matchingCarts = this.cache.carts
      .filter(c => c.serial_number.toLowerCase().startsWith(prefix.toLowerCase()) && c.warehouse_id !== toWarehouseId)
      .slice(0, quantity);
    
    if (matchingCarts.length > 0) {
      await this.moveCartsBulk(matchingCarts.map(c => c.id), toWarehouseId, user);
      return matchingCarts.length;
    }
    return 0;
  }

  async updateWarehouseCount(warehouseId: number): Promise<void> {
    const count = this.cache.carts.filter(c => c.warehouse_id === warehouseId).length;
    await supabase.from('warehouses').update({ current_count: count }).eq('id', warehouseId);
    const wh = this.cache.warehouses.find(w => w.id === warehouseId);
    if (wh) wh.current_count = count;
  }

  async getMaintenance(): Promise<MaintenanceRecord[]> {
    if (this.cache.maintenance.length === 0) await this.load();
    return this.cache.maintenance;
  }

  async addMaintenance(cartId: number, type: string, description: string, cost: number): Promise<MaintenanceRecord | undefined> {
    const cart = this.cache.carts.find(c => c.id === cartId);
    if (!cart) return;
    const record: Omit<MaintenanceRecord, 'id'> = {
      cart_id: cartId,
      serial_number: cart.serial_number,
      type,
      status: 'pending',
      description,
      entry_date: new Date().toISOString(),
      cost
    };
    const { data, error } = await supabase.from('maintenance').insert([record]).select().single();
    if (data) {
      this.cache.maintenance.push(data);
      await this.updateCart(cartId, { status: 'needs_maintenance' });
      return data;
    }
  }

  async updateMaintenance(id: number, updates: Partial<MaintenanceRecord>): Promise<void> {
    const { error } = await supabase.from('maintenance').update(updates).eq('id', id);
    if (!error) {
      const idx = this.cache.maintenance.findIndex(m => m.id === id);
      if (idx !== -1) this.cache.maintenance[idx] = { ...this.cache.maintenance[idx], ...updates };
    }
  }

  async completeMaintenance(id: number): Promise<void> {
    const record = this.cache.maintenance.find(m => m.id === id);
    if (record) {
      const completion_date = new Date().toISOString();
      const { error } = await supabase.from('maintenance').update({ status: 'completed', completion_date }).eq('id', id);
      if (!error) {
        record.status = 'completed';
        record.completion_date = completion_date;
        await this.updateCart(record.cart_id, { status: 'sound' });
      }
    }
  }

  async deleteMaintenance(id: number): Promise<void> {
    const { error } = await supabase.from('maintenance').delete().eq('id', id);
    if (!error) this.cache.maintenance = this.cache.maintenance.filter(m => m.id !== id);
  }

  async getBackups(): Promise<BackupRecord[]> {
    if (this.cache.backups.length === 0) await this.load();
    return this.cache.backups;
  }

  async addBackup(type: 'local' | 'cloud', fileName: string, size: string, status: 'completed' | 'failed', link?: string): Promise<void> {
    const backup: Omit<BackupRecord, 'id'> = { timestamp: new Date().toISOString(), file_name: fileName, type, size, status, link };
    const { data, error } = await supabase.from('backups').insert([backup]).select().single();
    if (data) this.cache.backups.unshift(data);
  }

  async getMovements(): Promise<Movement[]> {
    if (this.cache.movements.length === 0) await this.load();
    return this.cache.movements;
  }

  async exportFullData(): Promise<string> {
    await this.load();
    return JSON.stringify(this.cache, null, 2);
  }
}

export const db = new Database();
