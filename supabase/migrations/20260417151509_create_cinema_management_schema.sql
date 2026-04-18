
/*
  # Multi-Cinema Management System - Complete Database Schema

  ## Overview
  Full database schema for a multi-cinema management system including:
  - Cinema locations and screens
  - Movie catalog and show scheduling
  - Booking system with seat selection
  - Staff management and payroll
  - Inventory and expenses
  - Audit logging

  ## Security
  RLS enabled on all tables with role-based policies.
*/

-- ─── PROFILES ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'staff' CHECK (role IN ('super_admin','admin','manager','cashier','staff','cleaning','security')),
  phone text DEFAULT '',
  avatar_url text DEFAULT '',
  cinema_id uuid,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Allow profile creation on signup"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

-- ─── CINEMAS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS cinemas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  state text NOT NULL DEFAULT '',
  country text NOT NULL DEFAULT 'India',
  phone text DEFAULT '',
  email text DEFAULT '',
  manager_id uuid,
  total_screens integer DEFAULT 0,
  status text DEFAULT 'active' CHECK (status IN ('active','inactive','maintenance')),
  image_url text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE cinemas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view cinemas"
  ON cinemas FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert cinemas"
  ON cinemas FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

CREATE POLICY "Admins can update cinemas"
  ON cinemas FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── SCREENS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS screens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cinema_id uuid NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
  name text NOT NULL,
  screen_type text DEFAULT 'standard' CHECK (screen_type IN ('standard','imax','4dx','dolby','vip')),
  total_rows integer NOT NULL DEFAULT 10,
  seats_per_row integer NOT NULL DEFAULT 15,
  total_capacity integer GENERATED ALWAYS AS (total_rows * seats_per_row) STORED,
  status text DEFAULT 'active' CHECK (status IN ('active','inactive','maintenance')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE screens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view screens"
  ON screens FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage screens"
  ON screens FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can update screens"
  ON screens FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── SEATS ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS seats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  screen_id uuid NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  row_label text NOT NULL,
  seat_number integer NOT NULL,
  seat_type text DEFAULT 'standard' CHECK (seat_type IN ('standard','premium','vip','wheelchair')),
  is_active boolean DEFAULT true,
  UNIQUE (screen_id, row_label, seat_number)
);

ALTER TABLE seats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view seats"
  ON seats FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage seats"
  ON seats FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can update seats"
  ON seats FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── MOVIES ──────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS movies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text DEFAULT '',
  duration_minutes integer NOT NULL DEFAULT 120,
  genre text[] DEFAULT '{}',
  language text DEFAULT 'English',
  release_date date,
  cast_members text[] DEFAULT '{}',
  director text DEFAULT '',
  rating text DEFAULT 'U' CHECK (rating IN ('U','UA','A','S')),
  imdb_score numeric(3,1) DEFAULT 0,
  poster_url text DEFAULT '',
  trailer_url text DEFAULT '',
  status text DEFAULT 'upcoming' CHECK (status IN ('upcoming','now_showing','ended')),
  created_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE movies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view movies"
  ON movies FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can insert movies"
  ON movies FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can update movies"
  ON movies FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── SHOWS ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS shows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  movie_id uuid NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  screen_id uuid NOT NULL REFERENCES screens(id) ON DELETE CASCADE,
  cinema_id uuid NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
  show_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  base_price numeric(10,2) NOT NULL DEFAULT 150.00,
  premium_price numeric(10,2) NOT NULL DEFAULT 250.00,
  vip_price numeric(10,2) NOT NULL DEFAULT 400.00,
  status text DEFAULT 'scheduled' CHECK (status IN ('scheduled','ongoing','completed','cancelled')),
  available_seats integer DEFAULT 0,
  booked_seats integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE shows ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view shows"
  ON shows FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage shows"
  ON shows FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can update shows"
  ON shows FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── BOOKINGS ────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_number text UNIQUE NOT NULL DEFAULT 'BK' || EXTRACT(EPOCH FROM now())::bigint::text,
  show_id uuid NOT NULL REFERENCES shows(id) ON DELETE RESTRICT,
  user_id uuid,
  customer_name text NOT NULL DEFAULT '',
  customer_email text NOT NULL DEFAULT '',
  customer_phone text NOT NULL DEFAULT '',
  total_seats integer NOT NULL DEFAULT 1,
  subtotal numeric(10,2) NOT NULL DEFAULT 0,
  discount numeric(10,2) DEFAULT 0,
  taxes numeric(10,2) DEFAULT 0,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  payment_method text DEFAULT 'card' CHECK (payment_method IN ('card','upi','wallet','cash','online')),
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending','paid','failed','refunded')),
  payment_reference text DEFAULT '',
  booking_type text DEFAULT 'online' CHECK (booking_type IN ('online','counter')),
  status text DEFAULT 'confirmed' CHECK (status IN ('confirmed','cancelled','used','expired')),
  qr_code text DEFAULT '',
  coupon_code text DEFAULT '',
  booked_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')
  ));

