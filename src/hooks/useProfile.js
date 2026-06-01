/**
 * useProfile.js
 *
 * All TanStack Query logic for the profiles resource.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchProfiles,
  fetchProfileById,
  createProfile,
  updateProfile,
  deleteProfile,
  checkUniqueness,
} from "../api/profileApi";

// ---------------------------------------------------------------------------
// Cache keys
// ---------------------------------------------------------------------------

/** Key for the full profiles list. */
export const PROFILES_KEY = ["profiles"];

/** Key for a single profile. */
export const profileKey = (id) => ["profiles", id];

// ---------------------------------------------------------------------------
// useProfilesQuery  –  GET /profiles  (list)
// ---------------------------------------------------------------------------

export function useProfilesQuery() {
  return useQuery({
    queryKey: PROFILES_KEY,
    queryFn: fetchProfiles,
    staleTime: 0,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// useProfileQuery  –  GET /profiles/:id  (single)
// ---------------------------------------------------------------------------

/**
 * Fetches one profile by id.
 * Disabled when id is null (no profile selected / new profile mode).
 */
export function useProfileQuery(id) {
  return useQuery({
    queryKey: profileKey(id),
    queryFn: () => fetchProfileById(id),
    enabled: id != null,   // skip fetch when creating a new profile
    staleTime: 0,
    retry: 1,
  });
}

// ---------------------------------------------------------------------------
// useCreateProfileMutation  –  POST /profiles
// ---------------------------------------------------------------------------

export function useCreateProfileMutation({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formValues) => {
      // Check that username and email are not already taken by another profile.
      // excludeId is null for new profiles so every existing record is checked.
      await checkUniqueness({
        username:  formValues.username,
        email:     formValues.email,
        excludeId: null,
      });
      return createProfile(formValues);
    },

    onSuccess: (newProfile) => {
      // Invalidate the list so the sidebar refreshes
      queryClient.invalidateQueries({ queryKey: PROFILES_KEY });
      if (onSuccess) onSuccess(newProfile);
    },

    onError: (error) => {
      if (onError) onError(error);
    },
  });
}

// ---------------------------------------------------------------------------
// useUpdateProfileMutation  –  PUT /profiles/:id
// ---------------------------------------------------------------------------

export function useUpdateProfileMutation({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (formValues) => {
      // Check uniqueness, excluding the profile being edited so the user
      // can save without changing their own username or email.
      await checkUniqueness({
        username:  formValues.username,
        email:     formValues.email,
        excludeId: formValues.id,
      });
      return updateProfile(formValues);
    },

    onSuccess: (updatedProfile) => {
      // Invalidate both the list and the individual cache entry
      queryClient.invalidateQueries({ queryKey: PROFILES_KEY });
      queryClient.invalidateQueries({ queryKey: profileKey(updatedProfile.id) });
      if (onSuccess) onSuccess(updatedProfile);
    },

    onError: (error) => {
      if (onError) onError(error);
    },
  });
}

// ---------------------------------------------------------------------------
// useDeleteProfileMutation  –  DELETE /profiles/:id
// ---------------------------------------------------------------------------

export function useDeleteProfileMutation({ onSuccess, onError } = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteProfile(id),

    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: PROFILES_KEY });
      queryClient.removeQueries({ queryKey: profileKey(id) });
      if (onSuccess) onSuccess(id);
    },

    onError: (error) => {
      if (onError) onError(error);
    },
  });
}
