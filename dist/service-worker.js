const ve = {
  status: "IDLE",
  searchUrl: "",
  query: "",
  totalFound: 0,
  joinedCount: 0,
  requestedCount: 0,
  alreadyJoinedCount: 0,
  failedCount: 0,
  skippedCount: 0,
  currentIndex: 0,
  currentGroupName: "",
  countdownSec: 0,
  message: "Enter any Facebook search link to start auto-joining.",
  groups: []
}, L = {
  general: {
    extensionName: "AI Group Poster",
    theme: "dark",
    notificationsEnabled: !0,
    defaultLanguage: "Bangla"
  },
  queue: {
    autoOpenNextGroup: !0,
    requireConfirmation: !0,
    delayBetweenItemsSec: 0,
    maxItemsPerSession: 50
  },
  ai: {
    provider: "openai",
    endpoint: "https://api.openai.com/v1",
    apiKey: "",
    model: "gpt-4o-mini",
    temperature: 0.7,
    defaultLanguage: "Bangla",
    defaultStyle: "Marketplace"
  },
  facebook: {
    supportedDomains: ["facebook.com", "web.facebook.com", "m.facebook.com"],
    pageDetectionIntervalMs: 1500,
    helperDockEnabled: !0,
    helperDockCollapsedDefault: !1
  },
  webhook: {
    enabled: !1,
    endpoint: "",
    secret: ""
  },
  hasCompletedOnboarding: !1
}, ge = [
  {
    id: "tpl_marketplace_sale",
    name: "Standard Marketplace Sale",
    content: `🔥 {product_name} 🔥

💰 Price: {price} {old_price_tag}

📝 Details:
{description}

✨ Key Features:
{features}

📍 Location: {location}
🚚 Delivery: {delivery_info}
📞 Contact: {contact_info}

👉 {call_to_action}`,
    variables: ["product_name", "price", "old_price", "description", "features", "location", "delivery_info", "contact_info", "call_to_action"],
    isDefault: !0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "tpl_bike_vehicle",
    name: "Bike & Vehicle Sale",
    content: `🏍️ {product_name} For Sale

💵 Asking Price: {price}
📍 Location: {location}

📋 Condition & Description:
{description}

⚙️ Specifications:
{features}

📦 Delivery / Hand-to-Hand: {delivery_info}
📱 Call/WhatsApp: {contact_info}

{call_to_action}`,
    variables: ["product_name", "price", "description", "features", "location", "delivery_info", "contact_info", "call_to_action"],
    isDefault: !1,
    createdAt: Date.now(),
    updatedAt: Date.now()
  },
  {
    id: "tpl_minimal_quick",
    name: "Minimalist Quick Post",
    content: `{product_name}

Price: {price}
Location: {location}

{description}

Inbox for direct order!`,
    variables: ["product_name", "price", "location", "description"],
    isDefault: !1,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
], b = {
  GROUPS: "agp_groups",
  ACCOUNT_GROUPS: "agp_facebook_groups_by_account",
  POSTS: "agp_posts",
  TEMPLATES: "agp_templates",
  QUEUE: "agp_queue",
  QUEUE_STATE: "agp_queue_state",
  HISTORY: "agp_history",
  LOGS: "agp_logs",
  SETTINGS: "agp_settings",
  FACEBOOK_ACCOUNT: "agp_facebook_account",
  AUTO_JOIN_STATE: "agp_auto_join_state",
  AUTO_JOIN_CONFIG: "agp_auto_join_config"
}, he = () => {
  var e;
  return typeof chrome < "u" && !!((e = chrome.storage) != null && e.local);
}, Z = {};
async function D(e, t) {
  if (he())
    return new Promise((a) => {
      chrome.storage.local.get([e], (n) => {
        if (chrome.runtime.lastError) {
          console.warn(`Storage get error for ${e}:`, chrome.runtime.lastError), a(Z[e] !== void 0 ? Z[e] : t);
          return;
        }
        n && n[e] !== void 0 ? a(n[e]) : a(t);
      });
    });
  try {
    if (typeof window < "u" && window.localStorage) {
      const a = window.localStorage.getItem(e);
      if (a !== null)
        return JSON.parse(a);
    }
  } catch (a) {
    console.warn("LocalStorage access failed:", a);
  }
  return Z[e] !== void 0 ? Z[e] : t;
}
async function v(e, t) {
  if (Z[e] = t, he())
    return new Promise((a, n) => {
      chrome.storage.local.set({ [e]: t }, () => {
        chrome.runtime.lastError ? n(chrome.runtime.lastError) : a();
      });
    });
  try {
    typeof window < "u" && window.localStorage && window.localStorage.setItem(e, JSON.stringify(t));
  } catch (a) {
    console.warn("LocalStorage set failed:", a);
  }
}
function Ie(e) {
  return e && e.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi, "_") || "default_account";
}
async function ne() {
  return D(b.ACCOUNT_GROUPS, {});
}
let le = !1;
async function de() {
  const e = await ne(), t = /* @__PURE__ */ new Map(), a = (r) => {
    if (!r || !r.id || ee(r)) return;
    const u = (r.groupId || r.url || r.id).toLowerCase();
    if (!t.has(u))
      t.set(u, { ...r });
    else {
      const c = t.get(u);
      r.name && (!c.name || r.name.length > c.name.length) && (c.name = r.name), r.imageUrl && !c.imageUrl && (c.imageUrl = r.imageUrl), r.privacy && r.privacy !== "UNKNOWN" && (c.privacy = r.privacy);
    }
  };
  for (const r of Object.keys(e)) {
    const u = e[r];
    u && Array.isArray(u.groups) && u.groups.forEach(a);
  }
  (await D(b.GROUPS, [])).forEach(a);
  const s = Array.from(t.values());
  return s.filter((r) => r.selected).length > 50 && (s.forEach((r) => {
    r.selected = !1;
  }), le || (le = !0, De().catch(() => {
  }))), s;
}
async function De() {
  var n;
  const e = await ne();
  let t = !1;
  for (const s of Object.keys(e))
    (n = e[s]) != null && n.groups && Array.isArray(e[s].groups) && (e[s].groups = e[s].groups.map((o) => ({ ...o, selected: !1 })), t = !0);
  t && await v(b.ACCOUNT_GROUPS, e);
  const a = await D(b.GROUPS, []);
  if (a.some((s) => s.selected)) {
    const s = a.map((o) => ({ ...o, selected: !1 }));
    await v(b.GROUPS, s);
  }
}
async function R(e) {
  if (e === "all")
    return de();
  const t = await k(), a = Ie(e || (t == null ? void 0 : t.userId) || (t == null ? void 0 : t.name)), n = await ne();
  if (n[a] && Array.isArray(n[a].groups) && n[a].groups.length > 0) {
    const c = n[a].groups.filter((d) => !ee(d));
    if (c.length > 0)
      return c.filter((d) => d.selected).length > 50 && c.forEach((d) => {
        d.selected = !1;
      }), c;
  }
  const o = (await D(b.GROUPS, [])).filter((u) => !ee(u));
  if (o.length > 0)
    return o.filter((u) => u.selected).length > 50 && o.forEach((u) => {
      u.selected = !1;
    }), o;
  const r = await de();
  return r.length > 0 ? r : [];
}
async function oe(e, t) {
  const a = (e || []).filter((u) => !ee(u)), n = await k(), s = Ie(t || (n == null ? void 0 : n.userId) || (n == null ? void 0 : n.name)), o = await ne(), r = o[s] || {
    accountContext: s,
    accountInfo: n || { isLoggedIn: !0, name: "Facebook User", lastSyncedAt: Date.now() },
    groups: [],
    lastSyncedAt: Date.now()
  };
  o[s] = {
    ...r,
    groups: a,
    lastSyncedAt: Date.now()
  }, await v(b.ACCOUNT_GROUPS, o), await v(b.GROUPS, a);
}
function ee(e) {
  if (!e) return !0;
  const t = (e.name || "").trim().toLowerCase(), a = (e.url || "").trim().toLowerCase();
  if (t.startsWith("unread") || t.includes("commented on") || t.includes("also commented") || t.includes("likes your") || t.includes("liked your") || t.includes("reacted to") || t.includes("shared a post") || t.includes("shared your post") || t.includes("invited you") || t.includes("mentioned you") || t.includes("requested to join") || t.includes("মন্তব্য করেছেন") || t.includes("মতামত দিয়েছেন") || t.includes("লাইক দিয়েছেন") || t.includes("শেয়ার করেছেন") || a.includes("/permalink/") || a.includes("/posts/") || a.includes("/user/") || a.includes("/profile.php") || a.includes("/friends/") || a.includes("/people/") || a.includes("/photos/") || a.includes("/videos/") || a.includes("/events/") || a.includes("/files/") || a.includes("comment_id=") || a.includes("notif_id=") || a.includes("notif_t=") || a.includes("reply_comment_id="))
    return !0;
  const n = /* @__PURE__ */ new Set([
    "about",
    "about group",
    "feed",
    "discover",
    "create",
    "notifications",
    "search",
    "categories",
    "joins",
    "settings",
    "help",
    "privacy",
    "terms",
    "policies",
    "support",
    "messages",
    "marketplace"
  ]), s = t.replace(/\s*group\s*$/i, "").trim();
  return !!(n.has(t) || n.has(s) || e.groupId && n.has(e.groupId.toLowerCase()));
}
async function j() {
  return D(b.POSTS, []);
}
async function Ge(e) {
  await v(b.POSTS, e);
}
async function Ee() {
  return D(b.TEMPLATES, ge);
}
async function $() {
  return D(b.QUEUE, []);
}
async function ce(e) {
  await v(b.QUEUE, e);
}
const Oe = {
  isRunning: !1,
  isPaused: !1,
  currentItemId: null,
  activeTabId: null,
  sessionStartedAt: null,
  pacingDelayRemaining: 0
};
async function S() {
  return D(b.QUEUE_STATE, Oe);
}
async function G(e) {
  await v(b.QUEUE_STATE, e);
}
async function Ue() {
  return D(b.HISTORY, []);
}
async function ke(e) {
  await v(b.HISTORY, e);
}
async function be(e) {
  const t = await Ue();
  t.unshift(e), t.length > 500 && (t.length = 500), await ke(t);
}
async function Ne() {
  return D(b.LOGS, []);
}
async function Re(e) {
  await v(b.LOGS, e);
}
async function Le(e) {
  const t = await Ne();
  t.unshift(e), t.length > 300 && (t.length = 300), await Re(t);
}
async function H() {
  const e = await D(b.SETTINGS, L);
  return {
    ...L,
    ...e,
    general: { ...L.general, ...(e == null ? void 0 : e.general) || {} },
    queue: { ...L.queue, ...(e == null ? void 0 : e.queue) || {} },
    ai: { ...L.ai, ...(e == null ? void 0 : e.ai) || {} },
    facebook: { ...L.facebook, ...(e == null ? void 0 : e.facebook) || {} },
    webhook: { ...L.webhook, ...(e == null ? void 0 : e.webhook) || {} }
  };
}
async function _e(e) {
  const t = await H(), a = {
    ...t,
    ...e,
    general: { ...t.general, ...e.general || {} },
    queue: { ...t.queue, ...e.queue || {} },
    ai: { ...t.ai, ...e.ai || {} },
    facebook: { ...t.facebook, ...e.facebook || {} },
    webhook: { ...t.webhook, ...e.webhook || {} }
  };
  return await v(b.SETTINGS, a), a;
}
async function k() {
  return D(b.FACEBOOK_ACCOUNT, null);
}
async function ae(e) {
  await v(b.FACEBOOK_ACCOUNT, e);
}
async function Me() {
  return D(b.AUTO_JOIN_STATE, ve);
}
async function pe(e) {
  await v(b.AUTO_JOIN_STATE, e);
}
async function Fe(e) {
  await v(b.AUTO_JOIN_CONFIG, e);
}
function te(e = "id") {
  const t = Math.random().toString(36).substring(2, 9), a = Date.now().toString(36);
  return `${e}_${a}_${t}`;
}
function F(e) {
  if (!e) return "";
  if (!e.includes("{") || !e.includes("|")) return e;
  let t = e, a = 0;
  const n = /\{([^{}]+)\}/g;
  for (; a < 10 && n.test(t); )
    a++, t = t.replace(n, (s, o) => {
      if (o.includes("|")) {
        const r = o.split("|").map((u) => u.trim()).filter(Boolean);
        if (r.length > 0)
          return r[Math.floor(Math.random() * r.length)];
      }
      return s;
    });
  return t = t.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g, (s, o) => o.includes("|") ? o.split("|").map((u) => u.trim()).filter(Boolean)[0] || "" : s), t;
}
function qe(e) {
  if (!e) return "https://www.facebook.com/search/groups/?q=";
  const t = e.trim();
  if (t.startsWith("http://") || t.startsWith("https://"))
    try {
      const a = new URL(t);
      if (a.hostname.includes("facebook.com") || a.hostname.includes("fb.com")) {
        if (a.pathname.includes("/search/groups"))
          return t;
        const n = a.searchParams.get("q");
        return n ? `https://www.facebook.com/search/groups/?q=${encodeURIComponent(n)}` : t;
      }
    } catch {
    }
  return t.includes("facebook.com/search/groups") || t.includes("fb.com/search/groups") ? `https://${t.replace(/^https?:\/\//, "")}` : `https://www.facebook.com/search/groups/?q=${encodeURIComponent(t)}`;
}
class We extends Error {
  constructor(t, a, n) {
    super(n || `Invalid queue transition from ${t} to ${a}`), this.from = t, this.to = a, this.name = "QueueTransitionError";
  }
}
const $e = {
  PENDING: ["READY", "IN_PROGRESS", "SKIPPED", "FAILED", "POSTED"],
  READY: ["IN_PROGRESS", "SKIPPED", "PENDING", "FAILED", "POSTED"],
  IN_PROGRESS: ["WAITING_FOR_USER", "FAILED", "SKIPPED", "READY", "POSTED"],
  WAITING_FOR_USER: ["POSTED", "SKIPPED", "FAILED", "READY", "IN_PROGRESS"],
  POSTED: ["READY"],
  // Can reset/retry to ready
  SKIPPED: ["READY", "PENDING"],
  // Can un-skip or retry
  FAILED: ["READY", "PENDING", "SKIPPED"]
  // Can retry
};
function xe(e, t) {
  if (e === t) return !0;
  const a = $e[e];
  return !!(a && a.includes(t));
}
function Qe(e, t, a) {
  if (!xe(e.status, t))
    throw new We(e.status, t);
  const n = Date.now(), s = {
    ...e,
    status: t
  };
  return t === "IN_PROGRESS" && !e.startedAt && (s.startedAt = n), (t === "POSTED" || t === "SKIPPED" || t === "FAILED") && (s.completedAt = n), t === "FAILED" ? (s.errorMessage = "Operation failed", s.retryCount = (e.retryCount || 0) + 1) : t === "READY" && e.status === "FAILED" && (s.errorMessage = void 0), s;
}
class Be {
  async writeLog(t, a, n, s) {
    const o = {
      id: te("log"),
      timestamp: Date.now(),
      level: t,
      source: a,
      message: n,
      details: s
    }, r = `[AGP:${a.toUpperCase()}][${t}]`;
    t === "ERROR" ? console.error(r, n, s || "") : t === "WARNING" ? console.warn(r, n, s || "") : console.log(r, n, s || "");
    try {
      await Le(o);
    } catch (u) {
      console.warn("Failed to persist log entry:", u);
    }
    return o;
  }
  info(t, a, n) {
    return this.writeLog("INFO", t, a, n);
  }
  success(t, a, n) {
    return this.writeLog("SUCCESS", t, a, n);
  }
  warning(t, a, n) {
    return this.writeLog("WARNING", t, a, n);
  }
  error(t, a, n) {
    return this.writeLog("ERROR", t, a, n);
  }
}
const T = new Be();
function Ke(e) {
  const t = {
    total: e.length,
    pending: 0,
    ready: 0,
    inProgress: 0,
    waitingForUser: 0,
    posted: 0,
    skipped: 0,
    failed: 0
  };
  return e.forEach((a) => {
    switch (a.status) {
      case "PENDING":
        t.pending++;
        break;
      case "READY":
        t.ready++;
        break;
      case "IN_PROGRESS":
        t.inProgress++;
        break;
      case "WAITING_FOR_USER":
        t.waitingForUser++;
        break;
      case "POSTED":
        t.posted++;
        break;
      case "SKIPPED":
        t.skipped++;
        break;
      case "FAILED":
        t.failed++;
        break;
    }
  }), t;
}
async function Ye(e, t, a = "READY", n, s) {
  const [o, r] = await Promise.all([R(), j()]), u = n && n.length > 0 ? n : o, c = s || r.find((m) => m.id === t);
  let d = 0;
  const l = e.map((m) => {
    d++;
    const h = u.find(
      (g) => g.id === m || g.groupId && g.groupId.toLowerCase() === m.toLowerCase() || g.url && g.url.includes(m)
    );
    let p = h == null ? void 0 : h.url;
    return p || (m.startsWith("http") ? p = m : !m.startsWith("grp_") && !m.startsWith("queue_") ? p = `https://www.facebook.com/groups/${m}/` : p = ""), {
      id: te("queue"),
      groupId: m,
      groupName: h ? h.name : "Facebook Group",
      groupUrl: p,
      postId: t,
      caption: (c == null ? void 0 : c.caption) || (c == null ? void 0 : c.description) || void 0,
      media: void 0,
      // Lean: post.images will be used directly to avoid gigabytes of duplicate base64
      status: a,
      order: d,
      createdAt: Date.now()
    };
  });
  return await ce(l), await T.info("queue", `Created clean posting queue for ${l.length} groups`), l;
}
function ye(e) {
  const t = e.find((a) => a.status === "READY");
  return t || e.find((a) => a.status === "PENDING") || null;
}
async function ie(e, t, a) {
  const n = await $(), s = n.findIndex((r) => r.id === e);
  if (s === -1)
    throw new Error(`Queue item ${e} not found`);
  const o = Qe(n[s], t);
  return n[s] = o, await ce(n), { queue: n, updatedItem: o };
}
async function Ve(e, t) {
  const { queue: a, updatedItem: n } = await ie(e, "POSTED"), [s, o] = await Promise.all([R(), j()]), r = s.find((l) => l.id === n.groupId), u = o.find((l) => l.id === n.postId), c = n.startedAt ? Math.max(1, Math.round((Date.now() - n.startedAt) / 1e3)) : void 0, d = {
    id: te("hist"),
    queueItemId: n.id,
    groupId: n.groupId,
    groupName: r ? r.name : "Unknown Group",
    groupUrl: r ? r.url : "",
    postId: n.postId,
    postTitle: u ? u.title : "Untitled Post",
    productName: u ? u.productName : "",
    status: "POSTED",
    postedAt: Date.now(),
    notes: "User confirmed posting on Facebook",
    durationSeconds: c
  };
  return await be(d), r && (r.postCount = (r.postCount || 0) + 1, r.lastPostedAt = Date.now(), r.status = "POSTED", await oe(s)), await T.success("queue", `Post marked as POSTED for group: ${r ? r.name : n.groupId}`), n;
}
async function ue(e, t = "User skipped") {
  const { updatedItem: a } = await ie(e, "SKIPPED"), [n, s] = await Promise.all([R(), j()]), o = n.find((c) => c.id === a.groupId), r = s.find((c) => c.id === a.postId), u = {
    id: te("hist"),
    queueItemId: a.id,
    groupId: a.groupId,
    groupName: o ? o.name : "Unknown Group",
    groupUrl: o ? o.url : "",
    postId: a.postId,
    postTitle: r ? r.title : "Untitled Post",
    productName: r ? r.productName : "",
    status: "SKIPPED",
    postedAt: Date.now(),
    notes: t
  };
  return await be(u), await T.info("queue", `Post marked as SKIPPED for group: ${o ? o.name : a.groupId}`), a;
}
function Je(e, t) {
  return {
    product_name: e.productName || "",
    title: e.title || "",
    price: e.price || "",
    old_price: e.oldPrice || "",
    old_price_tag: e.oldPrice ? `(Regular: ${e.oldPrice})` : "",
    description: e.description || "",
    features: e.features || "",
    location: e.location || "",
    delivery_info: e.deliveryInfo || "",
    contact_info: e.contactInfo || "",
    call_to_action: e.callToAction || "",
    caption: e.caption || ""
  };
}
function je(e, t) {
  if (!e) return "";
  const a = e.replace(/\{([a-zA-Z0-9_-]+)\}/g, (s, o) => {
    const r = o.toLowerCase();
    return r in t && t[r] !== void 0 ? t[r] : "";
  });
  return F(a).split(`
`).filter((s) => {
    const o = s.trim();
    return o ? !/^(💰\s*Price:\s*|📍\s*Location:\s*|🚚\s*Delivery:\s*|📞\s*Contact:\s*|✨\s*Key Features:\s*|📝\s*Details:\s*|👉\s*|📋\s*Condition.*:\s*|⚙️\s*Specifications:\s*|📦\s*Delivery.*:\s*|📱\s*Call.*:\s*|💵\s*Asking Price:\s*)$/i.test(
      o
    ) : !0;
  }).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
function He(e, t) {
  if (e.caption && !t)
    return F(e.caption);
  if (t) {
    const s = Je(e), o = je(t, s);
    if (o.trim()) return F(o);
  }
  if (e.caption && e.caption.trim())
    return F(e.caption.trim());
  const a = [], n = e.productName || e.title;
  if (n && n !== "Facebook Group Listing" && n !== "Untitled Post" && a.push(n), e.price && e.price.trim()) {
    const s = e.oldPrice ? `Price: ${e.price} (Prev: ${e.oldPrice})` : `Price: ${e.price}`;
    a.push(s);
  }
  return e.description && e.description.trim() && a.push(e.description.trim()), e.features && e.features.trim() && a.push(`Features:
${e.features.trim()}`), e.location && e.location.trim() && a.push(`Location: ${e.location.trim()}`), e.deliveryInfo && e.deliveryInfo.trim() && a.push(`Delivery: ${e.deliveryInfo.trim()}`), e.contactInfo && e.contactInfo.trim() && a.push(`Contact: ${e.contactInfo.trim()}`), e.callToAction && e.callToAction.trim() && a.push(e.callToAction.trim()), a.join(`

`).trim();
}
function ze(e) {
  if (!e || typeof e != "string") return e || "";
  const t = e.trim();
  if (t.length < 30) return e;
  const a = t.length, n = Math.floor(a / 2);
  for (let o = -15; o <= 15; o++) {
    const r = n + o;
    if (r > 15 && r < a - 15) {
      const u = t.slice(0, r).trim(), c = t.slice(r).trim();
      if (u.length >= 15 && u === c)
        return u;
    }
  }
  const s = t.split(`
`).filter((o) => o.trim().length > 0);
  if (s.length >= 4) {
    const o = Math.floor(s.length / 2), r = s.slice(0, o).join(`
`).trim(), u = s.slice(o).join(`
`).trim();
    if (r.length >= 25 && r === u)
      return r;
  }
  return e;
}
async function B(e, t) {
  try {
    const a = await H();
    if (!a.webhook.enabled || !a.webhook.endpoint)
      return;
    const n = {
      "Content-Type": "application/json",
      "User-Agent": "AIGroupPoster-Extension/1.0"
    };
    a.webhook.secret && (n["x-agp-secret"] = a.webhook.secret);
    const s = {
      event: e,
      timestamp: Date.now(),
      payload: t
    };
    fetch(a.webhook.endpoint, {
      method: "POST",
      headers: n,
      body: JSON.stringify(s)
    }).catch((o) => {
      T.warning("queue", `Webhook dispatch to ${a.webhook.endpoint} failed: ${o}`);
    });
  } catch (a) {
    console.warn("Webhook error:", a);
  }
}
function Ze(e, t) {
  if (!e || !e.trim())
    return t ? t.split(/[-_.]+/).filter(Boolean).map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(" ") : "Facebook Group";
  let a = e.trim();
  return a = a.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i, ""), a = a.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i, ""), a = a.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i, ""), a = a.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i, ""), a = a.replace(/\s*·\s*\d+.*members.*$/i, ""), a = a.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i, ""), a = a.replace(/\s*·\s*[^\n]+/i, ""), (a.toLowerCase() === "visit" || a.toLowerCase() === "group" || a.toLowerCase() === "view group") && t ? t.split(/[-_.]+/).filter(Boolean).map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(" ") : a.trim() || "Facebook Group";
}
const se = "agp_discovery_progress";
function Xe() {
  return {
    candidateCount: 0,
    verifiedCount: 0,
    duplicatesRemoved: 0,
    rejectedCount: 0,
    scrollIterations: 0,
    mutationEvents: 0,
    targetCount: null,
    targetCountStatus: "UNAVAILABLE",
    completionReason: null,
    scanDurationMs: 0,
    lastNewGroupTimestamp: null
  };
}
const fe = {
  state: "NOT_CONNECTED",
  foundCount: 0,
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  message: 'Click "Sync Facebook Groups" to discover all joined groups.',
  debugMetrics: Xe()
};
async function we() {
  var e;
  return typeof chrome < "u" && ((e = chrome.storage) != null && e.local) ? new Promise((t) => {
    chrome.storage.local.get([se], (a) => {
      t(a[se] || fe);
    });
  }) : fe;
}
async function M(e) {
  var t;
  typeof chrome < "u" && ((t = chrome.storage) != null && t.local) && await chrome.storage.local.set({ [se]: e });
}
async function Ae(e, t) {
  var w;
  const a = (t == null ? void 0 : t.accountContext) || ((w = await k()) == null ? void 0 : w.name) || "default_account", n = await R(a), s = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), u = (i) => i.trim().toLowerCase().replace(/\s+/g, " ");
  n.forEach((i) => {
    i.groupId && s.set(i.groupId.toLowerCase(), i), i.url && o.set(i.url.toLowerCase().replace(/\/$/, ""), i), i.name && r.set(u(i.name), i);
  });
  let c = 0, d = 0;
  const l = Date.now(), m = [], h = /* @__PURE__ */ new Set();
  for (const i of e) {
    if (ee(i)) continue;
    const E = (i.groupId || "").toLowerCase(), y = (i.url || "").toLowerCase().replace(/\/$/, ""), P = u(i.name || "");
    let A = (E ? s.get(E) : void 0) || (y ? o.get(y) : void 0) || (P && P.length >= 3 ? r.get(P) : void 0);
    const I = Ze(i.name || "", i.groupId);
    if (A)
      d++, h.add(A.id), I && (!A.name || A.name.includes("·") || A.name.length < I.length) && (A.name = I), i.imageUrl && !A.imageUrl && (A.imageUrl = i.imageUrl), i.privacy && i.privacy !== "UNKNOWN" && (A.privacy = i.privacy), A.verified = !0, A.source = "facebook-ui", A.accountContext = a, A.discoveredAt = l, A.updatedAt = l;
    else {
      c++;
      const _ = i.groupId ? `grp_${i.groupId.replace(/[^a-zA-Z0-9_-]/g, "")}` : te("grp"), Q = i.url.startsWith("http") ? i.url : `https://www.facebook.com/groups/${i.groupId}/`, U = {
        id: _,
        name: I,
        url: Q,
        groupId: i.groupId,
        privacy: i.privacy || "UNKNOWN",
        imageUrl: i.imageUrl,
        category: "Discovered",
        enabled: !0,
        selected: !1,
        // Do NOT auto-select by default; user explicitly picks groups
        status: "READY",
        postCount: 0,
        verified: !0,
        source: "facebook-ui",
        accountContext: a,
        discoveredAt: l,
        createdAt: l,
        updatedAt: l
      };
      m.push(U), E && s.set(E, U), y && o.set(y, U), P && r.set(P, U), h.add(U.id);
    }
  }
  let p;
  if ((t == null ? void 0 : t.syncMode) === "exact") {
    const i = (y) => y.source === "manual" || y.category && y.category !== "Discovered", E = n.filter((y) => h.has(y.id) || i(y));
    p = [...m, ...E];
  } else
    p = [...m, ...n];
  const g = [], f = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set();
  for (const i of p) {
    const E = i.url.toLowerCase().replace(/\/$/, "");
    !f.has(i.id) && !C.has(E) && (f.add(i.id), C.add(E), g.push(i));
  }
  return await oe(g, a), await T.info(
    "dashboard",
    `Group discovery merged (${(t == null ? void 0 : t.syncMode) || "merge"}): ${c} imported, ${d} duplicates, total ${g.length}`
  ), {
    imported: c,
    duplicates: d,
    totalStored: g.length,
    verifiedCount: g.filter((i) => i.verified).length
  };
}
console.log("[AGP:Background] Service Worker starting with Group Discovery...");
chrome.runtime.onInstalled.addListener(async (e) => {
  console.log("[AGP:Background] Extension installed/updated:", e.reason);
  try {
    const t = await H();
    t ? t.queue && t.queue.delayBetweenItemsSec > 3 && (t.queue.delayBetweenItemsSec = 0, await _e(t)) : await chrome.storage.local.set({ agp_settings: L }), await Se();
    const a = await Ee();
    (!a || a.length === 0) && await chrome.storage.local.set({ agp_templates: ge }), await T.info("background", `AI Group Poster installed/updated (${e.reason})`);
  } catch (t) {
    console.error("Error during onInstalled initialization:", t);
  }
});
async function Se() {
  try {
    const e = await $();
    let t = !1;
    const a = e.map((n) => n.media && n.media.length > 0 ? (t = !0, { ...n, media: void 0 }) : n);
    if (t || e.length > 100) {
      const n = a.filter((s) => s.status === "READY" || s.status === "IN_PROGRESS");
      await chrome.storage.local.set({ agp_queue: n }), console.log("[AGP:Background] Pruned storage bloat from agp_queue.");
    }
  } catch (e) {
    console.warn("[AGP:Background] Clean storage bloat error:", e);
  }
}
Se();
async function x(e, t) {
  try {
    if (!(await H()).general.notificationsEnabled) return;
    chrome.notifications && chrome.notifications.create({
      type: "basic",
      iconUrl: chrome.runtime.getURL("icons/icon48.png"),
      title: e,
      message: t,
      priority: 1
    });
  } catch (a) {
    console.warn("Could not show notification:", a);
  }
}
async function et(e) {
  let t = e;
  for (; t > 0; ) {
    const n = await S();
    if (!n.isRunning || n.isPaused)
      break;
    await G({ ...n, pacingDelayRemaining: t }), await new Promise((s) => setTimeout(s, 1e3)), t--;
  }
  const a = await S();
  await G({ ...a, pacingDelayRemaining: 0 });
}
let X = null, K = null, z = null;
async function Te() {
  var e;
  if (z !== null) return z;
  try {
    if (typeof navigator < "u" && /android|mobile|kiwi/i.test(navigator.userAgent || ""))
      return z = !0, !0;
    if (typeof chrome < "u" && ((e = chrome.runtime) != null && e.getPlatformInfo)) {
      const t = await new Promise((a) => {
        try {
          chrome.runtime.getPlatformInfo((n) => a(n || null));
        } catch {
          a(null);
        }
      });
      if ((t == null ? void 0 : t.os) === "android")
        return z = !0, !0;
    }
  } catch {
  }
  return z = !1, !1;
}
async function q() {
  if (X) return X;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_window_id");
    e != null && e.agp_active_posting_window_id && (X = e.agp_active_posting_window_id);
  } catch {
  }
  return X;
}
async function Y(e) {
  X = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_window_id: e }) : await chrome.storage.local.remove("agp_active_posting_window_id");
  } catch {
  }
}
async function V() {
  if (K) return K;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_tab_id");
    e != null && e.agp_active_posting_tab_id && (K = e.agp_active_posting_tab_id);
  } catch {
  }
  return K;
}
async function O(e) {
  K = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_tab_id: e }) : await chrome.storage.local.remove("agp_active_posting_tab_id");
  } catch {
  }
}
async function N() {
  var f, C, w;
  const e = await $(), t = ye(e);
  if (!t) {
    const i = await q(), E = await V();
    if (i) {
      try {
        await chrome.windows.remove(i);
      } catch {
      }
      await Y(null), await O(null);
    } else if (E) {
      try {
        await chrome.tabs.remove(E);
      } catch {
      }
      await O(null);
    }
    const y = await S();
    await G({
      ...y,
      isRunning: !1,
      isPaused: !1,
      currentItemId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0
    }), await x("Queue Completed", "All eligible items in the posting queue have been processed."), await T.success("queue", "Queue session completed successfully"), await B("QUEUE_COMPLETED", { totalProcessed: e.length });
    return;
  }
  const [a, n] = await Promise.all([R(), j()]);
  let s = a.find(
    (i) => i.id === t.groupId || i.groupId && t.groupId && i.groupId.toLowerCase() === t.groupId.toLowerCase() || i.url && t.groupId && i.url.includes(t.groupId)
  ), o = t.groupUrl || (s == null ? void 0 : s.url) || "";
  if (!o && t.groupId && !t.groupId.startsWith("grp_") && !t.groupId.startsWith("queue_") && (o = t.groupId.startsWith("http") ? t.groupId : `https://www.facebook.com/groups/${t.groupId}/`), !o || o.includes("/groups/grp_") || !o.includes("facebook.com")) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${o}" for item ${t.id}. Skipping...`), await ue(t.id), await N();
    return;
  }
  const r = s || {
    id: t.groupId,
    name: t.groupName || "Facebook Group",
    url: o,
    groupId: t.groupId,
    category: "General",
    enabled: !0,
    status: "READY",
    postCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  r.url = o;
  let u = n.find((i) => i.id === t.postId) || n[n.length - 1] || n[0];
  u || (u = {
    id: t.postId || "post_default",
    title: "Facebook Group Listing",
    productName: "Facebook Group Listing",
    caption: t.caption || "",
    description: t.caption || "",
    images: t.media || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }), await ie(t.id, "IN_PROGRESS");
  let c;
  const d = await Te(), l = d ? null : await q();
  let m = !1;
  if (l && !d && ((f = chrome.windows) != null && f.get))
    try {
      const i = await chrome.windows.get(l, { populate: !0 });
      i && i.id && (m = !0);
    } catch {
      m = !1, await Y(null), await O(null);
    }
  const h = await V();
  if (h && (d || m))
    try {
      const i = await chrome.tabs.get(h);
      if (i && i.id) {
        c = i.id, K = c;
        const E = await S();
        if (await G({
          ...E,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          activeTabId: c,
          expectedGroupId: r.groupId || r.id,
          expectedGroupName: r.name,
          expectedGroupUrl: r.url,
          currentGroupMatch: !0
        }), await chrome.tabs.update(c, { url: r.url, active: !0 }), await re(c, 12e3), chrome.tabs.sendMessage(c, { type: "AGP_NAVIGATE_TO_GROUP", url: r.url }).catch(() => {
        }), m && l && ((C = chrome.windows) != null && C.update))
          try {
            await chrome.windows.update(l, { focused: !0 });
          } catch {
          }
      }
    } catch {
      await O(null);
    }
  const p = d ? null : await q();
  if (!c && m && p)
    try {
      const i = await chrome.tabs.create({
        windowId: p,
        url: r.url,
        active: !0
      });
      c = i.id, await O(i.id ?? null);
    } catch (i) {
      console.warn("[AGP:Worker] Failed to create tab inside automation window:", i);
    }
  if (!c && !d)
    try {
      if (chrome.windows && chrome.windows.create) {
        const i = await chrome.windows.create({
          url: r.url,
          type: "popup",
          width: 960,
          height: 720,
          top: 60,
          left: 60,
          focused: !0
        });
        i && i.type === "popup" && i.id && await Y(i.id), i != null && i.tabs && i.tabs.length > 0 ? c = i.tabs[0].id : i != null && i.id && (c = (w = (await chrome.tabs.query({ windowId: i.id }))[0]) == null ? void 0 : w.id), await O(c ?? null);
      }
    } catch (i) {
      console.warn("[AGP:Worker] Popup window creation not supported (mobile Kiwi/Android fallback):", i);
    }
  if (!c)
    try {
      c = (await chrome.tabs.create({ url: r.url, active: !0 })).id, await O(c ?? null), c && await re(c, 12e3);
    } catch (i) {
      console.error("[AGP:Worker] Failed to create group tab:", i);
    }
  const g = await S();
  await G({
    ...g,
    isRunning: !0,
    isPaused: !1,
    currentItemId: t.id,
    activeTabId: c ?? null,
    expectedGroupId: r.groupId || r.id,
    expectedGroupName: r.name,
    expectedGroupUrl: r.url,
    currentGroupMatch: !0
  }), T.info("queue", `Opening group: ${r.name} (${r.url})`).catch(() => {
  }), x("Group Opened", `Review your prepared post for: ${r.name}`).catch(() => {
  }), B("POST_READY", { groupId: r.id, postId: u.id, groupName: r.name }).catch(() => {
  });
}
let W = null, J = null;
async function re(e, t = 15e3) {
  const a = Date.now();
  let n = 0;
  for (; Date.now() - a < t; ) {
    try {
      if ((await chrome.tabs.get(e)).status === "complete") {
        if (!n)
          n = Date.now();
        else if (Date.now() - n >= 450)
          return;
      } else
        n = 0;
    } catch {
      return;
    }
    await new Promise((s) => setTimeout(s, 200));
  }
}
async function tt() {
  var s, o, r;
  const e = {
    state: "DISCOVERING",
    foundCount: 0,
    importedCount: 0,
    duplicateCount: 0,
    errorCount: 0,
    outcome: "PARTIAL",
    message: "Opening Facebook sync tab...",
    lastDiscoveredAt: Date.now()
  };
  await M(e);
  let t = null, a = null, n = null;
  try {
    const u = "https://www.facebook.com/groups/joins/?nav_source=tab", c = await Te();
    if (!c)
      try {
        if (chrome.windows && chrome.windows.create) {
          const p = await chrome.windows.create({
            url: u,
            type: "popup",
            width: 500,
            height: 680,
            top: 80,
            left: 80,
            focused: !0
          });
          p && p.type === "popup" && p.id && (t = p.id, W = t), p != null && p.tabs && p.tabs.length > 0 ? n = p.tabs[0].id ?? null : t && (n = ((s = (await chrome.tabs.query({ windowId: t }))[0]) == null ? void 0 : s.id) ?? null);
        }
      } catch (p) {
        console.warn("[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):", p);
      }
    if (n || (n = (await chrome.tabs.create({ url: u, active: !0 })).id ?? null, a = n, J = n), !n)
      throw new Error("Failed to resolve Facebook tab for group sync.");
    console.log(`[AGP:Worker] Facebook sync target ready (Win #${t}, Tab #${n}, Mobile: ${c})`), await re(n, 16e3), await new Promise((p) => setTimeout(p, 400));
    const d = async () => {
      if (!await new Promise((g) => {
        chrome.tabs.sendMessage(n, { type: "CHECK_FACEBOOK_SESSION" }, (f) => {
          g(!chrome.runtime.lastError && !!(f != null && f.success));
        });
      }) && chrome.scripting)
        try {
          await chrome.scripting.executeScript({
            target: { tabId: n },
            files: ["facebook-content.js"]
          }), await new Promise((g) => setTimeout(g, 300));
        } catch (g) {
          console.warn("[AGP:Worker] Script injection warning:", g);
        }
      return await new Promise((g) => {
        chrome.tabs.sendMessage(n, { type: "START_GROUP_DISCOVERY" }, (f) => {
          chrome.runtime.lastError ? g({ success: !1, error: chrome.runtime.lastError.message, channelError: !0 }) : g(f || { success: !1, error: "No response from content script" });
        });
      });
    };
    await M({
      state: "DISCOVERING",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: "PARTIAL",
      message: "Scanning Facebook joined groups...",
      lastDiscoveredAt: Date.now()
    });
    let l = await d();
    if (!(l != null && l.success) && (l != null && l.channelError) && (await re(n, 8e3), l = await d()), t) {
      try {
        await chrome.windows.remove(t);
      } catch (p) {
        console.warn("[AGP:Worker] Popup window auto-close note:", p);
      }
      W = null;
    } else if (a) {
      try {
        await chrome.tabs.remove(a);
      } catch (p) {
        console.warn("[AGP:Worker] Sync tab auto-close note:", p);
      }
      J = null;
    }
    if (l != null && l.success && l.payload) {
      const p = l.payload, g = p.groups || [], f = p.profile, C = (f == null ? void 0 : f.userId) || (f == null ? void 0 : f.name) || void 0, w = await k(), i = ((f == null ? void 0 : f.name) || (w == null ? void 0 : w.name) || "").trim();
      w != null && w.name && (f != null && f.name) && w.name.trim().toLowerCase() !== f.name.trim().toLowerCase() && console.log(`[AGP:Worker] Account changed from "${w.name}" to "${f.name}". Isolated storage.`);
      const E = await Ae(g, {
        syncMode: "merge",
        accountContext: C
      }), y = {
        isLoggedIn: !!(f != null && f.isLoggedIn || f != null && f.name),
        name: i || "Facebook User",
        profileUrl: (f == null ? void 0 : f.profileUrl) || (w == null ? void 0 : w.profileUrl) || "https://www.facebook.com",
        avatarUrl: (f == null ? void 0 : f.avatarUrl) || (w == null ? void 0 : w.avatarUrl) || "",
        userId: (f == null ? void 0 : f.userId) || (w == null ? void 0 : w.userId) || "",
        totalGroupsCount: E.totalStored,
        lastSyncedAt: Date.now()
      };
      await ae(y);
      const P = p.outcome || (p.isPartial ? "PARTIAL" : "COMPLETE"), A = p.completionReason || (P === "COMPLETE" ? "TARGET_REACHED" : "STAGNANT_TIMEOUT");
      let I = "";
      P === "COMPLETE" ? I = `${E.totalStored} verified groups found — scan complete.` : I = `${E.totalStored} verified groups found — Facebook did not expose the complete list.`;
      const _ = {
        state: P === "COMPLETE" ? "DISCOVERY_COMPLETE" : "DISCOVERY_PARTIAL",
        foundCount: p.totalFoundOnPage || E.totalStored,
        importedCount: E.imported,
        duplicateCount: E.duplicates,
        errorCount: 0,
        outcome: P,
        completionReason: A,
        targetCount: ((o = p.debugMetrics) == null ? void 0 : o.targetCount) ?? null,
        targetCountStatus: ((r = p.debugMetrics) == null ? void 0 : r.targetCountStatus) ?? "UNAVAILABLE",
        debugMetrics: p.debugMetrics,
        message: I,
        lastDiscoveredAt: Date.now()
      };
      return await M(_), P === "COMPLETE" ? (await x("Facebook Groups Synced", I), await T.success("dashboard", I)) : (await x("Facebook Groups Synced (Partial)", I), await T.info("dashboard", I)), _;
    }
    const h = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: (l == null ? void 0 : l.error) || "Facebook group discovery failed.",
      lastDiscoveredAt: Date.now()
    };
    return await M(h), h;
  } catch (u) {
    if (t) {
      try {
        await chrome.windows.remove(t);
      } catch {
      }
      W = null;
    } else if (a) {
      try {
        await chrome.tabs.remove(a);
      } catch {
      }
      J = null;
    }
    const d = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: `Discovery error: ${u instanceof Error ? u.message : String(u)}`,
      lastDiscoveredAt: Date.now()
    };
    return await M(d), d;
  }
}
chrome.runtime.onMessage.addListener((e, t, a) => ((async () => {
  var n, s;
  try {
    switch (e.type) {
      case "START_GROUP_DISCOVERY": {
        const o = await tt();
        a({ success: !0, progress: o });
        break;
      }
      case "CANCEL_GROUP_DISCOVERY": {
        if (W) {
          try {
            await chrome.windows.remove(W);
          } catch {
          }
          W = null;
        }
        if (J) {
          try {
            await chrome.tabs.remove(J);
          } catch {
          }
          J = null;
        }
        await M({
          state: "DISCOVERY_PARTIAL",
          foundCount: 0,
          importedCount: 0,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "CANCELLED",
          completionReason: "USER_CANCELLED",
          message: "Discovery cancelled by user.",
          lastDiscoveredAt: Date.now()
        }), a({ success: !0 });
        break;
      }
      case "GET_DISCOVERY_STATUS": {
        const o = await we();
        a({ success: !0, progress: o });
        break;
      }
      case "GROUP_BATCH_DISCOVERED": {
        const o = e.payload;
        if (o && o.liveGroups && Array.isArray(o.liveGroups)) {
          try {
            await Ae(o.liveGroups, { syncMode: "merge" });
          } catch (r) {
            console.warn("[AGP:Worker] Live batch merge warning:", r);
          }
          await M({
            state: "DISCOVERING",
            foundCount: o.verifiedCount || o.liveGroups.length,
            importedCount: o.verifiedCount || o.liveGroups.length,
            duplicateCount: o.duplicatesRemoved || 0,
            errorCount: 0,
            outcome: "PARTIAL",
            debugMetrics: o.debugMetrics,
            message: `Scanning Facebook Groups... ${o.verifiedCount || o.liveGroups.length} verified groups discovered`,
            lastDiscoveredAt: Date.now()
          });
        }
        a({ success: !0 });
        break;
      }
      case "GROUP_DISCOVERY_PROGRESS": {
        const o = e.payload;
        o && typeof o.foundCount == "number" && await M({
          state: "DISCOVERING",
          foundCount: o.foundCount,
          importedCount: o.foundCount,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "PARTIAL",
          debugMetrics: o.debugMetrics,
          message: o.status || `Scanning Facebook Groups... ${o.foundCount} verified groups discovered`,
          lastDiscoveredAt: Date.now()
        }), a({ success: !0 });
        break;
      }
      case "GET_QUEUE_STATE": {
        const [o, r] = await Promise.all([$(), S()]), u = Ke(o);
        a({ success: !0, queue: o, state: r, stats: u });
        break;
      }
      case "DETECT_FB_SESSION": {
        const r = (await chrome.tabs.query({})).find((u) => u.url && u.url.includes("facebook.com"));
        if (r && r.id)
          return await (async () => {
            chrome.tabs.sendMessage(r.id, { type: "GET_FACEBOOK_USER_INFO" }, async (c) => {
              const d = await R();
              if (chrome.runtime.lastError || !c) {
                if (chrome.scripting && r.id)
                  try {
                    await chrome.scripting.executeScript({
                      target: { tabId: r.id },
                      files: ["facebook-content.js"]
                    }), setTimeout(() => {
                      chrome.tabs.sendMessage(r.id, { type: "GET_FACEBOOK_USER_INFO" }, async (m) => {
                        if (m && m.profile && m.profile.isLoggedIn) {
                          const h = {
                            isLoggedIn: !0,
                            name: m.profile.name,
                            profileUrl: m.profile.profileUrl,
                            avatarUrl: m.profile.avatarUrl,
                            userId: m.profile.userId,
                            totalGroupsCount: d.length,
                            lastSyncedAt: Date.now()
                          };
                          await ae(h), a({ success: !0, account: h });
                        } else {
                          const h = await k();
                          a({ success: !0, account: h });
                        }
                      });
                    }, 400);
                    return;
                  } catch {
                  }
                const l = await k();
                a({ success: !0, account: l });
                return;
              }
              if (c && c.profile && c.profile.isLoggedIn) {
                const l = {
                  isLoggedIn: !0,
                  name: c.profile.name,
                  profileUrl: c.profile.profileUrl,
                  avatarUrl: c.profile.avatarUrl,
                  userId: c.profile.userId,
                  totalGroupsCount: d.length,
                  lastSyncedAt: Date.now()
                };
                await ae(l), a({ success: !0, account: l });
              } else {
                const l = await k();
                a({ success: !0, account: l });
              }
            });
          })(), !0;
        {
          const u = await k();
          a({ success: !0, account: u });
        }
        break;
      }
      case "FB_USER_PROFILE_DETECTED": {
        const o = e.payload;
        if (o && o.name) {
          const r = await k();
          await ae({
            isLoggedIn: !0,
            name: o.name,
            profileUrl: o.profileUrl,
            avatarUrl: o.avatarUrl,
            userId: o.userId,
            totalGroupsCount: (r == null ? void 0 : r.totalGroupsCount) || 0,
            lastSyncedAt: Date.now()
          });
        }
        a({ success: !0 });
        break;
      }
      case "START_QUEUE": {
        const o = await S();
        await G({
          ...o,
          isRunning: !0,
          isPaused: !1,
          sessionStartedAt: Date.now()
        }), await T.info("queue", "Queue execution started"), await B("QUEUE_STARTED", {}), await N(), a({ success: !0 });
        break;
      }
      case "PAUSE_QUEUE": {
        const o = await S();
        await G({ ...o, isPaused: !0 }), await T.info("queue", "Queue execution paused"), await x("Queue Paused", "Posting queue has been paused by user."), a({ success: !0 });
        break;
      }
      case "RESUME_QUEUE": {
        const o = await S();
        await G({ ...o, isPaused: !1, isRunning: !0 }), await T.info("queue", "Queue execution resumed"), await N(), a({ success: !0 });
        break;
      }
      case "CREATE_AND_START_QUEUE": {
        const o = e.payload;
        if (o && Array.isArray(o.groupIds) && o.postId) {
          const r = await H(), u = typeof o.delaySec == "number" && o.delaySec >= 0 ? o.delaySec : 0;
          await _e({
            queue: { ...r.queue, delayBetweenItemsSec: u }
          });
          const c = await q();
          if (c)
            try {
              await chrome.windows.remove(c);
            } catch {
            }
          if (await Y(null), await O(null), o.groups && o.groups.length > 0)
            try {
              const l = await R(), m = new Map(l.map((h) => [h.groupId ? h.groupId.toLowerCase() : h.id.toLowerCase(), h]));
              for (const h of o.groups) {
                const p = h.groupId ? h.groupId.toLowerCase() : h.id.toLowerCase();
                m.has(p) || (l.push(h), m.set(p, h));
              }
              await oe(l);
            } catch (l) {
              console.warn("[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:", l);
            }
          if (o.post)
            try {
              const l = await j();
              await Ge([o.post, ...l.filter((m) => m.id !== o.post.id)]);
            } catch (l) {
              console.warn("[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:", l);
            }
          await Ye(o.groupIds, o.postId, "READY", o.groups, o.post);
          const d = await S();
          await G({
            ...d,
            isRunning: !0,
            isPaused: !1,
            activeTabId: null,
            sessionStartedAt: Date.now()
          }), await T.info("queue", `Sequential posting queue created for ${o.groupIds.length} groups`), await B("QUEUE_STARTED", { count: o.groupIds.length }), a({ success: !0, count: o.groupIds.length }), N().catch((l) => {
            console.error("[AGP:Worker] Error executing first queue item:", l);
          });
        } else
          a({ success: !1, error: "Invalid payload for CREATE_AND_START_QUEUE" });
        break;
      }
      case "STOP_QUEUE": {
        const o = await q(), r = await V();
        if (o) {
          try {
            await chrome.windows.remove(o);
          } catch {
          }
          await Y(null), await O(null);
        } else if (r) {
          try {
            await chrome.tabs.remove(r);
          } catch {
          }
          await O(null);
        }
        const u = await S();
        await G({
          ...u,
          isRunning: !1,
          isPaused: !1,
          currentItemId: null,
          expectedGroupId: null,
          expectedGroupName: null,
          expectedGroupUrl: null,
          pacingDelayRemaining: 0
        }), await T.info("queue", "Queue execution stopped by user"), a({ success: !0 });
        break;
      }
      case "MARK_AS_POSTED": {
        const o = await S(), r = e.payload ? e.payload.itemId : o.currentItemId;
        if (!r) {
          a({ success: !1, error: "No active item to mark as posted" });
          return;
        }
        await Ve(r), x("Post Completed", "Group marked as posted.").catch(() => {
        }), B("POST_MARKED_POSTED", { itemId: r }).catch(() => {
        });
        const u = await H();
        o.isPaused || (await G({ ...o, isRunning: !0 }), u.queue.delayBetweenItemsSec > 0 && await et(u.queue.delayBetweenItemsSec), await N()), a({ success: !0 });
        break;
      }
      case "SKIP_CURRENT_ITEM": {
        const o = await S(), r = e.payload, u = (r == null ? void 0 : r.itemId) || o.currentItemId;
        if (!u) {
          a({ success: !1, error: "No active item to skip" });
          return;
        }
        const c = (r == null ? void 0 : r.reason) || "Auto-skipped (posting unavailable or wrong group)";
        await ue(u, c), await B("POST_SKIPPED", { itemId: u, reason: c }), o.isPaused || (await G({ ...o, isRunning: !0 }), await N()), a({ success: !0 });
        break;
      }
      case "UPDATE_QUEUE_ITEM_CAPTION": {
        const o = e.payload;
        if (o != null && o.itemId && o.caption !== void 0) {
          const u = (await $()).map((c) => c.id === o.itemId ? { ...c, caption: o.caption } : c);
          await ce(u);
        }
        a({ success: !0 });
        break;
      }
      case "FB_PAGE_DETECTED": {
        const o = await S();
        if (o.currentItemId)
          try {
            await ie(o.currentItemId, "IN_PROGRESS");
          } catch {
          }
        a({ success: !0 });
        break;
      }
      case "GET_ACTIVE_POST_FOR_TAB": {
        const o = await q(), r = await V(), u = await S();
        if (!!!(t.tab && (t.tab.id === r || o && t.tab.windowId === o || t.tab.id === u.activeTabId))) {
          a({ success: !0, payload: null, isUserTab: !0 });
          return;
        }
        const [d, l, m, h, p] = await Promise.all([
          $(),
          S(),
          R(),
          j(),
          Ee()
        ]);
        let g = l.currentItemId && d.find((I) => I.id === l.currentItemId) || null;
        const f = ((n = t.tab) == null ? void 0 : n.url) || ((s = e.payload) == null ? void 0 : s.url) || "";
        if (!g && f) {
          const I = m.find((_) => f.includes(_.groupId || "") || _.url && f.includes(_.url));
          I && (g = d.find((_) => _.groupId === I.id && (_.status === "READY" || _.status === "IN_PROGRESS" || _.status === "WAITING_FOR_USER")) || null);
        }
        if (!g) {
          a({ success: !0, payload: null });
          return;
        }
        const C = m.find((I) => I.id === g.groupId) || null, w = h.find((I) => I.id === g.postId) || null;
        let i = "";
        if (g.caption)
          i = F(g.caption);
        else if (w != null && w.caption)
          i = F(w.caption);
        else if (w != null && w.description)
          i = F(w.description);
        else if (w) {
          const I = w.templateId ? p.find((_) => _.id === w.templateId) : void 0;
          i = F(He(w, I == null ? void 0 : I.content));
        }
        i = ze(i);
        let E = !0;
        if (C && f)
          if (!!(t.tab && (t.tab.id === u.activeTabId || t.tab.id === r || o && t.tab.windowId === o)))
            E = !0;
          else {
            const _ = (C.groupId || "").replace(/^grp_/, "").toLowerCase().trim(), Q = (C.url || "").toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), U = f.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), Ce = _ ? U.includes(_) : !1, Pe = Q ? U.includes(Q) || Q.includes(U) : !1;
            (_ || Q) && (E = !!(Ce || Pe));
          }
        const y = d.findIndex((I) => I.id === g.id) + 1, P = d.filter((I) => I.status === "POSTED").length, A = {
          queueItem: g,
          group: C,
          post: w,
          caption: i,
          formattedPost: i,
          media: g.media || (w == null ? void 0 : w.images) || [],
          queueIndex: y > 0 ? y : 1,
          totalQueueItems: d.length,
          postedCount: P,
          isGroupMatch: E,
          expectedGroupName: C ? C.name : "Expected Group",
          expectedGroupUrl: C ? C.url : ""
        };
        a({ success: !0, payload: A });
        break;
      }
      case "OPEN_DASHBOARD": {
        const o = chrome.runtime.getURL("src/pages/dashboard/index.html"), r = await chrome.tabs.query({ url: o });
        r.length > 0 && r[0].id ? await chrome.tabs.update(r[0].id, { active: !0 }) : await chrome.tabs.create({ url: o, active: !0 }), a({ success: !0 });
        break;
      }
      case "FOCUS_POSTING_TAB":
      case "FOCUS_ACTIVE_POSTING_TAB": {
        const o = await q(), r = await V();
        if (o)
          try {
            await chrome.windows.update(o, { focused: !0 });
          } catch {
          }
        if (r)
          try {
            await chrome.tabs.update(r, { active: !0 });
            const u = await chrome.tabs.get(r);
            u.windowId && await chrome.windows.update(u.windowId, { focused: !0 });
          } catch {
          }
        a({ success: !0 });
        break;
      }
      case "GET_DEBUG_METRICS": {
        const o = await we();
        a({ success: !0, debugMetrics: o.debugMetrics || null });
        break;
      }
      /* ================= AUTO-JOINER HANDLERS ================= */
      case "START_AUTO_JOIN": {
        const o = e.payload || {}, r = qe(o.searchUrl || ""), u = {
          searchUrl: r,
          delaySec: typeof o.delaySec == "number" ? Math.max(0, o.delaySec) : 0,
          maxGroups: typeof o.maxGroups == "number" ? o.maxGroups : 0,
          autoAnswerQuestions: o.autoAnswerQuestions !== !1,
          defaultAnswer: o.defaultAnswer || "Yes, I agree to the group rules and guidelines.",
          saveToGroups: o.saveToGroups !== !1,
          selectedCategory: o.selectedCategory || "Auto Joined"
        };
        await Fe(u), await pe({
          status: "SEARCHING",
          searchUrl: r,
          query: "",
          totalFound: 0,
          joinedCount: 0,
          requestedCount: 0,
          alreadyJoinedCount: 0,
          failedCount: 0,
          skippedCount: 0,
          currentIndex: 0,
          currentGroupName: "",
          countdownSec: 0,
          message: "Navigating to Facebook search page...",
          groups: [],
          startedAt: Date.now()
        }), await chrome.storage.local.set({
          agp_pending_auto_join: {
            active: !0,
            config: u,
            requestedAt: Date.now()
          }
        });
        const c = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        let d = c.find((l) => l.url && l.url.includes("/search"));
        if (!d && c.length > 0 && (d = c[0]), d && d.id) {
          if (await chrome.tabs.update(d.id, { url: r, active: !0 }), d.windowId)
            try {
              await chrome.windows.update(d.windowId, { focused: !0 });
            } catch {
            }
        } else
          d = await chrome.tabs.create({ url: r, active: !0 });
        await T.info("background", `Started Auto-Join on: ${r}`), a({ success: !0, tabId: d == null ? void 0 : d.id, searchUrl: r });
        break;
      }
      case "PAUSE_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "PAUSE_AUTO_JOIN" }).catch(() => {
          });
        a({ success: !0 });
        break;
      }
      case "RESUME_AUTO_JOIN": {
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "RESUME_AUTO_JOIN" }).catch(() => {
          });
        a({ success: !0 });
        break;
      }
      case "STOP_AUTO_JOIN": {
        await chrome.storage.local.remove("agp_pending_auto_join");
        const o = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const r of o)
          r.id && chrome.tabs.sendMessage(r.id, { type: "STOP_AUTO_JOIN" }).catch(() => {
          });
        a({ success: !0 });
        break;
      }
      case "GET_AUTO_JOIN_STATE": {
        const o = await Me();
        a({ success: !0, state: o });
        break;
      }
      case "AUTO_JOIN_PROGRESS": {
        const o = e.payload;
        o && await pe(o), a({ success: !0 });
        break;
      }
      case "AUTO_JOIN_SAVE_GROUPS": {
        const o = e.payload;
        if (o && o.group) {
          const r = await R();
          if (!r.some(
            (c) => {
              var d;
              return c.groupId && c.groupId.toLowerCase() === ((d = o.group.groupId) == null ? void 0 : d.toLowerCase()) || c.url && o.group.url && c.url.toLowerCase() === o.group.url.toLowerCase();
            }
          )) {
            const c = [...r, o.group];
            await oe(c), await T.success("background", `Auto-joined group saved: "${o.group.name}" (Ready for posting)`), x("Facebook Group Added", `"${o.group.name}" is now saved and ready for posting.`);
          }
        }
        a({ success: !0 });
        break;
      }
      case "KEEPALIVE_PING": {
        a({ success: !0, timestamp: Date.now() });
        break;
      }
      default:
        a({ success: !1, error: "Unknown message type" });
    }
  } catch (o) {
    const r = o instanceof Error ? o.message : String(o);
    console.error("[AGP:Background] Handler error:", r), a({ success: !1, error: r });
  }
})(), !0));
var me;
typeof chrome < "u" && ((me = chrome.windows) != null && me.onRemoved) && chrome.windows.onRemoved.addListener(async (e) => {
  const t = await q();
  if (e === t) {
    console.log("[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing."), await Y(null), await O(null);
    const a = await S();
    a.isRunning && !a.isPaused && (console.log("[AGP:Worker] Queue is running; continuing next queue item..."), await N());
  } else e === W && (console.log("[AGP:Worker] Dedicated discovery window closed."), W = null);
});
chrome.tabs.onRemoved.addListener(async (e) => {
  const t = await V();
  e === t && (console.log("[AGP:Worker] Posting tab closed. Clearing tab reference without auto-pausing."), await O(null));
});
try {
  chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 0.25 });
} catch {
}
chrome.alarms.onAlarm.addListener(async (e) => {
  if (e.name === "AGP_QUEUE_WATCHDOG")
    try {
      const t = await S();
      if (t.isRunning && !t.isPaused) {
        const a = await $();
        if (ye(a)) {
          const s = t.currentItemId ? a.find((o) => o.id === t.currentItemId) : null;
          s && s.startedAt && Date.now() - s.startedAt > 45e3 ? (console.warn(`[AGP:Watchdog] Item ${s.id} stalled for >45s. Auto-skipping to keep queue flowing...`), await ue(s.id, "Watchdog auto-recovery: Response took too long"), await N()) : t.currentItemId || (console.log("[AGP:Watchdog] Queue is active. Triggering next queue item..."), await N());
        }
      }
    } catch (t) {
      console.warn("[AGP:Watchdog] Watchdog check error:", t);
    }
});
