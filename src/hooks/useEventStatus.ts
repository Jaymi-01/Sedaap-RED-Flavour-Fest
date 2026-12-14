"use client";
import { useEffect, useState } from "react";
import { EVENT } from "@/lib/event";

export type EventPhase = "loading" | "upcoming" | "live" | "over";

export interface EventStatus {
  phase: EventPhase;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

const START = new Date(EVENT.startISO).getTime();
const END = new Date(EVENT.endISO).getTime();

function compute(now: number): EventStatus {
  if (now >= END) return { phase: "over", days: 0, hours: 0, minutes: 0, seconds: 0 };
  if (now >= START) return { phase: "live", days: 0, hours: 0, minutes: 0, seconds: 0 };
  const s = Math.floor((START - now) / 1000);
  return {
    phase: "upcoming",
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/** Starts as "loading" so server and client markup match, then ticks every second. */
export function useEventStatus(): EventStatus {
  const [status, setStatus] = useState<EventStatus>({ phase: "loading", days: 0, hours: 0, minutes: 0, seconds: 0 });
  useEffect(() => {
    const tick = () => setStatus(compute(Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);
  return status;
}
