/*
  # Fix RLS Infinite Recursion on Profiles Table

  The issue: When inserting into `staff` table, the RLS policies on `profiles`
  reference `profiles` itself in the EXISTS subquery, causing infinite recursion.

  Fix: Replace the self-referencing policies with security definer functions
  that bypass RLS, or use auth.jwt() to check role from JWT claims.

  Since we store role in profiles, we use a helper function that runs with
  the privileges of the owner (bypassing RLS) to check the user's role.
*/

-- Create a security definer function to check if current user has a given role
-- This runs with the definer's privileges, bypassing RLS on profiles
CREATE OR REPLACE FUNCTION public.has_user_role(required_role text[])
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role text;
BEGIN
  SELECT role INTO user_role FROM public.profiles WHERE id = auth.uid();
  RETURN user_role = ANY(required_role);
END;
$$;

-- Create a security definer function to check if current user is admin/manager
CREATE OR REPLACE FUNCTION public.is_admin_or_manager()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_role text;
BEGIN
  SELECT role INTO user_role FROM public.profiles WHERE id = auth.uid();
  RETURN user_role IN ('super_admin', 'admin', 'manager');
END;
$$;

-- Drop the old recursive policies on profiles and recreate them using the helper functions

-- Drop existing policies
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can insert profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;

-- Recreate non-recursive policies using security definer functions
CREATE POLICY "Admins can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (public.is_admin_or_manager() OR auth.uid() = id);

CREATE POLICY "Admins can insert profiles"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin_or_manager() OR auth.uid() = id);

CREATE POLICY "Admins can update all profiles"
  ON profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin_or_manager() OR auth.uid() = id)
  WITH CHECK (public.is_admin_or_manager() OR auth.uid() = id);
