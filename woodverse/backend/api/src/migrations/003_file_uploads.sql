-- File uploads metadata table
CREATE TABLE IF NOT EXISTS uploaded_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL UNIQUE,
  mime_type TEXT NOT NULL,
  size_bytes BIGINT NOT NULL CHECK (size_bytes > 0),
  entity_type TEXT NOT NULL CHECK (entity_type IN ('vendor', 'supplier', 'product')),
  entity_id UUID NOT NULL,
  uploaded_by UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_uploaded_files_entity ON uploaded_files(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_uploaded_files_uploaded_by ON uploaded_files(uploaded_by);

-- Update vendors table to reference uploaded_files instead of JSONB array of filenames
-- The documents column stays for backward compat, but we'll migrate to using uploaded_files
-- Vendor documents are now tracked via uploaded_files where entity_type='vendor' and entity_id=vendor.id

-- Supplier documents similarly use uploaded_files with entity_type='supplier'
-- Product images use uploaded_files with entity_type='product'

-- No changes needed to existing tables - uploaded_files is a new independent table
-- that can be joined as needed