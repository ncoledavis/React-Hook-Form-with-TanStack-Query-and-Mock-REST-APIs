/**
 * ProfileForm.jsx
 *
 * Handles two modes driven by the `profileId` prop:
 *
 *   Edit mode   (profileId is a number)
 *     - useQuery fetches GET /profiles/:id
 *     - useEffect seeds the form via reset()
 *     - Submit fires PUT /profiles/:id  (useUpdateProfileMutation)
 *
 *   Create mode (profileId is null)
 *     - No fetch; form starts blank
 *     - Submit fires POST /profiles     (useCreateProfileMutation)
 *     - onCreated(newProfile) is called so App can select the new record
 *
 * In both modes:
 *   - isDirty + isPending gate the Save button (C)
 *   - onSuccess calls reset(serverData) to clear isDirty (B)
 *   - conflict@example.com triggers a 409 → setError("email") (D)
 */

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useProfileQuery,
  useCreateProfileMutation,
  useUpdateProfileMutation,
  useDeleteProfileMutation,
} from "../hooks/useProfile";
import ConfirmDialog from "./ConfirmDialog";

const EMPTY_DEFAULTS = {
  username: "",
  email: "",
  bio: "",
  notifications: false,
};

export default function ProfileForm({ profileId, onCreated, onDeleted }) {
  const isNew = profileId == null;

  // =========================================================================
  // A. Data fetching (edit mode only)
  // =========================================================================
  const {
    data: profile,
    isLoading,
    isError,
    error: fetchError,
    isFetching,
  } = useProfileQuery(profileId);   // disabled automatically when profileId is null

  // =========================================================================
  // React Hook Form
  // =========================================================================
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ defaultValues: EMPTY_DEFAULTS });

  // =========================================================================
  // A. Seed form when profile data arrives (edit mode)
  //    Also resets to blank when switching to create mode
  // =========================================================================
  useEffect(() => {
    if (isNew) {
      reset(EMPTY_DEFAULTS);
    } else if (profile) {
      reset({
        username:      profile.username      ?? "",
        email:         profile.email         ?? "",
        bio:           profile.bio           ?? "",
        notifications: profile.notifications ?? false,
      });
    }
  }, [profile, isNew, reset]);

  // =========================================================================
  // Success banner
  // =========================================================================
  const [successMsg, setSuccessMsg] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleSuccess = (serverData) => {
    reset({
      username:      serverData.username      ?? "",
      email:         serverData.email         ?? "",
      bio:           serverData.bio           ?? "",
      notifications: serverData.notifications ?? false,
    });
    setSuccessMsg(isNew ? "Profile created." : "Profile saved.");
    setTimeout(() => setSuccessMsg(""), 3500);
  };

  const handleError = (error) => {
    if (error.field) {
      setError(error.field, { type: "server", message: error.message });
    }
  };

  // =========================================================================
  // B. Mutations
  // =========================================================================
  const createMutation = useCreateProfileMutation({
    onSuccess: (newProfile) => {
      handleSuccess(newProfile);
      if (onCreated) onCreated(newProfile);
    },
    onError: handleError,
  });

  const updateMutation = useUpdateProfileMutation({
    onSuccess: handleSuccess,
    onError: handleError,
  });

  const mutation = isNew ? createMutation : updateMutation;

  // =========================================================================
  // Delete (edit mode only)
  // =========================================================================
  const deleteMutation = useDeleteProfileMutation({
    onSuccess: () => {
      setShowDeleteDialog(false);
      if (onDeleted) onDeleted(profileId);
    },
  });

  // =========================================================================
  // Submit
  // =========================================================================
  const onSubmit = (formValues) => {
    setSuccessMsg("");
    if (isNew) {
      createMutation.mutate(formValues);
    } else {
      updateMutation.mutate({ ...formValues, id: profileId });
    }
  };

  // =========================================================================
  // Loading / error states (edit mode only)
  // =========================================================================
  if (!isNew && isLoading) {
    return (
      <div className="status-container" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="loading-label">Loading profile…</p>
        <p className="loading-sub">
          Fetching <code>GET /profiles/{profileId}</code>
        </p>
      </div>
    );
  }

  if (!isNew && isError) {
    return (
      <div className="status-container error-state" role="alert">
        <p><strong>Failed to load profile.</strong></p>
        <p className="error-detail">{fetchError?.message}</p>
        <p className="hint">
          Make sure json-server is running with <code>npm run server</code>.
        </p>
      </div>
    );
  }

  // =========================================================================
  // C. Save button disabled state
  // =========================================================================
  const isSaveDisabled = !isDirty || mutation.isPending || isSubmitting;

  // =========================================================================
  // Render
  // =========================================================================
  return (
    <div className="form-wrapper">
      <header className="form-header">
        <h1>{isNew ? "New Profile" : "Edit Profile"}</h1>

        {isFetching && !isLoading && (
          <span className="refetch-badge" aria-live="polite" aria-atomic="true">
            Syncing cache…
          </span>
        )}
      </header>

      {successMsg && (
        <div className="banner banner--success" role="status" aria-live="polite">
          {successMsg}
        </div>
      )}

      {mutation.isError && !mutation.error?.field && (
        <div className="banner banner--error" role="alert">
          <strong>Save failed:</strong> {mutation.error?.message}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>

        {/* Username */}
        <div className={`field ${errors.username ? "field--error" : ""}`}>
          <label htmlFor="username">
            Username <span className="required" aria-hidden="true">*</span>
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            aria-describedby={errors.username ? "username-error" : undefined}
            aria-invalid={!!errors.username}
            {...register("username", {
              required: "Username is required.",
              minLength: { value: 3,  message: "Must be at least 3 characters." },
              maxLength: { value: 30, message: "Cannot exceed 30 characters." },
              pattern: {
                value: /^[a-zA-Z0-9_]+$/,
                message: "Letters, numbers, and underscores only.",
              },
            })}
          />
          {errors.username && (
            <span id="username-error" className="field-error" role="alert">
              {errors.username.message}
            </span>
          )}
        </div>

        {/* Email */}
        <div className={`field ${errors.email ? "field--error" : ""}`}>
          <label htmlFor="email">
            Email <span className="required" aria-hidden="true">*</span>
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-describedby={errors.email ? "email-error" : undefined}
            aria-invalid={!!errors.email}
            {...register("email", {
              required: "Email is required.",
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "Please enter a valid email address.",
              },
            })}
          />
          {errors.email && (
            <span id="email-error" className="field-error" role="alert">
              {errors.email.message}
            </span>
          )}
        </div>

        {/* Bio */}
        <div className={`field ${errors.bio ? "field--error" : ""}`}>
          <label htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            rows={4}
            placeholder="Tell us a little about yourself…"
            aria-describedby={errors.bio ? "bio-error" : undefined}
            aria-invalid={!!errors.bio}
            {...register("bio", {
              maxLength: { value: 300, message: "Bio cannot exceed 300 characters." },
            })}
          />
          {errors.bio && (
            <span id="bio-error" className="field-error" role="alert">
              {errors.bio.message}
            </span>
          )}
        </div>

        {/* Notifications */}
        <div className="field field--checkbox">
          <label className="checkbox-label">
            <input id="notifications" type="checkbox" {...register("notifications")} />
            <span>Enable email notifications</span>
          </label>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn--primary"
            disabled={isSaveDisabled}
            aria-busy={mutation.isPending}
          >
            {mutation.isPending
              ? isNew ? "Creating…" : "Saving…"
              : isNew ? "Create Profile" : "Save Changes"}
          </button>

          {!isNew && (
            <button
              type="button"
              className="btn btn--secondary"
              disabled={!isDirty || mutation.isPending}
              onClick={() => reset()}
            >
              Discard Changes
            </button>
          )}

          {!isNew && (
            <button
              type="button"
              className="btn btn--danger btn--danger-outline"
              disabled={mutation.isPending || deleteMutation.isPending}
              onClick={() => setShowDeleteDialog(true)}
            >
              Delete Profile
            </button>
          )}
        </div>

      </form>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete Profile"
        message={
          <>
            Are you sure you want to delete{" "}
            <strong>{profile?.username ?? "this profile"}</strong>? This action
            cannot be undone.
          </>
        }
        confirmLabel="Delete Profile"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(profileId)}
        onCancel={() => setShowDeleteDialog(false)}
      />

      {/* Developer panel */}
      <details className="dev-panel">
        <summary>Developer Info</summary>
        <div className="dev-panel__body">

          <h3>Mode</h3>
          <pre>{isNew ? "CREATE  –  POST /profiles" : `EDIT  –  PUT /profiles/${profileId}`}</pre>

          <h3>Cached profile data</h3>
          <pre>{JSON.stringify(isNew ? null : profile, null, 2)}</pre>

          <h3>Form state</h3>
          <ul>
            <li><strong>isDirty:</strong>      {String(isDirty)}</li>
            <li><strong>isSubmitting:</strong> {String(isSubmitting)}</li>
          </ul>

          <h3>Mutation state</h3>
          <ul>
            <li><strong>isPending:</strong> {String(mutation.isPending)}</li>
            <li><strong>isSuccess:</strong> {String(mutation.isSuccess)}</li>
            <li><strong>isError:</strong>   {String(mutation.isError)}</li>
            {mutation.isError && (
              <li>
                <strong>error:</strong> {mutation.error?.status} — {mutation.error?.message}
              </li>
            )}
          </ul>

          <h3>Uniqueness enforcement</h3>
          <p>
            Before every save, <code>checkUniqueness()</code> queries{" "}
            <code>GET /profiles?username=…</code> and{" "}
            <code>GET /profiles?email=…</code> in parallel. Any match
            belonging to a <em>different</em> profile throws a 409-shaped
            error, which <code>onError</code> routes to{" "}
            <code>setError("username")</code> or{" "}
            <code>setError("email")</code> inline.
          </p>

        </div>
      </details>
    </div>
  );
}
