"use client";
import { useEffect, useState } from "react";

// Real toast system: toast(msg) renders a dismissible toast in the corner
// (no window.alert). A <Toast /> host may be rendered anywhere; toast()
// also creates the host container on demand so it works from any client
// component without a layout change.
export function toast(msg: string) {
  if (typeof document === "undefined") return;
  let host = document.getElementById("nikey-toasts");
  if (!host) {
    host = document.createElement("div");
    host.id = "nikey-toasts";
    host.setAttribute("aria-live", "polite");
    host.className = "fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end";
    document.body.appendChild(host);
  }
  const el = document.createElement("div");
  el.setAttribute("role", "status");
  el.className = "bg-ink text-white px-5 py-3 rounded-full shadow-lg text-sm font-medium max-w-[calc(100vw-2rem)]";
  el.textContent = msg;
  el.addEventListener("click", () => el.remove());
  host.appendChild(el);
  window.setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity 300ms"; window.setTimeout(() => el.remove(), 300); }, 3500);
}

export default function Toast({ message }: { message?: string }) {
  const [visible, setVisible] = useState(!!message);
  useEffect(() => { setVisible(!!message); if (!message) return; const t = window.setTimeout(() => setVisible(false), 3500); return () => window.clearTimeout(t); }, [message]);
  return (<div id="nikey-toasts" aria-live="polite" className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 items-end pointer-events-none">
    {visible && message ? <div role="status" className="bg-ink text-white px-5 py-3 rounded-full shadow-lg text-sm font-medium max-w-[calc(100vw-2rem)] pointer-events-auto" onClick={() => setVisible(false)}>{message}</div> : null}
  </div>);
}
