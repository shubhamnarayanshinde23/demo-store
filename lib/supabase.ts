import { createClient, SupabaseClient } from '@supabase/supabase-js';

export type Product = {
  id: string;
  sku: string;
  name: string;
  title: string;
  category: 'Ethnic Wear' | 'Streetwear' | 'Festive Luxury' | 'Casual' | string;
  description: string;
  price: number;
  discount_price?: number | null;
  rating?: number | null;
  rating_count?: number | null;
  sizes: string[];
  colors: string[];
  images: string[];
  in_stock: boolean;
  is_featured?: boolean | null;
  created_at?: string;
};

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co';
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

if (
  !process.env.NEXT_PUBLIC_SUPABASE_URL ||
  !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
) {
  console.warn(
    'Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY; using placeholder client during build.'
  );
}

export const supabase: SupabaseClient = createClient(
  supabaseUrl,
  supabaseAnonKey
);