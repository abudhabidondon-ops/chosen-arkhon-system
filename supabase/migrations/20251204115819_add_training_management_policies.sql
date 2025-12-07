/*
  # Add Training Management Policies for Leaders and Admins

  1. Changes
    - Add SELECT policy for Leaders/Admins to view all training items (including inactive ones)
    - Add INSERT policy for Leaders/Admins to create training items
    - Add UPDATE policy for Leaders/Admins to modify training items
    - Add DELETE policy for Leaders/Admins to remove training items

  2. Security
    - Only Leaders and Admins can manage training content
    - Regular members can only view active training items (existing policy)
*/

-- Allow Leaders and Admins to view all training items (including inactive)
CREATE POLICY "Leaders and Admins can view all training items"
  ON training_items FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('Leader', 'Admin')
    )
  );

-- Allow Leaders and Admins to insert training items
CREATE POLICY "Leaders and Admins can insert training items"
  ON training_items FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('Leader', 'Admin')
    )
  );

-- Allow Leaders and Admins to update training items
CREATE POLICY "Leaders and Admins can update training items"
  ON training_items FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('Leader', 'Admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('Leader', 'Admin')
    )
  );

-- Allow Leaders and Admins to delete training items
CREATE POLICY "Leaders and Admins can delete training items"
  ON training_items FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role IN ('Leader', 'Admin')
    )
  );
