import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export type Product = {
  id: string;
  sku: string;
  name: string;
  title: string;
  category: 'Ethnic Wear' | 'Streetwear' | 'Festive Luxury' | 'Casual';
  description: string;
  price: number;
  discount_price: number | null;
  sizes: string[];
  colors: string[];
  images: string[];
  in_stock: boolean;
  is_featured?: boolean;
  rating?: number | null;
  rating_count?: number | null;
};