import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { uid } from "./kd";

const PKEY = "kasadefter_profiles_v1";
export const LEGACY_KEY = "kasadefter_data_v1";
export const dataKey = (id) => `kasadefter_data_v1__${id}`;

export const loadProfiles = () => {
  try {
    const p = JSON.parse(localStorage.getItem(PKEY));
    if (p && Array.isArray(p.profiles)) return p;
  } catch { /* ignore */ }
  return { profiles: [], activeId: null };
};
export const hasLegacyData = () => !!localStorage.getItem(LEGACY_KEY);

const ProfilesCtx = createContext(null);
export const useProfiles = () => useContext(ProfilesCtx);

export function ProfilesProvider({ children }) {
  const [state, setState] = useState(loadProfiles);
  useEffect(() => { localStorage.setItem(PKEY, JSON.stringify(state)); }, [state]);

  const addProfile = useCallback((name) => {
    const id = uid();
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy && !loadProfiles().profiles.length) { localStorage.setItem(dataKey(id), legacy); localStorage.removeItem(LEGACY_KEY); }
    setState((s) => ({ profiles: [...s.profiles, { id, name, createdAt: Date.now() }], activeId: id }));
    return id;
  }, []);
  const switchProfile = useCallback((id) => setState((s) => ({ ...s, activeId: id })), []);
  const renameProfile = useCallback((id, name) => setState((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === id ? { ...p, name } : p)) })), []);
  const deleteProfile = useCallback((id) => {
    localStorage.removeItem(dataKey(id));
    setState((s) => {
      const profiles = s.profiles.filter((p) => p.id !== id);
      return { profiles, activeId: s.activeId === id ? profiles[0]?.id || null : s.activeId };
    });
  }, []);

  const active = state.profiles.find((p) => p.id === state.activeId) || null;
  const value = useMemo(() => ({ ...state, active, addProfile, switchProfile, renameProfile, deleteProfile }), [state, active, addProfile, switchProfile, renameProfile, deleteProfile]);
  return <ProfilesCtx.Provider value={value}>{children}</ProfilesCtx.Provider>;
}