CREATE POLICY "Authenticated users can create bookings"
  ON bookings FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "Admins can update bookings"
  ON bookings FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')));

-- ─── BOOKING SEATS ───────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS booking_seats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  seat_id uuid NOT NULL REFERENCES seats(id),
  show_id uuid NOT NULL REFERENCES shows(id),
  seat_type text NOT NULL DEFAULT 'standard',
  price numeric(10,2) NOT NULL DEFAULT 0,
  UNIQUE (show_id, seat_id)
);

ALTER TABLE booking_seats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own booking seats"
  ON booking_seats FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM bookings b WHERE b.id = booking_id
    AND (b.user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')
    ))
  ));

CREATE POLICY "Authenticated users can insert booking seats"
  ON booking_seats FOR INSERT TO authenticated WITH CHECK (true);

-- ─── COUPONS ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text DEFAULT '',
  discount_type text DEFAULT 'percentage' CHECK (discount_type IN ('percentage','flat')),
  discount_value numeric(10,2) NOT NULL DEFAULT 10,
  min_booking_amount numeric(10,2) DEFAULT 0,
  max_discount numeric(10,2) DEFAULT 500,
  usage_limit integer DEFAULT 100,
  used_count integer DEFAULT 0,
  valid_from date NOT NULL DEFAULT CURRENT_DATE,
  valid_until date NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view active coupons"
  ON coupons FOR SELECT TO authenticated USING (is_active = true);

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

CREATE POLICY "Admins can update coupons"
  ON coupons FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

-- ─── STAFF ───────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid,
  cinema_id uuid NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
  employee_id text UNIQUE NOT NULL DEFAULT 'EMP' || floor(random() * 9000000 + 1000000)::text,
  full_name text NOT NULL,
  email text NOT NULL DEFAULT '',
  phone text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'staff' CHECK (role IN ('manager','cashier','staff','cleaning','security','technician')),
  department text DEFAULT 'operations',
  join_date date NOT NULL DEFAULT CURRENT_DATE,
  salary numeric(10,2) NOT NULL DEFAULT 25000,
  status text DEFAULT 'active' CHECK (status IN ('active','inactive','on_leave')),
  address text DEFAULT '',
  emergency_contact text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE staff ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers can view staff"
  ON staff FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can manage staff"
  ON staff FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can update staff"
  ON staff FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── ATTENDANCE ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  cinema_id uuid NOT NULL REFERENCES cinemas(id),
  date date NOT NULL DEFAULT CURRENT_DATE,
  check_in time,
  check_out time,
  status text DEFAULT 'present' CHECK (status IN ('present','absent','half_day','leave','holiday')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE (staff_id, date)
);

ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers can view attendance"
  ON attendance FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Managers can manage attendance"
  ON attendance FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Managers can update attendance"
  ON attendance FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── PAYROLL ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS payroll (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  cinema_id uuid NOT NULL REFERENCES cinemas(id),
  month integer NOT NULL CHECK (month BETWEEN 1 AND 12),
  year integer NOT NULL,
  basic_salary numeric(10,2) NOT NULL DEFAULT 0,
  allowances numeric(10,2) DEFAULT 0,
  deductions numeric(10,2) DEFAULT 0,
  net_salary numeric(10,2) GENERATED ALWAYS AS (basic_salary + allowances - deductions) STORED,
  paid_at timestamptz,
  status text DEFAULT 'pending' CHECK (status IN ('pending','paid','hold')),
  notes text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  UNIQUE (staff_id, month, year)
);

ALTER TABLE payroll ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view payroll"
  ON payroll FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can manage payroll"
  ON payroll FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

CREATE POLICY "Admins can update payroll"
  ON payroll FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

-- ─── INVENTORY ITEMS ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cinema_id uuid NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
  name text NOT NULL,
  category text DEFAULT 'food' CHECK (category IN ('food','beverage','merchandise','supplies','equipment')),
  sku text DEFAULT '',
  unit text DEFAULT 'pcs' CHECK (unit IN ('pcs','kg','litre','box','pack')),
  current_stock numeric(10,2) DEFAULT 0,
  min_stock_level numeric(10,2) DEFAULT 10,
  max_stock_level numeric(10,2) DEFAULT 100,
  unit_cost numeric(10,2) DEFAULT 0,
  selling_price numeric(10,2) DEFAULT 0,
  supplier text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers can view inventory"
  ON inventory_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')));

