"use client";

import { useAuditorProfile } from "~/src/hooks/useAuditorProfile";
import { ProfileCard } from "~/src/components/ProfileCard";

export const Profile = () => {
  const { profile, loading, error, refreshProfile } = useAuditorProfile();

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Perfil del Auditor</h1>
      {error && (
        <div className="text-red-500 mb-4">
          Error: {error}
          <button onClick={refreshProfile} className="ml-4 underline">
            Reintentar
          </button>
        </div>
      )}
      <ProfileCard profile={profile} loading={loading} />
    </div>
  );
};