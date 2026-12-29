// Optional, host-bound statistics. No third-party requests before opt-in.
(() => {
  "use strict";
  const host = "the-bench-project-cascais.vercel.app";
  const id = "G-3E0VY18RVS";
  if (location.origin !== "https://" + host) return;

  const key = "stats-choice-v1";
  const ttl = 180 * 86400;
  const disabled = "ga-disable-" + id;
  const panel = document.getElementById("stats-choice");
  const controls = document.querySelectorAll("[data-stats]");
  const path = document.querySelector('link[rel="canonical"]').href;
  const options = new URLSearchParams(location.hash.slice(1));
  const lang = options.get("lang");
  const pt = (document.body.hasAttribute("data-auto-lang")
    ? (["en","pt"].includes(lang) ? lang : navigator.language)
    : document.documentElement.lang).startsWith("pt");
  const label = (en, por) => pt ? por : en;
  const ad = {ad_storage:"denied", ad_user_data:"denied", ad_personalization:"denied"};
  let active = false;
  let loaded = false;
  window[disabled] = true;
  function preference() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      if (record && record.until > Date.now() && ["yes","no"].includes(record.choice))
        return record.choice;
    } catch { /* Missing or disabled storage means no consent. */ }
    return null;
  }
  function tag() { window.dataLayer.push(arguments); }
  function forget() {
    try {
      for (const part of document.cookie.split(";")) {
        const name = part.split("=")[0].trim();
        if (/^_ga(?:_[A-Za-z0-9]+)?$/.test(name))
          document.cookie = name + "=; Max-Age=0; Path=/; Secure; SameSite=Lax";
      }
    } catch { /* Cookies already blocked. */ }
  }
  function setActive(allow) {
    window[disabled] = !allow;
    if (!allow) {
      if (active) tag("consent","update",{...ad,analytics_storage:"denied"});
      active = false;
      forget();
      return;
    }
    if (active) return;
    active = true;
    window.dataLayer = window.dataLayer || [];
    if (!loaded) tag("consent","default",{...ad,analytics_storage:"denied"});
    tag("consent","update",{...ad,analytics_storage:"granted"});
    if (loaded) return;
    loaded = true;
    let source = "";
    try {
      const ref = new URL(document.referrer);
      if (ref.protocol === "https:" || ref.protocol === "http:") source = ref.origin + "/";
    } catch { /* Direct visit. */ }
    tag("js",new Date());
    tag("config",id,{
      page_location:path, page_referrer:source, page_title:document.title,
      cookie_domain:"none", cookie_expires:ttl, cookie_update:false,
      cookie_flags:"Secure;SameSite=Lax", allow_google_signals:false,
      allow_ad_personalization_signals:false, send_page_view:true
    });
    const loader = document.createElement("script");
    loader.async = true;
    loader.referrerPolicy = "no-referrer";
    loader.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(loader);
  }
  const events = {
  "keys": "toggle_connections",
  "now": "compare_seating",
  "before": "compare_seating",
  "impact": "open_impact",
  "impactBtn": "open_impact",
  "audit": "start_walk",
  "start": "start_walk",
  "finish": "finish_walk",
  "save": "export_walk",
  "download": "export_plan",
  "about": "read_method",
  "layersBtn": "open_layers",
  "pitch": "switch_view"
};
  function report(name) {
    if (!active || !name) return;
    if (preference() !== "yes") { sync(); return; }
    tag("event",name,{send_to:id,page_location:path});
  }
  document.addEventListener("click", e => {
    const target = e.target.closest("button,a");
    if (!target || !active) return;
    if (Object.hasOwn(events,target.id)) report(events[target.id]);
    if (target.closest(".segments")) {
      const index = [...target.parentElement.children].indexOf(target);
      report(["scenario_minimum","scenario_recommended","scenario_extended"][index]);
    }
    if (target.hasAttribute("data-open-map")) report("open_map");
    if (target.hostname === "github.com") report("visit_repository");
  },true);
  const title = panel.querySelector("strong");
  const copy = panel.querySelector("p");
  const yes = panel.querySelector("[data-yes]");
  const no = panel.querySelector("[data-no]");
  const link = panel.querySelector("a");
  title.textContent = label("Usage statistics","Estatísticas de utilização");
  copy.textContent = label(
    "May we use Google Analytics cookies to count visits and see which tools people use? Searches and routes stay private. Change your choice under Cookies.",
    "Podemos usar cookies do Google Analytics para contar visitas e saber que ferramentas são usadas? As pesquisas e os percursos ficam no dispositivo. Podes mudar a escolha em Cookies."
  );
  link.href = pt ? "/privacidade.html#analytics" : "/privacy.html#analytics";
  link.textContent = label("Privacy","Privacidade");
  yes.textContent = label("Accept","Aceitar");
  no.textContent = label("Decline","Recusar");
  let opener;
  function sync() {
    const choice = preference();
    setActive(choice === "yes");
    panel.hidden = !!choice;
    for (const button of controls) button.setAttribute("aria-expanded", String(!panel.hidden));
  }
  function choose(choice) {
    try { localStorage.setItem(key,JSON.stringify({choice,until:Date.now()+ttl*1000})); }
    catch { setActive(false); panel.hidden = true; return; }
    sync();
    opener?.focus();
  }
  no.onclick = () => choose("no");
  yes.onclick = () => choose("yes");
  for (const button of controls) button.hidden = false;
  for (const button of controls) button.onclick = () => {
    opener = button;
    panel.hidden = false;
    button.setAttribute("aria-expanded","true");
    no.focus();
  };
  window.addEventListener("storage",e => { if (!e.key || e.key === key) sync(); });
  window.addEventListener("pageshow",e => { if (e.persisted) sync(); });
  document.addEventListener("visibilitychange",() => {
    if (!document.hidden && active && preference() !== "yes") sync();
  });
  sync();
})();