CREATE POLICY "Managers can manage inventory"
  ON inventory_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Managers can update inventory"
  ON inventory_items FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

-- ─── INVENTORY TRANSACTIONS ───────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS inventory_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid NOT NULL REFERENCES inventory_items(id) ON DELETE CASCADE,
  cinema_id uuid NOT NULL REFERENCES cinemas(id),
  transaction_type text NOT NULL CHECK (transaction_type IN ('stock_in','stock_out','adjustment','sale','waste')),
  quantity numeric(10,2) NOT NULL,
  unit_price numeric(10,2) DEFAULT 0,
  total_value numeric(10,2) GENERATED ALWAYS AS (quantity * unit_price) STORED,
  reference text DEFAULT '',
  notes text DEFAULT '',
  created_by uuid,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE inventory_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers can view inventory transactions"
  ON inventory_transactions FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')));

CREATE POLICY "Staff can insert inventory transactions"
  ON inventory_transactions FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager','cashier')));

-- ─── EXPENSES ─────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cinema_id uuid NOT NULL REFERENCES cinemas(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('rent','utilities','maintenance','salary','marketing','supplies','insurance','other')),
  description text NOT NULL,
  amount numeric(10,2) NOT NULL DEFAULT 0,
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  payment_method text DEFAULT 'bank' CHECK (payment_method IN ('cash','bank','card','upi')),
  receipt_url text DEFAULT '',
  approved_by uuid,
  status text DEFAULT 'approved' CHECK (status IN ('pending','approved','rejected')),
  created_by uuid,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Managers can view expenses"
  ON expenses FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Managers can create expenses"
  ON expenses FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin','manager')));

CREATE POLICY "Admins can update expenses"
  ON expenses FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

-- ─── AUDIT LOGS ───────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text DEFAULT '',
  old_data jsonb,
  new_data jsonb,
  ip_address text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin','admin')));

CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT TO authenticated WITH CHECK (true);

