"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Profile {
  id: number;
  username: string | null;
  isAdmin: boolean;
  mageName: string;
  avatarColour: string;
  totalXP: number;
  rank: string;
  auraAlignment: string;
  quillEnergy: number;
}

const ROBE_COLOURS = ["#B68A3A", "#2E5A8E", "#6B3A8E", "#2E8E5A", "#8E3A3A", "#3A6B8E"];

const AURA_COLOURS: Record<string, string> = {
  bright: "rgba(231, 199, 119, 0.6)",
  unstable: "rgba(200, 75, 49, 0.5)",
  shadow_creeping: "rgba(100, 40, 80, 0.6)",
  shadow_drift: "rgba(50, 20, 40, 0.8)",
};

function saveActiveProfile(profile: Profile) {
  localStorage.setItem("activeProfileId", profile.id.toString());
  localStorage.setItem("activeProfileName", profile.mageName);
}

export default function LoginPage() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [authRequired, setAuthRequired] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [newMageName, setNewMageName] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [selectedColour, setSelectedColour] = useState(ROBE_COLOURS[0]);
  const [passwordEdits, setPasswordEdits] = useState<Record<number, string>>({});
  const [adminMessage, setAdminMessage] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (!res.ok) return null;
        const data = await res.json();
        if (data.authRequired === false) setAuthRequired(false);
        return data.profile as Profile | null;
      })
      .then((currentProfile) => {
        if (currentProfile) {
          setProfile(currentProfile);
          saveActiveProfile(currentProfile);
          if (!currentProfile.isAdmin) router.push("/home");
          else void fetchProfiles();
        } else {
          void fetchProfiles();
        }
      })
      .finally(() => setCheckingSession(false));
  }, [router]);

  async function fetchProfiles() {
    const res = await fetch("/api/profile");
    if (!res.ok) return;
    const data = await res.json();
    setProfiles(data.profiles || []);
  }

  async function login() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.profile) {
        setError(data.error || "Login failed");
        return;
      }

      setProfile(data.profile);
      saveActiveProfile(data.profile);
      if (data.profile.isAdmin) await fetchProfiles();
      else router.push("/home");
    } catch {
      setError("Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    localStorage.removeItem("activeProfileId");
    localStorage.removeItem("activeProfileName");
    setProfile(null);
    setProfiles([]);
    setPassword("");
  }

  async function createMage() {
    setAdminMessage("");
    const res = await fetch("/api/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mageName: newMageName,
        username: authRequired ? newUsername : undefined,
        password: authRequired ? newPassword : undefined,
        avatarColour: selectedColour,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAdminMessage(data.error || "Failed to create mage");
      return;
    }

    setNewMageName("");
    setNewUsername("");
    setNewPassword("");
    setShowCreate(false);
    setAdminMessage(`Created ${data.profile.mageName}`);
    await fetchProfiles();
    if (!authRequired) {
      saveActiveProfile(data.profile);
      router.push("/onboarding");
    }
  }

  async function changePassword(profileId: number) {
    const nextPassword = passwordEdits[profileId] || "";
    setAdminMessage("");
    const res = await fetch(`/api/profile/${profileId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: nextPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAdminMessage(data.error || "Failed to change password");
      return;
    }
    setPasswordEdits((current) => ({ ...current, [profileId]: "" }));
    setAdminMessage("Password changed");
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0F1C3F" }}>
        <p style={{ color: "#B68A3A" }} className="text-lg">Opening the Archive...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ background: "linear-gradient(135deg, #0F1C3F 0%, #1E2E5A 50%, #0F1C3F 100%)" }}
    >
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🪶</div>
        <h1
          className="text-5xl font-bold mb-2"
          style={{ color: "#E7C777", textShadow: "0 0 30px rgba(231, 199, 119, 0.5)", fontFamily: "Georgia, serif" }}
        >
          Thinkering Quill
        </h1>
        <p style={{ color: "#EADFC8", opacity: 0.75 }} className="text-lg">
          Sign in to enter the Archive
        </p>
      </div>

      {!authRequired && (
        <>
          {profiles.length > 0 && (
            <div className="mb-8">
              <p style={{ color: "#B68A3A" }} className="text-center text-sm uppercase tracking-widest mb-6">
                Choose your mage
              </p>
              <div className="flex flex-wrap justify-center gap-6 max-w-3xl">
                {profiles.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      saveActiveProfile(item);
                      router.push("/home");
                    }}
                    className="group relative flex flex-col items-center p-6 rounded-lg transition-all duration-300 hover:scale-105 cursor-pointer"
                    style={{
                      background: "#1E2E5A",
                      border: "1px solid #B68A3A",
                      width: "160px",
                      boxShadow: `0 0 20px ${AURA_COLOURS[item.auraAlignment] || AURA_COLOURS.bright}`,
                    }}
                  >
                    <div
                      className="w-20 h-20 rounded-full flex items-center justify-center text-3xl mb-3 transition-all duration-300 group-hover:scale-110"
                      style={{ background: item.avatarColour, boxShadow: `0 0 15px ${item.avatarColour}88` }}
                    >
                      🧙
                    </div>
                    <p className="font-bold text-center mb-1" style={{ color: "#EADFC8", fontFamily: "Georgia, serif" }}>
                      {item.mageName}
                    </p>
                    <p className="text-xs text-center mb-2" style={{ color: "#B68A3A" }}>{item.rank}</p>
                    <p className="text-xs" style={{ color: "#EADFC8", opacity: 0.6 }}>{item.totalXP} ✦</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!showCreate ? (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-6 py-3 rounded-lg transition-all duration-200 hover:scale-105"
              style={{ background: "transparent", border: "1px solid #B68A3A", color: "#E7C777", fontFamily: "Georgia, serif" }}
            >
              <span className="text-xl">✨</span>
              Summon a new mage
            </button>
          ) : (
            <div className="p-8 rounded-lg max-w-sm w-full" style={{ background: "#1E2E5A", border: "1px solid #B68A3A" }}>
              <h2 className="text-xl font-bold mb-6 text-center" style={{ color: "#E7C777", fontFamily: "Georgia, serif" }}>
                Name your mage
              </h2>
              <input
                value={newMageName}
                onChange={(e) => setNewMageName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && createMage()}
                placeholder="Enter mage name..."
                maxLength={30}
                className="w-full px-4 py-3 rounded-lg mb-6 outline-none"
                style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8", fontFamily: "Georgia, serif" }}
              />
              <p className="text-sm mb-3 text-center" style={{ color: "#B68A3A" }}>Choose your robe colour</p>
              <div className="flex justify-center gap-3 mb-6">
                {ROBE_COLOURS.map((colour) => (
                  <button
                    key={colour}
                    onClick={() => setSelectedColour(colour)}
                    className="w-10 h-10 rounded-full transition-all duration-200 hover:scale-110"
                    style={{
                      background: colour,
                      border: selectedColour === colour ? "3px solid #E7C777" : "2px solid transparent",
                      boxShadow: selectedColour === colour ? `0 0 12px ${colour}` : "none",
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowCreate(false)} className="flex-1 py-2 rounded-lg" style={{ background: "transparent", border: "1px solid #B68A3A44", color: "#B68A3A" }}>
                  Cancel
                </button>
                <button onClick={createMage} disabled={!newMageName.trim()} className="flex-1 py-2 rounded-lg font-bold disabled:opacity-50" style={{ background: "#E7C777", color: "#0F1C3F" }}>
                  Begin journey
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {authRequired && !profile && (
        <div className="p-8 rounded-lg max-w-sm w-full" style={{ background: "#1E2E5A", border: "1px solid #B68A3A" }}>
          <label className="block text-sm mb-2" style={{ color: "#B68A3A" }}>Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            autoCapitalize="none"
            className="w-full px-4 py-3 rounded-lg mb-4 outline-none"
            style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8" }}
          />
          <label className="block text-sm mb-2" style={{ color: "#B68A3A" }}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && login()}
            className="w-full px-4 py-3 rounded-lg mb-4 outline-none"
            style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8" }}
          />
          {error && <p className="text-sm mb-4" style={{ color: "#F2A7A0" }}>{error}</p>}
          <button
            onClick={login}
            disabled={loading || !username.trim() || !password}
            className="w-full py-3 rounded-lg font-bold transition-all disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #B68A3A, #E7C777)", color: "#0F1C3F", fontFamily: "Georgia, serif" }}
          >
            {loading ? "Signing in..." : "Enter"}
          </button>
        </div>
      )}

      {authRequired && profile?.isAdmin && (
        <div className="w-full max-w-4xl space-y-6">
          <div className="flex items-center justify-between gap-4">
            <p style={{ color: "#EADFC8" }}>Signed in as {profile.mageName}</p>
            <div className="flex gap-3">
              <button onClick={() => router.push("/home")} className="px-4 py-2 rounded-lg" style={{ border: "1px solid #B68A3A", color: "#E7C777" }}>
                Enter app
              </button>
              <button onClick={logout} className="px-4 py-2 rounded-lg" style={{ border: "1px solid #B68A3A55", color: "#B68A3A" }}>
                Log out
              </button>
            </div>
          </div>

          <div className="p-6 rounded-lg" style={{ background: "#1E2E5A", border: "1px solid #B68A3A" }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: "#E7C777", fontFamily: "Georgia, serif" }}>Create mage</h2>
            <div className="grid gap-4 md:grid-cols-3">
              <input placeholder="Mage name" value={newMageName} onChange={(e) => setNewMageName(e.target.value)} className="px-4 py-3 rounded-lg outline-none" style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8" }} />
              <input placeholder="Username" value={newUsername} onChange={(e) => setNewUsername(e.target.value)} className="px-4 py-3 rounded-lg outline-none" style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8" }} />
              <input placeholder="Password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="px-4 py-3 rounded-lg outline-none" style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8" }} />
            </div>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              {ROBE_COLOURS.map((colour) => (
                <button key={colour} onClick={() => setSelectedColour(colour)} className="w-9 h-9 rounded-full" style={{ background: colour, border: selectedColour === colour ? "3px solid #E7C777" : "2px solid transparent" }} />
              ))}
              <button onClick={createMage} className="ml-auto px-5 py-2 rounded-lg font-bold" style={{ background: "#E7C777", color: "#0F1C3F" }}>
                Create
              </button>
            </div>
            {adminMessage && <p className="text-sm mt-4" style={{ color: "#EADFC8" }}>{adminMessage}</p>}
          </div>

          <div className="p-6 rounded-lg" style={{ background: "#1E2E5A", border: "1px solid #B68A3A" }}>
            <h2 className="text-xl font-bold mb-4" style={{ color: "#E7C777", fontFamily: "Georgia, serif" }}>Mage passwords</h2>
            <div className="space-y-3">
              {profiles.map((item) => (
                <div key={item.id} className="grid gap-3 md:grid-cols-[1fr_1fr_auto] items-center">
                  <div style={{ color: "#EADFC8" }}>
                    <strong>{item.mageName}</strong>
                    <span className="ml-2 text-sm" style={{ color: "#B68A3A" }}>@{item.username || "no-login"}</span>
                  </div>
                  <input
                    type="password"
                    placeholder="New password"
                    value={passwordEdits[item.id] || ""}
                    onChange={(e) => setPasswordEdits((current) => ({ ...current, [item.id]: e.target.value }))}
                    className="px-4 py-2 rounded-lg outline-none"
                    style={{ background: "#0F1C3F", border: "1px solid #B68A3A", color: "#EADFC8" }}
                  />
                  <button onClick={() => changePassword(item.id)} disabled={!passwordEdits[item.id]} className="px-4 py-2 rounded-lg disabled:opacity-50" style={{ background: "#E7C777", color: "#0F1C3F" }}>
                    Change
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <Link href="/parent" className="mt-8 text-sm transition-opacity hover:opacity-80" style={{ color: "#B68A3A", opacity: 0.6 }}>
        Parent Dashboard →
      </Link>
    </div>
  );
}
