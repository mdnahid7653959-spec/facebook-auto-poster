const Re = {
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
}, M = {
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
    maxItemsPerSession: 50,
    multiGroupBatchSize: 9,
    enableMultiGroupCrossPost: !0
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
}, Ae = [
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
], E = {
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
}, Se = () => {
  var e;
  return typeof chrome < "u" && !!((e = chrome.storage) != null && e.local);
}, X = {};
async function k(e, t) {
  if (Se())
    return new Promise((o) => {
      chrome.storage.local.get([e], (r) => {
        if (chrome.runtime.lastError) {
          console.warn(`Storage get error for ${e}:`, chrome.runtime.lastError), o(X[e] !== void 0 ? X[e] : t);
          return;
        }
        r && r[e] !== void 0 ? o(r[e]) : o(t);
      });
    });
  try {
    if (typeof window < "u" && window.localStorage) {
      const o = window.localStorage.getItem(e);
      if (o !== null)
        return JSON.parse(o);
    }
  } catch (o) {
    console.warn("LocalStorage access failed:", o);
  }
  return X[e] !== void 0 ? X[e] : t;
}
async function O(e, t) {
  if (X[e] = t, Se())
    return new Promise((o, r) => {
      chrome.storage.local.set({ [e]: t }, () => {
        chrome.runtime.lastError ? r(chrome.runtime.lastError) : o();
      });
    });
  try {
    typeof window < "u" && window.localStorage && window.localStorage.setItem(e, JSON.stringify(t));
  } catch (o) {
    console.warn("LocalStorage set failed:", o);
  }
}
function Pe(e) {
  return e && e.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi, "_") || "default_account";
}
async function se() {
  return k(E.ACCOUNT_GROUPS, {});
}
let ge = !1;
async function we() {
  const e = await se(), t = /* @__PURE__ */ new Map(), o = (a) => {
    if (!a || !a.id || te(a)) return;
    const i = (a.groupId || a.url || a.id).toLowerCase();
    if (!t.has(i))
      t.set(i, { ...a });
    else {
      const c = t.get(i);
      a.name && (!c.name || a.name.length > c.name.length) && (c.name = a.name), a.imageUrl && !c.imageUrl && (c.imageUrl = a.imageUrl), a.privacy && a.privacy !== "UNKNOWN" && (c.privacy = a.privacy);
    }
  };
  for (const a of Object.keys(e)) {
    const i = e[a];
    i && Array.isArray(i.groups) && i.groups.forEach(o);
  }
  (await k(E.GROUPS, [])).forEach(o);
  const s = Array.from(t.values());
  return s.filter((a) => a.selected).length > 50 && (s.forEach((a) => {
    a.selected = !1;
  }), ge || (ge = !0, Le().catch(() => {
  }))), s;
}
async function Le() {
  var r;
  const e = await se();
  let t = !1;
  for (const s of Object.keys(e))
    (r = e[s]) != null && r.groups && Array.isArray(e[s].groups) && (e[s].groups = e[s].groups.map((u) => ({ ...u, selected: !1 })), t = !0);
  t && await O(E.ACCOUNT_GROUPS, e);
  const o = await k(E.GROUPS, []);
  if (o.some((s) => s.selected)) {
    const s = o.map((u) => ({ ...u, selected: !1 }));
    await O(E.GROUPS, s);
  }
}
async function R(e) {
  if (e === "all")
    return we();
  const t = await N(), o = Pe(e || (t == null ? void 0 : t.userId) || (t == null ? void 0 : t.name)), r = await se();
  if (r[o] && Array.isArray(r[o].groups) && r[o].groups.length > 0) {
    const c = r[o].groups.filter((l) => !te(l));
    if (c.length > 0)
      return c.filter((l) => l.selected).length > 50 && c.forEach((l) => {
        l.selected = !1;
      }), c;
  }
  const u = (await k(E.GROUPS, [])).filter((i) => !te(i));
  if (u.length > 0)
    return u.filter((i) => i.selected).length > 50 && u.forEach((i) => {
      i.selected = !1;
    }), u;
  const a = await we();
  return a.length > 0 ? a : [];
}
async function ie(e, t) {
  const o = (e || []).filter((i) => !te(i)), r = await N(), s = Pe(t || (r == null ? void 0 : r.userId) || (r == null ? void 0 : r.name)), u = await se(), a = u[s] || {
    accountContext: s,
    accountInfo: r || { isLoggedIn: !0, name: "Facebook User", lastSyncedAt: Date.now() },
    groups: [],
    lastSyncedAt: Date.now()
  };
  u[s] = {
    ...a,
    groups: o,
    lastSyncedAt: Date.now()
  }, await O(E.ACCOUNT_GROUPS, u), await O(E.GROUPS, o);
}
function te(e) {
  if (!e) return !0;
  const t = (e.name || "").trim().toLowerCase(), o = (e.url || "").trim().toLowerCase();
  if (t.startsWith("unread") || t.includes("commented on") || t.includes("also commented") || t.includes("likes your") || t.includes("liked your") || t.includes("reacted to") || t.includes("shared a post") || t.includes("shared your post") || t.includes("invited you") || t.includes("mentioned you") || t.includes("requested to join") || t.includes("মন্তব্য করেছেন") || t.includes("মতামত দিয়েছেন") || t.includes("লাইক দিয়েছেন") || t.includes("শেয়ার করেছেন") || o.includes("/permalink/") || o.includes("/posts/") || o.includes("/user/") || o.includes("/profile.php") || o.includes("/friends/") || o.includes("/people/") || o.includes("/photos/") || o.includes("/videos/") || o.includes("/events/") || o.includes("/files/") || o.includes("comment_id=") || o.includes("notif_id=") || o.includes("notif_t=") || o.includes("reply_comment_id="))
    return !0;
  const r = /* @__PURE__ */ new Set([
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
  return !!(r.has(t) || r.has(s) || e.groupId && r.has(e.groupId.toLowerCase()));
}
async function z() {
  return k(E.POSTS, []);
}
async function Me(e) {
  await O(E.POSTS, e);
}
async function Te() {
  return k(E.TEMPLATES, Ae);
}
async function W() {
  return k(E.QUEUE, []);
}
async function pe(e) {
  await O(E.QUEUE, e);
}
const Fe = {
  isRunning: !1,
  isPaused: !1,
  currentItemId: null,
  activeTabId: null,
  sessionStartedAt: null,
  pacingDelayRemaining: 0
};
async function y() {
  return k(E.QUEUE_STATE, Fe);
}
async function D(e) {
  await O(E.QUEUE_STATE, e);
}
async function qe() {
  return k(E.HISTORY, []);
}
async function xe(e) {
  await O(E.HISTORY, e);
}
async function Ce(e) {
  const t = await qe();
  t.unshift(e), t.length > 500 && (t.length = 500), await xe(t);
}
async function We() {
  return k(E.LOGS, []);
}
async function $e(e) {
  await O(E.LOGS, e);
}
async function Be(e) {
  const t = await We();
  t.unshift(e), t.length > 300 && (t.length = 300), await $e(t);
}
async function K() {
  const e = await k(E.SETTINGS, M);
  return {
    ...M,
    ...e,
    general: { ...M.general, ...(e == null ? void 0 : e.general) || {} },
    queue: { ...M.queue, ...(e == null ? void 0 : e.queue) || {} },
    ai: { ...M.ai, ...(e == null ? void 0 : e.ai) || {} },
    facebook: { ...M.facebook, ...(e == null ? void 0 : e.facebook) || {} },
    webhook: { ...M.webhook, ...(e == null ? void 0 : e.webhook) || {} }
  };
}
async function ve(e) {
  const t = await K(), o = {
    ...t,
    ...e,
    general: { ...t.general, ...e.general || {} },
    queue: { ...t.queue, ...e.queue || {} },
    ai: { ...t.ai, ...e.ai || {} },
    facebook: { ...t.facebook, ...e.facebook || {} },
    webhook: { ...t.webhook, ...e.webhook || {} }
  };
  return await O(E.SETTINGS, o), o;
}
async function N() {
  return k(E.FACEBOOK_ACCOUNT, null);
}
async function re(e) {
  await O(E.FACEBOOK_ACCOUNT, e);
}
async function Qe() {
  return k(E.AUTO_JOIN_STATE, Re);
}
async function he(e) {
  await O(E.AUTO_JOIN_STATE, e);
}
async function Ke(e) {
  await O(E.AUTO_JOIN_CONFIG, e);
}
function ae(e = "id") {
  const t = Math.random().toString(36).substring(2, 9), o = Date.now().toString(36);
  return `${e}_${o}_${t}`;
}
function q(e) {
  if (!e) return "";
  if (!e.includes("{") || !e.includes("|")) return e;
  let t = e, o = 0;
  const r = /\{([^{}]+)\}/g;
  for (; o < 10 && r.test(t); )
    o++, t = t.replace(r, (s, u) => {
      if (u.includes("|")) {
        const a = u.split("|").map((i) => i.trim()).filter(Boolean);
        if (a.length > 0)
          return a[Math.floor(Math.random() * a.length)];
      }
      return s;
    });
  return t = t.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g, (s, u) => u.includes("|") ? u.split("|").map((i) => i.trim()).filter(Boolean)[0] || "" : s), t;
}
function Ye(e) {
  if (!e) return "https://www.facebook.com/search/groups/?q=";
  const t = e.trim();
  if (t.startsWith("http://") || t.startsWith("https://"))
    try {
      const o = new URL(t);
      if (o.hostname.includes("facebook.com") || o.hostname.includes("fb.com")) {
        if (o.pathname.includes("/search/groups"))
          return t;
        const r = o.searchParams.get("q");
        return r ? `https://www.facebook.com/search/groups/?q=${encodeURIComponent(r)}` : t;
      }
    } catch {
    }
  return t.includes("facebook.com/search/groups") || t.includes("fb.com/search/groups") ? `https://${t.replace(/^https?:\/\//, "")}` : `https://www.facebook.com/search/groups/?q=${encodeURIComponent(t)}`;
}
class Ve extends Error {
  constructor(t, o, r) {
    super(r || `Invalid queue transition from ${t} to ${o}`), this.from = t, this.to = o, this.name = "QueueTransitionError";
  }
}
const Je = {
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
function je(e, t) {
  if (e === t) return !0;
  const o = Je[e];
  return !!(o && o.includes(t));
}
function He(e, t, o) {
  if (!je(e.status, t))
    throw new Ve(e.status, t);
  const r = Date.now(), s = {
    ...e,
    status: t
  };
  return t === "IN_PROGRESS" && !e.startedAt && (s.startedAt = r), (t === "POSTED" || t === "SKIPPED" || t === "FAILED") && (s.completedAt = r), t === "FAILED" ? (s.errorMessage = "Operation failed", s.retryCount = (e.retryCount || 0) + 1) : t === "READY" && e.status === "FAILED" && (s.errorMessage = void 0), s;
}
class ze {
  async writeLog(t, o, r, s) {
    const u = {
      id: ae("log"),
      timestamp: Date.now(),
      level: t,
      source: o,
      message: r,
      details: s
    }, a = `[AGP:${o.toUpperCase()}][${t}]`;
    t === "ERROR" ? console.error(a, r, s || "") : t === "WARNING" ? console.warn(a, r, s || "") : console.log(a, r, s || "");
    try {
      await Be(u);
    } catch (i) {
      console.warn("Failed to persist log entry:", i);
    }
    return u;
  }
  info(t, o, r) {
    return this.writeLog("INFO", t, o, r);
  }
  success(t, o, r) {
    return this.writeLog("SUCCESS", t, o, r);
  }
  warning(t, o, r) {
    return this.writeLog("WARNING", t, o, r);
  }
  error(t, o, r) {
    return this.writeLog("ERROR", t, o, r);
  }
}
const S = new ze();
function Ze(e) {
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
  return e.forEach((o) => {
    switch (o.status) {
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
async function Xe(e, t, o = "READY", r, s) {
  const [u, a] = await Promise.all([R(), z()]), i = r && r.length > 0 ? r : u, c = s || a.find((f) => f.id === t);
  let l = 0;
  const d = e.map((f) => {
    l++;
    const g = i.find(
      (I) => I.id === f || I.groupId && I.groupId.toLowerCase() === f.toLowerCase() || I.url && I.url.includes(f)
    );
    let p = g == null ? void 0 : g.url;
    return p || (f.startsWith("http") ? p = f : !f.startsWith("grp_") && !f.startsWith("queue_") ? p = `https://www.facebook.com/groups/${f}/` : p = ""), {
      id: ae("queue"),
      groupId: f,
      groupName: g ? g.name : "Facebook Group",
      groupUrl: p,
      postId: t,
      caption: (c == null ? void 0 : c.caption) || (c == null ? void 0 : c.description) || void 0,
      media: void 0,
      // Lean: post.images will be used directly to avoid gigabytes of duplicate base64
      status: o,
      order: l,
      createdAt: Date.now()
    };
  });
  return await pe(d), await S.info("queue", `Created clean posting queue for ${d.length} groups`), d;
}
function fe(e) {
  const t = e.find((o) => o.status === "READY");
  return t || e.find((o) => o.status === "PENDING") || null;
}
async function ce(e, t, o) {
  const r = await W(), s = r.findIndex((a) => a.id === e);
  if (s === -1)
    throw new Error(`Queue item ${e} not found`);
  const u = He(r[s], t);
  return r[s] = u, await pe(r), { queue: r, updatedItem: u };
}
async function Ie(e, t) {
  const { queue: o, updatedItem: r } = await ce(e, "POSTED"), [s, u] = await Promise.all([R(), z()]), a = s.find((d) => d.id === r.groupId), i = u.find((d) => d.id === r.postId), c = r.startedAt ? Math.max(1, Math.round((Date.now() - r.startedAt) / 1e3)) : void 0, l = {
    id: ae("hist"),
    queueItemId: r.id,
    groupId: r.groupId,
    groupName: a ? a.name : "Unknown Group",
    groupUrl: a ? a.url : "",
    postId: r.postId,
    postTitle: i ? i.title : "Untitled Post",
    productName: i ? i.productName : "",
    status: "POSTED",
    postedAt: Date.now(),
    notes: "User confirmed posting on Facebook",
    durationSeconds: c
  };
  return await Ce(l), a && (a.postCount = (a.postCount || 0) + 1, a.lastPostedAt = Date.now(), a.status = "POSTED", await ie(s)), await S.success("queue", `Post marked as POSTED for group: ${a ? a.name : r.groupId}`), r;
}
async function me(e, t = "User skipped") {
  const { updatedItem: o } = await ce(e, "SKIPPED"), [r, s] = await Promise.all([R(), z()]), u = r.find((c) => c.id === o.groupId), a = s.find((c) => c.id === o.postId), i = {
    id: ae("hist"),
    queueItemId: o.id,
    groupId: o.groupId,
    groupName: u ? u.name : "Unknown Group",
    groupUrl: u ? u.url : "",
    postId: o.postId,
    postTitle: a ? a.title : "Untitled Post",
    productName: a ? a.productName : "",
    status: "SKIPPED",
    postedAt: Date.now(),
    notes: t
  };
  return await Ce(i), await S.info("queue", `Post marked as SKIPPED for group: ${u ? u.name : o.groupId}`), o;
}
function et(e, t) {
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
function tt(e, t) {
  if (!e) return "";
  const o = e.replace(/\{([a-zA-Z0-9_-]+)\}/g, (s, u) => {
    const a = u.toLowerCase();
    return a in t && t[a] !== void 0 ? t[a] : "";
  });
  return q(o).split(`
`).filter((s) => {
    const u = s.trim();
    return u ? !/^(💰\s*Price:\s*|📍\s*Location:\s*|🚚\s*Delivery:\s*|📞\s*Contact:\s*|✨\s*Key Features:\s*|📝\s*Details:\s*|👉\s*|📋\s*Condition.*:\s*|⚙️\s*Specifications:\s*|📦\s*Delivery.*:\s*|📱\s*Call.*:\s*|💵\s*Asking Price:\s*)$/i.test(
      u
    ) : !0;
  }).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
function at(e, t) {
  if (e.caption && !t)
    return q(e.caption);
  if (t) {
    const s = et(e), u = tt(t, s);
    if (u.trim()) return q(u);
  }
  if (e.caption && e.caption.trim())
    return q(e.caption.trim());
  const o = [], r = e.productName || e.title;
  if (r && r !== "Facebook Group Listing" && r !== "Untitled Post" && o.push(r), e.price && e.price.trim()) {
    const s = e.oldPrice ? `Price: ${e.price} (Prev: ${e.oldPrice})` : `Price: ${e.price}`;
    o.push(s);
  }
  return e.description && e.description.trim() && o.push(e.description.trim()), e.features && e.features.trim() && o.push(`Features:
${e.features.trim()}`), e.location && e.location.trim() && o.push(`Location: ${e.location.trim()}`), e.deliveryInfo && e.deliveryInfo.trim() && o.push(`Delivery: ${e.deliveryInfo.trim()}`), e.contactInfo && e.contactInfo.trim() && o.push(`Contact: ${e.contactInfo.trim()}`), e.callToAction && e.callToAction.trim() && o.push(e.callToAction.trim()), o.join(`

`).trim();
}
function ot(e) {
  if (!e || typeof e != "string") return e || "";
  const t = e.trim();
  if (t.length < 30) return e;
  const o = t.length, r = Math.floor(o / 2);
  for (let u = -15; u <= 15; u++) {
    const a = r + u;
    if (a > 15 && a < o - 15) {
      const i = t.slice(0, a).trim(), c = t.slice(a).trim();
      if (i.length >= 15 && i === c)
        return i;
    }
  }
  const s = t.split(`
`).filter((u) => u.trim().length > 0);
  if (s.length >= 4) {
    const u = Math.floor(s.length / 2), a = s.slice(0, u).join(`
`).trim(), i = s.slice(u).join(`
`).trim();
    if (a.length >= 25 && a === i)
      return a;
  }
  return e;
}
async function Y(e, t) {
  try {
    const o = await K();
    if (!o.webhook.enabled || !o.webhook.endpoint)
      return;
    const r = {
      "Content-Type": "application/json",
      "User-Agent": "AIGroupPoster-Extension/1.0"
    };
    o.webhook.secret && (r["x-agp-secret"] = o.webhook.secret);
    const s = {
      event: e,
      timestamp: Date.now(),
      payload: t
    };
    fetch(o.webhook.endpoint, {
      method: "POST",
      headers: r,
      body: JSON.stringify(s)
    }).catch((u) => {
      S.warning("queue", `Webhook dispatch to ${o.webhook.endpoint} failed: ${u}`);
    });
  } catch (o) {
    console.warn("Webhook error:", o);
  }
}
function rt(e, t) {
  if (!e || !e.trim())
    return t ? t.split(/[-_.]+/).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ") : "Facebook Group";
  let o = e.trim();
  return o = o.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i, ""), o = o.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i, ""), o = o.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i, ""), o = o.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i, ""), o = o.replace(/\s*·\s*\d+.*members.*$/i, ""), o = o.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i, ""), o = o.replace(/\s*·\s*[^\n]+/i, ""), (o.toLowerCase() === "visit" || o.toLowerCase() === "group" || o.toLowerCase() === "view group") && t ? t.split(/[-_.]+/).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1)).join(" ") : o.trim() || "Facebook Group";
}
const de = "agp_discovery_progress";
function it() {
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
const be = {
  state: "NOT_CONNECTED",
  foundCount: 0,
  importedCount: 0,
  duplicateCount: 0,
  errorCount: 0,
  message: 'Click "Sync Facebook Groups" to discover all joined groups.',
  debugMetrics: it()
};
async function Ee() {
  var e;
  return typeof chrome < "u" && ((e = chrome.storage) != null && e.local) ? new Promise((t) => {
    chrome.storage.local.get([de], (o) => {
      t(o[de] || be);
    });
  }) : be;
}
async function F(e) {
  var t;
  typeof chrome < "u" && ((t = chrome.storage) != null && t.local) && await chrome.storage.local.set({ [de]: e });
}
async function Ge(e, t) {
  var w;
  const o = (t == null ? void 0 : t.accountContext) || ((w = await N()) == null ? void 0 : w.name) || "default_account", r = await R(o), s = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), i = (n) => n.trim().toLowerCase().replace(/\s+/g, " ");
  r.forEach((n) => {
    n.groupId && s.set(n.groupId.toLowerCase(), n), n.url && u.set(n.url.toLowerCase().replace(/\/$/, ""), n), n.name && a.set(i(n.name), n);
  });
  let c = 0, l = 0;
  const d = Date.now(), f = [], g = /* @__PURE__ */ new Set();
  for (const n of e) {
    if (te(n)) continue;
    const h = (n.groupId || "").toLowerCase(), _ = (n.url || "").toLowerCase().replace(/\/$/, ""), P = i(n.name || "");
    let A = (h ? s.get(h) : void 0) || (_ ? u.get(_) : void 0) || (P && P.length >= 3 ? a.get(P) : void 0);
    const T = rt(n.name || "", n.groupId);
    if (A)
      l++, g.add(A.id), T && (!A.name || A.name.includes("·") || A.name.length < T.length) && (A.name = T), n.imageUrl && !A.imageUrl && (A.imageUrl = n.imageUrl), n.privacy && n.privacy !== "UNKNOWN" && (A.privacy = n.privacy), A.verified = !0, A.source = "facebook-ui", A.accountContext = o, A.discoveredAt = d, A.updatedAt = d;
    else {
      c++;
      const L = n.groupId ? `grp_${n.groupId.replace(/[^a-zA-Z0-9_-]/g, "")}` : ae("grp"), ue = n.url.startsWith("http") ? n.url : `https://www.facebook.com/groups/${n.groupId}/`, Q = {
        id: L,
        name: T,
        url: ue,
        groupId: n.groupId,
        privacy: n.privacy || "UNKNOWN",
        imageUrl: n.imageUrl,
        category: "Discovered",
        enabled: !0,
        selected: !1,
        // Do NOT auto-select by default; user explicitly picks groups
        status: "READY",
        postCount: 0,
        verified: !0,
        source: "facebook-ui",
        accountContext: o,
        discoveredAt: d,
        createdAt: d,
        updatedAt: d
      };
      f.push(Q), h && s.set(h, Q), _ && u.set(_, Q), P && a.set(P, Q), g.add(Q.id);
    }
  }
  let p;
  if ((t == null ? void 0 : t.syncMode) === "exact") {
    const n = (_) => _.source === "manual" || _.category && _.category !== "Discovered", h = r.filter((_) => g.has(_.id) || n(_));
    p = [...f, ...h];
  } else
    p = [...f, ...r];
  const I = [], m = /* @__PURE__ */ new Set(), G = /* @__PURE__ */ new Set();
  for (const n of p) {
    const h = n.url.toLowerCase().replace(/\/$/, "");
    !m.has(n.id) && !G.has(h) && (m.add(n.id), G.add(h), I.push(n));
  }
  return await ie(I, o), await S.info(
    "dashboard",
    `Group discovery merged (${(t == null ? void 0 : t.syncMode) || "merge"}): ${c} imported, ${l} duplicates, total ${I.length}`
  ), {
    imported: c,
    duplicates: l,
    totalStored: I.length,
    verifiedCount: I.filter((n) => n.verified).length
  };
}
console.log("[AGP:Background] Service Worker starting with Group Discovery...");
typeof chrome < "u" && chrome.action && ((() => {
  var o;
  const t = typeof navigator < "u" && /android|iphone|ipad|mobile/i.test(navigator.userAgent);
  if ((o = chrome.runtime) != null && o.getPlatformInfo)
    chrome.runtime.getPlatformInfo((r) => {
      if ((r == null ? void 0 : r.os) === "android" || t)
        try {
          chrome.action.setPopup({ popup: "" }).catch(() => {
          });
        } catch {
        }
    });
  else if (t)
    try {
      chrome.action.setPopup({ popup: "" }).catch(() => {
      });
    } catch {
    }
})(), chrome.action.onClicked && chrome.action.onClicked.addListener(async () => {
  console.log("[AGP:Background] Extension action tapped; launching mobile tab...");
  const t = chrome.runtime.getURL("src/pages/popup/index.html");
  try {
    const r = (await chrome.tabs.query({})).find((s) => s.url && s.url.includes("/pages/popup/index.html"));
    r != null && r.id ? await chrome.tabs.update(r.id, { active: !0 }) : await chrome.tabs.create({ url: t, active: !0 });
  } catch (o) {
    console.error("[AGP:Background] Failed to switch/create popup tab:", o);
    try {
      await chrome.tabs.create({ url: t, active: !0 });
    } catch {
    }
  }
}));
chrome.runtime.onInstalled.addListener(async (e) => {
  console.log("[AGP:Background] Extension installed/updated:", e.reason);
  try {
    const t = await K();
    t ? t.queue && t.queue.delayBetweenItemsSec > 3 && (t.queue.delayBetweenItemsSec = 0, await ve(t)) : await chrome.storage.local.set({ agp_settings: M }), await De();
    const o = await Te();
    (!o || o.length === 0) && await chrome.storage.local.set({ agp_templates: Ae }), await S.info("background", `AI Group Poster installed/updated (${e.reason})`);
  } catch (t) {
    console.error("Error during onInstalled initialization:", t);
  }
});
async function De() {
  try {
    const e = await W();
    let t = !1;
    const o = e.map((r) => r.media && r.media.length > 0 ? (t = !0, { ...r, media: void 0 }) : r);
    if (t || e.length > 100) {
      const r = o.filter((s) => s.status === "READY" || s.status === "IN_PROGRESS");
      await chrome.storage.local.set({ agp_queue: r }), console.log("[AGP:Background] Pruned storage bloat from agp_queue.");
    }
  } catch (e) {
    console.warn("[AGP:Background] Clean storage bloat error:", e);
  }
}
De();
async function $(e, t) {
  try {
    if (!(await K()).general.notificationsEnabled) return;
    chrome.notifications && chrome.notifications.create({
      type: "basic",
      iconUrl: chrome.runtime.getURL("icons/icon48.png"),
      title: e,
      message: t,
      priority: 1
    });
  } catch (o) {
    console.warn("Could not show notification:", o);
  }
}
async function nt(e) {
  let t = e;
  for (; t > 0; ) {
    const r = await y();
    if (!r.isRunning || r.isPaused)
      break;
    await D({ ...r, pacingDelayRemaining: t });
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    await new Promise((s) => setTimeout(s, 1e3)), t--;
  }
  const o = await y();
  await D({ ...o, pacingDelayRemaining: 0 });
}
let ee = null, V = null, Z = null;
async function Ue() {
  var e;
  if (Z !== null) return Z;
  try {
    if (typeof navigator < "u" && /android|mobile|kiwi/i.test(navigator.userAgent || ""))
      return Z = !0, !0;
    if (typeof chrome < "u" && ((e = chrome.runtime) != null && e.getPlatformInfo)) {
      const t = await new Promise((o) => {
        try {
          chrome.runtime.getPlatformInfo((r) => o(r || null));
        } catch {
          o(null);
        }
      });
      if ((t == null ? void 0 : t.os) === "android")
        return Z = !0, !0;
    }
  } catch {
  }
  return Z = !1, !1;
}
async function x() {
  if (ee) return ee;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_window_id");
    e != null && e.agp_active_posting_window_id && (ee = e.agp_active_posting_window_id);
  } catch {
  }
  return ee;
}
async function J(e) {
  ee = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_window_id: e }) : await chrome.storage.local.remove("agp_active_posting_window_id");
  } catch {
  }
}
async function j() {
  if (V) return V;
  try {
    const e = await chrome.storage.local.get("agp_active_posting_tab_id");
    e != null && e.agp_active_posting_tab_id && (V = e.agp_active_posting_tab_id);
  } catch {
  }
  return V;
}
async function v(e) {
  V = e;
  try {
    e ? await chrome.storage.local.set({ agp_active_posting_tab_id: e }) : await chrome.storage.local.remove("agp_active_posting_tab_id");
  } catch {
  }
}
async function U() {
  var m, G, w;
  const e = await W(), t = fe(e);
  if (!t) {
    const n = await x(), h = await j();
    if (n) {
      try {
        await chrome.windows.remove(n);
      } catch {
      }
      await J(null), await v(null);
    } else if (h) {
      try {
        await chrome.tabs.remove(h);
      } catch {
      }
      await v(null);
    }
    const _ = await y();
    await D({
      ..._,
      isRunning: !1,
      isPaused: !1,
      currentItemId: null,
      expectedGroupId: null,
      expectedGroupName: null,
      expectedGroupUrl: null,
      pacingDelayRemaining: 0
    }), await $("Queue Completed", "All eligible items in the posting queue have been processed."), await S.success("queue", "Queue session completed successfully"), await Y("QUEUE_COMPLETED", { totalProcessed: e.length });
    return;
  }
  const [o, r] = await Promise.all([R(), z()]);
  let s = o.find(
    (n) => n.id === t.groupId || n.groupId && t.groupId && n.groupId.toLowerCase() === t.groupId.toLowerCase() || n.url && t.groupId && n.url.includes(t.groupId)
  ), u = t.groupUrl || (s == null ? void 0 : s.url) || "";
  if (!u && t.groupId && !t.groupId.startsWith("grp_") && !t.groupId.startsWith("queue_") && (u = t.groupId.startsWith("http") ? t.groupId : `https://www.facebook.com/groups/${t.groupId}/`), !u || u.includes("/groups/grp_") || !u.includes("facebook.com")) {
    console.warn(`[AGP:Worker] Stale/invalid group URL: "${u}" for item ${t.id}. Skipping...`), await me(t.id), await U();
    return;
  }
  const a = s || {
    id: t.groupId,
    name: t.groupName || "Facebook Group",
    url: u,
    groupId: t.groupId,
    category: "General",
    enabled: !0,
    status: "READY",
    postCount: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  a.url = u;
  let i = r.find((n) => n.id === t.postId) || r[r.length - 1] || r[0];
  i || (i = {
    id: t.postId || "post_default",
    title: "Facebook Group Listing",
    productName: "Facebook Group Listing",
    caption: t.caption || "",
    description: t.caption || "",
    images: t.media || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  }), await ce(t.id, "IN_PROGRESS");
  let c;
  const l = await Ue(), d = l ? null : await x();
  let f = !1;
  if (d && !l && ((m = chrome.windows) != null && m.get))
    try {
      const n = await chrome.windows.get(d, { populate: !0 });
      n && n.id && (f = !0);
    } catch {
      f = !1, await J(null), await v(null);
    }
  const g = await j();
  if (g && (l || f))
    try {
      const n = await chrome.tabs.get(g);
      if (n && n.id) {
        c = n.id, V = c;
        const h = await y();
        if (await D({
          ...h,
          isRunning: !0,
          isPaused: !1,
          currentItemId: t.id,
          activeTabId: c,
          expectedGroupId: a.groupId || a.id,
          expectedGroupName: a.name,
          expectedGroupUrl: a.url,
          currentGroupMatch: !0
        }), await chrome.tabs.update(c, { url: a.url, active: !0 }), await ne(c, 12e3), chrome.tabs.sendMessage(c, { type: "AGP_NAVIGATE_TO_GROUP", url: a.url }).catch(() => {
        }), f && d && ((G = chrome.windows) != null && G.update))
          try {
            await chrome.windows.update(d, { focused: !0 });
          } catch {
          }
      }
    } catch {
      await v(null);
    }
  const p = l ? null : await x();
  if (!c && f && p)
    try {
      const n = await chrome.tabs.create({
        windowId: p,
        url: a.url,
        active: !0
      });
      c = n.id, await v(n.id ?? null);
    } catch (n) {
      console.warn("[AGP:Worker] Failed to create tab inside automation window:", n);
    }
  if (!c && !l)
    try {
      if (chrome.windows && chrome.windows.create) {
        const n = await chrome.windows.create({
          url: a.url,
          type: "popup",
          width: 960,
          height: 720,
          top: 60,
          left: 60,
          focused: !0
        });
        n && n.type === "popup" && n.id && await J(n.id), n != null && n.tabs && n.tabs.length > 0 ? c = n.tabs[0].id : n != null && n.id && (c = (w = (await chrome.tabs.query({ windowId: n.id }))[0]) == null ? void 0 : w.id), await v(c ?? null);
      }
    } catch (n) {
      console.warn("[AGP:Worker] Popup window creation not supported (mobile Kiwi/Android fallback):", n);
    }
  if (!c)
    try {
      c = (await chrome.tabs.create({ url: a.url, active: !0 })).id, await v(c ?? null), c && await ne(c, 12e3);
    } catch (n) {
      console.error("[AGP:Worker] Failed to create group tab:", n);
    }
  const I = await y();
  await D({
    ...I,
    isRunning: !0,
    isPaused: !1,
    currentItemId: t.id,
    activeTabId: c ?? null,
    expectedGroupId: a.groupId || a.id,
    expectedGroupName: a.name,
    expectedGroupUrl: a.url,
    currentGroupMatch: !0
  }), S.info("queue", `Opening group: ${a.name} (${a.url})`).catch(() => {
  }), $("Group Opened", `Review your prepared post for: ${a.name}`).catch(() => {
  }), Y("POST_READY", { groupId: a.id, postId: i.id, groupName: a.name }).catch(() => {
  });
}
let B = null, H = null;
async function ne(e, t = 15e3) {
  const o = Date.now();
  let r = 0;
  for (; Date.now() - o < t; ) {
    try {
      if ((await chrome.tabs.get(e)).status === "complete") {
        if (!r)
          r = Date.now();
        else if (Date.now() - r >= 450)
          return;
      } else
        r = 0;
    } catch {
      return;
    }
    await new Promise((s) => setTimeout(s, 200));
  }
}
async function st() {
  var s, u, a;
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
  await F(e);
  let t = null, o = null, r = null;
  try {
    const i = "https://www.facebook.com/groups/joins/?nav_source=tab", c = await Ue();
    if (!c)
      try {
        if (chrome.windows && chrome.windows.create) {
          const p = await chrome.windows.create({
            url: i,
            type: "popup",
            width: 500,
            height: 680,
            top: 80,
            left: 80,
            focused: !0
          });
          p && p.type === "popup" && p.id && (t = p.id, B = t), p != null && p.tabs && p.tabs.length > 0 ? r = p.tabs[0].id ?? null : t && (r = ((s = (await chrome.tabs.query({ windowId: t }))[0]) == null ? void 0 : s.id) ?? null);
        }
      } catch (p) {
        console.warn("[AGP:Worker] Popup creation failed, falling back to tab (mobile/Kiwi):", p);
      }
    if (r || (r = (await chrome.tabs.create({ url: i, active: !0 })).id ?? null, o = r, H = r), !r)
      throw new Error("Failed to resolve Facebook tab for group sync.");
    console.log(`[AGP:Worker] Facebook sync target ready (Win #${t}, Tab #${r}, Mobile: ${c})`), await ne(r, 16e3), await new Promise((p) => setTimeout(p, 400));
    const l = async () => {
      if (!await new Promise((I) => {
        chrome.tabs.sendMessage(r, { type: "CHECK_FACEBOOK_SESSION" }, (m) => {
          I(!chrome.runtime.lastError && !!(m != null && m.success));
        });
      }) && chrome.scripting)
        try {
          await chrome.scripting.executeScript({
            target: { tabId: r },
            files: ["facebook-content.js"]
          }), await new Promise((I) => setTimeout(I, 300));
        } catch (I) {
          console.warn("[AGP:Worker] Script injection warning:", I);
        }
      return await new Promise((I) => {
        chrome.tabs.sendMessage(r, { type: "START_GROUP_DISCOVERY" }, (m) => {
          chrome.runtime.lastError ? I({ success: !1, error: chrome.runtime.lastError.message, channelError: !0 }) : I(m || { success: !1, error: "No response from content script" });
        });
      });
    };
    await F({
      state: "DISCOVERING",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 0,
      outcome: "PARTIAL",
      message: "Scanning Facebook joined groups...",
      lastDiscoveredAt: Date.now()
    });
    let d = await l();
    if (!(d != null && d.success) && (d != null && d.channelError) && (await ne(r, 8e3), d = await l()), t) {
      try {
        await chrome.windows.remove(t);
      } catch (p) {
        console.warn("[AGP:Worker] Popup window auto-close note:", p);
      }
      B = null;
    } else if (o) {
      try {
        await chrome.tabs.remove(o);
      } catch (p) {
        console.warn("[AGP:Worker] Sync tab auto-close note:", p);
      }
      H = null;
    }
    if (d != null && d.success && d.payload) {
      const p = d.payload, I = p.groups || [], m = p.profile, G = (m == null ? void 0 : m.userId) || (m == null ? void 0 : m.name) || void 0, w = await N(), n = ((m == null ? void 0 : m.name) || (w == null ? void 0 : w.name) || "").trim();
      w != null && w.name && (m != null && m.name) && w.name.trim().toLowerCase() !== m.name.trim().toLowerCase() && console.log(`[AGP:Worker] Account changed from "${w.name}" to "${m.name}". Isolated storage.`);
      const h = await Ge(I, {
        syncMode: "merge",
        accountContext: G
      }), _ = {
        isLoggedIn: !!(m != null && m.isLoggedIn || m != null && m.name),
        name: n || "Facebook User",
        profileUrl: (m == null ? void 0 : m.profileUrl) || (w == null ? void 0 : w.profileUrl) || "https://www.facebook.com",
        avatarUrl: (m == null ? void 0 : m.avatarUrl) || (w == null ? void 0 : w.avatarUrl) || "",
        userId: (m == null ? void 0 : m.userId) || (w == null ? void 0 : w.userId) || "",
        totalGroupsCount: h.totalStored,
        lastSyncedAt: Date.now()
      };
      await re(_);
      const P = p.outcome || (p.isPartial ? "PARTIAL" : "COMPLETE"), A = p.completionReason || (P === "COMPLETE" ? "TARGET_REACHED" : "STAGNANT_TIMEOUT");
      let T = "";
      P === "COMPLETE" ? T = `${h.totalStored} verified groups found — scan complete.` : T = `${h.totalStored} verified groups found — Facebook did not expose the complete list.`;
      const L = {
        state: P === "COMPLETE" ? "DISCOVERY_COMPLETE" : "DISCOVERY_PARTIAL",
        foundCount: p.totalFoundOnPage || h.totalStored,
        importedCount: h.imported,
        duplicateCount: h.duplicates,
        errorCount: 0,
        outcome: P,
        completionReason: A,
        targetCount: ((u = p.debugMetrics) == null ? void 0 : u.targetCount) ?? null,
        targetCountStatus: ((a = p.debugMetrics) == null ? void 0 : a.targetCountStatus) ?? "UNAVAILABLE",
        debugMetrics: p.debugMetrics,
        message: T,
        lastDiscoveredAt: Date.now()
      };
      return await F(L), P === "COMPLETE" ? (await $("Facebook Groups Synced", T), await S.success("dashboard", T)) : (await $("Facebook Groups Synced (Partial)", T), await S.info("dashboard", T)), L;
    }
    const g = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: (d == null ? void 0 : d.error) || "Facebook group discovery failed.",
      lastDiscoveredAt: Date.now()
    };
    return await F(g), g;
  } catch (i) {
    if (t) {
      try {
        await chrome.windows.remove(t);
      } catch {
      }
      B = null;
    } else if (o) {
      try {
        await chrome.tabs.remove(o);
      } catch {
      }
      H = null;
    }
    const l = {
      state: "DISCOVERY_FAILED",
      foundCount: 0,
      importedCount: 0,
      duplicateCount: 0,
      errorCount: 1,
      outcome: "FAILED",
      completionReason: "NO_JOINED_GROUP_INTERFACE",
      message: `Discovery error: ${i instanceof Error ? i.message : String(i)}`,
      lastDiscoveredAt: Date.now()
    };
    return await F(l), l;
  }
}
chrome.runtime.onMessage.addListener((e, t, o) => ((async () => {
  var r, s, u;
  try {
    switch (e.type) {
      case "START_GROUP_DISCOVERY": {
        const a = await st();
        o({ success: !0, progress: a });
        break;
      }
      case "CANCEL_GROUP_DISCOVERY": {
        if (B) {
          try {
            await chrome.windows.remove(B);
          } catch {
          }
          B = null;
        }
        if (H) {
          try {
            await chrome.tabs.remove(H);
          } catch {
          }
          H = null;
        }
        await F({
          state: "DISCOVERY_PARTIAL",
          foundCount: 0,
          importedCount: 0,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "CANCELLED",
          completionReason: "USER_CANCELLED",
          message: "Discovery cancelled by user.",
          lastDiscoveredAt: Date.now()
        }), o({ success: !0 });
        break;
      }
      case "GET_DISCOVERY_STATUS": {
        const a = await Ee();
        o({ success: !0, progress: a });
        break;
      }
      case "GROUP_BATCH_DISCOVERED": {
        const a = e.payload;
        if (a && a.liveGroups && Array.isArray(a.liveGroups)) {
          try {
            await Ge(a.liveGroups, { syncMode: "merge" });
          } catch (i) {
            console.warn("[AGP:Worker] Live batch merge warning:", i);
          }
          await F({
            state: "DISCOVERING",
            foundCount: a.verifiedCount || a.liveGroups.length,
            importedCount: a.verifiedCount || a.liveGroups.length,
            duplicateCount: a.duplicatesRemoved || 0,
            errorCount: 0,
            outcome: "PARTIAL",
            debugMetrics: a.debugMetrics,
            message: `Scanning Facebook Groups... ${a.verifiedCount || a.liveGroups.length} verified groups discovered`,
            lastDiscoveredAt: Date.now()
          });
        }
        o({ success: !0 });
        break;
      }
      case "GROUP_DISCOVERY_PROGRESS": {
        const a = e.payload;
        a && typeof a.foundCount == "number" && await F({
          state: "DISCOVERING",
          foundCount: a.foundCount,
          importedCount: a.foundCount,
          duplicateCount: 0,
          errorCount: 0,
          outcome: "PARTIAL",
          debugMetrics: a.debugMetrics,
          message: a.status || `Scanning Facebook Groups... ${a.foundCount} verified groups discovered`,
          lastDiscoveredAt: Date.now()
        }), o({ success: !0 });
        break;
      }
      case "GET_QUEUE_STATE": {
        const [a, i] = await Promise.all([W(), y()]), c = Ze(a);
        o({ success: !0, queue: a, state: i, stats: c });
        break;
      }
      case "DETECT_FB_SESSION": {
        const i = (await chrome.tabs.query({})).find((c) => c.url && c.url.includes("facebook.com"));
        if (i && i.id)
          return await (async () => {
            chrome.tabs.sendMessage(i.id, { type: "GET_FACEBOOK_USER_INFO" }, async (l) => {
              const d = await R();
              if (chrome.runtime.lastError || !l) {
                if (chrome.scripting && i.id)
                  try {
                    await chrome.scripting.executeScript({
                      target: { tabId: i.id },
                      files: ["facebook-content.js"]
                    }), setTimeout(() => {
                      chrome.tabs.sendMessage(i.id, { type: "GET_FACEBOOK_USER_INFO" }, async (g) => {
                        if (g && g.profile && g.profile.isLoggedIn) {
                          const p = {
                            isLoggedIn: !0,
                            name: g.profile.name,
                            profileUrl: g.profile.profileUrl,
                            avatarUrl: g.profile.avatarUrl,
                            userId: g.profile.userId,
                            totalGroupsCount: d.length,
                            lastSyncedAt: Date.now()
                          };
                          await re(p), o({ success: !0, account: p });
                        } else {
                          const p = await N();
                          o({ success: !0, account: p });
                        }
                      });
                    }, 400);
                    return;
                  } catch {
                  }
                const f = await N();
                o({ success: !0, account: f });
                return;
              }
              if (l && l.profile && l.profile.isLoggedIn) {
                const f = {
                  isLoggedIn: !0,
                  name: l.profile.name,
                  profileUrl: l.profile.profileUrl,
                  avatarUrl: l.profile.avatarUrl,
                  userId: l.profile.userId,
                  totalGroupsCount: d.length,
                  lastSyncedAt: Date.now()
                };
                await re(f), o({ success: !0, account: f });
              } else {
                const f = await N();
                o({ success: !0, account: f });
              }
            });
          })(), !0;
        {
          const c = await N();
          o({ success: !0, account: c });
        }
        break;
      }
      case "FB_USER_PROFILE_DETECTED": {
        const a = e.payload;
        if (a && a.name) {
          const i = await N();
          await re({
            isLoggedIn: !0,
            name: a.name,
            profileUrl: a.profileUrl,
            avatarUrl: a.avatarUrl,
            userId: a.userId,
            totalGroupsCount: (i == null ? void 0 : i.totalGroupsCount) || 0,
            lastSyncedAt: Date.now()
          });
        }
        o({ success: !0 });
        break;
      }
      case "START_QUEUE": {
        const a = await y();
        await D({
          ...a,
          isRunning: !0,
          isPaused: !1,
          sessionStartedAt: Date.now()
        }), await S.info("queue", "Queue execution started"), await Y("QUEUE_STARTED", {}), await U(), o({ success: !0 });
        break;
      }
      case "PAUSE_QUEUE": {
        const a = await y();
        await D({ ...a, isPaused: !0 }), await S.info("queue", "Queue execution paused"), await $("Queue Paused", "Posting queue has been paused by user."), o({ success: !0 });
        break;
      }
      case "RESUME_QUEUE": {
        const a = await y();
        await D({ ...a, isPaused: !1, isRunning: !0 }), await S.info("queue", "Queue execution resumed"), await U(), o({ success: !0 });
        break;
      }
      case "CREATE_AND_START_QUEUE": {
        const a = e.payload;
        if (a && Array.isArray(a.groupIds) && a.postId) {
          const i = await K(), c = typeof a.delaySec == "number" && a.delaySec >= 0 ? a.delaySec : 0;
          await ve({
            queue: { ...i.queue, delayBetweenItemsSec: c }
          });
          const l = await x();
          if (l)
            try {
              await chrome.windows.remove(l);
            } catch {
            }
          if (await J(null), await v(null), a.groups && a.groups.length > 0)
            try {
              const f = await R(), g = new Map(f.map((p) => [p.groupId ? p.groupId.toLowerCase() : p.id.toLowerCase(), p]));
              for (const p of a.groups) {
                const I = p.groupId ? p.groupId.toLowerCase() : p.id.toLowerCase();
                g.has(I) || (f.push(p), g.set(I, p));
              }
              await ie(f);
            } catch (f) {
              console.warn("[AGP:Worker] Error syncing groups in CREATE_AND_START_QUEUE:", f);
            }
          if (a.post)
            try {
              const f = await z();
              await Me([a.post, ...f.filter((g) => g.id !== a.post.id)]);
            } catch (f) {
              console.warn("[AGP:Worker] Error syncing post in CREATE_AND_START_QUEUE:", f);
            }
          await Xe(a.groupIds, a.postId, "READY", a.groups, a.post);
          const d = await y();
          await D({
            ...d,
            isRunning: !0,
            isPaused: !1,
            activeTabId: null,
            sessionStartedAt: Date.now()
          }), await S.info("queue", `Sequential posting queue created for ${a.groupIds.length} groups`), await Y("QUEUE_STARTED", { count: a.groupIds.length }), o({ success: !0, count: a.groupIds.length }), U().catch((f) => {
            console.error("[AGP:Worker] Error executing first queue item:", f);
          });
        } else
          o({ success: !1, error: "Invalid payload for CREATE_AND_START_QUEUE" });
        break;
      }
      case "STOP_QUEUE": {
        const a = await x(), i = await j();
        if (a) {
          try {
            await chrome.windows.remove(a);
          } catch {
          }
          await J(null), await v(null);
        } else if (i) {
          try {
            await chrome.tabs.remove(i);
          } catch {
          }
          await v(null);
        }
        const c = await y();
        await D({
          ...c,
          isRunning: !1,
          isPaused: !1,
          currentItemId: null,
          expectedGroupId: null,
          expectedGroupName: null,
          expectedGroupUrl: null,
          pacingDelayRemaining: 0
        }), await S.info("queue", "Queue execution stopped by user"), o({ success: !0 });
        break;
      }
      case "MARK_AS_POSTED": {
        const a = await y(), i = e.payload, c = (i == null ? void 0 : i.itemId) || a.currentItemId;
        if (!c) {
          o({ success: !1, error: "No active item to mark as posted" });
          return;
        }
        await Ie(c);
        const l = (i == null ? void 0 : i.additionalItemIds) || [];
        if (Array.isArray(l) && l.length > 0) {
          for (const f of l)
            if (f && f !== c)
              try {
                await Ie(f);
              } catch (g) {
                console.warn(`[AGP:Worker] Error marking additional item ${f} as posted:`, g);
              }
          console.log(`[AGP:Worker] Multi-group cross-post: marked ${l.length} extra groups as POSTED.`);
        }
        $("Post Completed", "Group marked as posted.").catch(() => {
        }), Y("POST_MARKED_POSTED", { itemId: c, additionalCount: l.length }).catch(() => {
        });
        const d = await K();
        a.isPaused || (await D({ ...a, isRunning: !0 }), d.queue.delayBetweenItemsSec > 0 && await nt(d.queue.delayBetweenItemsSec), await U()), o({ success: !0 });
        break;
      }
      case "SKIP_CURRENT_ITEM": {
        const a = await y(), i = e.payload, c = (i == null ? void 0 : i.itemId) || a.currentItemId;
        if (!c) {
          o({ success: !1, error: "No active item to skip" });
          return;
        }
        const l = (i == null ? void 0 : i.reason) || "Auto-skipped (posting unavailable or wrong group)";
        await me(c, l), await Y("POST_SKIPPED", { itemId: c, reason: l }), a.isPaused || (await D({ ...a, isRunning: !0 }), await U()), o({ success: !0 });
        break;
      }
      case "UPDATE_QUEUE_ITEM_CAPTION": {
        const a = e.payload;
        if (a != null && a.itemId && a.caption !== void 0) {
          const c = (await W()).map((l) => l.id === a.itemId ? { ...l, caption: a.caption } : l);
          await pe(c);
        }
        o({ success: !0 });
        break;
      }
      case "FB_PAGE_DETECTED": {
        const a = await y();
        if (a.currentItemId)
          try {
            await ce(a.currentItemId, "IN_PROGRESS");
          } catch {
          }
        o({ success: !0 });
        break;
      }
      case "GET_ACTIVE_POST_FOR_TAB": {
        const a = await x(), i = await j(), c = await y();
        if (!!!(t.tab && (t.tab.id === i || a && t.tab.windowId === a || t.tab.id === c.activeTabId))) {
          o({ success: !0, payload: null, isUserTab: !0 });
          return;
        }
        const [d, f, g, p, I] = await Promise.all([
          W(),
          y(),
          R(),
          z(),
          Te()
        ]);
        let m = f.currentItemId && d.find((b) => b.id === f.currentItemId) || null;
        const G = ((r = t.tab) == null ? void 0 : r.url) || ((s = e.payload) == null ? void 0 : s.url) || "";
        if (!m && G) {
          const b = g.find((C) => G.includes(C.groupId || "") || C.url && G.includes(C.url));
          b && (m = d.find((C) => C.groupId === b.id && (C.status === "READY" || C.status === "IN_PROGRESS" || C.status === "WAITING_FOR_USER")) || null);
        }
        if (!m) {
          o({ success: !0, payload: null });
          return;
        }
        const w = g.find((b) => b.id === m.groupId) || null, n = p.find((b) => b.id === m.postId) || null;
        let h = "";
        if (m.caption)
          h = q(m.caption);
        else if (n != null && n.caption)
          h = q(n.caption);
        else if (n != null && n.description)
          h = q(n.description);
        else if (n) {
          const b = n.templateId ? I.find((C) => C.id === n.templateId) : void 0;
          h = q(at(n, b == null ? void 0 : b.content));
        }
        h = ot(h);
        let _ = !0;
        if (w && G)
          if (!!(t.tab && (t.tab.id === c.activeTabId || t.tab.id === i || a && t.tab.windowId === a)))
            _ = !0;
          else {
            const C = (w.groupId || "").replace(/^grp_/, "").toLowerCase().trim(), oe = (w.url || "").toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), le = G.toLowerCase().replace(/^https?:\/\/(www\.|m\.|web\.)?/, "").replace(/\/$/, ""), ke = C ? le.includes(C) : !1, Ne = oe ? le.includes(oe) || oe.includes(le) : !1;
            (C || oe) && (_ = !!(ke || Ne));
          }
        const P = d.findIndex((b) => b.id === m.id) + 1, A = d.filter((b) => b.status === "POSTED").length, T = d.filter((b) => b.id !== m.id && (b.status === "READY" || b.status === "PENDING")).slice(0, 30).map((b) => ({
          id: b.id,
          groupId: b.groupId,
          groupName: b.groupName,
          groupUrl: b.groupUrl
        })), L = await K(), ue = ((u = L == null ? void 0 : L.queue) == null ? void 0 : u.multiGroupBatchSize) || 9, Q = {
          queueItem: m,
          group: w,
          post: n,
          caption: h,
          formattedPost: h,
          media: m.media || (n == null ? void 0 : n.images) || [],
          queueIndex: P > 0 ? P : 1,
          totalQueueItems: d.length,
          postedCount: A,
          isGroupMatch: _,
          expectedGroupName: w ? w.name : "Expected Group",
          expectedGroupUrl: w ? w.url : "",
          upcomingQueueItems: T,
          multiGroupBatchSize: ue
        };
        o({ success: !0, payload: Q });
        break;
      }
      case "OPEN_DASHBOARD": {
        let a = "src/pages/dashboard/index.html";
        try {
          const l = chrome.runtime.getURL("dist/src/pages/dashboard/index.html");
          (await fetch(l, { method: "HEAD" })).ok && (a = "dist/src/pages/dashboard/index.html");
        } catch {
        }
        const i = chrome.runtime.getURL(a), c = await chrome.tabs.query({ url: i });
        c.length > 0 && c[0].id ? await chrome.tabs.update(c[0].id, { active: !0 }) : await chrome.tabs.create({ url: i, active: !0 }), o({ success: !0 });
        break;
      }
      case "FOCUS_POSTING_TAB":
      case "FOCUS_ACTIVE_POSTING_TAB": {
        const a = await x(), i = await j();
        if (a)
          try {
            await chrome.windows.update(a, { focused: !0 });
          } catch {
          }
        if (i)
          try {
            await chrome.tabs.update(i, { active: !0 });
            const c = await chrome.tabs.get(i);
            c.windowId && await chrome.windows.update(c.windowId, { focused: !0 });
          } catch {
          }
        o({ success: !0 });
        break;
      }
      case "GET_DEBUG_METRICS": {
        const a = await Ee();
        o({ success: !0, debugMetrics: a.debugMetrics || null });
        break;
      }
      /* ================= AUTO-JOINER HANDLERS ================= */
      case "START_AUTO_JOIN": {
        const a = e.payload || {}, i = Ye(a.searchUrl || ""), c = {
          searchUrl: i,
          delaySec: typeof a.delaySec == "number" ? Math.max(0, a.delaySec) : 0,
          maxGroups: typeof a.maxGroups == "number" ? a.maxGroups : 0,
          autoAnswerQuestions: a.autoAnswerQuestions !== !1,
          defaultAnswer: a.defaultAnswer || "Yes, I agree to the group rules and guidelines.",
          saveToGroups: a.saveToGroups !== !1,
          selectedCategory: a.selectedCategory || "Auto Joined"
        };
        await Ke(c), await he({
          status: "SEARCHING",
          searchUrl: i,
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
            config: c,
            requestedAt: Date.now()
          }
        });
        const l = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        let d = l.find((f) => f.url && f.url.includes("/search"));
        if (!d && l.length > 0 && (d = l[0]), d && d.id) {
          if (await chrome.tabs.update(d.id, { url: i, active: !0 }), d.windowId)
            try {
              await chrome.windows.update(d.windowId, { focused: !0 });
            } catch {
            }
        } else
          d = await chrome.tabs.create({ url: i, active: !0 });
        await S.info("background", `Started Auto-Join on: ${i}`), o({ success: !0, tabId: d == null ? void 0 : d.id, searchUrl: i });
        break;
      }
      case "PAUSE_AUTO_JOIN": {
        const a = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const i of a)
          i.id && chrome.tabs.sendMessage(i.id, { type: "PAUSE_AUTO_JOIN" }).catch(() => {
          });
        o({ success: !0 });
        break;
      }
      case "RESUME_AUTO_JOIN": {
        const a = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const i of a)
          i.id && chrome.tabs.sendMessage(i.id, { type: "RESUME_AUTO_JOIN" }).catch(() => {
          });
        o({ success: !0 });
        break;
      }
      case "STOP_AUTO_JOIN": {
        await chrome.storage.local.remove("agp_pending_auto_join");
        const a = await chrome.tabs.query({ url: ["*://*.facebook.com/*", "*://facebook.com/*"] });
        for (const i of a)
          i.id && chrome.tabs.sendMessage(i.id, { type: "STOP_AUTO_JOIN" }).catch(() => {
          });
        o({ success: !0 });
        break;
      }
      case "GET_AUTO_JOIN_STATE": {
        const a = await Qe();
        o({ success: !0, state: a });
        break;
      }
      case "AUTO_JOIN_PROGRESS": {
        const a = e.payload;
        a && await he(a), o({ success: !0 });
        break;
      }
      case "AUTO_JOIN_SAVE_GROUPS": {
        const a = e.payload;
        if (a && a.group) {
          const i = await R();
          if (!i.some(
            (l) => {
              var d;
              return l.groupId && l.groupId.toLowerCase() === ((d = a.group.groupId) == null ? void 0 : d.toLowerCase()) || l.url && a.group.url && l.url.toLowerCase() === a.group.url.toLowerCase();
            }
          )) {
            const l = [...i, a.group];
            await ie(l), await S.success("background", `Auto-joined group saved: "${a.group.name}" (Ready for posting)`), $("Facebook Group Added", `"${a.group.name}" is now saved and ready for posting.`);
          }
        }
        o({ success: !0 });
        break;
      }
      case "KEEPALIVE_PING": {
        o({ success: !0, timestamp: Date.now() });
        break;
      }
      default:
        o({ success: !1, error: "Unknown message type" });
    }
  } catch (a) {
    const i = a instanceof Error ? a.message : String(a);
    console.error("[AGP:Background] Handler error:", i), o({ success: !1, error: i });
  }
})(), !0));
var _e;
typeof chrome < "u" && ((_e = chrome.windows) != null && _e.onRemoved) && chrome.windows.onRemoved.addListener(async (e) => {
  const t = await x();
  if (e === t) {
    console.log("[AGP:Worker] Dedicated posting automation window closed. Keeping queue active without auto-pausing."), await J(null), await v(null);
    const o = await y();
    o.isRunning && !o.isPaused && (console.log("[AGP:Worker] Queue is running; continuing next queue item..."), await U());
  } else e === B && (console.log("[AGP:Worker] Dedicated discovery window closed."), B = null);
});
chrome.tabs.onRemoved.addListener(async (e) => {
  const t = await j();
  if (e === t) {
    console.log("[AGP:Worker] Posting tab closed. Checking if queue needs auto-recovery..."), await v(null);
    const o = await y();
    o.isRunning && !o.isPaused && setTimeout(async () => {
      const r = await y();
      if (r.isRunning && !r.isPaused) {
        const s = await W();
        fe(s) && (console.log("[AGP:Worker] Tab removed during active queue. Auto-recovering to next item..."), await U());
      }
    }, 1e3);
  }
});
let ye = null;
async function Oe() {
  try {
    const e = await y();
    if (!e.isRunning || e.isPaused) return;
    try {
      await chrome.runtime.getPlatformInfo();
    } catch {
    }
    const t = await W(), o = fe(t);
    if (!o && !t.some(
      (s) => s.status === "READY" || s.status === "IN_PROGRESS" || s.status === "WAITING_FOR_USER"
    )) {
      console.log("[AGP:Watchdog] All queue items processed. Marking session complete."), await D({ ...e, isRunning: !1, currentItemId: null }), await $("Queue Completed", "All eligible items in the posting queue have been processed.");
      return;
    }
    if (!e.currentItemId && o) {
      console.log("[AGP:Watchdog] Queue is active but idle. Triggering next queue item..."), await U();
      return;
    }
    if (e.currentItemId) {
      const r = t.find((u) => u.id === e.currentItemId);
      if (!r) {
        console.warn(`[AGP:Watchdog] Current item ${e.currentItemId} not found in queue. Advancing...`), await U();
        return;
      }
      const s = r.startedAt ? Date.now() - r.startedAt : 0;
      if (s > 75e3) {
        console.warn(`[AGP:Watchdog] Item ${r.id} stalled for ${Math.round(s / 1e3)}s (>75s). Auto-skipping to keep queue flowing...`), await me(r.id, "Watchdog auto-recovery: Response took too long (>75s)"), await U();
        return;
      }
      if (e.activeTabId)
        try {
          await chrome.tabs.get(e.activeTabId) || (console.warn("[AGP:Watchdog] Active posting tab is dead. Auto-recovering next item..."), await v(null), await U());
        } catch {
          console.warn("[AGP:Watchdog] Active posting tab no longer exists. Auto-recovering next item..."), await v(null), await U();
        }
    }
  } catch (e) {
    console.warn("[AGP:Watchdog] Error in watchdog tick:", e);
  }
}
ye || (ye = setInterval(Oe, 5e3));
try {
  chrome.alarms.create("AGP_QUEUE_WATCHDOG", { periodInMinutes: 1 });
} catch {
}
chrome.alarms.onAlarm.addListener(async (e) => {
  e.name === "AGP_QUEUE_WATCHDOG" && await Oe();
});
chrome.runtime.onConnect.addListener((e) => {
  e.name === "AGP_QUEUE_KEEPALIVE" && e.onMessage.addListener(async () => {
    try {
      e.postMessage({ type: "PONG", timestamp: Date.now() });
    } catch {
    }
  });
});
