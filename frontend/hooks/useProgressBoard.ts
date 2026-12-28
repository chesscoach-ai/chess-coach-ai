"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseAcademyProgress } from "@/lib/academy/progress";
import { resolvedTimeZone } from "@/lib/nox/dailySessionRules";
import type { NoxMemoryEnvelope } from "@/lib/nox/memoryTypes";
import type { NoxProgressionSnapshot } from "@/lib/nox/progressionTypes";
import type { NoxMission } from "@/lib/nox/missionTypes";

type Board = {
  memory: NoxMemoryEnvelope;
  rank: NoxProgressionSnapshot;
  mission: NoxMission;
  lessons: string[] | null;
};
type State = { status: "loading" | "changed" | "offline" | "blocked" | "resetError" }
  | { status: "ready"; board: Board };

class AccessError extends Error {
  constructor(readonly status: "changed" | "blocked") { super(status); }
}

async function check(scope: string, signal: AbortSignal) {
  const response = await fetch("/api/academy/access", { cache: "no-store", signal });
  if (response.status === 409) throw new AccessError("blocked");
  if (!response.ok) throw new Error();
  const data = await response.json();
  if (data.scope !== scope || !data.allowed) throw new AccessError("changed");
}

export function useProgressBoard(scope: string) {
  const [state, setState] = useState<State>({ status: "loading" });
  const active = useRef<AbortController | null>(null);
  const resetting = useRef(false);

  const load = useCallback(async (reset = false) => {
    if (resetting.current) return false;
    resetting.current = reset;
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setState({ status: "loading" });
    const signal = AbortSignal.any([controller.signal, AbortSignal.timeout(30000)]);
    async function read<T>(path: string, method = "GET"): Promise<T> {
      const response = await fetch("/api/nox/" + path, {
        method, cache: "no-store", signal, headers: { "X-Nox-Scope": scope },
      });
      if (response.status === 412) throw new AccessError("changed");
      if (!response.ok) throw new Error();
      return response.json();
    }
    try {
      await check(scope, signal);
      if (reset) {
        await read("memory", "DELETE");
        if (typeof BroadcastChannel !== "undefined") {
          const channel = new BroadcastChannel("nox:reset");
          channel.postMessage(scope);
          channel.close();
        }
      }
      const [memory, rank, mission] = await Promise.all([
        read<NoxMemoryEnvelope>("memory"),
        read<NoxProgressionSnapshot>("progression"),
        read<NoxMission>("missions?timeZone=" + encodeURIComponent(resolvedTimeZone())),
      ]);
      if ([memory, rank, mission].some(part => part.persistent !== (scope !== "guest"))) throw new AccessError("changed");
      await check(scope, signal);
      let lessons = null;
      try {
        lessons = parseAcademyProgress(localStorage.getItem("nox:academy:progress:v1:" + scope)).completedIds;
      } catch { /* Storage is optional. */ }
      if (active.current !== controller) return false;
      signal.throwIfAborted();
      setState({ status: "ready", board: { memory, rank, mission, lessons } });
      return true;
    } catch (error) {
      if (active.current === controller) setState({ status: error instanceof AccessError ? error.status : reset ? "resetError" : "offline" });
      return false;
    } finally {
      resetting.current = false;
    }
  }, [scope]);

  useEffect(() => {
    function clear(status: "loading" | "offline" | "blocked" | "changed") {
      active.current?.abort();
      active.current = null;
      setState({ status });
    }
    function reload() {
      if (document.hidden) clear("loading");
      else void load();
    }
    const offline = () => clear("offline");
    const reset = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("nox:reset") : null;
    const match = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("nox:competitive") : null;
    if (reset) reset.onmessage = event => { if (event.data === scope || event.data === "invalidate") reload(); };
    if (match) match.onmessage = () => clear("blocked");
    const start = setTimeout(reload, 0);
    document.addEventListener("visibilitychange", reload);
    window.addEventListener("focus", reload);
    window.addEventListener("offline", offline);
    window.addEventListener("online", reload);
    return () => {
      active.current?.abort();
      active.current = null;
      reset?.close();
      match?.close();
      clearTimeout(start);
      document.removeEventListener("visibilitychange", reload);
      window.removeEventListener("focus", reload);
      window.removeEventListener("offline", offline);
      window.removeEventListener("online", reload);
    };
  }, [load, scope]);

  useEffect(() => {
    if (state.status !== "ready" && state.status !== "blocked") return;
    const controller = new AbortController();
    const timer = setInterval(async () => {
      try {
        await check(scope, AbortSignal.any([controller.signal, AbortSignal.timeout(2800)]));
        if (!controller.signal.aborted && state.status === "blocked") void load();
      } catch (error) {
        if (!controller.signal.aborted) setState({ status: error instanceof AccessError ? error.status : "offline" });
      }
    }, 3000);
    return () => { controller.abort(); clearInterval(timer); };
  }, [state.status, scope, load]);
  return { state, load };
}
