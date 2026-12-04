import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { changePassword, getMe, updateProfile } from "../services/authService";
import { getClothes, getSavedOutfits } from "../services/clothesService";
import { errorMessage } from "../services/api";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profileForm, setProfileForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    age: user?.age ?? "",
  });
  const [profileMsg, setProfileMsg] = useState("");
  const [profileError, setProfileError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwMsg, setPwMsg] = useState("");
  const [pwError, setPwError] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  const [counts, setCounts] = useState({ clothes: null, saved: null });

  useEffect(() => {
    let cancelled = false;
    getMe()
      .then((res) => {
        if (!cancelled) {
          setProfileForm({
            firstName: res.data.firstName || "",
            lastName: res.data.lastName || "",
            age: res.data.age ?? "",
          });
          updateUser({
            firstName: res.data.firstName,
            lastName: res.data.lastName,
            age: res.data.age,
            email: res.data.email,
          });
        }
      })
      .catch(() => {});

    Promise.all([
      getClothes().then((r) => r.data.length).catch(() => 0),
      getSavedOutfits().then((r) => r.data.length).catch(() => 0),
    ]).then(([clothes, saved]) => {
      if (!cancelled) setCounts({ clothes, saved });
    });

    return () => {
      cancelled = true;
    };
  }, [updateUser]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileError("");
    setSavingProfile(true);
    try {
      const res = await updateProfile({
        firstName: profileForm.firstName.trim(),
        lastName: profileForm.lastName.trim(),
        age: Number(profileForm.age),
      });
      updateUser({
        firstName: res.data.firstName,
        lastName: res.data.lastName,
        age: res.data.age,
      });
      setProfileMsg("Profile updated.");
    } catch (err) {
      setProfileError(errorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwMsg("");
    setPwError("");
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }
    setSavingPw(true);
    try {
      await changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPwMsg("Password updated.");
    } catch (err) {
      setPwError(errorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "U";

  return (
    <div className="sw-container sw-page">
      <div style={{ maxWidth: 880 }}>
        <div className="mb-4">
          <h1 className="sw-page-title">Profile</h1>
          <p className="sw-page-subtitle">Manage your personal details and account password.</p>
        </div>

        <div className="sw-panel sw-panel-pad mb-4">
          <div className="d-flex flex-wrap align-items-center gap-3">
            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 2,
                background: "var(--sw-accent)",
                color: "var(--sw-accent-ink)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "var(--sw-font-serif)",
                fontSize: "1.75rem",
                letterSpacing: "0.02em",
              }}
            >
              {initials}
            </div>
            <div>
              <h2 className="sw-section-title" style={{ fontSize: "1.2rem" }}>
                {user.firstName} {user.lastName}
              </h2>
              <p className="mb-0" style={{ color: "var(--sw-ink-secondary)", fontSize: "0.9rem" }}>
                {user.email}
              </p>
            </div>
            <div className="ms-sm-auto d-flex flex-wrap gap-2">
              <Link to="/wardrobe" className="sw-chip sw-chip-accent sw-tabular" style={{ padding: "0.35rem 0.75rem", fontWeight: 600 }}>
                {counts.clothes === null ? "..." : `${counts.clothes} pieces`}
              </Link>
              <Link to="/saved-outfits" className="sw-chip sw-tabular" style={{ padding: "0.35rem 0.75rem", fontWeight: 600 }}>
                {counts.saved === null ? "..." : `${counts.saved} saved outfits`}
              </Link>
            </div>
          </div>
        </div>

        <div className="row g-4">
          <div className="col-md-6">
            <div className="sw-panel sw-panel-pad h-100">
              <h2 className="sw-section-title mb-3">Personal details</h2>
              {profileError && <div className="sw-alert sw-alert-danger">{profileError}</div>}
              {profileMsg && <div className="sw-alert sw-alert-info">{profileMsg}</div>}
              <form onSubmit={handleProfileSubmit}>
                <div className="mb-3">
                  <label className="sw-label" htmlFor="prof-first">First name</label>
                  <input
                    id="prof-first"
                    className="sw-input"
                    value={profileForm.firstName}
                    onChange={(e) => setProfileForm({ ...profileForm, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="sw-label" htmlFor="prof-last">Last name</label>
                  <input
                    id="prof-last"
                    className="sw-input"
                    value={profileForm.lastName}
                    onChange={(e) => setProfileForm({ ...profileForm, lastName: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="sw-label" htmlFor="prof-age">Age</label>
                  <input
                    id="prof-age"
                    type="number"
                    min="5"
                    max="120"
                    className="sw-input"
                    value={profileForm.age}
                    onChange={(e) => setProfileForm({ ...profileForm, age: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="sw-btn sw-btn-primary w-100" disabled={savingProfile}>
                  {savingProfile ? "Saving..." : "Save profile"}
                </button>
              </form>
            </div>
          </div>

          <div className="col-md-6">
            <div className="sw-panel sw-panel-pad h-100">
              <h2 className="sw-section-title mb-3">Change password</h2>
              {pwError && <div className="sw-alert sw-alert-danger">{pwError}</div>}
              {pwMsg && <div className="sw-alert sw-alert-info">{pwMsg}</div>}
              <form onSubmit={handlePasswordSubmit}>
                <div className="mb-3">
                  <label className="sw-label" htmlFor="pw-current">Current password</label>
                  <input
                    id="pw-current"
                    type="password"
                    className="sw-input"
                    autoComplete="current-password"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-3">
                  <label className="sw-label" htmlFor="pw-new">New password (min. 6 characters)</label>
                  <input
                    id="pw-new"
                    type="password"
                    minLength="6"
                    className="sw-input"
                    autoComplete="new-password"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                    required
                  />
                </div>
                <div className="mb-4">
                  <label className="sw-label" htmlFor="pw-confirm">Confirm new password</label>
                  <input
                    id="pw-confirm"
                    type="password"
                    minLength="6"
                    className="sw-input"
                    autoComplete="new-password"
                    value={pwForm.confirmPassword}
                    onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                    required
                  />
                </div>
                <button type="submit" className="sw-btn sw-btn-secondary w-100" disabled={savingPw}>
                  {savingPw ? "Updating..." : "Update password"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
