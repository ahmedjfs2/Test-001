export interface Filament {
  id: number;
  sku?: string;
  material: string;
  vendor: string;
  color: string;
  hex_code?: string;
  weight_g: number;
  tare_weight_g: number;
  price_per_kg: number;
  diameter: number;
  shelf?: string;
  min_stock: number;
  nozzle_temp?: number;
  bed_temp?: number;
  purchase_url?: string;
  status: 'sealed' | 'active' | 'drying' | 'empty';
  created_at: string;
}

export interface InventoryLog {
  id: number;
  filament_id: number;
  type: 'add' | 'remove' | 'set';
  amount: number;
  notes?: string;
  timestamp: string;
  // Joined fields
  material?: string;
  vendor?: string;
  color?: string;
  hex_code?: string;
}
