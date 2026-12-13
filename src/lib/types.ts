export type Profile = {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  age_range: string | null;
  gender: string | null;
  ref: string | null;
  lang: string | null;
  created_at: Date;
};

export type Studio = {
  id: string;
  slug: string;
  name: string;
  address: string;
  district: string;
  disciplines: string[];
  website: string;
  active: boolean;
  lat: number | null;
  lng: number | null;
  description_de: string;
  description_en: string;
  offer_de: string;
  offer_en: string;
  instagram: string;
  opening_hours: string;
  photo: string | null;
  logo?: string | null;
  rating_avg?: number | null;
  rating_count?: number;
};

export type Review = {
  id: string;
  studio_id: string;
  profile_id: string;
  rating: number;
  body: string;
  hidden: boolean;
  created_at: Date;
  author?: string;
};

export type Brand = {
  id: string;
  slug: string;
  name: string;
  logo: string | null;
  website: string;
  show_on_home: boolean;
  active: boolean;
  about_de: string;
  about_en: string;
  instagram: string;
  tagline_de: string;
  tagline_en: string;
  shop_domain: string;
  show_stats: boolean;
};

export type BrandMedia = { id: string; kind: "cover" | "photo"; position: number };

export type BrandProduct = {
  id: string;
  brand_id: string;
  name: string;
  price: string | null;
  currency: string;
  url: string;
  has_image: boolean;
  image_url: string;
  source: string;
  available: boolean;
  position: number;
  refreshed_at: Date | null;
};

export type Challenge = {
  id: string;
  slug: string;
  brand_id: string;
  title_de: string;
  title_en: string;
  description_de: string;
  description_en: string;
  stamps_required: number;
  min_spots: number;
  discipline_minimums: Record<string, number>;
  voucher_code: string;
  voucher_text_de: string;
  voucher_text_en: string;
  shop_url: string;
  active: boolean;
  created_at?: Date;
  brand_name?: string;
  brand_logo?: string | null;
  brand_about_de?: string;
  brand_about_en?: string;
  brand_website?: string;
  brand_slug?: string;
  brand_tagline_de?: string;
  brand_tagline_en?: string;
  brand_instagram?: string;
  brand_cover_id?: string | null;
};

export type Checkin = {
  id: string;
  profile_id: string;
  studio_id: string;
  challenge_id: string;
  day: Date | string;
  first_time: boolean | null;
  discipline?: string | null;
  created_at: Date;
  studio_name?: string;
  studio_slug?: string;
  studio_has_logo?: boolean;
  studio_has_photo?: boolean;
  disciplines?: string[];
};

export type Enrollment = {
  hidden_at?: Date | null;
  profile_id: string;
  challenge_id: string;
  joined_at: Date;
  completed_at: Date | null;
  voucher_code: string | null;
};
