/**
 * ProfileList.jsx
 *
 * Sidebar that lists all saved profiles and provides controls to:
 *   - Select a profile to view / edit
 *   - Create a new profile (sets selectedId to null)
 *   - Delete a profile
 */

import { useProfilesQuery, useDeleteProfileMutation } from "../hooks/useProfile";

export default function ProfileList({ selectedId, onSelect, onNew }) {
  const { data: profiles = [], isLoading, isError } = useProfilesQuery();

  const deleteMutation = useDeleteProfileMutation({
    onSuccess: (deletedId) => {
      // If the deleted profile was selected, clear the selection
      if (deletedId === selectedId) onSelect(null);
    },
  });

  const handleDelete = (e, id) => {
    // Prevent the row click from also selecting the profile
    e.stopPropagation();
    if (window.confirm("Delete this profile? This cannot be undone.")) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <aside className="profile-list">
      <div className="profile-list__header">
        <h2 className="profile-list__title">Profiles</h2>
        <button
          className="btn btn--new"
          onClick={onNew}
          aria-label="Create new profile"
        >
          + New
        </button>
      </div>

      {isLoading && (
        <div className="profile-list__state">
          <div className="spinner spinner--sm" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      )}

      {isError && (
        <div className="profile-list__state profile-list__state--error" role="alert">
          Could not load profiles.
        </div>
      )}

      {!isLoading && !isError && profiles.length === 0 && (
        <div className="profile-list__state profile-list__state--empty">
          No profiles yet. Click <strong>+ New</strong> to create one.
        </div>
      )}

      {!isLoading && !isError && profiles.length > 0 && (
        <ul className="profile-list__items" role="listbox" aria-label="Saved profiles">
          {profiles.map((profile) => {
            const isSelected = profile.id === selectedId;
            return (
              <li
                key={profile.id}
                className={`profile-list__item ${isSelected ? "profile-list__item--active" : ""}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => onSelect(profile.id)}
              >
                <div className="profile-list__item-avatar" aria-hidden="true">
                  {profile.username.charAt(0).toUpperCase()}
                </div>
                <div className="profile-list__item-info">
                  <span className="profile-list__item-name">{profile.username}</span>
                  <span className="profile-list__item-email">{profile.email}</span>
                </div>
                <button
                  className="profile-list__delete"
                  onClick={(e) => handleDelete(e, profile.id)}
                  disabled={deleteMutation.isPending}
                  aria-label={`Delete ${profile.username}`}
                  title="Delete profile"
                >
                  {deleteMutation.isPending && deleteMutation.variables === profile.id
                    ? "…"
                    : "×"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
