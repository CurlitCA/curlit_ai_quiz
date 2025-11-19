-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'CAD',
  description TEXT NOT NULL,
  image_url TEXT,
  items JSONB, -- For products that contain multiple items (like duos)
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on id for faster lookups
CREATE INDEX IF NOT EXISTS idx_products_id ON products(id);

-- Insert initial products
INSERT INTO products (id, name, price, currency, description, image_url, items) VALUES
('wave-perfection-duo', 'Wave Perfection Duo', 58.00, 'CAD', 'The perfect combination for wavy hair', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600', 
 '[
   {
     "name": "Your Biggest Flex Wavy Leave-In",
     "description": "Lightweight, hydrating, and free from buildup, it enhances your natural texture while keeping your waves soft, shiny, and touchable every day."
   },
   {
     "name": "Holdin'' You Tight Gel",
     "description": "The ultimate volume-boosting gel that provides strong hold and radiant shine for both wavy and curly hair."
   }
 ]'::jsonb),
('curl-perfection-duo', 'Curl Perfection Duo', 52.00, 'CAD', 'The perfect combination for curly and coily hair', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600',
 '[
   {
     "name": "Your Biggest Flex Curly Leave-In",
     "description": "Your go-to styling and moisturizing solution, enriched with a breakthrough ingredient that boosts vitamin E absorption for healthier hair over time."
   },
   {
     "name": "Holdin'' You Tight Gel",
     "description": "The ultimate volume-boosting gel that provides strong hold and radiant shine for both wavy and curly hair."
   }
 ]'::jsonb),
('wavy-leave-in', 'Wavy Leave-In Conditioner', 30.00, 'CAD', 'Your Biggest Flex wavy leave-in stands out as the ultimate go-to product for styling and moisturizing wavy hair.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600', NULL),
('curly-leave-in', 'Curly Leave-In Conditioner', 30.00, 'CAD', 'Your Biggest Flex curly leave-in is your ultimate go-to product for styling and moisturizing your curly hair.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600', NULL),
('hair-gel', 'Ultimate Hair Gel', 28.00, 'CAD', 'Holdin'' You Tight hair gel emerges as the ultimate savior for achieving volume while ensuring a robust hold and radiant shine.', 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600', NULL)
ON CONFLICT (id) DO NOTHING;

