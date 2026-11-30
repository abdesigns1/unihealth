"use client";

import { useEffect, useState } from "react";

type Resource = "profile" | "medical-records" | "vitals" | "hospital-visits";

export function usePatientData<T>(resource: Resource) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`/api/patient/${resource}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const payload: unknown = await response.json();
        const object =
          payload && typeof payload === "object"
            ? (payload as Record<string, unknown>)
            : {};
        if (!response.ok || object.success === false) {
          throw new Error(
            typeof object.message === "string"
              ? object.message
              : "Unable to load data.",
          );
        }
        setData((object.data ?? object) as T);
      } catch (cause) {
        if (!controller.signal.aborted)
          setError(cause instanceof Error ? cause.message : "Unable to load data.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [resource, refreshKey]);

  return { data, error, loading, reload: () => setRefreshKey((value) => value + 1) };
}
