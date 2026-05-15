"use client";

import { useCallback, useEffect, useState } from "react";
import { useGetAuditorProfile } from "~/src/api/auditorApi";
import { AuditorProfile } from "~/src/types/models";

export const useAuditorProfile = () => {
  const [profile, setProfile] = useState<AuditorProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getProfile = useGetAuditorProfile();

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      getProfile.execute({
        onSuccess: (res) => {
          const data = res.data?.data ?? res.data;
          if (!data || !data.id || !data.email) {
            setError("Invalid API response: missing required fields");
            setProfile(null);
          } else {
            setProfile(data);
            setError(null);
          }
        },
        onError: (err) => {
          setError(err?.message || "Network Error");
          setProfile(null);
        },
        onFinal: () => {
          setLoading(false);
        },
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Network Error");
      setProfile(null);
      setLoading(false);
    }
  }, [getProfile]);

  const refreshProfile = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    loading,
    error,
    refreshProfile,
  };
};