-- ─── INDEXES ──────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_shows_cinema_date ON shows(cinema_id, show_date);
CREATE INDEX IF NOT EXISTS idx_shows_screen_date ON shows(screen_id, show_date);
CREATE INDEX IF NOT EXISTS idx_bookings_show ON bookings(show_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_booking_seats_show ON booking_seats(show_id);
CREATE INDEX IF NOT EXISTS idx_staff_cinema ON staff(cinema_id);
CREATE INDEX IF NOT EXISTS idx_attendance_staff_date ON attendance(staff_id, date);
CREATE INDEX IF NOT EXISTS idx_expenses_cinema_date ON expenses(cinema_id, expense_date);
CREATE INDEX IF NOT EXISTS idx_inventory_cinema ON inventory_items(cinema_id);

-- ─── SEED DATA ────────────────────────────────────────────────────────────────
INSERT INTO cinemas (id, name, address, city, state, country, phone, email, total_screens, status, image_url)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'CineMax Mumbai', 'Phoenix Mills, Lower Parel', 'Mumbai', 'Maharashtra', 'India', '+91 22 4567 8901', 'mumbai@cinemax.com', 5, 'active', 'https://images.pexels.com/photos/436413/pexels-photo-436413.jpeg?w=800'),
  ('22222222-2222-2222-2222-222222222222', 'CineMax Delhi', 'Select Citywalk, Saket', 'Delhi', 'Delhi', 'India', '+91 11 4567 8902', 'delhi@cinemax.com', 4, 'active', 'https://images.pexels.com/photos/2351290/pexels-photo-2351290.jpeg?w=800'),
  ('33333333-3333-3333-3333-333333333333', 'CineMax Bangalore', 'Forum Mall, Koramangala', 'Bangalore', 'Karnataka', 'India', '+91 80 4567 8903', 'bangalore@cinemax.com', 6, 'active', 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg?w=800'),
  ('44444444-4444-4444-4444-444444444444', 'CineMax Chennai', 'VR Chennai, Ambattur', 'Chennai', 'Tamil Nadu', 'India', '+91 44 4567 8904', 'chennai@cinemax.com', 3, 'maintenance', 'https://images.pexels.com/photos/1267338/pexels-photo-1267338.jpeg?w=800')
ON CONFLICT (id) DO NOTHING;

INSERT INTO movies (id, title, description, duration_minutes, genre, language, release_date, director, rating, imdb_score, poster_url, status)
VALUES
  ('aaaa1111-aaaa-1111-aaaa-111111111111', 'Interstellar Odyssey', 'A team of astronauts travel through a wormhole near Saturn in search of a new home for humanity.', 169, ARRAY['Sci-Fi','Drama','Adventure'], 'English', '2024-11-07', 'Christopher Mann', 'UA', 8.6, 'https://images.pexels.com/photos/2774556/pexels-photo-2774556.jpeg?w=400', 'now_showing'),
  ('bbbb2222-bbbb-2222-bbbb-222222222222', 'The Dark Horizon', 'A vigilante detective uncovers a massive conspiracy that threatens the city he has sworn to protect.', 152, ARRAY['Action','Thriller','Crime'], 'English', '2024-12-01', 'David Fincher', 'A', 7.8, 'https://images.pexels.com/photos/1723637/pexels-photo-1723637.jpeg?w=400', 'now_showing'),
  ('cccc3333-cccc-3333-cccc-333333333333', 'Rang De Sapne', 'An inspiring journey of a young girl from a small village who dreams of becoming an Olympic champion.', 145, ARRAY['Drama','Sports'], 'Hindi', '2025-01-15', 'Zoya Akhtar', 'U', 8.1, 'https://images.pexels.com/photos/3807517/pexels-photo-3807517.jpeg?w=400', 'now_showing'),
  ('dddd4444-dddd-4444-dddd-444444444444', 'Neon Samurai', 'A cyberpunk warrior fights against a corporate empire in a dystopian future Tokyo.', 138, ARRAY['Action','Sci-Fi'], 'Japanese', '2025-02-14', 'Hideaki Anno', 'A', 7.5, 'https://images.pexels.com/photos/1105666/pexels-photo-1105666.jpeg?w=400', 'upcoming'),
  ('eeee5555-eeee-5555-eeee-555555555555', 'Laughter Express', 'A hilarious road trip comedy where five friends chase a crazy dream across the country.', 118, ARRAY['Comedy','Adventure'], 'Hindi', '2024-11-20', 'Raj Mehta', 'U', 7.2, 'https://images.pexels.com/photos/1200450/pexels-photo-1200450.jpeg?w=400', 'now_showing')
ON CONFLICT (id) DO NOTHING;

INSERT INTO screens (cinema_id, name, screen_type, total_rows, seats_per_row, status)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Screen 1 - IMAX', 'imax', 12, 20, 'active'),
  ('11111111-1111-1111-1111-111111111111', 'Screen 2 - Dolby', 'dolby', 10, 18, 'active'),
  ('11111111-1111-1111-1111-111111111111', 'Screen 3 - Standard', 'standard', 10, 15, 'active'),
  ('22222222-2222-2222-2222-222222222222', 'Screen 1 - 4DX', '4dx', 8, 16, 'active'),
  ('22222222-2222-2222-2222-222222222222', 'Screen 2 - Standard', 'standard', 10, 15, 'active'),
  ('33333333-3333-3333-3333-333333333333', 'Screen 1 - VIP', 'vip', 6, 10, 'active'),
  ('33333333-3333-3333-3333-333333333333', 'Screen 2 - IMAX', 'imax', 12, 20, 'active')
ON CONFLICT DO NOTHING;

INSERT INTO inventory_items (cinema_id, name, category, sku, unit, current_stock, min_stock_level, max_stock_level, unit_cost, selling_price, supplier)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Popcorn (Large)', 'food', 'POP-L-001', 'pcs', 250, 50, 500, 45, 120, 'SnackCo'),
  ('11111111-1111-1111-1111-111111111111', 'Popcorn (Medium)', 'food', 'POP-M-001', 'pcs', 180, 50, 400, 30, 90, 'SnackCo'),
  ('11111111-1111-1111-1111-111111111111', 'Coca-Cola (500ml)', 'beverage', 'BEV-CC-001', 'pcs', 320, 100, 600, 20, 60, 'Beverages Ltd'),
  ('11111111-1111-1111-1111-111111111111', 'Nachos with Salsa', 'food', 'NAC-001', 'pcs', 8, 20, 200, 35, 100, 'SnackCo'),
  ('11111111-1111-1111-1111-111111111111', 'Hot Dog', 'food', 'HOT-001', 'pcs', 45, 20, 150, 40, 110, 'FoodHub'),
  ('11111111-1111-1111-1111-111111111111', 'CineMax T-Shirt', 'merchandise', 'MERCH-TS-001', 'pcs', 35, 10, 100, 150, 399, 'MerchWorld'),
  ('22222222-2222-2222-2222-222222222222', 'Popcorn (Large)', 'food', 'POP-L-002', 'pcs', 200, 50, 500, 45, 120, 'SnackCo'),
  ('22222222-2222-2222-2222-222222222222', 'Coca-Cola (500ml)', 'beverage', 'BEV-CC-002', 'pcs', 150, 100, 600, 20, 60, 'Beverages Ltd')
ON CONFLICT DO NOTHING;

INSERT INTO expenses (cinema_id, category, description, amount, expense_date, payment_method, status)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'rent', 'Monthly Rent - January 2025', 850000, '2025-01-01', 'bank', 'approved'),
  ('11111111-1111-1111-1111-111111111111', 'utilities', 'Electricity Bill - January 2025', 125000, '2025-01-15', 'bank', 'approved'),
  ('11111111-1111-1111-1111-111111111111', 'maintenance', 'Projector servicing Screen 1', 45000, '2025-01-10', 'bank', 'approved'),
  ('11111111-1111-1111-1111-111111111111', 'marketing', 'Social media advertising - January', 30000, '2025-01-05', 'card', 'approved'),
  ('22222222-2222-2222-2222-222222222222', 'rent', 'Monthly Rent - January 2025', 720000, '2025-01-01', 'bank', 'approved'),
  ('22222222-2222-2222-2222-222222222222', 'utilities', 'Electricity Bill - January 2025', 98000, '2025-01-15', 'bank', 'approved'),
  ('33333333-3333-3333-3333-333333333333', 'rent', 'Monthly Rent - January 2025', 950000, '2025-01-01', 'bank', 'approved'),
  ('33333333-3333-3333-3333-333333333333', 'utilities', 'Electricity Bill - January 2025', 140000, '2025-01-15', 'bank', 'approved')
