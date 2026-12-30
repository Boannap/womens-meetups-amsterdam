"use client";

import { useState } from "react";
import { shrinkPhoto } from "@/lib/reviewPhoto";

const T = {
  nl: { q: "📸 Heb je een leuke foto van jezelf of je tafel? (mag, hoeft niet)", pick: "Kies een foto", change: "Andere foto", ok: "Deze foto mag bij mijn review en op de socials van Women's Meetups", busy: "Even laden…" },
  en: { q: "📸 Got a nice photo of yourself or your table? (optional)", pick: "Choose a photo", change: "Other photo", ok: "This photo may go with my review and on Women's Meetups' socials", busy: "Loading…" },
};

/** Optional photo field. Hands the shrunk photo (base64) and the yes for socials to the form. */
export default function ReviewPhoto({ lang, onChange }: { lang: "nl" | "en"; onChange: (p: { data: string | null; ok: boolean }) => void }) {
  const t = T[lang];
  const [data, setData] = useState<string | null>(null); const [ok, setOk] = useState(false); const [busy, setBusy] = useState(false);
  async function pick(f?: File | null) {
    if (!f) return; setBusy(true);
    const d = await shrinkPhoto(f); setBusy(false); setData(d); onChange({ data: d, ok });
  }
  return (
    <div className="orv-q rv-photo">{t.q}
      <label className="btn btn-ghost rv-photo-btn">{busy ? t.busy : data ? t.change : t.pick}
        <input type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />
      </label>
      {data && <img src={`data:image/jpeg;base64,${data}`} alt="" style={{ display: "block", maxWidth: 160, borderRadius: 14, marginTop: 8 }} />}
      {data && <label style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: ".92rem", marginTop: 8 }}>
        <input type="checkbox" checked={ok} onChange={(e) => { setOk(e.target.checked); onChange({ data, ok: e.target.checked }); }} /> {t.ok}</label>}
    </div>
  );
}
