/*
  # Fix RLS Infinite Recursion on ALL Tables

  The issue: Almost every table (attendance, bookings, cinemas, coupons, expenses,
  inventory_items, inventory_transactions, movies, payroll, screens, seats, shows)
  uses `EXISTS (SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role = ANY(...))`
  in their RLS policies. When evaluating these policies, Postgres needs to read from
  `profiles`, which triggers profiles' own RLS policies, causing infinite recursion.

  Fix: Replace all `EXISTS (SELECT FROM profiles ...)` with calls to the security
  definer functions `is_admin_or_manager()` and `has_user_role()` which bypass RLS.

  ## Changes per table:
  - attendance: 3 policies → use has_user_role
  - audit_logs: 1 policy → use has_user_role
  - booking_seats: 1 policy → use has_user_role
  - bookings: 2 policies → use has_user_role
  - cinemas: 2 policies → use has_user_role
  - coupons: 2 policies → use has_user_role
  - expenses: 3 policies → use has_user_role
  - inventory_items: 3 policies → use has_user_role
  - inventory_transactions: 2 policies → use has_user_role
  - movies: 2 policies → use has_user_role
  - payroll: 3 policies → use has_user_role
  - screens: 2 policies → use has_user_role
  - seats: 2 policies → use has_user_role
  - shows: 2 policies → use has_user_role
*/

-- ===== ATTENDANCE =====
DROP POLICY IF EXISTS "Managers can view attendance" ON attendance;
DROP POLICY IF EXISTS "Managers can manage attendance" ON attendance;
DROP POLICY IF EXISTS "Managers can update attendance" ON attendance;

CREATE POLICY "Managers can view attendance"
  ON attendance FOR SELECT
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Managers can manage attendance"
  ON attendance FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Managers can update attendance"
  ON attendance FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

-- ===== AUDIT_LOGS =====
DROP POLICY IF EXISTS "Admins can view audit logs" ON audit_logs;

CREATE POLICY "Admins can view audit logs"
  ON audit_logs FOR SELECT
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin']));

-- ===== BOOKING_SEATS =====
DROP POLICY IF EXISTS "Users can view own booking seats" ON booking_seats;

CREATE POLICY "Users can view own booking seats"
  ON booking_seats FOR SELECT
  TO authenticated
  USING (EXISTS (SELECT 1 FROM bookings b WHERE b.id = booking_seats.booking_id AND (b.user_id = auth.uid() OR public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']))));

-- ===== BOOKINGS =====
DROP POLICY IF EXISTS "Users can view own bookings" ON bookings;
DROP POLICY IF EXISTS "Admins can update bookings" ON bookings;

CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']));

CREATE POLICY "Admins can update bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']));

-- ===== CINEMAS =====
DROP POLICY IF EXISTS "Admins can insert cinemas" ON cinemas;
DROP POLICY IF EXISTS "Admins can update cinemas" ON cinemas;

CREATE POLICY "Admins can insert cinemas"
  ON cinemas FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin']));

CREATE POLICY "Admins can update cinemas"
  ON cinemas FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

-- ===== COUPONS =====
DROP POLICY IF EXISTS "Admins can manage coupons" ON coupons;
DROP POLICY IF EXISTS "Admins can update coupons" ON coupons;

CREATE POLICY "Admins can manage coupons"
  ON coupons FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin']));

CREATE POLICY "Admins can update coupons"
  ON coupons FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin']));

-- ===== EXPENSES =====
DROP POLICY IF EXISTS "Managers can view expenses" ON expenses;
DROP POLICY IF EXISTS "Managers can create expenses" ON expenses;
DROP POLICY IF EXISTS "Admins can update expenses" ON expenses;

CREATE POLICY "Managers can view expenses"
  ON expenses FOR SELECT
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Managers can create expenses"
  ON expenses FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Admins can update expenses"
  ON expenses FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin']));

-- ===== INVENTORY_ITEMS =====
DROP POLICY IF EXISTS "Managers can view inventory" ON inventory_items;
DROP POLICY IF EXISTS "Managers can manage inventory" ON inventory_items;
DROP POLICY IF EXISTS "Managers can update inventory" ON inventory_items;

CREATE POLICY "Managers can view inventory"
  ON inventory_items FOR SELECT
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']));

CREATE POLICY "Managers can manage inventory"
  ON inventory_items FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Managers can update inventory"
  ON inventory_items FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

-- ===== INVENTORY_TRANSACTIONS =====
DROP POLICY IF EXISTS "Managers can view inventory transactions" ON inventory_transactions;
DROP POLICY IF EXISTS "Staff can insert inventory transactions" ON inventory_transactions;

CREATE POLICY "Managers can view inventory transactions"
  ON inventory_transactions FOR SELECT
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']));

CREATE POLICY "Staff can insert inventory transactions"
  ON inventory_transactions FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager', 'cashier']));

-- ===== MOVIES =====
DROP POLICY IF EXISTS "Admins can insert movies" ON movies;
DROP POLICY IF EXISTS "Admins can update movies" ON movies;

CREATE POLICY "Admins can insert movies"
  ON movies FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Admins can update movies"
  ON movies FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

-- ===== PAYROLL =====
DROP POLICY IF EXISTS "Admins can view payroll" ON payroll;
DROP POLICY IF EXISTS "Admins can manage payroll" ON payroll;
DROP POLICY IF EXISTS "Admins can update payroll" ON payroll;

CREATE POLICY "Admins can view payroll"
  ON payroll FOR SELECT
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Admins can manage payroll"
  ON payroll FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin']));

CREATE POLICY "Admins can update payroll"
  ON payroll FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin']));

-- ===== SCREENS =====
DROP POLICY IF EXISTS "Admins can manage screens" ON screens;
DROP POLICY IF EXISTS "Admins can update screens" ON screens;

CREATE POLICY "Admins can manage screens"
  ON screens FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Admins can update screens"
  ON screens FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

-- ===== SEATS =====
DROP POLICY IF EXISTS "Admins can manage seats" ON seats;
DROP POLICY IF EXISTS "Admins can update seats" ON seats;

CREATE POLICY "Admins can manage seats"
  ON seats FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Admins can update seats"
  ON seats FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

-- ===== SHOWS =====
DROP POLICY IF EXISTS "Admins can manage shows" ON shows;
DROP POLICY IF EXISTS "Admins can update shows" ON shows;

CREATE POLICY "Admins can manage shows"
  ON shows FOR INSERT
  TO authenticated
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));

CREATE POLICY "Admins can update shows"
  ON shows FOR UPDATE
  TO authenticated
  USING (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']))
  WITH CHECK (public.has_user_role(ARRAY['super_admin', 'admin', 'manager']));
