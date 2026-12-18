import { COMMUNITY, WHATSAPP, type Lang } from "@/lib/site";

/** "Join our community" buttons: WhatsApp community (when the invite link is set) and the Facebook group. */
export default function CommunityJoin({ lang, big }: { lang: Lang; big?: boolean }) {
  const nl = lang === "nl";
  return (
    <div className={`comm-btns${big ? " big" : ""}`}>
      {WHATSAPP && (
        <a className="comm-btn wa" href={WHATSAPP} target="_blank" rel="noopener" data-track="community:whatsapp">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M9 8.5c.2-.4.6-.5.9-.4l.6 1.4c.1.3 0 .5-.2.7l-.4.4c.5 1 1.3 1.8 2.4 2.4l.4-.4c.2-.2.5-.3.7-.2l1.4.6c.2.2.2.6-.1 1-.6.7-1.5.9-2.4.5A8 8 0 0 1 8.8 11c-.4-.9-.3-1.8.2-2.5z" fill="currentColor"/></svg>
          {nl ? "Join de WhatsApp-community" : "Join the WhatsApp community"}
        </a>
      )}
      <a className="comm-btn fb" href={COMMUNITY} target="_blank" rel="noopener" data-track="community:facebook">
        <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M15.5 7.5h-1.7c-1.3 0-2 .8-2 2V21M9.5 13h5.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
        {nl ? "Join de Facebook-community" : "Join the Facebook community"}
      </a>
    </div>
  );
}
