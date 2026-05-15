"use client";

import { AuditorProfile } from "~/src/types/models";

interface ProfileCardProps {
  profile: AuditorProfile | null;
  loading: boolean;
}

export const ProfileCard = ({ profile, loading }: ProfileCardProps) => {
  if (loading) {
    return <div className="animate-pulse">Cargando perfil...</div>;
  }

  if (!profile) {
    return <div>No hay perfil disponible</div>;
  }

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="flex items-center gap-4">
        {profile.avatar_url ? (
          <img
            src={profile.avatar_url}
            alt={profile.full_name}
            className="w-16 h-16 rounded-full"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-[#134A80] flex items-center justify-center text-white text-xl font-bold">
            {profile.full_name.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h3 className="text-lg font-semibold">{profile.full_name}</h3>
          <p className="text-gray-600">{profile.email}</p>
          <div className="flex gap-2 mt-2">
            {profile.roles.map((role) => (
              <span
                key={role}
                className="px-2 py-1 bg-[#134A80] text-white text-sm rounded"
              >
                {role}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};