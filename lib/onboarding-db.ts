import type { OnboardingProfile, OnboardingProfileInput } from "./dashboard-types";
import { supabase } from "./supabase";

export async function getOnboardingProfileByUser(
  userId: string,
): Promise<OnboardingProfile | null> {
  const { data, error } = await supabase
    .from("onboarding_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Error fetching onboarding profile:", error.message || error.code || error);
    return null;
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    userId: data.user_id,
    isBeginner: data.is_beginner,
    service: data.service,
    biggestStruggle: data.biggest_struggle,
    clientCount: data.client_count,
    completedAt: data.completed_at,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}

export async function saveOnboardingProfile(
  userId: string,
  profile: OnboardingProfileInput,
): Promise<OnboardingProfile | null> {
  const { data, error } = await supabase
    .from("onboarding_profiles")
    .upsert(
      {
        user_id: userId,
        is_beginner: profile.isBeginner,
        service: profile.service,
        biggest_struggle: profile.biggestStruggle,
        client_count: profile.clientCount,
      },
      { onConflict: "user_id", ignoreDuplicates: false },
    )
    .select()
    .single();

  if (error) {
    console.error("Error saving onboarding profile:", error.message || error.code || error);
    return null;
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    userId: data.user_id,
    isBeginner: data.is_beginner,
    service: data.service,
    biggestStruggle: data.biggest_struggle,
    clientCount: data.client_count,
    completedAt: data.completed_at,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
