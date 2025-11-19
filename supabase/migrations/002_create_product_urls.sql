-- Create product_urls table for source-based product URL mappings
CREATE TABLE IF NOT EXISTS product_urls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,
  product_id TEXT NOT NULL,
  url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(source, product_id)
);

-- Create index on source for faster lookups
CREATE INDEX IF NOT EXISTS idx_product_urls_source ON product_urls(source);

-- Create index on product_id for faster lookups
CREATE INDEX IF NOT EXISTS idx_product_urls_product_id ON product_urls(product_id);

-- Create composite index for source + product_id lookups
CREATE INDEX IF NOT EXISTS idx_product_urls_source_product ON product_urls(source, product_id);

