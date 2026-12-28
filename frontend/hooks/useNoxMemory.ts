"use client";

import { useCallback, useEffect, useState } from "react";

import type { NoxMemoryEnvelope } from "@/lib/nox/memoryTypes";

export function useNoxMemory() {
  const [memory, setMemory] = useState<NoxMemoryEnvelope | null>(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setMemory(null);
    setLoading(true);
    try {
      const response = await fetch("/api/nox/memory", { cache: "no-store" });
      if (response.ok) setMemory((await response.json()) as NoxMemoryEnvelope);
    } catch {
      setMemory(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void fetch("/api/nox/memory", { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (response.ok) setMemory((await response.json()) as NoxMemoryEnvelope);
      })
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          // La mémoire ne doit jamais bloquer une partie si le stockage est indisponible.
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const reset = useCallback(async () => {
    setMemory(null);
    try {
      const response = await fetch("/api/nox/memory", { method: "DELETE" });
      if (!response.ok) return false;
      setMemory(await response.json() as NoxMemoryEnvelope);
      if (typeof BroadcastChannel !== "undefined") {
        const channel = new BroadcastChannel("nox:reset");
        channel.postMessage("invalidate");
        channel.close();
      }
      return true;
    } catch { return false; }
  }, []);

  return { memory, loading, refresh, reset };
}
