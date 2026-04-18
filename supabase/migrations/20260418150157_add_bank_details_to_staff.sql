/*
  # Add Bank Details to Staff

  Add banking information fields to staff table for easier salary processing.
  These fields are optional and used for payroll management.

  ## Changes
  - Add bank_account_number (account number or IFSC code)
  - Add bank_name (bank name)
  - Add account_holder_name (account holder name)
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'staff' AND column_name = 'bank_account_number'
  ) THEN
    ALTER TABLE staff ADD COLUMN bank_account_number text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'staff' AND column_name = 'bank_name'
  ) THEN
    ALTER TABLE staff ADD COLUMN bank_name text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'staff' AND column_name = 'account_holder_name'
  ) THEN
    ALTER TABLE staff ADD COLUMN account_holder_name text DEFAULT '';
  END IF;
END $$;
