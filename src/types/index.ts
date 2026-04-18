export type UserRole = 'super_admin' | 'admin' | 'manager' | 'cashier' | 'staff' | 'cleaning' | 'security';

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar_url: string;
  cinema_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Cinema {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
  manager_id: string | null;
  total_screens: number;
  status: 'active' | 'inactive' | 'maintenance';
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface Screen {
  id: string;
  cinema_id: string;
  name: string;
  screen_type: 'standard' | 'imax' | '4dx' | 'dolby' | 'vip';
  total_rows: number;
  seats_per_row: number;
  total_capacity: number;
  status: 'active' | 'inactive' | 'maintenance';
  created_at: string;
  cinema?: Cinema;
}

export interface Seat {
  id: string;
  screen_id: string;
  row_label: string;
  seat_number: number;
  seat_type: 'standard' | 'premium' | 'vip' | 'wheelchair';
  is_active: boolean;
}

export interface Movie {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  genre: string[];
  language: string;
  release_date: string;
  cast_members: string[];
  director: string;
  rating: 'U' | 'UA' | 'A' | 'S';
  imdb_score: number;
  poster_url: string;
  trailer_url: string;
  status: 'upcoming' | 'now_showing' | 'ended';
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface Show {
  id: string;
  movie_id: string;
  screen_id: string;
  cinema_id: string;
  show_date: string;
  start_time: string;
  end_time: string;
  base_price: number;
  premium_price: number;
  vip_price: number;
  status: 'scheduled' | 'ongoing' | 'completed' | 'cancelled';
  available_seats: number;
  booked_seats: number;
  created_at: string;
  movie?: Movie;
  screen?: Screen;
  cinema?: Cinema;
}

export interface Booking {
  id: string;
  booking_number: string;
  show_id: string;
  user_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  total_seats: number;
  subtotal: number;
  discount: number;
  taxes: number;
  total_amount: number;
  payment_method: 'card' | 'upi' | 'wallet' | 'cash' | 'online';
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_reference: string;
  booking_type: 'online' | 'counter';
  status: 'confirmed' | 'cancelled' | 'used' | 'expired';
  qr_code: string;
  coupon_code: string;
  booked_at: string;
  created_at: string;
  show?: Show;
}

export interface BookingSeat {
  id: string;
  booking_id: string;
  seat_id: string;
  show_id: string;
  seat_type: string;
  price: number;
  seat?: Seat;
}

export interface Staff {
  id: string;
  profile_id: string | null;
  cinema_id: string;
  employee_id: string;
  full_name: string;
  email: string;
  phone: string;
  role: 'manager' | 'cashier' | 'staff' | 'cleaning' | 'security' | 'technician';
  department: string;
  join_date: string;
  salary: number;
  status: 'active' | 'inactive' | 'on_leave';
  address: string;
  emergency_contact: string;
  created_at: string;
  updated_at: string;
  cinema?: Cinema;
}

export interface Attendance {
  id: string;
  staff_id: string;
  cinema_id: string;
  date: string;
  check_in: string | null;
  check_out: string | null;
  status: 'present' | 'absent' | 'half_day' | 'leave' | 'holiday';
  notes: string;
  created_at: string;
  staff?: Staff;
}

export interface Payroll {
  id: string;
  staff_id: string;
  cinema_id: string;
  month: number;
  year: number;
  basic_salary: number;
  allowances: number;
  deductions: number;
  net_salary: number;
  paid_at: string | null;
  status: 'pending' | 'paid' | 'hold';
  notes: string;
  created_at: string;
  staff?: Staff;
}

export interface InventoryItem {
  id: string;
  cinema_id: string;
  name: string;
  category: 'food' | 'beverage' | 'merchandise' | 'supplies' | 'equipment';
  sku: string;
  unit: 'pcs' | 'kg' | 'litre' | 'box' | 'pack';
  current_stock: number;
  min_stock_level: number;
  max_stock_level: number;
  unit_cost: number;
  selling_price: number;
  supplier: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  cinema?: Cinema;
}

export interface InventoryTransaction {
  id: string;
  item_id: string;
  cinema_id: string;
  transaction_type: 'stock_in' | 'stock_out' | 'adjustment' | 'sale' | 'waste';
  quantity: number;
  unit_price: number;
  total_value: number;
  reference: string;
  notes: string;
  created_by: string | null;
  created_at: string;
  item?: InventoryItem;
}

export interface Expense {
  id: string;
  cinema_id: string;
  category: 'rent' | 'utilities' | 'maintenance' | 'salary' | 'marketing' | 'supplies' | 'insurance' | 'other';
  description: string;
  amount: number;
  expense_date: string;
  payment_method: 'cash' | 'bank' | 'card' | 'upi';
  receipt_url: string;
  approved_by: string | null;
  status: 'pending' | 'approved' | 'rejected';
  created_by: string | null;
  created_at: string;
  cinema?: Cinema;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discount_type: 'percentage' | 'flat';
  discount_value: number;
  min_booking_amount: number;
  max_discount: number;
  usage_limit: number;
  used_count: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  resource_type: string;
  resource_id: string;
  old_data: Record<string, unknown> | null;
  new_data: Record<string, unknown> | null;
  ip_address: string;
  created_at: string;
}

export type Page =
  | 'dashboard'
  | 'cinemas'
  | 'screens'
  | 'movies'
  | 'shows'
  | 'booking'
  | 'bookings'
  | 'staff'
  | 'attendance'
  | 'payroll'
  | 'inventory'
  | 'expenses'
  | 'reports'
  | 'accounting'
  | 'coupons'
  | 'audit-logs'
  | 'settings';
