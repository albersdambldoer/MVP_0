export type UserRole = "viewer" | "creator" | "admin";

export type Plan = "free" | "premium";

export type VideoStatus = "pending" | "processing" | "approved" | "rejected";

export interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  role: UserRole;
  plan: Plan;
  paypal_email: string | null;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  premium_only: boolean;
  sort_order: number;
}

export interface Video {
  id: string;
  creator_id: string;
  category_id: string;
  title: string;
  description: string | null;
  city: string | null;
  country: string | null;
  status: VideoStatus;
  raw_url: string | null;
  hls_url: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  rejection_reason: string | null;
  view_count: number;
}

export interface Subscription {
  id: string;
  user_id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  plan: Plan;
  status: string;
  expires_at: string | null;
}

export interface Favorite {
  id: string;
  user_id: string;
  video_id: string;
}

export interface ModerationLog {
  id: string;
  video_id: string;
  admin_id: string;
  action: string;
  reason: string | null;
}

export type FeedbackType = "bug" | "feature" | "content" | "other";

export interface Feedback {
  id: string;
  user_id: string | null;
  type: FeedbackType;
  subject: string;
  message: string;
  video_id: string | null;
  status: string;
}

export interface VideoWithRelations extends Video {
  category?:
    | (Pick<Category, "id" | "name" | "slug"> &
        Partial<Pick<Category, "premium_only">>)
    | null;
  creator?: {
    id: string;
    display_name: string | null;
    avatar_url?: string | null;
  } | null;
  positive_count?: number;
  negative_count?: number;
  user_rating?: 1 | -1 | null;
}

export interface HomeCategoryRow {
  category: Pick<Category, "id" | "name" | "slug" | "premium_only">;
  description?: string;
  videos: VideoWithRelations[];
  videoCount: number;
}
