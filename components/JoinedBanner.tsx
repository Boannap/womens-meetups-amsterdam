"use client";
import { useEffect, useState } from "react";

/** After the one-click opt-in from the invite mail (?joined=1): a short thank-you above the form. */
export default function JoinedBanner({ nl }: { nl: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(new URLSearchParams(window.location.search).get("joined") === "1"); }, []);
  if (!on) return null;
  return <p className="lk-sub" style={{ background: "var(--pink)", color: "var(--wine)", borderRadius: 16, padding: "12px 16px", fontWeight: 700 }}>{nl ? "Yes, je bent aangemeld! Donderdag zit de eerste Sunday Sips in je inbox 💕" : "Yes, you're in! The first Sunday Sips lands in your inbox on Thursday 💕"}</p>;
}
