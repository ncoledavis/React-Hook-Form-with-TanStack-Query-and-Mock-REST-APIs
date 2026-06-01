import { useState } from "react";
import ProfileList from "./components/ProfileList";
import ProfileForm from "./components/ProfileForm";

export default function App() {
  /**
   * selectedId:
   *   number  – a profile is selected for editing
   *   null    – "new profile" mode (blank form, POST on submit)
   *   undefined – nothing selected yet (show placeholder)
   */
  const [selectedId, setSelectedId] = useState(undefined);

  const handleSelect = (id) => setSelectedId(id);
  const handleNew    = ()  => setSelectedId(null);

  // Called after a successful POST so the new profile is immediately selected
  const handleCreated = (newProfile) => setSelectedId(newProfile.id);

  // Called after a successful DELETE so the form is cleared
  const handleDeleted = () => setSelectedId(undefined);

  return (
    <main className="app-shell">
      <div className="app-layout">
        <ProfileList
          selectedId={selectedId}
          onSelect={handleSelect}
          onNew={handleNew}
        />

        <div className="app-layout__main">
          {selectedId === undefined ? (
            // Nothing selected yet
            <div className="placeholder-card">
              <div className="placeholder-card__icon" aria-hidden="true" />
              <p className="placeholder-card__title">Select a profile to edit</p>
              <p className="placeholder-card__sub">
                Choose a profile from the list, or click <strong>+ New</strong> to
                create one.
              </p>
            </div>
          ) : (
            <ProfileForm
              profileId={selectedId}
              onCreated={handleCreated}
              onDeleted={handleDeleted}
            />
          )}
        </div>
      </div>
    </main>
  );
}
