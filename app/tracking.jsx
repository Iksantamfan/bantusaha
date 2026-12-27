import { useState, useEffect } from "react";
export function track(event, item = "") {
  if (localStorage.buConsent !== "yes") return;
  const source = new URLSearchParams(location.search).get("utm_campaign") || "";
  fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "metric",
      event,
      item,
      source: source.slice(0, 60),
    }),
    keepalive: true,
  }).catch(() => {});
  if (window.fbq)
    window.fbq(
      ["PageView", "Contact", "ViewContent", "Lead"].includes(event)
        ? "track"
        : "trackCustom",
      event,
      { content_name: item },
    );
}
export function Consent() {
  const [ok, O] = useState(false);
  useEffect(() => {
    O(localStorage.buConsent === "yes");
    if (localStorage.buConsent !== "yes") return;
    const id = process.env.NEXT_PUBLIC_META_PIXEL_ID;
    if (!id || !/^\d+$/.test(id) || window.fbq) return;
    const f = (window.fbq = function () {
      f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments);
    });
    f.queue = [];
    f.version = "2.0";
    window._fbq = f;
    const s = document.createElement("script");
    s.src = "https://connect.facebook.net/en_US/fbevents.js";
    s.async = true;
    document.head.append(s);
    f("init", id);
    f("track", "PageView");
  }, []);
  return (
    <div className="wrap" style={{ paddingBottom: 50 }}>
      <button
        className="outline"
        onClick={() => {
          localStorage.buConsent = ok ? "no" : "yes";
          location.reload();
        }}
      >
        {ok
          ? "Matikan statistik dan Meta Pixel"
          : "Izinkan statistik dan Meta Pixel"}
      </button>
    </div>
  );
}