ON CONFLICT DO NOTHING;

INSERT INTO coupons (code, description, discount_type, discount_value, min_booking_amount, max_discount, usage_limit, valid_from, valid_until, is_active)
VALUES
  ('WELCOME20', 'Welcome discount for new users', 'percentage', 20, 200, 300, 500, '2025-01-01', '2025-12-31', true),
  ('FLAT100', 'Flat Rs.100 off on bookings above Rs.500', 'flat', 100, 500, 100, 200, '2025-01-01', '2025-06-30', true),
  ('WEEKEND15', 'Weekend special 15% off', 'percentage', 15, 300, 200, 1000, '2025-01-01', '2025-12-31', true),
  ('VIP50', 'VIP seat 50% off on Tuesdays', 'percentage', 50, 400, 500, 100, '2025-01-01', '2025-03-31', true)
ON CONFLICT DO NOTHING;

INSERT INTO staff (cinema_id, employee_id, full_name, email, phone, role, department, join_date, salary, status)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'EMP1001', 'Rahul Sharma', 'rahul.sharma@cinemax.com', '+91 9876543210', 'manager', 'management', '2022-03-15', 75000, 'active'),
  ('11111111-1111-1111-1111-111111111111', 'EMP1002', 'Priya Patel', 'priya.patel@cinemax.com', '+91 9876543211', 'cashier', 'ticketing', '2023-01-10', 30000, 'active'),
  ('11111111-1111-1111-1111-111111111111', 'EMP1003', 'Amit Kumar', 'amit.kumar@cinemax.com', '+91 9876543212', 'staff', 'operations', '2023-06-20', 22000, 'active'),
  ('11111111-1111-1111-1111-111111111111', 'EMP1004', 'Sneha Gupta', 'sneha.gupta@cinemax.com', '+91 9876543213', 'security', 'security', '2022-09-01', 25000, 'active'),
  ('22222222-2222-2222-2222-222222222222', 'EMP2001', 'Vikram Singh', 'vikram.singh@cinemax.com', '+91 9876543214', 'manager', 'management', '2021-11-05', 80000, 'active'),
  ('22222222-2222-2222-2222-222222222222', 'EMP2002', 'Kavya Reddy', 'kavya.reddy@cinemax.com', '+91 9876543215', 'cashier', 'ticketing', '2023-04-12', 30000, 'active'),
  ('33333333-3333-3333-3333-333333333333', 'EMP3001', 'Arjun Nair', 'arjun.nair@cinemax.com', '+91 9876543216', 'manager', 'management', '2022-07-20', 78000, 'active'),
  ('33333333-3333-3333-3333-333333333333', 'EMP3002', 'Meera Iyer', 'meera.iyer@cinemax.com', '+91 9876543217', 'technician', 'technical', '2023-02-28', 35000, 'active')
ON CONFLICT DO NOTHING;
