var gn=Object.defineProperty;var fn=(Pe,be,Ie)=>be in Pe?gn(Pe,be,{enumerable:!0,configurable:!0,writable:!0,value:Ie}):Pe[be]=Ie;var Ae=(Pe,be,Ie)=>fn(Pe,typeof be!="symbol"?be+"":be,Ie);(function(){"use strict";function Pe(t){const e=[];if(!t||typeof t!="string")return{valid:!1,errors:["URL is required"]};const o=t.trim();if(!o)return{valid:!1,errors:["URL cannot be empty"]};let n=o;/^https?:\/\//i.test(n)||(n="https://"+n);let r;try{r=new URL(n)}catch{return{valid:!1,errors:["Invalid URL format"]}}const i=["facebook.com","www.facebook.com","web.facebook.com","m.facebook.com"],a=r.hostname.toLowerCase();i.some(b=>a===b||a.endsWith("."+b))||e.push("URL must be a Facebook domain (e.g. facebook.com, web.facebook.com)");const l=r.pathname.split("/").filter(Boolean),c=l.indexOf("groups");if(c===-1||c>=l.length-1)return e.push("URL must point directly to a Facebook group (e.g. /groups/group_name)"),{valid:!1,errors:e};const u=decodeURIComponent(l[c+1]);if(!u||["feed","discover","joins","about","settings","notifications","search","categories","create","help","privacy","support"].includes(u.toLowerCase()))return e.push("URL must point to a specific group, not a feed or discovery page"),{valid:!1,errors:e};const f=l.slice(c+2).map(b=>b.toLowerCase()),p=["permalink","posts","user","photos","videos","events","files","stories"];if(f.some(b=>p.includes(b)))return e.push("URL points to an individual post or permalink inside a group, not the group itself"),{valid:!1,errors:e};if(r.searchParams.has("comment_id")||r.searchParams.has("notif_id")||r.searchParams.has("notif_t"))return e.push("URL is a notification or comment permalink, not a group page"),{valid:!1,errors:e};const g=`https://www.facebook.com/groups/${u}/`;return{valid:e.length===0,errors:e,cleanUrl:g,groupId:u}}const be={META_OG_TITLE:'meta[property="og:title"]',HEADER_H1:'h1[dir="auto"], h1 span'};function Ie(){if(typeof window>"u")return{isGroupPage:!1,groupIdOrSlug:"",groupName:"",canonicalUrl:"",isReady:!1};const t=window.location.href,e=Pe(t);if(!e.valid||!e.groupId)return{isGroupPage:!1,groupIdOrSlug:"",groupName:"",canonicalUrl:t,isReady:!1};let o="";const n=document.querySelector(be.META_OG_TITLE);if(n&&n.content&&(o=n.content.replace(/\s*\|\s*Facebook.*$/i,"").trim()),!o){const i=document.querySelector(be.HEADER_H1);i&&i.innerText&&(o=i.innerText.trim())}!o&&document.title&&(o=document.title.replace(/\s*\|\s*Facebook.*$/i,"").trim()),o||(o=e.groupId.replace(/[-_.]+/g," "),o=o.charAt(0).toUpperCase()+o.slice(1));const r=document.readyState==="interactive"||document.readyState==="complete";return{isGroupPage:!0,groupIdOrSlug:e.groupId,groupName:o,canonicalUrl:e.cleanUrl||t,isReady:r}}const vt=new Set(["feed","discover","create","notifications","search","categories","joins","member-requests","expert_badge","settings","about","events","media","files","chats","manage","canvas","support","buy_sell_discussion","permalink","user","profile.php","hashtag","messages","marketplace","stories","reels","watch","gaming","members","photos","videos","posts"]),ze=new Set(["view group","visit","open","view","join","group","groups","view all","see all","see more","গ্রুপ দেখুন","দেখুন","সব দেখুন","যোগ দিন","গ্রুপে যান","আরও দেখুন"]);function ho(t){const e={"০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9"};return t.replace(/[০-৯]/g,o=>e[o]||o)}function yo(t){if(typeof document>"u")return{count:null,status:"UNAVAILABLE",rawText:""};const o=Array.from(document.querySelectorAll('h1, h2, h3, h4, span[dir="auto"], strong, div, p')),n=[/(?:All groups you['’]?ve joined|Groups you['’]?ve joined)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i,/(?:আপনার যোগ দেওয়া সমস্ত গ্রুপ|আপনার যোগ দেওয়া সব গ্রুপ|আপনি যেসব গ্রুপে যোগ দিয়েছেন|যোগ দেওয়া সমস্ত গ্রুপ|যোগ দেওয়া সব গ্রুপ|যোগ দেওয়া গ্রুপ|সব গ্রুপ)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i,/^All groups you['’]?ve joined\s*[:\-•]?\s*([0-9,kKmM\u09E6-\u09EF.]+)$/i],r=[/(?:Joined Groups|Your Groups|আমার গ্রুপ)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i,/(?:Groups|গ্রুপ)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i],i=a=>{const s=ho(a).replace(/,/g,"").trim().toLowerCase();if(s.endsWith("k")){const c=parseFloat(s.replace("k",""));return isNaN(c)?null:Math.round(c*1e3)}if(s.endsWith("m")){const c=parseFloat(s.replace("m",""));return isNaN(c)?null:Math.round(c*1e6)}const l=parseInt(s,10);return isNaN(l)?null:l};for(const a of o){const s=(a.textContent||"").trim();if(!(s.length>120||s.length<3))for(const l of n){const c=s.match(l);if(c&&c[1]){const u=i(c[1]);if(u!==null&&u>0)return{count:u,status:"CONFIRMED",rawText:s}}}}for(const a of o){const s=(a.textContent||"").trim();if(!(s.length>80||s.length<3))for(const l of r){const c=s.match(l);if(c&&c[1]){const u=i(c[1]);if(u!==null&&u>0)return{count:u,status:"UNCERTAIN",rawText:s}}}}return{count:null,status:"UNAVAILABLE",rawText:""}}function vo(t=document){const e=["end of results","no more groups to show","you’ve reached the end","you've reached the end","সব গ্রুপ দেখানো হয়েছে","ফলাফলের সমাপ্তি"],o=t.querySelectorAll('div[role="status"], span[dir="auto"], div, p');for(const n of o){const r=(n.textContent||"").trim().toLowerCase();if(!(r.length>100||r.length<5)){for(const i of e)if(r.includes(i))return!0}}return!1}function Fe(t){if(!t)return"";let e=t.trim();return e=e.replace(/^(?:Profile photo of|Profile picture of|Photo of|Cover photo of|প্রোফাইল ছবি|কভার ছবি)\s*/i,""),e=e.replace(/^(?:Visit group|Visit|Open group|Open|View group|View|গ্রুপ দেখুন|দেখুন|গ্রুপে যান)\s*/i,""),e=e.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i,""),e=e.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i,""),e=e.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i,""),e=e.replace(/\s*·\s*\d+.*members.*$/i,""),e=e.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i,""),e=e.replace(/\s*·\s*[^\n]+/i,""),e.trim()}function wo(t){var d,f;const e=p=>({valid:!1,reason:p,name:"",url:"",groupId:"",privacy:"UNKNOWN"}),o=t.href||t.getAttribute("href")||"";if(!o||!o.includes("/groups/"))return e("Not a group link");if(o.includes("/permalink/")||o.includes("/posts/")||o.includes("/photos/")||o.includes("/videos/")||o.includes("comment_id=")||o.includes("notif_id="))return e("Post or photo permalink, not a group home");let n="";try{const g=new URL(o,"https://www.facebook.com").pathname.split("/").filter(Boolean),b=g.indexOf("groups");if(b!==-1&&g[b+1]){const v=g[b+1];try{n=decodeURIComponent(v)}catch{n=v}if(g.length>b+2){const k=g[b+2].toLowerCase();if(["posts","permalink","photos","videos","user","media"].includes(k))return e("Post or photo permalink, not a group home")}}}catch{return e("Malformed URL")}if(!n||vt.has(n.toLowerCase()))return e("Non-group system path");if(t.closest('[aria-label*="Notification" i], [aria-label*="বিজ্ঞপ্তি" i], [data-pagelet*="Notification" i]'))return e("Inside notification flyout");let r=t.closest('div[role="listitem"], div[role="article"], div[role="gridcell"], li, div[role="row"]');if(!r){let p=t.parentElement;for(let g=0;g<7&&p&&p!==document.body;g++){const b=(p.textContent||"").toLowerCase(),v=p.querySelectorAll?p.querySelectorAll('a[href*="/groups/"]').length:0;if(v>=1&&v<=5&&(b.includes("view group")||b.includes("visited")||b.includes("last active")||b.includes("গ্রুপ দেখুন"))){r=p;break}p=p.parentElement}r||(r=((d=t.parentElement)==null?void 0:d.parentElement)||t.parentElement)}if(r){const p=(r.textContent||"").toLowerCase();if(p.includes("sponsored")||p.includes("বিজ্ঞাপন")||r.querySelector('[aria-label*="Sponsored" i], [aria-label*="বিজ্ঞাপন" i]'))return e("Sponsored advertisement");if((r.querySelectorAll?Array.from(r.querySelectorAll('a[href*="/groups/"]')):[]).length<=4){if(p.includes("requested to join")||p.includes("অনুরোধ পাঠানো হয়েছে")||p.includes("answer questions")||p.includes("update responses")||p.includes("suggested for you")||p.includes("আপনার জন্য প্রস্তাবিত")||p.includes("suggested groups")||p.includes("প্রস্তাবিত গ্রুপ"))return e("Unjoined or suggested group");if(r.querySelectorAll){const v=Array.from(r.querySelectorAll('button, [role="button"]'));for(const k of v){const h=(k.textContent||k.getAttribute("aria-label")||"").trim().toLowerCase();if((h==="join"||h==="join group"||h==="যোগ দিন"||h==="গ্রুপে যোগ দিন"||h==="request to join")&&!p.includes("view group")&&!p.includes("গ্রুপ দেখুন")&&!p.includes("visited")&&!p.includes("last active"))return e("Card has Join button, not joined")}}}}let i="";const a=(t.getAttribute("aria-label")||"").trim();if(a&&a.length>=2&&!ze.has(a.toLowerCase())&&(i=Fe(a)),!i){const p=(t.textContent||t.innerText||"").trim(),g=Fe(p);g&&g.length>=2&&!ze.has(g.toLowerCase())&&(i=g)}if(!i){const p=Array.from(t.querySelectorAll('h1, h2, h3, h4, span[dir="auto"], strong, span'));for(const g of p){const b=Fe((g.textContent||"").trim()),v=b.toLowerCase();if(b.length>=2&&!ze.has(v)&&!v.includes("last active")&&!v.includes("you last visited")&&!v.includes("members")&&!v.includes("সদস্য")&&!v.includes("ago")){i=b;break}}}if(!i&&r){const p=r.querySelector('h1, h2, h3, h4, [role="heading"]');if(p&&p.textContent){const g=Fe(p.textContent.trim());g.length>=2&&!ze.has(g.toLowerCase())&&(i=g)}}if(!i&&r){const p=Array.from(r.querySelectorAll('h1, h2, h3, h4, span[dir="auto"], strong, a[href*="/groups/"] > span, a[href*="/groups/"], div[dir="auto"]'));for(const g of p){if(g===t)continue;const b=Fe((g.textContent||"").trim()),v=b.toLowerCase();if(b.length>=2&&b.length<200&&!ze.has(v)&&!v.includes("view group")&&!v.includes("you last visited")&&!v.includes("last active")&&!v.includes("members")&&!v.includes("সদস্য")&&!v.includes("hours ago")&&!v.includes("minutes ago")&&!v.includes("days ago")&&!v.includes("weeks ago")&&!v.includes("ঘণ্টা আগে")&&!v.includes("দিন আগে")&&!v.includes("সপ্তাহ আগে")&&!/^\d+\s*(hours?|minutes?|days?|weeks?)\s*ago$/i.test(v)){i=b;break}}}i||(i=n.split(/[-_.]+/).filter(Boolean).map(p=>p.charAt(0).toUpperCase()+p.slice(1)).join(" "));let s="";const l=r!=null&&r.querySelector?r.querySelector("img, image")||t.querySelector("img, image"):null;l&&(s=l.getAttribute("src")||l.getAttribute("href")||((f=l.href)==null?void 0:f.baseVal)||"",(s.includes("/rsrc.php/")||s.includes("spacer")||s.includes("1x1"))&&(s=""));let c="UNKNOWN";const u=p=>{const g=(p||"").toLowerCase();return g.includes("public group")||g.includes("পাবলিক গ্রুপ")||g.includes("public")||g.includes("পাবলিক")?"PUBLIC":g.includes("private group")||g.includes("প্রাইভেট গ্রুপ")||g.includes("private")||g.includes("প্রাইভেট")?"PRIVATE":"UNKNOWN"};if(r){const p=u(r.textContent||"");if(p!=="UNKNOWN")c=p;else if(r.querySelectorAll){const g=Array.from(r.querySelectorAll("span, div, p"));for(const b of g){const v=u(b.textContent||"");if(v!=="UNKNOWN"){c=v;break}}}}return c==="UNKNOWN"&&(c=u(t.textContent||"")),{valid:!0,name:i,url:`https://www.facebook.com/groups/${n}/`,groupId:n,imageUrl:s,privacy:c}}function rt(){if(typeof document>"u")return!1;const t=typeof window<"u"?window.location.href:"";if(t.includes("/login")||t.includes("/recover")||t.includes("/checkpoint"))return!1;const e=document.body&&(document.body.innerText||document.body.textContent)||"";return e.includes("What's on your mind")||e.includes("আপনার মনে কী আছে")||e.includes("কী ভাবছেন")||e.includes("Professional dashboard")||e.includes("Ads Manager")||e.includes("Meta Business Suite")?!0:!!document.querySelector('[role="navigation"], [data-pagelet="LeftRail"], [aria-label="Facebook"], input[placeholder*="Search" i], [aria-label*="profile" i], [aria-label*="Account" i], a[href*="/me/"], a[href*="/groups/"]')||!!(document.cookie&&document.cookie.includes("c_user"))}function Je(){var s,l;if(typeof document>"u")return{isLoggedIn:!1,name:"",profileUrl:""};let t="",e="",o="",n="";if(document.body){const u=(document.body.innerText||document.body.textContent||"").match(/(?:What['’]s on your mind|আপনার মনে কী আছে|কী ভাবছেন)[,?\s]+([^?!\n]+?)(?:\?|$)/i);if(u&&u[1]){const d=u[1].trim().replace(/[?,!]+$/,"").trim();d.length>=2&&d.length<=50&&!d.toLowerCase().includes("facebook")&&(t=d)}}const r=Array.from(document.querySelectorAll('a[href*="/me/"], a[href*="facebook.com/profile"], [role="navigation"] a[href]'));for(const c of r){const u=c.getAttribute("href")||c.href||"",d=c.querySelector('span[dir="auto"], span, strong, h1'),f=(d?d.textContent:c.innerText||c.textContent||"").trim();if(f&&f.length>=2&&f.length<=35&&!["Home","Friends","Feeds","Groups","Watch","Marketplace","Memories","Saved","Video","Settings","Meta AI","Professional dashboard","Ads Manager","Ad Center","Meta Business Suite","See more","See all","Facebook","Menu","Notifications"].includes(f)){t||(t=f),!e&&u&&(e=u);const g=c.querySelector("image, img");if(g&&!o&&(o=g.getAttribute("src")||((s=g.href)==null?void 0:s.baseVal)||""),t)break}}const i=document.querySelector('[aria-label="Your profile" i], [aria-label*="Your profile" i], [aria-label*="Account Controls" i], [aria-label*="আপনার প্রোফাইল" i]');if(i&&!o){const c=i.querySelector("image, img");c&&(o=c.getAttribute("src")||((l=c.href)==null?void 0:l.baseVal)||"")}try{const c=Array.from(document.querySelectorAll("script"));for(const u of c){const d=u.textContent||"";if(d.includes('"NAME":')||d.includes('"USER_ID":')||d.includes('"short_name":')){const f=d.match(/"NAME":\s*"([^"]+)"/)||d.match(/"short_name":\s*"([^"]+)"/);if(f&&f[1]&&!t)try{t=JSON.parse(`"${f[1]}"`)}catch{t=f[1]}const p=d.match(/"USER_ID":\s*"(\d+)"/);if(p&&p[1]&&!n&&(n=p[1]),t)break}}}catch{}if(!n&&document.cookie){const c=document.cookie.match(/c_user=(\d+)/);c&&(n=c[1])}const a=rt()||!!(t||n);return{isLoggedIn:a,name:t||(a?"Facebook User":""),profileUrl:e||"https://www.facebook.com",avatarUrl:o,userId:n}}function xo(t){if(typeof document>"u")return[];const e=new Map,o=Date.now();try{const n=Array.from(document.querySelectorAll("script"));for(const r of n){const i=r.textContent||"";if(i.length<40)continue;const a=[/"__typename"\s*:\s*"Group"[\s\S]{0,500}?"id"\s*:\s*"(\d+)"[\s\S]{0,500}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g,/"__typename"\s*:\s*"Group"[\s\S]{0,500}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,500}?"id"\s*:\s*"(\d+)"/g,/"node"\s*:\s*\{[\s\S]{0,120}?"__typename"\s*:\s*"Group"[\s\S]{0,350}?"id"\s*:\s*"(\d+)"[\s\S]{0,350}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g,/"node"\s*:\s*\{[\s\S]{0,120}?"__typename"\s*:\s*"Group"[\s\S]{0,350}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,350}?"id"\s*:\s*"(\d+)"/g,/\{"id"\s*:\s*"(\d+)"[\s\S]{0,300}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,300}?(?:"__typename"\s*:\s*"Group"|url"\s*:\s*"https:[^"]*?\/groups\/[^"]+?")/g,/\{"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,300}?"id"\s*:\s*"(\d+)"[\s\S]{0,300}?(?:"__typename"\s*:\s*"Group"|url"\s*:\s*"https:[^"]*?\/groups\/[^"]+?")/g];for(const s of a){let l;for(;(l=s.exec(i))!==null;){let c="",u="";if(/^\d+$/.test(l[1])?(c=l[1],u=l[2]):/^\d+$/.test(l[2])&&(c=l[2],u=l[1]),c&&u){u=u.trim();try{u=u.replace(/\\u[\dA-Fa-f]{4}/g,f=>String.fromCharCode(parseInt(f.replace("\\u",""),16)))}catch{}const d=i.slice(Math.max(0,l.index-350),Math.min(i.length,l.index+600));if(d.includes('"__typename":"User"')||d.includes('"__typename":"Actor"')||d.includes('"__typename":"Story"')||d.includes('"__typename":"Comment"')||d.includes('"__typename":"Page"')||t&&u.toLowerCase()===t.toLowerCase())continue;if(u.length>=2&&!e.has(c)){let f="";const g=i.slice(Math.max(0,l.index-500),Math.min(i.length,l.index+1e3)).match(/"(?:uri|url|cover_photo|image)"\s*:\s*\{[^}]*"uri"\s*:\s*"([^"]+)"/);if(g&&g[1]){let b=g[1];try{b=b.replace(/\\u[\dA-Fa-f]{4}/g,v=>String.fromCharCode(parseInt(v.replace("\\u",""),16)))}catch{}!b.includes("/rsrc.php/")&&!b.includes("1x1")&&(f=b.replace(/\\\//g,"/"))}e.set(c,{name:Ut(u,c),url:`https://www.facebook.com/groups/${c}/`,groupId:c,privacy:"UNKNOWN",imageUrl:f,verified:!0,source:"facebook-ui",accountContext:t,discoveredAt:o})}}}}}}catch(n){console.warn("[AGP:Discovery] Script tags extraction warning:",n)}return Array.from(e.values())}function wt(t){if(typeof document>"u")return{items:[],rejectedCount:0};const e=new Map;let o=0;const n=Date.now(),r=xo(t);for(const a of r)e.set(a.groupId.toLowerCase(),a);const i=Array.from(document.querySelectorAll('a[href*="/groups/"]'));for(const a of i){const s=wo(a);if(!s.valid||!s.name||!s.url||!s.groupId){o++;continue}const l=s.groupId.toLowerCase(),c=e.get(l);c?(!c.imageUrl&&s.imageUrl&&(c.imageUrl=s.imageUrl),s.name&&c.name.length<s.name.length&&(c.name=s.name),s.privacy!=="UNKNOWN"&&(c.privacy=s.privacy)):e.set(l,{name:s.name,url:s.url,groupId:s.groupId,privacy:s.privacy,imageUrl:s.imageUrl,verified:!0,source:"facebook-ui",accountContext:t,discoveredAt:n})}return{items:Array.from(e.values()),rejectedCount:o}}function Ot(){if(typeof document>"u")return 0;let t=0;const e=Array.from(document.querySelectorAll('div[role="button"], button, span[dir="auto"], [role="navigation"] [role="button"], [data-pagelet="LeftRail"] [role="button"]'));for(const o of e){const n=(o.textContent||o.getAttribute("aria-label")||"").trim().toLowerCase();if(n==="see more"||n==="আরও দেখুন"||n==="see all"||n==="সব দেখুন"||n==="see all groups"||n==="সব গ্রুপ দেখুন"||n==="view more")try{(o.closest('[role="button"], button')||o).click(),t++}catch{}}return t}async function Dt(t={}){var h,C,M,E,I,j;const e=t.maxRounds||350,o=t.stagnantLimit||35,n=t.scrollDelayMs!==void 0?t.scrollDelayMs:250,r=t.accountContext,i=Date.now(),a=rt(),s=new Map;let l=0,c=0,u=0,d=0;const f=yo(),p=f.count,g=f.status;console.log(`[AGP:Engine] Discovery started. Target count: ${p??"N/A"} (Status: ${g})`);const b=z=>({candidateCount:s.size+c,verifiedCount:s.size,duplicatesRemoved:l,rejectedCount:c,scrollIterations:d,mutationEvents:u,targetCount:p,targetCountStatus:g,completionReason:z,scanDurationMs:Date.now()-i,lastNewGroupTimestamp:s.size>0?Date.now():null}),v=z=>{let H=0;for(const q of z){const Z=q.groupId.toLowerCase();s.has(Z)?l++:(s.set(Z,q),H++)}return H};let k=null;typeof MutationObserver<"u"&&typeof document<"u"&&(k=new MutationObserver(z=>{u+=z.length}),k.observe(document.body||document.documentElement,{childList:!0,subtree:!0}));try{try{Ot()}catch{}const z=wt(r);if(c+=z.rejectedCount,v(z.items)>0&&t.onBatchDiscovered)try{await t.onBatchDiscovered(Array.from(s.values()),s.size,b(null))}catch{}if(t.onProgress){const ce=p?`Found ${s.size} of ${p} groups...`:`Found ${s.size} groups...`;t.onProgress(s.size,ce,p,b(null))}if(g==="CONFIRMED"&&p!==null&&s.size>=p){const ce=b("TARGET_REACHED");return console.log(`[AGP:Engine] Target count of ${p} confirmed on initial scan.`),{isLoggedIn:a,groups:Array.from(s.values()),totalFound:s.size,targetCount:p,isPartial:!1,outcome:"COMPLETE",completionReason:"TARGET_REACHED",debugMetrics:ce}}let q=0,Z="PARTIAL",V="STAGNANT_TIMEOUT";for(let ce=0;ce<e;ce++){if(d++,t.shouldStop&&t.shouldStop()){console.log("[AGP:Engine] Progressive scan stopped by user request."),Z=s.size>0?"COMPLETE":"PARTIAL",V="USER_CANCELLED";break}if(ce%3===0)try{Ot()}catch{}const ne=Array.from(document.querySelectorAll('a[href*="/groups/"]'));if(ne.length>0){const y=ne[ne.length-1];try{y.scrollIntoView({block:"end",inline:"nearest",behavior:"auto"})}catch{}}const ke=document.querySelector('[role="main"], [data-pagelet*="Group"]');if(ke&&ke.lastElementChild)try{ke.lastElementChild.scrollIntoView({block:"end",behavior:"auto"})}catch{}const Ce=Math.max(((h=document.documentElement)==null?void 0:h.scrollHeight)||0,((C=document.scrollingElement)==null?void 0:C.scrollHeight)||0,((M=document.body)==null?void 0:M.scrollHeight)||0);window.scrollTo(0,Ce),document.scrollingElement&&(document.scrollingElement.scrollTop=Ce),document.documentElement&&(document.documentElement.scrollTop=Ce);const D=Array.from(document.querySelectorAll("div, main, section"));for(const y of D)if(y.scrollHeight>y.clientHeight+80){const A=window.getComputedStyle(y);(A.overflowY==="auto"||A.overflowY==="scroll")&&(y.scrollTop=y.scrollHeight,y.dispatchEvent(new Event("scroll",{bubbles:!0})))}window.dispatchEvent(new Event("scroll",{bubbles:!0}));try{window.dispatchEvent(new WheelEvent("wheel",{deltaY:2500,bubbles:!0})),(E=document.body)==null||E.dispatchEvent(new KeyboardEvent("keydown",{key:"PageDown",code:"PageDown",bubbles:!0}))}catch{}await new Promise(y=>setTimeout(y,n));const ee=wt(r);if(c+=ee.rejectedCount,v(ee.items)>0){if(q=0,t.onBatchDiscovered)try{await t.onBatchDiscovered(Array.from(s.values()),s.size,b(null))}catch{}if(t.onProgress){const y=p?`Scanning Facebook Groups... ${s.size} of ${p} discovered`:`Scanning Facebook Groups... ${s.size} groups discovered`;t.onProgress(s.size,y,p,b(null))}if(g==="CONFIRMED"&&p!==null&&s.size>=p){console.log(`[AGP:Engine] Target count reached: ${s.size} >= ${p}.`),Z="COMPLETE",V="TARGET_REACHED";break}}else{if(q++,vo()){console.log("[AGP:Engine] Explicit end-of-list indicator detected."),Z="COMPLETE",V="LIST_END";break}if(window.scrollBy(0,-600),ne.length>5&&((I=ne[Math.max(0,ne.length-6)])==null||I.scrollIntoView({block:"center",behavior:"instant"})),await new Promise(y=>setTimeout(y,300)),window.scrollBy(0,1200),ne.length>0&&((j=ne[ne.length-1])==null||j.scrollIntoView({block:"end",behavior:"smooth"})),g==="CONFIRMED"&&p!==null&&s.size<p&&q<45){window.scrollBy(0,-1e3),await new Promise(y=>setTimeout(y,350)),window.scrollBy(0,2500);continue}if(q>=o){console.log(`[AGP:Engine] Scan complete/stagnant after ${q} attempts. Total verified: ${s.size}`),Z="PARTIAL",V="STAGNANT_TIMEOUT";break}}}try{window.scrollTo({top:0,behavior:"smooth"})}catch{}const $e=Z!=="COMPLETE",Me=b(V);return{isLoggedIn:a,groups:Array.from(s.values()),totalFound:s.size,targetCount:p,isPartial:$e,outcome:Z,completionReason:V,debugMetrics:Me}}finally{k&&k.disconnect()}}function Ut(t,e){if(!t||!t.trim())return e?e.split(/[-_.]+/).filter(Boolean).map(n=>n.charAt(0).toUpperCase()+n.slice(1)).join(" "):"Facebook Group";let o=t.trim();return o=o.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i,""),o=o.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i,""),o=o.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i,""),o=o.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i,""),o=o.replace(/\s*·\s*\d+.*members.*$/i,""),o=o.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i,""),o=o.replace(/\s*·\s*[^\n]+/i,""),(o.toLowerCase()==="visit"||o.toLowerCase()==="group"||o.toLowerCase()==="view group")&&e?e.split(/[-_.]+/).filter(Boolean).map(n=>n.charAt(0).toUpperCase()+n.slice(1)).join(" "):o.trim()||"Facebook Group"}function xt(t="id"){const e=Math.random().toString(36).substring(2,9),o=Date.now().toString(36);return`${t}_${o}_${e}`}function kt(t){if(!t)return"";if(!t.includes("{")||!t.includes("|"))return t;let e=t,o=0;const n=/\{([^{}]+)\}/g;for(;o<10&&n.test(e);)o++,e=e.replace(n,(r,i)=>{if(i.includes("|")){const a=i.split("|").map(s=>s.trim()).filter(Boolean);if(a.length>0)return a[Math.floor(Math.random()*a.length)]}return r});return e=e.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g,(r,i)=>i.includes("|")?i.split("|").map(s=>s.trim()).filter(Boolean)[0]||"":r),e}const qt={status:"IDLE",searchUrl:"",query:"",totalFound:0,joinedCount:0,requestedCount:0,alreadyJoinedCount:0,failedCount:0,skippedCount:0,currentIndex:0,currentGroupName:"",countdownSec:0,message:"Enter any Facebook search link to start auto-joining.",groups:[]},ae={GROUPS:"agp_groups",ACCOUNT_GROUPS:"agp_facebook_groups_by_account",POSTS:"agp_posts",LOGS:"agp_logs",FACEBOOK_ACCOUNT:"agp_facebook_account"},Rt=()=>{var t;return typeof chrome<"u"&&!!((t=chrome.storage)!=null&&t.local)},We={};async function _e(t,e){if(Rt())return new Promise(o=>{chrome.storage.local.get([t],n=>{if(chrome.runtime.lastError){console.warn(`Storage get error for ${t}:`,chrome.runtime.lastError),o(We[t]!==void 0?We[t]:e);return}n&&n[t]!==void 0?o(n[t]):o(e)})});try{if(typeof window<"u"&&window.localStorage){const o=window.localStorage.getItem(t);if(o!==null)return JSON.parse(o)}}catch(o){console.warn("LocalStorage access failed:",o)}return We[t]!==void 0?We[t]:e}async function Ge(t,e){if(We[t]=e,Rt())return new Promise((o,n)=>{chrome.storage.local.set({[t]:e},()=>{chrome.runtime.lastError?n(chrome.runtime.lastError):o()})});try{typeof window<"u"&&window.localStorage&&window.localStorage.setItem(t,JSON.stringify(e))}catch(o){console.warn("LocalStorage set failed:",o)}}function jt(t){return t&&t.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi,"_")||"default_account"}async function it(){return _e(ae.ACCOUNT_GROUPS,{})}let zt=!1;async function Ft(){const t=await it(),e=new Map,o=a=>{if(!a||!a.id||He(a))return;const s=(a.groupId||a.url||a.id).toLowerCase();if(!e.has(s))e.set(s,{...a});else{const l=e.get(s);a.name&&(!l.name||a.name.length>l.name.length)&&(l.name=a.name),a.imageUrl&&!l.imageUrl&&(l.imageUrl=a.imageUrl),a.privacy&&a.privacy!=="UNKNOWN"&&(l.privacy=a.privacy)}};for(const a of Object.keys(t)){const s=t[a];s&&Array.isArray(s.groups)&&s.groups.forEach(o)}(await _e(ae.GROUPS,[])).forEach(o);const r=Array.from(e.values());return r.filter(a=>a.selected).length>50&&(r.forEach(a=>{a.selected=!1}),zt||(zt=!0,ko().catch(()=>{}))),r}async function ko(){var n;const t=await it();let e=!1;for(const r of Object.keys(t))(n=t[r])!=null&&n.groups&&Array.isArray(t[r].groups)&&(t[r].groups=t[r].groups.map(i=>({...i,selected:!1})),e=!0);e&&await Ge(ae.ACCOUNT_GROUPS,t);const o=await _e(ae.GROUPS,[]);if(o.some(r=>r.selected)){const r=o.map(i=>({...i,selected:!1}));await Ge(ae.GROUPS,r)}}async function Ct(t){if(t==="all")return Ft();const e=await St(),o=jt(t||(e==null?void 0:e.userId)||(e==null?void 0:e.name)),n=await it();if(n[o]&&Array.isArray(n[o].groups)&&n[o].groups.length>0){const l=n[o].groups.filter(c=>!He(c));if(l.length>0)return l.filter(c=>c.selected).length>50&&l.forEach(c=>{c.selected=!1}),l}const i=(await _e(ae.GROUPS,[])).filter(s=>!He(s));if(i.length>0)return i.filter(s=>s.selected).length>50&&i.forEach(s=>{s.selected=!1}),i;const a=await Ft();return a.length>0?a:[]}async function Et(t,e){const o=(t||[]).filter(s=>!He(s)),n=await St(),r=jt(e||(n==null?void 0:n.userId)||(n==null?void 0:n.name)),i=await it(),a=i[r]||{accountContext:r,accountInfo:n||{isLoggedIn:!0,name:"Facebook User",lastSyncedAt:Date.now()},groups:[],lastSyncedAt:Date.now()};i[r]={...a,groups:o,lastSyncedAt:Date.now()},await Ge(ae.ACCOUNT_GROUPS,i),await Ge(ae.GROUPS,o)}function He(t){if(!t)return!0;const e=(t.name||"").trim().toLowerCase(),o=(t.url||"").trim().toLowerCase();if(e.startsWith("unread")||e.includes("commented on")||e.includes("also commented")||e.includes("likes your")||e.includes("liked your")||e.includes("reacted to")||e.includes("shared a post")||e.includes("shared your post")||e.includes("invited you")||e.includes("mentioned you")||e.includes("requested to join")||e.includes("মন্তব্য করেছেন")||e.includes("মতামত দিয়েছেন")||e.includes("লাইক দিয়েছেন")||e.includes("শেয়ার করেছেন")||o.includes("/permalink/")||o.includes("/posts/")||o.includes("/user/")||o.includes("/profile.php")||o.includes("/friends/")||o.includes("/people/")||o.includes("/photos/")||o.includes("/videos/")||o.includes("/events/")||o.includes("/files/")||o.includes("comment_id=")||o.includes("notif_id=")||o.includes("notif_t=")||o.includes("reply_comment_id="))return!0;const n=new Set(["about","about group","feed","discover","create","notifications","search","categories","joins","settings","help","privacy","terms","policies","support","messages","marketplace"]),r=e.replace(/\s*group\s*$/i,"").trim();return!!(n.has(e)||n.has(r)||t.groupId&&n.has(t.groupId.toLowerCase()))}async function Co(){return _e(ae.POSTS,[])}async function Eo(t){await Ge(ae.POSTS,t)}async function So(){return _e(ae.LOGS,[])}async function Ao(t){await Ge(ae.LOGS,t)}async function Po(t){const e=await So();e.unshift(t),e.length>300&&(e.length=300),await Ao(e)}async function St(){return _e(ae.FACEBOOK_ACCOUNT,null)}class Io{async writeLog(e,o,n,r){const i={id:xt("log"),timestamp:Date.now(),level:e,source:o,message:n,details:r},a=`[AGP:${o.toUpperCase()}][${e}]`;e==="ERROR"?console.error(a,n,r||""):e==="WARNING"?console.warn(a,n,r||""):console.log(a,n,r||"");try{await Po(i)}catch(s){console.warn("Failed to persist log entry:",s)}return i}info(e,o,n){return this.writeLog("INFO",e,o,n)}success(e,o,n){return this.writeLog("SUCCESS",e,o,n)}warning(e,o,n){return this.writeLog("WARNING",e,o,n)}error(e,o,n){return this.writeLog("ERROR",e,o,n)}}const _o=new Io;async function st(t,e){var k;const o=(e==null?void 0:e.accountContext)||((k=await St())==null?void 0:k.name)||"default_account",n=await Ct(o),r=new Map,i=new Map,a=new Map,s=h=>h.trim().toLowerCase().replace(/\s+/g," ");n.forEach(h=>{h.groupId&&r.set(h.groupId.toLowerCase(),h),h.url&&i.set(h.url.toLowerCase().replace(/\/$/,""),h),h.name&&a.set(s(h.name),h)});let l=0,c=0;const u=Date.now(),d=[],f=new Set;for(const h of t){if(He(h))continue;const C=(h.groupId||"").toLowerCase(),M=(h.url||"").toLowerCase().replace(/\/$/,""),E=s(h.name||"");let I=(C?r.get(C):void 0)||(M?i.get(M):void 0)||(E&&E.length>=3?a.get(E):void 0);const j=Ut(h.name||"",h.groupId);if(I)c++,f.add(I.id),j&&(!I.name||I.name.includes("·")||I.name.length<j.length)&&(I.name=j),h.imageUrl&&!I.imageUrl&&(I.imageUrl=h.imageUrl),h.privacy&&h.privacy!=="UNKNOWN"&&(I.privacy=h.privacy),I.verified=!0,I.source="facebook-ui",I.accountContext=o,I.discoveredAt=u,I.updatedAt=u;else{l++;const z=h.groupId?`grp_${h.groupId.replace(/[^a-zA-Z0-9_-]/g,"")}`:xt("grp"),H=h.url.startsWith("http")?h.url:`https://www.facebook.com/groups/${h.groupId}/`,q={id:z,name:j,url:H,groupId:h.groupId,privacy:h.privacy||"UNKNOWN",imageUrl:h.imageUrl,category:"Discovered",enabled:!0,selected:!1,status:"READY",postCount:0,verified:!0,source:"facebook-ui",accountContext:o,discoveredAt:u,createdAt:u,updatedAt:u};d.push(q),C&&r.set(C,q),M&&i.set(M,q),E&&a.set(E,q),f.add(q.id)}}let p;if((e==null?void 0:e.syncMode)==="exact"){const h=M=>M.source==="manual"||M.category&&M.category!=="Discovered",C=n.filter(M=>f.has(M.id)||h(M));p=[...d,...C]}else p=[...d,...n];const g=[],b=new Set,v=new Set;for(const h of p){const C=h.url.toLowerCase().replace(/\/$/,"");!b.has(h.id)&&!v.has(C)&&(b.add(h.id),v.add(C),g.push(h))}return await Et(g,o),await _o.info("dashboard",`Group discovery merged (${(e==null?void 0:e.syncMode)||"merge"}): ${l} imported, ${c} duplicates, total ${g.length}`),{imported:l,duplicates:c,totalStored:g.length,verifiedCount:g.filter(h=>h.verified).length}}const Lo={a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ғ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"s",t:"ᴛ",u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ"},Jt={"ᴀ":"a",ʙ:"b","ᴄ":"c","ᴅ":"d","ᴇ":"e",ғ:"f",ɢ:"g",ʜ:"h",ɪ:"i","ᴊ":"j","ᴋ":"k",ʟ:"l","ᴍ":"m",ɴ:"n","ᴏ":"o","ᴘ":"p",ǫ:"q",ʀ:"r","ᴛ":"t","ᴜ":"u","ᴠ":"v","ᴡ":"w",ʏ:"y","ᴢ":"z"};function To(t,e){const o=t.charCodeAt(0);if(e==="normal")return Wt(t);if(e==="small-caps"){const n=t.toLowerCase();return Lo[n]||t}if(o>=65&&o<=90){const n=o-65;switch(e){case"sans-italic":return String.fromCodePoint(120328+n);case"sans-bold":return String.fromCodePoint(120276+n);case"sans-bold-italic":return String.fromCodePoint(120380+n);case"serif-bold":return String.fromCodePoint(119808+n);case"serif-italic":return String.fromCodePoint(119860+n);case"monospace":return String.fromCodePoint(120432+n);case"script":{const r={66:8492,69:8496,70:8497,72:8459,73:8464,76:8466,77:8499,82:8475};return String.fromCodePoint(r[o]||119964+n)}case"bold-script":return String.fromCodePoint(120016+n);case"fraktur":{const r={67:8493,72:8460,73:8465,82:8476,90:8488};return String.fromCodePoint(r[o]||120068+n)}case"bold-fraktur":return String.fromCodePoint(120172+n);case"double-struck":{const r={67:8450,72:8461,78:8469,80:8473,81:8474,82:8477,90:8484};return String.fromCodePoint(r[o]||120120+n)}case"bubble":return String.fromCodePoint(9398+n);case"bubble-black":return String.fromCodePoint(127312+n);case"square":return String.fromCodePoint(127280+n);case"square-black":return String.fromCodePoint(127344+n)}}if(o>=97&&o<=122){const n=o-97;switch(e){case"sans-italic":return String.fromCodePoint(120354+n);case"sans-bold":return String.fromCodePoint(120302+n);case"sans-bold-italic":return String.fromCodePoint(120406+n);case"serif-bold":return String.fromCodePoint(119834+n);case"serif-italic":return t==="h"?"ℎ":String.fromCodePoint(119886+n);case"monospace":return String.fromCodePoint(120458+n);case"script":{const r={101:8495,103:8458,111:8500};return String.fromCodePoint(r[o]||119990+n)}case"bold-script":return String.fromCodePoint(120042+n);case"fraktur":return String.fromCodePoint(120094+n);case"bold-fraktur":return String.fromCodePoint(120198+n);case"double-struck":return String.fromCodePoint(120146+n);case"bubble":return String.fromCodePoint(9424+n);case"bubble-black":return String.fromCodePoint(127312+n);case"square":return String.fromCodePoint(127280+n);case"square-black":return String.fromCodePoint(127344+n)}}if(o>=48&&o<=57){const n=o-48;switch(e){case"sans-bold":case"sans-bold-italic":return String.fromCodePoint(120812+n);case"serif-bold":return String.fromCodePoint(120782+n);case"monospace":return String.fromCodePoint(120822+n);case"double-struck":return String.fromCodePoint(120792+n);case"bubble":return n===0?"⓪":String.fromCodePoint(9312+(n-1));case"bubble-black":return n===0?"⓿":String.fromCodePoint(10122+(n-1));default:return t}}return t}function Wt(t){if(Jt[t])return Jt[t];const e=t.codePointAt(0);return e?e===8462?"h":e===8492?"B":e===8496?"E":e===8497?"F":e===8459?"H":e===8464?"I":e===8466?"L":e===8499?"M":e===8475?"R":e===8495?"e":e===8458?"g":e===8500?"o":e===8493?"C":e===8460?"H":e===8465?"I":e===8476?"R":e===8488?"Z":e===8450?"C":e===8461?"H":e===8469?"N":e===8473?"P":e===8474?"Q":e===8477?"R":e===8484?"Z":e>=119808&&e<=119833?String.fromCharCode(65+(e-119808)):e>=119834&&e<=119859?String.fromCharCode(97+(e-119834)):e>=119860&&e<=119885?String.fromCharCode(65+(e-119860)):e>=119886&&e<=119911?String.fromCharCode(97+(e-119886)):e>=119912&&e<=119937?String.fromCharCode(65+(e-119912)):e>=119938&&e<=119963?String.fromCharCode(97+(e-119938)):e>=119964&&e<=119989?String.fromCharCode(65+(e-119964)):e>=119990&&e<=120015?String.fromCharCode(97+(e-119990)):e>=120016&&e<=120041?String.fromCharCode(65+(e-120016)):e>=120042&&e<=120067?String.fromCharCode(97+(e-120042)):e>=120068&&e<=120093?String.fromCharCode(65+(e-120068)):e>=120094&&e<=120119?String.fromCharCode(97+(e-120094)):e>=120172&&e<=120197?String.fromCharCode(65+(e-120172)):e>=120198&&e<=120223?String.fromCharCode(97+(e-120198)):e>=120120&&e<=120145?String.fromCharCode(65+(e-120120)):e>=120146&&e<=120171?String.fromCharCode(97+(e-120146)):e>=120276&&e<=120301?String.fromCharCode(65+(e-120276)):e>=120302&&e<=120327?String.fromCharCode(97+(e-120302)):e>=120328&&e<=120353?String.fromCharCode(65+(e-120328)):e>=120354&&e<=120379?String.fromCharCode(97+(e-120354)):e>=120380&&e<=120405?String.fromCharCode(65+(e-120380)):e>=120406&&e<=120431?String.fromCharCode(97+(e-120406)):e>=120432&&e<=120457?String.fromCharCode(65+(e-120432)):e>=120458&&e<=120483?String.fromCharCode(97+(e-120458)):e>=9398&&e<=9423?String.fromCharCode(65+(e-9398)):e>=9424&&e<=9449?String.fromCharCode(97+(e-9424)):e>=127312&&e<=127337?String.fromCharCode(65+(e-127312)):e>=127280&&e<=127305?String.fromCharCode(65+(e-127280)):e>=127344&&e<=127369?String.fromCharCode(65+(e-127344)):e>=120782&&e<=120791?String.fromCharCode(48+(e-120782)):e>=120792&&e<=120801?String.fromCharCode(48+(e-120792)):e>=120812&&e<=120821?String.fromCharCode(48+(e-120812)):e>=120822&&e<=120831?String.fromCharCode(48+(e-120822)):e===9450?"0":e>=9312&&e<=9320?String.fromCharCode(49+(e-9312)):e===9471?"0":e>=10122&&e<=10130?String.fromCharCode(49+(e-10122)):t:t}function Be(t){if(!t)return"";const e=t.replace(/[\u0336\u0335\u0332]/g,"");let o="";for(const n of e)o+=Wt(n);return o}function de(t,e){if(!t)return"";if(e==="normal")return Be(t);if(e==="strikethrough")return t.replace(/[\u0336\u0335]/g,"").split("").map(i=>i===`
`||i==="\r"||i===" "?i:i+"̶").join("");if(e==="underline")return t.replace(/\u0332/g,"").split("").map(i=>i===`
`||i==="\r"||i===" "?i:i+"̲").join("");if(e==="uppercase")return Be(t).toUpperCase();if(e==="lowercase")return Be(t).toLowerCase();if(e==="titlecase")return Be(t).replace(/\b\w+/g,i=>i.charAt(0).toUpperCase()+i.slice(1).toLowerCase());let o="";const n=Be(t);for(const r of n)o+=To(r,e);return o}function $o(t){return Ht(t,"bullet")}function Ht(t,e){const o=r=>{switch(e){case"bullet":return"  • ";case"check":return"  ✓ ";case"arrow":return"  ➤ ";case"star":return"  ★ ";case"diamond":return"  ❖ ";case"number":return`  ${r+1}. `}};return t?t.split(`
`).map((r,i)=>{const a=r.trim();if(!a)return r;const s=a.replace(/^([•*\-–—✓✔➤➔★⭐◆❖]|\d+[\.\)])\s*/,"");return o(i)+s}).join(`
`):o(0)}function at(t,e=1){const o=e===1?"# ":"## ";return!t||!t.trim()?o:t.split(`
`).map(r=>{const i=r.trim();return i?i.startsWith("## ")?e===1?"# "+i.slice(3):i:i.startsWith("# ")?e===2?"## "+i.slice(2):i:o+i:r}).join(`
`)}function Mo(t){if(!t)return"****";const e=t.trim();return e.startsWith("**")&&e.endsWith("**")&&e.length>=4?e.slice(2,-2):`**${t}**`}function Go(t){if(!t)return"**";const e=t.trim();return e.startsWith("*")&&e.endsWith("*")&&e.length>=2&&!e.startsWith("**")?e.slice(1,-1):`*${t}*`}function Bo(t){return!t||!t.trim()?"  1. ":Ht(t,"number")}function No(t){return!t||!t.trim()?"> ":t.split(`
`).map(o=>{const n=o.trim();return n?n.startsWith("> ")?n:`> ${n}`:o}).join(`
`)}function Oo(t){if(!t||!t.trim())return t;const o=Be(t).split(`
`),n=[];let r=!1;for(let i=0;i<o.length;i++){const a=o[i],s=a.trim();if(!s){n.push("");continue}if(!r){r=!0,n.push(de(s,"sans-italic"));continue}if(/^(model|brand|device|item|condition|color|varient|variant)\s*[:=]/i.test(s)){const c=s.match(/^([^:=]+[:=]\s*)(.*)$/);if(c){const u=de(c[1],"sans-italic"),d=c[2];n.push(u+d);continue}}if((/^[•*\-–—✓✔➤➔★⭐◆❖]/.test(s)||/^(ram|rom|storage|storege|camera|battery|display|processor|chipset|condition|screen|charger|box|accessories|sound|sim|dual|official|unofficial|gaming|phone|fast)/i.test(s)||!s.includes(".")&&s.length<40&&!s.toLowerCase().includes("exchange")&&!s.toLowerCase().includes("price"))&&!s.toLowerCase().includes("exchange")&&!s.toLowerCase().includes("inbox")){const c=s.replace(/^[•*\-–—✓✔➤➔★⭐◆❖\s]+/,"");n.push("  • "+c);continue}if(s.toLowerCase().includes("exchange")||s.toLowerCase().includes("price")||s.toLowerCase().includes("inbox")||s.toLowerCase().includes("call")||s.toLowerCase().includes("contact")||s.toLowerCase().includes("location")){n.push(de(s,"sans-italic"));continue}n.push(a)}return n.join(`
`)}function At(t){if(!t)return"<p><br></p>";const e=t.split(`
`),o=[];let n=!1,r=[],i=!1,a=[],s=!1,l=[];const c=()=>{n&&r.length>0&&(o.push("<ul>"+r.map(p=>`<li>${p}</li>`).join("")+"</ul>"),r=[],n=!1)},u=()=>{i&&a.length>0&&(o.push("<ol>"+a.map(p=>`<li>${p}</li>`).join("")+"</ol>"),a=[],i=!1)},d=()=>{s&&l.length>0&&(o.push("<blockquote>"+l.map(p=>`<p>${p}</p>`).join("")+"</blockquote>"),l=[],s=!1)},f=()=>{c(),u(),d()};for(let p=0;p<e.length;p++){const g=e[p],b=g.trim();if(!b){f(),o.push("<p><br></p>");continue}const k=b.match(/^<h1\b[^>]*>(.*?)<\/h1>$/i)||b.match(/^#\s+(.+)$/)||b.match(/^h1:\s*(.+)$/i);if(k){f(),o.push(`<h1>${Ne(k[1])}</h1>`);continue}const C=b.match(/^<h[23]\b[^>]*>(.*?)<\/h[23]>$/i)||b.match(/^##\s+(.+)$/)||b.match(/^###\s+(.+)$/)||b.match(/^h[23]:\s*(.+)$/i);if(C){f(),o.push(`<h2>${Ne(C[1])}</h2>`);continue}const E=b.match(/^<blockquote\b[^>]*>(.*?)<\/blockquote>$/i)||b.match(/^>\s*(.+)$/)||b.match(/^[❝❞]\s*(.+?)[❝❞]?$/);if(E){c(),u(),s=!0,l.push(Ne(E[1]));continue}const I=b.match(/^(\d+)[\.\)]\s+(.*)$/);if(I){c(),d(),i=!0,a.push(Ne(I[2]));continue}const z=b.match(/^<li\b[^>]*>(.*?)<\/li>$/i)||b.match(/^[•✓✔➤➔★⭐◆❖]\s*(.*)$/)||b.match(/^[\-*–—]\s+(.*)$/);if(z){u(),d(),n=!0,r.push(Ne(z[1]));continue}f(),o.push(`<p>${Ne(g)}</p>`)}return f(),o.join("")}function Ne(t){if(!t)return"";let e=t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");return e=e.replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em style="font-style: italic;">$1</em></strong>'),e=e.replace(/___(.+?)___/g,'<strong><em style="font-style: italic;">$1</em></strong>'),e=e.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>"),e=e.replace(/__(.+?)__/g,"<strong>$1</strong>"),e=e.replace(/\*([^*\n]+?)\*/g,'<em style="font-style: italic;">$1</em>'),e=e.replace(/_([^_\n]+?)_/g,'<em style="font-style: italic;">$1</em>'),e=e.replace(/~~(.+?)~~/g,"<s>$1</s>"),e=e.replace(/`([^`\n]+?)`/g,"<code>$1</code>"),e=e.replace(/&lt;(\/?)strong&gt;/gi,"<$1strong>").replace(/&lt;(\/?)b&gt;/gi,"<$1strong>").replace(/&lt;(\/?)em&gt;/gi,"<$1em>").replace(/&lt;(\/?)i&gt;/gi,"<$1em>").replace(/&lt;(\/?)s&gt;/gi,"<$1s>").replace(/&lt;(\/?)del&gt;/gi,"<$1s>").replace(/&lt;(\/?)u&gt;/gi,"<$1u>").replace(/&lt;(\/?)code&gt;/gi,"<$1code>").replace(/&lt;br\s*\/?&gt;/gi,"<br>"),e}function Do(t,e){if(!t||!t.trim())return"";const o=/<(h[1-6]|blockquote|ol)[\s>]/i.test(t)||/data-lexical/i.test(t)||/[\u0980-\u09FF]/.test(t)||(e==null?void 0:e.mode)==="markdown";if(typeof DOMParser<"u")try{const i=new DOMParser().parseFromString(t,"text/html");if(i&&i.body){if(!o&&(e==null?void 0:e.mode)!=="markdown"){i.querySelectorAll('i, em, span[style*="italic"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=de(d,"sans-italic"))}),i.querySelectorAll('b, strong, span[style*="bold"], span[style*="700"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=de(d,"sans-bold"))}),i.querySelectorAll('s, strike, del, span[style*="line-through"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=de(d,"strikethrough"))}),i.querySelectorAll('u, ins, span[style*="underline"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=de(d,"underline"))}),i.querySelectorAll("li").forEach(u=>{const d=(u.textContent||"").trim();u.textContent="  • "+d+`
`}),i.querySelectorAll("br").forEach(u=>u.replaceWith(`
`)),i.querySelectorAll("p, div").forEach(u=>{u.appendChild(document.createTextNode(`
`))});const c=(i.body.textContent||"").trim();if(c.length>0)return c.replace(/\r\n/g,`
`).replace(/\r/g,`
`).replace(/\n{3,}/g,`

`).trim()}const a=c=>{if(c.nodeType===Node.TEXT_NODE)return c.textContent||"";if(c.nodeType!==Node.ELEMENT_NODE)return"";const u=c,d=u.tagName.toLowerCase();if(d==="br")return`
`;let f="";u.childNodes.forEach(C=>{f+=a(C)});const p=(u.getAttribute("style")||"").toLowerCase(),g=d==="strong"||d==="b"||p.includes("font-weight: bold")||p.includes("font-weight:bold")||p.includes("font-weight: 700")||p.includes("font-weight:700")||p.includes("font-weight: 800")||p.includes("font-weight: 900"),b=d==="em"||d==="i"||p.includes("font-style: italic")||p.includes("font-style:italic"),v=d==="s"||d==="strike"||d==="del"||p.includes("line-through"),k=d==="u"||d==="ins"||p.includes("underline");if(!f.trim())return f;let h=f;if(g){const C=h.trim();(!C.startsWith("**")||!C.endsWith("**"))&&(h=`**${C}**`)}if(b){const C=h.trim();(!C.startsWith("*")||!C.endsWith("*"))&&(h=`*${C}*`)}if(v){const C=h.trim();(!C.startsWith("~~")||!C.endsWith("~~"))&&(h=`~~${C}~~`)}return k&&(h=`<u>${h.trim()}</u>`),d==="code"&&(h=`\`${h.trim()}\``),h},s=[],l=c=>{if(c.nodeType===Node.TEXT_NODE){const f=(c.textContent||"").trim();f&&s.push(f);return}if(c.nodeType!==Node.ELEMENT_NODE)return;const u=c,d=u.tagName.toLowerCase();if(d==="h1"){const f=a(u).trim();f&&s.push(`# ${f}`);return}if(d==="h2"){const f=a(u).trim();f&&s.push(`## ${f}`);return}if(d==="h3"||d==="h4"||d==="h5"||d==="h6"){const f=a(u).trim();f&&s.push(`## ${f}`);return}if(d==="blockquote"){const f=a(u).trim();f&&f.split(`
`).forEach(p=>{const g=p.trim();g&&s.push(`> ${g}`)});return}if(d==="ul"){Array.from(u.querySelectorAll(":scope > li, li")).forEach(p=>{const g=a(p).trim();g&&s.push(`  • ${g}`)});return}if(d==="ol"){Array.from(u.querySelectorAll(":scope > li, li")).forEach((p,g)=>{const b=a(p).trim();b&&s.push(`  ${g+1}. ${b}`)});return}if(d==="p"||d==="div"){if(Array.from(u.children).some(g=>/^(h[1-6]|p|div|ul|ol|blockquote)$/i.test(g.tagName))){u.childNodes.forEach(g=>l(g));return}const p=a(u).trim();p?s.push(p):(u.querySelector("br")||u.innerHTML.includes("<br>"))&&s.push("");return}u.childNodes.forEach(f=>l(f))};if(i.body.childNodes.forEach(c=>l(c)),s.length>0)return s.join(`
`)}}catch{}let n=t;return n=n.replace(/<h1\b[^>]*>(.*?)<\/h1>/gi,(r,i)=>`# ${i.trim()}

`),n=n.replace(/<h2\b[^>]*>(.*?)<\/h2>/gi,(r,i)=>`## ${i.trim()}

`),n=n.replace(/<h3\b[^>]*>(.*?)<\/h3>/gi,(r,i)=>`## ${i.trim()}

`),n=n.replace(/<blockquote\b[^>]*>(.*?)<\/blockquote>/gi,(r,i)=>`> ${i.trim()}

`),n=n.replace(/<li\b[^>]*>(.*?)<\/li>/gi,(r,i)=>`  • ${i.trim()}
`),o?(n=n.replace(/<(b|strong)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`**${a.trim()}**`),n=n.replace(/<(i|em)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`*${a.trim()}*`)):(n=n.replace(/<(i|em)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>de(a,"sans-italic")),n=n.replace(/<(b|strong)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>de(a,"sans-bold"))),n=n.replace(/<(s|del|strike)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`~~${a.trim()}~~`),n=n.replace(/<(u|ins)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`<u>${a.trim()}</u>`),n=n.replace(/<br\s*\/?>/gi,`
`),n=n.replace(/<\/(p|div)>/gi,`
`),n=n.replace(/<[^>]+>/g,""),n.replace(/\r\n/g,`
`).replace(/\r/g,`
`).replace(/\n{3,}/g,`

`).trim()}const Uo=[{name:"Double Line (সমান লাইন)",value:"══════════════════════════════"},{name:"Thick Line (মোটা লাইন)",value:"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"},{name:"Thin Line (চিকন লাইন)",value:"──────────────────────────────"},{name:"Star Sparkle (তারকা বর্ডার)",value:"•┈┈┈••✦••┈┈┈••✦••┈┈┈••✦••┈┈┈•"},{name:"Flower Border (ফুলের বর্ডার)",value:"✿════════════════════════════✿"},{name:"Block Blocks (বক্স প্যাটার্ন)",value:"▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄"},{name:"Dashed Dots (ডট লাইন)",value:"┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈"},{name:"Double Arrow Star (স্টার অ্যারো)",value:"»»————-　★　————-««"}],Vt=[{id:"price-cut",name:"Price Cut (ডিসকাউন্ট মূল্য)",icon:"💰",content:"💰 Regular Price: ̶২̶,̶৫̶০̶০̶ ৳  ➔  Offer Price: {price}"},{id:"cod-delivery",name:"Cash on Delivery (ক্যাশ অন ডেলিভারি)",icon:"🚚",content:"🚚 সারা বাংলাদেশে ক্যাশ অন হোম ডেলিভারি (প্রোডাক্ট দেখে পেমেন্ট করার সুবিধা)!"},{id:"location",name:"Location (ঠিকানা / লোকেশন)",icon:"📍",content:"📍 Location: {location}"},{id:"contact-whatsapp",name:"Phone / WhatsApp (কল ও হোয়াটসঅ্যাপ)",icon:"📞",content:"📞 Call / WhatsApp: {contact_info}"},{id:"condition-fresh",name:"100% Fresh Condition (কন্ডিশন)",icon:"⚡",content:"⚡ Condition: ১০০% ফুল ফ্রেশ, কোনো স্ক্র্যাচ বা সমস্যা নেই।"},{id:"warranty",name:"Warranty / Replacement (ওয়ারেন্টি)",icon:"🎁",content:"🎁 ৭ দিনের রিপ্লেসমেন্ট এবং ১ বছরের ফ্রি সার্ভিস ওয়ারেন্টি!"},{id:"urgency-stock",name:"Limited Stock (সীমিত স্টক সতর্কতা)",icon:"🚨",content:"🚨 Limited Stock Available! অফার শেষ হওয়ার আগেই দ্রুত অর্ডার করুন!"},{id:"inbox-cta",name:"Inbox CTA (ইনবক্স আহ্বান)",icon:"💬",content:"👉 অর্ডার করতে অথবা যেকোনো তথ্যের জন্য এখনই ইনবক্স করুন!"},{id:"exchange-offer",name:"Exchange Offer (এক্সচেঞ্জ অফার)",icon:"🔄",content:"🔄 যেকোনো ব্যবহৃত ফোন/ডিভাইসের সাথে এক্সচেঞ্জ পসিবল (শর্ত প্রযোজ্য)।"}];function qo(t){if(!t||typeof t!="string")return t||"";const e=t.trim();if(e.length<30)return t;const o=e.length,n=Math.floor(o/2);for(let i=-15;i<=15;i++){const a=n+i;if(a>15&&a<o-15){const s=e.slice(0,a).trim(),l=e.slice(a).trim();if(s.length>=15&&s===l)return s}}const r=e.split(`
`).filter(i=>i.trim().length>0);if(r.length>=4){const i=Math.floor(r.length/2),a=r.slice(0,i).join(`
`).trim(),s=r.slice(i).join(`
`).trim();if(a.length>=25&&a===s)return a}return t}function Kt(t){try{const o=new URL(t.startsWith("http")?t:`https://${t}`).searchParams.get("q");return o?decodeURIComponent(o.replace(/\+/g," ")):""}catch{return""}}function Ro(){if(typeof window>"u")return!1;const t=window.location.href.toLowerCase();return(t.includes("facebook.com")||t.includes("fb.com"))&&t.includes("/search")}function lt(t){var l;if(!t)return!1;const e=t.tagName.toLowerCase(),o=t.getAttribute("role")||"",n=e==="button"||o==="button"||e==="a"||t.getAttribute("tabindex")!==null,r=(t.innerText||t.textContent||"").trim().toLowerCase(),i=(t.getAttribute("aria-label")||"").trim().toLowerCase(),a=(((l=t.querySelector("[aria-label]"))==null?void 0:l.getAttribute("aria-label"))||"").trim().toLowerCase(),s=`${r} | ${i} | ${a}`.toLowerCase();return s.includes("joined")||s.includes("view group")||s.includes("edit membership")||s.includes("যোগ দিয়েছেন")||s.includes("যুক্ত হয়েছেন")||s.includes("গ্রুপ দেখুন")||s.includes("requested")||s.includes("pending")||s.includes("cancel request")||s.includes("অনুরোধ পাঠানো")||s.includes("অনুরোধ করা হয়েছে")||s.includes("share")||s.includes("শেয়ার")||s.includes("message")||s.includes("মেসেজ")||s.includes("close")||s.includes("menu")||s.includes("search")||s.includes("notifications")?!1:!!(r==="join"||r==="join group"||r==="+ join"||r==="+ join group"||r==="request to join"||r==="answer questions"||r==="যোগ দিন"||r==="+ যোগ দিন"||r==="গ্রুপে যোগ দিন"||r==="যুক্ত হোন"||r==="+ যুক্ত হোন"||r==="গ্রুপে যুক্ত হোন"||r==="যোগ দেওয়ার অনুরোধ"||r==="যোগ দেয়ার অনুরোধ"||i==="join"||i==="join group"||i.includes("join group")||i.includes("request to join")||i.includes("যোগ দিন")||i.includes("যুক্ত হোন")||i.includes("অনুরোধ")||n&&(r.startsWith("join ")||r.endsWith(" join")||r.includes("join group")||r.includes("যোগ দিন")||r.includes("যুক্ত হোন")||r.includes("join")&&r.length<=16))}function ct(t){if(!t)return!1;const e=(t.innerText||t.textContent||"").trim().toLowerCase(),o=(t.getAttribute("aria-label")||"").trim().toLowerCase(),n=`${e} ${o}`.toLowerCase();return n.includes("joined")||n.includes("view group")||n.includes("edit membership")||n.includes("যোগ দিয়েছেন")||n.includes("যুক্ত হয়েছেন")||n.includes("গ্রুপ দেখুন")}function dt(t){if(!t)return!1;const e=(t.innerText||t.textContent||"").trim().toLowerCase(),o=(t.getAttribute("aria-label")||"").trim().toLowerCase(),n=`${e} ${o}`.toLowerCase();return n.includes("requested")||n.includes("pending")||n.includes("cancel request")||n.includes("অনুরোধ পাঠানো")||n.includes("অনুরোধ করা হয়েছে")}function Ee(t){if(!t||typeof t!="string"||t.includes("/permalink/")||t.includes("/posts/")||t.includes("/photos/")||t.includes("/videos/")||t.includes("/user/")||t.includes("comment_id=")||t.includes("notif_id="))return null;const e=t.match(/(?:facebook\.com|fb\.com)?\/groups\/([^/?#]+)/i);if(!e||!e[1])return null;try{const o=decodeURIComponent(e[1]).trim().toLowerCase();return!o||vt.has(o)?null:o}catch{const o=e[1].trim().toLowerCase();return!o||vt.has(o)?null:o}}function Pt(t,e,o){let n="";const r=t.querySelector('span[dir="auto"], strong, h1, h2, h3, h4');if(r&&r.textContent&&r.textContent.trim().length>=2&&(n=r.textContent.trim()),!n){const a=(t.getAttribute("aria-label")||"").trim();a&&a.length>=2&&!a.toLowerCase().includes("view group")&&!a.toLowerCase().includes("গ্রুপ দেখুন")&&(n=a)}if(!n&&t.textContent&&(n=t.textContent.trim()),!n||n.length<2){const a=e.querySelector('h1, h2, h3, h4, [role="heading"], strong');n=((a==null?void 0:a.textContent)||"").trim()}n=n.split(`
`)[0].trim(),n=n.replace(/^(?:Profile photo of|Profile picture of|Photo of|Cover photo of|প্রোফাইল ছবি|কভার ছবি)\s*/i,"");const i=n.toLowerCase();return(i==="join"||i==="যোগ দিন"||i==="view group"||i==="গ্রুপ দেখুন"||i==="visit"||i==="joined")&&(n=""),(!n||n.length<2)&&(n=o.split(/[-_.]+/).map(a=>a.charAt(0).toUpperCase()+a.slice(1)).join(" ")),n}function It(t){const e=(t.innerText||t.textContent||"").toLowerCase();return e.includes("public")||e.includes("পাবলিক")?"PUBLIC":e.includes("private")||e.includes("প্রাইভেট")?"PRIVATE":"UNKNOWN"}function _t(t){const e=(t.innerText||"").split(`
`).map(o=>o.trim()).filter(Boolean);for(const o of e){const n=o.toLowerCase();if((n.includes("member")||n.includes("সদস্য")||n.includes("post")||n.includes("পোস্ট"))&&(n.includes("public")||n.includes("private")||n.includes("পাবলিক")||n.includes("প্রাইভেট")||/\d/.test(o)))return o}return""}function Oe(){if(typeof document>"u")return[];const t=[],e=new Set,o=Array.from(document.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"], [aria-label*="Join" i], [aria-label*="যোগ" i], [aria-label*="যুক্ত" i]'));for(const i of o){if(!lt(i))continue;let a=i.parentElement,s=null,l=null;for(let g=0;g<25&&a&&a!==document.body;g++){const b=Array.from(a.querySelectorAll('a[href*="/groups/"]')).filter(v=>{const k=v.href||v.getAttribute("href")||"";return!!Ee(k)});if(b.length>0){const v=new Set(b.map(k=>Ee(k.href||k.getAttribute("href")||"")).filter(Boolean));if(v.size===1)s=b[0],l=a;else if(v.size>1)break}a=a.parentElement}if(!s)continue;const c=Ee(s.href||s.getAttribute("href")||"");if(!c||e.has(c))continue;e.add(c);const u=l||i.closest('div[role="feed"] > div')||i.parentElement||i,d=Pt(s,u,c),f=It(u),p=_t(u);t.push({cardElement:u,item:{id:c,groupId:c,name:d,url:`https://www.facebook.com/groups/${encodeURIComponent(c)}/`,privacy:f,membersText:p||void 0,status:"READY_TO_JOIN"},joinButton:i})}const n=Array.from(document.querySelectorAll('a[href*="/groups/"]'));for(const i of n){const a=Ee(i.href||i.getAttribute("href")||"");if(!a||e.has(a))continue;let s=i.parentElement,l=null,c=null,u="READY_TO_JOIN";for(let g=0;g<25&&s&&s!==document.body;g++){const b=Array.from(s.querySelectorAll('a[href*="/groups/"]')).filter(h=>{const C=h.href||h.getAttribute("href")||"";return!!Ee(C)});if(new Set(b.map(h=>Ee(h.href||h.getAttribute("href")||"")).filter(Boolean)).size>1)break;l=s;const k=Array.from(s.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"], [aria-label]'));for(const h of k){if(ct(h)){u="ALREADY_JOINED",c=null;break}if(dt(h)){u="REQUESTED",c=null;break}if(lt(h)){u="READY_TO_JOIN",c=h;break}}if(c||u!=="READY_TO_JOIN")break;s=s.parentElement}if(l||(l=i.closest('div[role="feed"] > div')||i.closest('div[role="article"]')||i.parentElement||i),u==="READY_TO_JOIN"&&!c&&l){const g=Array.from(l.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"]'));for(const b of g)if(!ct(b)&&!dt(b)){const v=(b.innerText||b.textContent||b.getAttribute("aria-label")||"").trim().toLowerCase();if(v&&!v.includes("more")&&!v.includes("menu")&&!v.includes("share")&&!v.includes("close")){c=b;break}}}e.add(a);const d=Pt(i,l,a),f=It(l),p=_t(l);t.push({cardElement:l,item:{id:a,groupId:a,name:d,url:`https://www.facebook.com/groups/${encodeURIComponent(a)}/`,privacy:f,membersText:p||void 0,status:u},joinButton:c})}const r=Array.from(document.querySelectorAll('div[role="feed"] > div, div[role="main"] div[role="article"], div[data-pagelet*="GroupSearchResult"], div[data-sigil*="result"], div[data-mcomponent="MContainer"]'));for(const i of r){const a=Array.from(i.querySelectorAll('a[href*="/groups/"]')).filter(v=>!!Ee(v.href||v.getAttribute("href")||""));if(a.length===0)continue;const s=Array.from(new Set(a.map(v=>Ee(v.href||v.getAttribute("href")||"")).filter(Boolean)));if(s.length!==1)continue;const l=s[0];if(e.has(l))continue;e.add(l);const c=a[0],u=Pt(c,i,l),d=It(i),f=_t(i);let p=null,g="READY_TO_JOIN";const b=Array.from(i.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"]'));for(const v of b){if(ct(v)){g="ALREADY_JOINED";break}if(dt(v)){g="REQUESTED";break}if(lt(v)){g="READY_TO_JOIN",p=v;break}}t.push({cardElement:i,item:{id:l,groupId:l,name:u,url:`https://www.facebook.com/groups/${encodeURIComponent(l)}/`,privacy:d,membersText:f||void 0,status:g},joinButton:p})}return t}function Ve(t){if(!t)return;try{t.scrollIntoView({behavior:"auto",block:"center"})}catch{}t.focus();const e=t.closest('div[role="button"], button, a[role="button"]')||t;e.focus();const o={bubbles:!0,cancelable:!0,view:window};try{e.dispatchEvent(new TouchEvent("touchstart",{bubbles:!0,cancelable:!0})),e.dispatchEvent(new TouchEvent("touchend",{bubbles:!0,cancelable:!0}))}catch{}if(e.dispatchEvent(new PointerEvent("pointerdown",o)),e.dispatchEvent(new MouseEvent("mousedown",o)),e.dispatchEvent(new PointerEvent("pointerup",o)),e.dispatchEvent(new MouseEvent("mouseup",o)),e.click(),e!==t)try{t.dispatchEvent(new MouseEvent("click",o)),t.click()}catch{}}async function jo(t){let e=document.querySelector('div[role="dialog"]');if((!e||e.offsetParent===null&&e.getBoundingClientRect().height<=50)&&(await new Promise(s=>setTimeout(s,30)),e=document.querySelector('div[role="dialog"]')),!e||e.offsetParent===null&&e.getBoundingClientRect().height<=50)return!1;console.log("[AGP:AutoJoiner] Membership questions modal detected. Fast auto-answering...");const o=Array.from(e.querySelectorAll('input[type="checkbox"], div[role="checkbox"]'));for(const s of o)(s instanceof HTMLInputElement?s.checked:s.getAttribute("aria-checked")==="true")||Ve(s);const n=Array.from(e.querySelectorAll('input[type="radio"], div[role="radio"]'));n.length>0&&(n.some(l=>l instanceof HTMLInputElement?l.checked:l.getAttribute("aria-checked")==="true")||Ve(n[0]));const r=Array.from(e.querySelectorAll('textarea, input[type="text"]'));for(const s of r)(!s.value||s.value.trim()==="")&&(s.focus(),s.value=t||"Yes, I agree to the group rules and guidelines.",s.dispatchEvent(new Event("input",{bubbles:!0})),s.dispatchEvent(new Event("change",{bubbles:!0})));const i=Array.from(e.querySelectorAll('button, div[role="button"], input[type="submit"]'));for(const s of i){const l=(s.innerText||s.textContent||s.getAttribute("aria-label")||"").trim().toLowerCase();if(l==="submit"||l==="জমা দিন"||l==="send"||l==="confirm"||l==="next"||l==="পরবর্তী"||l==="done"||l==="অনুরোধ পাঠান"||l.includes("submit")||l.includes("জমা")){Ve(s),await new Promise(c=>setTimeout(c,15));break}}const a=document.querySelector('div[role="dialog"]');if(a){const s=Array.from(a.querySelectorAll('button, div[role="button"]'));for(const l of s){const c=(l.innerText||l.textContent||l.getAttribute("aria-label")||"").trim().toLowerCase();if(c==="submit"||c==="জমা দিন"||c==="done"||c.includes("submit")){Ve(l),await new Promise(u=>setTimeout(u,15));break}}}return!0}const Te=class Te{constructor(){Ae(this,"state",{...qt});Ae(this,"config",{searchUrl:"",delaySec:0,maxGroups:0,autoAnswerQuestions:!0,defaultAnswer:"Yes, I agree to the group rules and guidelines.",saveToGroups:!0});Ae(this,"isRunning",!1);Ae(this,"isPaused",!1);Ae(this,"shouldStop",!1);Ae(this,"onProgressCallbacks",[])}static getInstance(){return Te.instance||(Te.instance=new Te),Te.instance}subscribe(e){this.onProgressCallbacks.push(e)}getState(){return{...this.state}}broadcastState(){var e;for(const o of this.onProgressCallbacks)try{o(this.state)}catch{}try{typeof chrome<"u"&&((e=chrome.runtime)!=null&&e.sendMessage)&&chrome.runtime.sendMessage({type:"AUTO_JOIN_PROGRESS",payload:this.state})}catch{}}pause(){this.isRunning&&!this.isPaused&&(this.isPaused=!0,this.state.status="PAUSED",this.state.message="Auto-Join paused by user.",this.broadcastState())}resume(){this.isRunning&&this.isPaused&&(this.isPaused=!1,this.state.status="JOINING",this.state.message="Resuming group auto-joining...",this.broadcastState())}stop(){this.shouldStop=!0,this.isRunning=!1,this.isPaused=!1,this.state.status="STOPPED",this.state.message="Auto-Join stopped by user.",this.broadcastState()}async start(e){if(this.isRunning)return console.warn("[AGP:AutoJoiner] Already running."),this.state;this.config={...this.config,...e,delaySec:typeof e.delaySec=="number"?e.delaySec:0},this.isRunning=!0,this.isPaused=!1,this.shouldStop=!1;const o=Kt(window.location.href);this.state={...qt,status:"SEARCHING",searchUrl:window.location.href,query:o,message:`Scanning Facebook group search results for "${o}"...`,startedAt:Date.now()},this.broadcastState();try{let n=0;const r=new Set;for(;!this.shouldStop;){for(;this.isPaused&&!this.shouldStop;)await new Promise(s=>setTimeout(s,500));if(this.shouldStop)break;const i=Oe();if(this.state.groups=i.map(s=>s.item),this.state.totalFound=i.length,this.state.alreadyJoinedCount=i.filter(s=>s.item.status==="ALREADY_JOINED").length,this.state.requestedCount=i.filter(s=>s.item.status==="REQUESTED").length,this.state.joinedCount=i.filter(s=>s.item.status==="JOINED").length,this.config.saveToGroups)for(const s of i)s.item.status==="ALREADY_JOINED"&&!r.has(s.item.groupId)&&(r.add(s.item.groupId),await this.saveGroupToDatabase(s.item));const a=i.find(s=>s.item.status==="READY_TO_JOIN"&&!r.has(s.item.groupId));if(a){n=0;const{cardElement:s,item:l}=a;let c=a.joinButton;if(!c&&s){const u=Array.from(s.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"]'));for(const d of u)if(lt(d)){c=d;break}if(!c){for(const d of u)if(!ct(d)&&!dt(d)){const f=(d.innerText||d.textContent||d.getAttribute("aria-label")||"").toLowerCase();if(!f.includes("more")&&!f.includes("menu")&&!f.includes("share")&&!f.includes("close")){c=d;break}}}}if(r.add(l.groupId),this.config.maxGroups>0&&this.state.joinedCount+this.state.requestedCount>=this.config.maxGroups){this.state.message=`Reached target limit of ${this.config.maxGroups} groups.`;break}if(c){this.state.status="JOINING",this.state.currentGroupName=l.name,l.status="JOINING",this.state.message=`Joining: "${l.name}"...`,this.broadcastState();try{s.scrollIntoView({behavior:"auto",block:"nearest"}),s.style.outline="3px solid #10b981",s.style.boxShadow="0 0 15px rgba(16, 185, 129, 0.45)",s.style.borderRadius="8px"}catch{}try{console.log(`[AGP:AutoJoiner] Triggering instant click on Join button for: "${l.name}"`),Ve(c),this.config.autoAnswerQuestions&&await jo(this.config.defaultAnswer),l.status="JOINED",l.joinedAt=Date.now(),this.state.joinedCount++,this.config.saveToGroups&&await this.saveGroupToDatabase(l),this.state.message=`Joined "${l.name}" (${l.status})`,this.broadcastState()}catch(d){console.error("[AGP:AutoJoiner] Join error on",l.name,d),l.status="FAILED",l.error=String(d),this.state.failedCount++,this.broadcastState()}finally{try{s.style.outline="2px solid rgba(16, 185, 129, 0.35)",s.style.boxShadow="none"}catch{}}const u=typeof this.config.delaySec=="number"?this.config.delaySec:0;if(u<=0)this.state.countdownSec=0,await new Promise(d=>setTimeout(d,30));else{for(let d=u;d>0&&!this.shouldStop;d--){for(;this.isPaused&&!this.shouldStop;)await new Promise(f=>setTimeout(f,200));if(this.shouldStop)break;this.state.countdownSec=d,this.state.message=`Waiting ${d}s before next group...`,this.broadcastState(),await new Promise(f=>setTimeout(f,1e3))}this.state.countdownSec=0}}}else{this.state.message="Loading more Facebook groups on this page...",this.broadcastState();const s=document.body.scrollHeight;if(window.scrollBy({top:1800,behavior:"auto"}),window.dispatchEvent(new Event("scroll",{bubbles:!0})),await new Promise(u=>setTimeout(u,120)),!Oe().some(u=>u.item.status==="READY_TO_JOIN"&&!r.has(u.item.groupId))&&document.body.scrollHeight===s){if(n++,n>=3)break}else n=0}}this.shouldStop||(this.state.status="COMPLETED",this.state.message=`Auto-join complete! Joined ${this.state.joinedCount} groups, requested ${this.state.requestedCount} groups.`)}catch(n){console.error("[AGP:AutoJoiner] Execution error:",n),this.state.status="ERROR",this.state.message=`Error: ${(n==null?void 0:n.message)||String(n)}`}finally{this.isRunning=!1,this.isPaused=!1,this.state.finishedAt=Date.now(),this.broadcastState()}return this.state}async saveGroupToDatabase(e){var o;try{const n=await Ct();if(!n.some(i=>i.groupId&&i.groupId.toLowerCase()===e.groupId.toLowerCase()||i.url&&i.url.toLowerCase().includes(e.groupId.toLowerCase()))){const i={id:xt(),name:e.name,url:e.url,groupId:e.groupId,privacy:e.privacy,category:this.config.selectedCategory||"Auto Joined",enabled:!0,selected:!1,status:"READY",postCount:0,verified:!0,source:"facebook-ui",createdAt:Date.now(),updatedAt:Date.now()};await Et([...n,i]),console.log(`[AGP:AutoJoiner] Saved "${e.name}" (${e.groupId}) to My Facebook Groups database.`);try{typeof chrome<"u"&&((o=chrome.runtime)!=null&&o.sendMessage)&&chrome.runtime.sendMessage({type:"AUTO_JOIN_SAVE_GROUPS",payload:{group:i}})}catch{}}}catch(n){console.warn("[AGP:AutoJoiner] Save to database error:",n)}}};Ae(Te,"instance");let te=Te,J=null,m=null,S="",W=[],Ke=!1,Ye=!1,Qe="POST_AND_JOIN",oe=0,me=0,Xe=!1,Lt=!1,Yt=!1,w={isRunning:!1,isPaused:!1,status:"IDLE",message:"Ready to auto-join and post to Facebook groups from this search page.",total:0,completed:0,skipped:0,failed:0,currentGroupName:""},ue=null;function ut(t){return!t||typeof t!="string"?!1:t.startsWith("data:video")||t.includes("video/")||t.startsWith("blob:")||/\.(mp4|mov|webm|m4v|mkv|avi)($|\?)/i.test(t)}function Qt(t){return new Promise(e=>{if(t.type.startsWith("video/")||/\.(mp4|mov|webm|m4v|mkv|avi|3gp|flv)$/i.test(t.name)){const r=new FileReader;r.onload=i=>{var s;let a=((s=i.target)==null?void 0:s.result)||"";if(a&&(a.startsWith("data:application/octet-stream")||a.startsWith("data:;base64"))){let l="video/mp4";/\.webm$/i.test(t.name)?l="video/webm":/\.mov$/i.test(t.name)?l="video/quicktime":/\.mkv$/i.test(t.name)&&(l="video/x-matroska"),a=a.replace(/^data:[^;]*;base64/,`data:${l};base64`)}e(a)},r.onerror=()=>e(""),r.readAsDataURL(t);return}const n=new FileReader;n.onload=r=>{var s;const i=((s=r.target)==null?void 0:s.result)||"";if(!i)return e("");const a=new Image;a.onload=()=>{let l=a.width,c=a.height;const u=1280;(l>u||c>u)&&(l>c?(c=Math.round(c*u/l),l=u):(l=Math.round(l*u/c),c=u));const d=document.createElement("canvas");d.width=l,d.height=c;const f=d.getContext("2d");f?(f.drawImage(a,0,0,l,c),e(d.toDataURL("image/jpeg",.82))):e(i)},a.onerror=()=>e(i),a.src=i},n.onerror=()=>e(""),n.readAsDataURL(t)})}async function Q(){var t;try{typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)&&await chrome.storage.local.set({agp_search_poster_caption:S,agp_search_poster_photos:W,agp_search_poster_delay:me,agp_search_poster_target:oe})}catch(e){console.warn("[AGP:SearchPoster] Failed to save draft to storage:",e)}}async function zo(){var t;if(!Yt){Yt=!0;try{if(typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)){const e=await chrome.storage.local.get(["agp_search_poster_caption","agp_search_poster_photos","agp_search_poster_delay","agp_search_poster_target"]);typeof(e==null?void 0:e.agp_search_poster_caption)=="string"&&(S=e.agp_search_poster_caption),Array.isArray(e==null?void 0:e.agp_search_poster_photos)&&(W=e.agp_search_poster_photos),typeof(e==null?void 0:e.agp_search_poster_delay)=="number"?me=e.agp_search_poster_delay:me=0,typeof(e==null?void 0:e.agp_search_poster_target)=="number"&&(oe=e.agp_search_poster_target)}}catch(e){console.warn("[AGP:SearchPoster] Failed to load draft from storage:",e)}}}function re(t){if(!m)return;const e=m.getElementById("agp-dock-toast");e&&e.remove();const o=document.createElement("div");o.id="agp-dock-toast",o.textContent=t,o.style.cssText=`
    position: absolute;
    top: 14px;
    left: 50%;
    transform: translateX(-50%);
    background: #19191b;
    border: 1px solid rgba(237, 237, 237, 0.14);
    color: #ededed;
    font-size: 11px;
    font-weight: 500;
    padding: 6px 12px;
    border-radius: 8px;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
    z-index: 1000;
    pointer-events: none;
    animation: fadeInOut 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  `,m.appendChild(o),setTimeout(()=>o.remove(),2200)}function ve(t){if(!t||!t.trim())return'<span style="color: #85858b;">No caption written yet. Use the toolbar above to format your post or paste listing copy.</span>';const e=i=>i.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),o=i=>{let a=e(i);return a=a.replace(/\*\*(.+?)\*\*/g,'<strong style="font-weight: 600; color: #ededed;">$1</strong>'),a=a.replace(/\*([^*\n]+?)\*/g,'<em style="font-style: italic; color: #ededed;">$1</em>'),a=a.replace(/~~(.+?)~~/g,'<s style="color: #85858b;">$1</s>'),a=a.replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g,'<u style="text-decoration: underline;">$1</u>'),a=a.replace(/`([^`\n]+?)`/g,'<code style="background: rgba(237,237,237,0.08); padding: 1px 4px; border-radius: 3px; font-family: ui-monospace, monospace;">$1</code>'),a},n=t.split(`
`),r=[];for(let i=0;i<n.length;i++){const a=n[i],s=a.trim();if(!s){r.push('<div style="height: 8px;"></div>');continue}if(s.startsWith("# ")){r.push(`<h1 style="font-size: 14px; font-weight: 600; color: #ededed; margin: 4px 0 2px 0; line-height: 1.35;">${o(s.replace(/^#\s*/,""))}</h1>`);continue}if(s.startsWith("## ")||s.startsWith("### ")){r.push(`<h2 style="font-size: 12.5px; font-weight: 600; color: #ededed; margin: 3px 0 2px 0; line-height: 1.35;">${o(s.replace(/^#{2,3}\s*/,""))}</h2>`);continue}if(s.startsWith("> ")||s.startsWith("❝")){const l=s.replace(/^>\s*/,"").replace(/^[❝❞]\s*/,"");r.push(`<blockquote style="border-left: 2px solid #3b82f6; background: rgba(59, 130, 246, 0.08); padding: 4px 8px; margin: 4px 0; border-radius: 0 4px 4px 0; font-size: 11px; color: #a1a1a6;">${o(l)}</blockquote>`);continue}if(/^[•✓✔➤➔★⭐◆❖]/.test(s)||/^[\-*–—]\s+/.test(s)){const l=s.match(/^([•✓✔➤➔★⭐◆❖\-*–—]+)\s*(.*)$/),c=l?l[1]:"•",u=l?l[2]:s;r.push(`<div style="display: flex; align-items: flex-start; gap: 6px; padding-left: 4px; font-size: 11.5px; line-height: 1.45; color: #ededed;"><span style="color: #60a5fa; font-weight: 600; flex-shrink: 0;">${e(c)}</span><span>${o(u)}</span></div>`);continue}if(/^(\d+)[\.\)]\s+/.test(s)){const l=s.match(/^(\d+)[\.\)]\s+(.*)$/),c=l?l[1]:"1",u=l?l[2]:s;r.push(`<div style="display: flex; align-items: flex-start; gap: 6px; padding-left: 4px; font-size: 11.5px; line-height: 1.45; color: #ededed;"><span style="color: #a1a1a6; font-weight: 600; flex-shrink: 0; font-variant-numeric: tabular-nums;">${e(c)}.</span><span>${o(u)}</span></div>`);continue}r.push(`<div style="font-size: 11.5px; line-height: 1.45; color: #ededed;">${o(a)}</div>`)}return r.join("")}async function Tt(t){if(typeof document>"u")return;await zo();const e=te.getInstance(),o=e.getState();if(!J){J=document.createElement("div"),J.id="agp-auto-joiner-root";const n=window.innerWidth<=640;J.style.cssText=`
      position: fixed;
      bottom: ${n?"10px":"24px"};
      right: ${n?"10px":"24px"};
      ${n?"left: 10px; max-width: calc(100vw - 20px);":""}
      z-index: 2147483646;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    `,m=J.attachShadow({mode:"open"}),document.body.appendChild(J),e.subscribe(r=>{B(r,t)}),Wo(t)}B(o,t),Jo(t)}let Xt=null,Zt=-1,pt=null;function Fo(t){if(!m)return;const e=t.length,o=m.getElementById("btn-toggle-groups");if(o){const s=o.querySelector("strong");s&&(s.textContent=`${e} Groups`)}const n=m.querySelector('#agp-select-target option[value="0"]');n&&(n.textContent=`All Found (${e})`);const r=m.getElementById("btn-start-campaign");if(r&&!w.isRunning){const s=oe>0?oe:e;r.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Start join and post (${s})</span>`}const i=m.querySelector(".groups-list-box");i&&(t.length>0?i.innerHTML=t.map(s=>`
        <div class="group-row">
          <span style="max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${s.item.name}">
            ${s.item.name}
          </span>
          <span class="group-badge" style="background: ${s.item.privacy==="PUBLIC"?"rgba(16, 185, 129, 0.2)":"rgba(245, 158, 11, 0.2)"}; color: ${s.item.privacy==="PUBLIC"?"#34d399":"#fbbf24"};">
            ${s.item.privacy}
          </span>
        </div>
      `).join(""):i.innerHTML='<div style="text-align: center; color: #64748b; font-size: 11px; padding: 10px;">Scrolling page to detect group cards...</div>');const a=m.querySelector(".stats-grid .stat-item:first-child .stat-num");a&&(a.textContent=String(e))}function Jo(t){if(Xt)return;const e=()=>{var r;if(w.isRunning)return;const n=Oe();if(n.length!==Zt&&(Zt=n.length,Fo(n),!(((r=m==null?void 0:m.activeElement)==null?void 0:r.id)==="agp-caption-input")&&!Xe)){const a=te.getInstance();B(a.getState(),t)}};Xt=setInterval(e,1200),setTimeout(e,300),setTimeout(e,800),setTimeout(e,1600),setTimeout(e,3e3);let o=null;window.addEventListener("scroll",()=>{o&&clearTimeout(o),o=setTimeout(e,300)},{passive:!0}),typeof MutationObserver<"u"&&document.body&&(pt&&pt.disconnect(),pt=new MutationObserver(()=>{o&&clearTimeout(o),o=setTimeout(e,450)}),pt.observe(document.body,{childList:!0,subtree:!0}))}function Wo(t){var e;try{typeof chrome<"u"&&((e=chrome.runtime)!=null&&e.sendMessage)&&chrome.runtime.sendMessage({type:"GET_QUEUE_STATE"},o=>{var i,a;const n=(o==null?void 0:o.state)||((i=o==null?void 0:o.payload)==null?void 0:i.state),r=(o==null?void 0:o.stats)||((a=o==null?void 0:o.payload)==null?void 0:a.stats);if(o!=null&&o.success&&(n!=null&&n.isRunning)){w.isRunning=!0,w.isPaused=!!n.isPaused,w.status=n.isPaused?"PAUSED":"RUNNING",w.total=(r==null?void 0:r.total)||0,w.completed=(r==null?void 0:r.completed)||0,w.failed=(r==null?void 0:r.failed)||0,w.skipped=(r==null?void 0:r.skipped)||0,w.currentGroupName=n.expectedGroupName||"Facebook Group",w.message=`Auto-posting in progress (${w.completed}/${w.total} done)...`,eo();const s=te.getInstance();B(s.getState(),t)}})}catch{}}function eo(){ue&&clearInterval(ue),ue=setInterval(()=>{var t;try{typeof chrome<"u"&&((t=chrome.runtime)!=null&&t.sendMessage)&&chrome.runtime.sendMessage({type:"GET_QUEUE_STATE"},e=>{var i,a;if(chrome.runtime.lastError||!(e!=null&&e.success))return;const o=(e==null?void 0:e.state)||((i=e==null?void 0:e.payload)==null?void 0:i.state),n=(e==null?void 0:e.stats)||((a=e==null?void 0:e.payload)==null?void 0:a.stats);if(!o||!n)return;o.isRunning?(w.isRunning=!0,w.isPaused=!!o.isPaused,w.status=o.isPaused?"PAUSED":"RUNNING",w.total=n.total||0,w.completed=n.completed||0,w.failed=n.failed||0,w.skipped=n.skipped||0,w.currentGroupName=o.expectedGroupName||"",w.message=w.isPaused?"Campaign paused by user.":`🚀 Posting to: "${w.currentGroupName||"Group"}" (${w.completed}/${w.total} done)...`):w.isRunning&&(w.isRunning=!1,w.isPaused=!1,w.status="COMPLETED",w.completed=n.completed||w.completed,w.total=n.total||w.total,w.message=`🎉 Campaign Finished! Successfully posted to ${w.completed} groups.`,clearInterval(ue),ue=null);const r=te.getInstance();B(r.getState())})}catch{ue&&(clearInterval(ue),ue=null)}},1e3)}function B(t,e){if(!m)return;const o=Kt(window.location.href),n=Oe(),r=n.length||t.totalFound,i=W.filter(g=>!ut(g)).length,a=W.filter(g=>ut(g)).length;let s="0 Media";i>0&&a>0?s=`${i} Photos + ${a} Video${a>1?"s":""}`:a>0?s=`${a} Video${a>1?"s":""}`:i>0&&(s=`${i} Photo${i>1?"s":""}`);const l=t.status==="SEARCHING"||t.status==="JOINING",c=w.isRunning&&!w.isPaused,u=w.isPaused,d=l||c,f=c?"#4cc38a":u?"#e5a044":t.status==="JOINING"?"#4cc38a":t.status==="SEARCHING"?"#60a5fa":t.status==="PAUSED"?"#e5a044":w.status==="COMPLETED"?"#4cc38a":"#60a5fa";if(Lt){J&&(J.style.left="auto",J.style.width="auto",J.style.right=window.innerWidth<=640?"12px":"24px",J.style.bottom=window.innerWidth<=640?"12px":"24px");const g=w.isRunning?`Posting ${w.completed}/${w.total}`:l?`Joining ${t.joinedCount}`:`Group assistant · ${r}`;m.innerHTML=`
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        .mini-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #19191b;
          border: 1px solid rgba(237, 237, 237, 0.14);
          border-radius: 9999px;
          padding: 8px 14px;
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
          color: #ededed;
          cursor: pointer;
          font-variant-numeric: tabular-nums;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .mini-badge:hover {
          background: #232325;
          border-color: rgba(237, 237, 237, 0.24);
        }
        .dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: ${f};
          ${d?"animation: statusFade 1.8s ease-in-out infinite;":""}
        }
        @keyframes statusFade {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
      </style>
      <div id="agp-dock-expand" class="mini-badge">
        <div class="dot"></div>
        <span style="font-size: 12px; font-weight: 600; letter-spacing: -0.01em;">${g}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#85858b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
      </div>
    `;const b=m.getElementById("agp-dock-expand");b&&(b.onclick=()=>{Lt=!1,B(t,e)});return}if(J){const g=window.innerWidth<=640;J.style.left=g?"8px":"auto",J.style.right=g?"8px":"24px",J.style.bottom=g?"8px":"24px",J.style.width=g?"calc(100vw - 16px)":"auto"}const p=w.total>0?Math.min(100,Math.round(w.completed/w.total*100)):0;m.innerHTML=`
    <style>
      * { box-sizing: border-box; margin: 0; padding: 0; }
      
      .dock-card {
        width: 408px;
        max-width: calc(100vw - 32px);
        max-height: calc(100vh - 40px);
        overflow-y: auto;
        background: #141415;
        border: 1px solid rgba(237, 237, 237, 0.14);
        border-radius: 14px;
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
        color: #ededed;
        padding: 16px;
        font-variant-numeric: tabular-nums;
        transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      @media (max-width: 640px) {
        .dock-card {
          width: 100% !important;
          max-width: 100% !important;
          max-height: 80dvh !important;
          border-radius: 12px !important;
          padding: 12px !important;
        }
        .header {
          padding-bottom: 8px !important;
          margin-bottom: 8px !important;
        }
        .tb-btn {
          padding: 4px 6px !important;
          font-size: 11px !important;
        }
        .tb-select {
          max-width: 110px !important;
          font-size: 11px !important;
        }
      }
      .dock-card::-webkit-scrollbar {
        width: 6px;
      }
      .dock-card::-webkit-scrollbar-track {
        background: transparent;
      }
      .dock-card::-webkit-scrollbar-thumb {
        background: rgba(237, 237, 237, 0.14);
        border-radius: 3px;
      }
      .dock-card:hover {
        border-color: rgba(237, 237, 237, 0.2);
      }
      
      /* Header */
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        padding-bottom: 12px;
        border-bottom: 1px solid rgba(237, 237, 237, 0.08);
      }
      .title-group {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .badge-icon {
        width: 28px;
        height: 28px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .title {
        font-size: 13px;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: #ededed;
      }
      .subtitle {
        font-size: 11px;
        color: #85858b;
        max-width: 190px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .status-pill {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 8px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 500;
        background: #232325;
        color: ${f};
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: ${f};
        ${d?"animation: statusFade 1.8s ease-in-out infinite;":""}
      }
      @keyframes statusFade {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      .icon-btn {
        background: transparent;
        border: none;
        color: #85858b;
        cursor: pointer;
        font-size: 13px;
        width: 24px;
        height: 24px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .icon-btn:hover {
        color: #ededed;
        background: #232325;
      }

      /* Tabs */
      .tabs-nav {
        display: flex;
        background: #0f0f10;
        border-radius: 8px;
        padding: 3px;
        gap: 4px;
        margin-bottom: 12px;
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .tab-btn {
        flex: 1;
        height: 30px;
        padding: 0 10px;
        border: none;
        border-radius: 6px;
        background: transparent;
        color: #a1a1a6;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tab-btn.active {
        background: #232325;
        color: #ededed;
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .tab-btn:hover:not(.active) {
        color: #ededed;
      }

      /* Form Elements */
      .form-section {
        margin-bottom: 12px;
      }
      .label-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 6px;
      }
      .form-label {
        font-size: 11px;
        font-weight: 500;
        color: #a1a1a6;
        display: flex;
        align-items: center;
        gap: 5px;
      }
      .action-link {
        font-size: 11px;
        color: #60a5fa;
        background: transparent;
        border: none;
        cursor: pointer;
        font-weight: 500;
        padding: 1px 4px;
      }
      .action-link:hover {
        color: #93c5fd;
        text-decoration: underline;
      }

      /* Design Toolbar */
      .design-toolbar {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.1);
        border-bottom: none;
        border-radius: 8px 8px 0 0;
        padding: 6px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .toolbar-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px;
      }
      .tb-btn {
        background: #232325;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 5px;
        color: #ededed;
        font-size: 11px;
        font-weight: 500;
        padding: 3px 7px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        user-select: none;
      }
      .tb-btn:hover {
        background: #2c2c2f;
        border-color: rgba(237, 237, 237, 0.18);
      }
      .tb-btn.active {
        background: #2563eb;
        border-color: #2563eb;
        color: #ffffff;
      }
      .tb-btn-auto {
        background: rgba(59, 130, 246, 0.12);
        border-color: rgba(59, 130, 246, 0.3);
        color: #60a5fa;
      }
      .tb-btn-auto:hover {
        background: rgba(59, 130, 246, 0.22);
        border-color: rgba(59, 130, 246, 0.45);
        color: #ededed;
      }
      .tb-select {
        background: #141415;
        border: 1px solid rgba(237, 237, 237, 0.12);
        border-radius: 5px;
        color: #ededed;
        font-size: 10.5px;
        font-weight: 500;
        padding: 3px 6px;
        outline: none;
        cursor: pointer;
      }
      .tb-select:focus {
        border-color: #3b82f6;
      }
      .tb-select-sales {
        color: #ededed;
      }
      .fb-preview-card {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.1);
        border-radius: 10px;
        padding: 12px;
        margin-top: 8px;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -4px); }
        15% { opacity: 1; transform: translate(-50%, 0); }
        80% { opacity: 1; transform: translate(-50%, 0); }
        100% { opacity: 0; transform: translate(-50%, -4px); }
      }

      .caption-input {
        width: 100%;
        min-height: 76px;
        max-height: 140px;
        resize: vertical;
        background: #0f0f10;
        border: 1px solid rgba(237, 237, 237, 0.1);
        border-radius: 0 0 8px 8px;
        border-top: none;
        padding: 8px 10px;
        font-size: 12px;
        line-height: 1.5;
        color: #ededed;
        font-family: inherit;
        transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .caption-input:focus {
        outline: none;
        border-color: #3b82f6;
      }
      .caption-input::placeholder {
        color: #85858b;
      }
      .char-count {
        font-size: 10px;
        color: #85858b;
        text-align: right;
        margin-top: 3px;
        font-variant-numeric: tabular-nums;
      }

      /* Photos & Videos Preview Area */
      .photos-container {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
        margin-top: 6px;
        padding: 8px;
        border-radius: 8px;
        background: #19191b;
        border: 1px dashed rgba(237, 237, 237, 0.14);
        transition: border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .photos-container.drag-over {
        border-color: #3b82f6;
        background: rgba(59, 130, 246, 0.1);
      }
      .photo-thumb-wrapper {
        position: relative;
        width: 60px;
        height: 60px;
        border-radius: 8px;
        overflow: hidden;
        border: 1px solid rgba(237, 237, 237, 0.14);
        background: #0f0f10;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .photo-thumb-wrapper.is-video {
        border-color: rgba(76, 195, 138, 0.45);
      }
      .photo-thumb-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 7px;
        display: block;
      }
      .photo-thumb-video {
        background: #0f0f10;
        pointer-events: none;
      }
      .media-video-overlay {
        position: absolute;
        inset: 0;
        display: flex;
        align-items: flex-end;
        justify-content: center;
        padding-bottom: 3px;
        background: linear-gradient(to top, rgba(15,15,16,0.8) 0%, transparent 60%);
        pointer-events: none;
      }
      .media-video-badge {
        background: #232325;
        color: #4cc38a;
        border: 1px solid rgba(76, 195, 138, 0.35);
        font-size: 8px;
        font-weight: 600;
        padding: 1px 4px;
        border-radius: 3px;
        display: inline-flex;
        align-items: center;
      }
      .media-index-pill {
        position: absolute;
        top: 2px;
        left: 2px;
        background: rgba(15, 15, 16, 0.85);
        color: #ededed;
        font-size: 8px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        padding: 1px 4px;
        border-radius: 3px;
        pointer-events: none;
        z-index: 2;
      }
      .photo-remove-btn {
        position: absolute;
        top: 2px;
        right: 2px;
        width: 16px;
        height: 16px;
        background: #141415;
        border: 1px solid rgba(237, 237, 237, 0.2);
        color: #ededed;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 9px;
        font-weight: 600;
        cursor: pointer;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        z-index: 5;
      }
      .photo-remove-btn:hover {
        background: #e5484d;
        border-color: #e5484d;
      }
      .btn-add-photos {
        min-height: 60px;
        padding: 6px 12px;
        background: #141415;
        border: 1px dashed rgba(237, 237, 237, 0.2);
        border-radius: 8px;
        color: #a1a1a6;
        font-size: 11px;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 3px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .btn-add-photos:hover {
        background: #232325;
        border-color: #3b82f6;
        color: #ededed;
      }
      .media-uploading-card {
        width: 60px;
        height: 60px;
        border-radius: 8px;
        border: 1px dashed rgba(59, 130, 246, 0.45);
        background: rgba(59, 130, 246, 0.1);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 4px;
        color: #60a5fa;
        font-size: 9px;
        font-weight: 500;
      }
      .media-spinner {
        width: 14px;
        height: 14px;
        border: 2px solid rgba(96, 165, 250, 0.25);
        border-top-color: #60a5fa;
        border-radius: 50%;
        animation: spin 0.8s linear infinite;
      }
      @keyframes spin {
        to { transform: rotate(360deg); }
      }

      /* Options Grid */
      .options-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-bottom: 12px;
      }
      .select-box {
        width: 100%;
        height: 32px;
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.12);
        border-radius: 8px;
        padding: 0 8px;
        font-size: 11px;
        color: #ededed;
        font-family: inherit;
        outline: none;
        cursor: pointer;
      }
      .select-box:focus {
        border-color: #3b82f6;
      }

      /* Discovered Groups Accordion */
      .groups-preview-toggle {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 8px;
        padding: 7px 10px;
        font-size: 11px;
        font-weight: 500;
        color: #a1a1a6;
        cursor: pointer;
        margin-bottom: 12px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .groups-preview-toggle:hover {
        background: #232325;
        color: #ededed;
      }
      .groups-list-box {
        max-height: 120px;
        overflow-y: auto;
        background: #0f0f10;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 8px;
        padding: 6px;
        margin-bottom: 12px;
      }
      .group-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 4px 6px;
        border-radius: 5px;
        font-size: 11px;
        color: #ededed;
      }
      .group-row:hover {
        background: #19191b;
      }
      .group-badge {
        font-size: 9px;
        padding: 1px 5px;
        border-radius: 4px;
        font-weight: 500;
      }

      /* Stats & Progress */
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 6px;
        margin-bottom: 10px;
        background: #19191b;
        padding: 10px 6px;
        border-radius: 10px;
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .stat-item {
        text-align: center;
      }
      .stat-num {
        font-size: 15px;
        font-weight: 600;
        color: #ededed;
        line-height: 1.2;
        font-variant-numeric: tabular-nums;
      }
      .stat-label {
        font-size: 10px;
        color: #85858b;
        font-weight: 500;
        margin-top: 2px;
      }
      .message-box {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 8px;
        padding: 9px 12px;
        font-size: 11px;
        color: #a1a1a6;
        margin-bottom: 10px;
        min-height: 36px;
        display: flex;
        align-items: center;
        line-height: 1.4;
      }
      .progress-container {
        height: 4px;
        background: #232325;
        border-radius: 2px;
        overflow: hidden;
        margin-bottom: 12px;
      }
      .progress-bar {
        height: 100%;
        background: #2563eb;
        transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* Buttons */
      .btn-row {
        display: flex;
        gap: 8px;
        margin-bottom: 10px;
      }
      .btn {
        flex: 1;
        height: 36px;
        padding: 0 14px;
        border: none;
        border-radius: 8px;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .btn-post-primary {
        background: #2563eb;
        color: #ffffff;
      }
      .btn-post-primary:hover {
        background: #1d4ed8;
      }
      .btn-join-primary {
        background: #ededed;
        color: #141415;
      }
      .btn-join-primary:hover {
        background: #d8d8dc;
      }
      .btn-pause {
        background: #e5a044;
        color: #141415;
      }
      .btn-pause:hover {
        background: #d4923a;
      }
      .btn-stop {
        background: #e5484d;
        color: #ffffff;
      }
      .btn-stop:hover {
        background: #cd3a3f;
      }

      /* Footer */
      .footer-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: 10px;
        border-top: 1px solid rgba(237, 237, 237, 0.08);
      }
      .link-btn {
        background: transparent;
        border: none;
        color: #60a5fa;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        padding: 2px 4px;
      }
      .link-btn:hover { color: #93c5fd; text-decoration: underline; }
    </style>

    <div class="dock-card">
      <!-- Header -->
      <div class="header">
        <div class="title-group">
          <div class="badge-icon">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none">
              <rect x="2" y="2" width="24" height="24" rx="6" fill="#2563EB"/>
              <path d="M8.5 10.5H15.5V17.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>
              <path d="M9.5 18.5L18.5 9.5M18.5 9.5H12.5M18.5 9.5V15.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <div>
            <div class="title">Facebook Group Assistant</div>
            <div class="subtitle" title="${o||"Facebook Groups"}">
              ${o?`Search: "${o}"`:"Group search results"}
            </div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 4px;">
          <div class="status-pill">
            <div class="status-dot"></div>
            <span>${c?"Posting":u?"Paused":l?"Joining":t.status.charAt(0)+t.status.slice(1).toLowerCase()}</span>
          </div>
          <button id="agp-dock-min" class="icon-btn" title="Minimize">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
          <button id="agp-dock-close" class="icon-btn" title="Dismiss">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <!-- Mode Switcher Tabs -->
      <div class="tabs-nav">
        <button id="tab-post" class="tab-btn ${Qe==="POST_AND_JOIN"?"active":""}">
          <span>Auto-join & post</span>
        </button>
        <button id="tab-join" class="tab-btn ${Qe==="JOIN_ONLY"?"active":""}">
          <span>Join only</span>
        </button>
      </div>

      ${Qe==="POST_AND_JOIN"?`
        <!-- ================= POST & JOIN MODE ================= -->
        <!-- Caption Section -->
        <div class="form-section">
          <div class="label-row">
            <label class="form-label">
              <span>Post caption</span>
            </label>
            <div style="display: flex; align-items: center; gap: 8px;">
              ${S?'<button id="btn-clear-caption" class="action-link">Clear</button>':""}
              <span class="char-count" style="margin-top: 0;">${S.length} chars</span>
            </div>
          </div>

          <!-- Design Toolbar -->
          <div class="design-toolbar">
            <!-- Row 1: Facebook Text Formatting Tools -->
            <div class="toolbar-row">
              <button type="button" id="tb-h1" class="tb-btn" title="Heading 1 (H1)">H1</button>
              <button type="button" id="tb-h2" class="tb-btn" title="Heading 2 (H2)">H2</button>
              <button type="button" id="tb-bold" class="tb-btn" title="Bold (**text**)"><strong>B</strong></button>
              <button type="button" id="tb-italic" class="tb-btn" title="Italic (*text*)"><em style="font-style: italic; font-family: serif;">I</em></button>
              <button type="button" id="tb-strike" class="tb-btn" title="Strikethrough" style="text-decoration: line-through;">S</button>
              <button type="button" id="tb-bullets" class="tb-btn" title="Bullet list">• List</button>
              <button type="button" id="tb-numbers" class="tb-btn" title="Numbered list">1. List</button>
              <button type="button" id="tb-quote" class="tb-btn" title="Blockquote">Quote</button>
              <select id="tb-select-style" class="tb-select" title="Unicode text styles">
                <option value="" disabled selected>Style</option>
                <option value="sans-bold">𝘀𝗮𝗹𝗲 (Sans Bold)</option>
                <option value="sans-italic">𝘴𝘢𝘭𝘦 (Sans Italic)</option>
                <option value="sans-bold-italic">𝙨𝙖𝙡𝙚 (Bold Italic)</option>
                <option value="serif-bold">𝐬𝐚ｌｅ (Serif Bold)</option>
                <option value="serif-italic">𝑠𝑎ｌｅ (Serif Italic)</option>
                <option value="script">𝓈𝒶𝓁ℯ (Cursive Script)</option>
                <option value="bold-script">𝓼𝓪𝓵𝓮 (Bold Script)</option>
                <option value="fraktur">𝔰𝔞𝔩𝔢 (Gothic Fraktur)</option>
                <option value="bold-fraktur">𝖌𝖔𝖙𝖍𝖎𝖌 (Bold Gothic)</option>
                <option value="double-struck">𝕕𝕠𝕦𝕓𝕝𝕖 (Double Struck)</option>
                <option value="bubble">ⓑⓤⓑⓑⓛⓔ (Bubble)</option>
                <option value="bubble-black">🅑🅤🅑🅑🅛🅔 (Black Bubble)</option>
                <option value="square">🅂🅀🅄🄰🅁🄴 (Square)</option>
                <option value="square-black">🅰🅱🅲 (Black Square)</option>
                <option value="small-caps">ѕᴍᴀʟʟ ᴄᴀᴘs (Small Caps)</option>
                <option value="monospace">𝚜𝚊ｌ𝚎 (Monospace)</option>
                <option value="normal">sale (Clear style)</option>
              </select>
            </div>

            <!-- Row 2: Sales Snippets, Dividers, Structure & Live Preview -->
            <div class="toolbar-row" style="justify-content: space-between; border-top: 1px solid rgba(237, 237, 237, 0.08); padding-top: 5px;">
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 4px;">
                <button type="button" id="tb-auto-design" class="tb-btn tb-btn-auto" title="Structure listing copy">
                  <span>Auto-format</span>
                </button>
                <select id="tb-select-sales" class="tb-select tb-select-sales" title="Insert listing details">
                  <option value="" disabled selected>Snippets</option>
                  ${Vt.map(g=>`<option value="${g.id}">${g.name}</option>`).join("")}
                </select>
                <select id="tb-select-borders" class="tb-select" title="Insert divider">
                  <option value="" disabled selected>Dividers</option>
                  ${Uo.map(g=>`<option value="${g.value}">${g.name}</option>`).join("")}
                </select>
              </div>
              <button type="button" id="tb-btn-preview" class="tb-btn ${Ye?"active":""}" title="Toggle Facebook post preview">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                <span>${Ye?"Hide preview":"Preview"}</span>
              </button>
            </div>
          </div>

          <textarea
            id="agp-caption-input"
            class="caption-input"
            placeholder="Write your listing caption, details, price, and contact number..."
          >${S}</textarea>

          <!-- Live Facebook Post Preview Card -->
          ${Ye?`
            <div class="fb-preview-card" id="agp-preview-card">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid rgba(237, 237, 237, 0.08);">
                <div style="display: flex; align-items: center; gap: 8px;">
                  <div style="width: 30px; height: 30px; border-radius: 50%; background: #232325; border: 1px solid rgba(237,237,237,0.1); display: flex; align-items: center; justify-content: center; color: #a1a1a6;">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                  </div>
                  <div>
                    <div style="font-size: 12px; font-weight: 600; color: #ededed;">Your Facebook profile</div>
                    <div style="font-size: 10px; color: #85858b; display: flex; align-items: center; gap: 4px;">
                      <span>Just now</span>
                      <span>·</span>
                      <span>Public group</span>
                    </div>
                  </div>
                </div>
                <span style="font-size: 10px; font-weight: 500; background: #232325; color: #a1a1a6; border: 1px solid rgba(237, 237, 237, 0.08); padding: 2px 6px; border-radius: 4px;">Preview</span>
              </div>
              <div id="agp-preview-body" style="word-break: break-word;">
                ${ve(S)}
              </div>
              ${W.length>0?`
                <div style="margin-top: 8px; border-radius: 8px; overflow: hidden; border: 1px solid rgba(237,237,237,0.08); background: #0f0f10; max-height: 120px; display: flex; align-items: center; justify-content: center;">
                  ${ut(W[0])?`<video src="${W[0]}#t=0.1" style="max-height: 120px; width: 100%; object-fit: cover;" muted></video>`:`<img src="${W[0]}" style="max-height: 120px; width: 100%; object-fit: cover;" alt="Preview" />`}
                </div>
                `:""}
              <div style="display: flex; align-items: center; justify-content: space-around; margin-top: 8px; padding-top: 6px; border-top: 1px solid rgba(237, 237, 237, 0.08); font-size: 11px; color: #85858b; font-weight: 500;">
                <span style="display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"></path></svg>Like</span>
                <span style="display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>Comment</span>
                <span style="display:inline-flex;align-items:center;gap:4px;"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="15 17 20 12 15 7"></polyline><path d="M4 18v-2a4 4 0 0 1 4-4h12"></path></svg>Share</span>
              </div>
            </div>
            `:""}
        </div>

        <!-- Photos & Videos Section -->
        <div class="form-section">
          <div class="label-row">
            <label class="form-label">
              <span>Media (${s} added)</span>
            </label>
            ${W.length>0?'<button id="btn-clear-photos" class="action-link">Remove all</button>':""}
          </div>
          <input
            type="file"
            id="agp-file-input"
            accept="image/*,video/*,.mp4,.mov,.webm,.m4v,.mkv"
            multiple
            style="display: none;"
          />
          <div class="photos-container" id="agp-media-container">
            ${W.map((g,b)=>{const v=ut(g);return`
                  <div class="photo-thumb-wrapper ${v?"is-video":""}" title="${v?"Video":"Photo"} #${b+1}">
                    ${v?`
                        <video src="${g}#t=0.1" class="photo-thumb-img photo-thumb-video" muted playsinline preload="metadata" onloadedmetadata="this.currentTime=0.1"></video>
                        <div class="media-video-overlay">
                          <span class="media-video-badge">Video</span>
                        </div>
                        `:`
                        <img src="${g}" class="photo-thumb-img" alt="Photo ${b+1}" />
                        `}
                    <span class="media-index-pill">${String(b+1).padStart(2,"0")}</span>
                    <button class="photo-remove-btn" data-index="${b}" title="Remove">
                      <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                  </div>
                `}).join("")}

            ${Ke?`
                <div class="media-uploading-card">
                  <div class="media-spinner"></div>
                  <span>Uploading</span>
                </div>
                `:""}

            <button id="btn-trigger-upload" class="btn-add-photos" title="Add photos and videos">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
              <span style="font-weight: 500; color: #ededed;">Add media</span>
              <span style="font-size: 9px; color: #85858b;">Photos or video</span>
            </button>
          </div>
        </div>

        <!-- Options: Targeting & Delay -->
        <div class="options-grid">
          <div>
            <div class="form-label" style="margin-bottom: 4px;">Target groups</div>
            <select id="agp-select-target" class="select-box">
              <option value="0" ${oe===0?"selected":""}>All found (${r})</option>
              <option value="5" ${oe===5?"selected":""}>Top 5 groups</option>
              <option value="10" ${oe===10?"selected":""}>Top 10 groups</option>
              <option value="20" ${oe===20?"selected":""}>Top 20 groups</option>
            </select>
          </div>
          <div>
            <div class="form-label" style="margin-bottom: 4px;">Pacing delay</div>
            <select id="agp-select-delay" class="select-box">
              <option value="0" ${me===0?"selected":""}>0s delay (Immediate)</option>
              <option value="1" ${me===1?"selected":""}>1s delay</option>
              <option value="3" ${me===3?"selected":""}>3s delay</option>
              <option value="5" ${me===5?"selected":""}>5s delay</option>
              <option value="10" ${me===10?"selected":""}>10s delay</option>
            </select>
          </div>
        </div>

        <!-- Discovered Groups Accordion -->
        <div id="btn-toggle-groups" class="groups-preview-toggle">
          <span>Found on search page: <strong style="color: #ededed; font-weight: 600;">${r}</strong> groups</span>
          <span>${Xe?"Hide":"View list"}</span>
        </div>
        ${Xe?`
          <div class="groups-list-box">
            ${n.length>0?n.map(g=>`
                  <div class="group-row">
                    <span style="max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${g.item.name}">
                      ${g.item.name}
                    </span>
                    <span class="group-badge" style="background: ${g.item.privacy==="PUBLIC"?"rgba(76, 195, 138, 0.14)":"rgba(229, 160, 68, 0.14)"}; color: ${g.item.privacy==="PUBLIC"?"#4cc38a":"#e5a044"};">
                      ${g.item.privacy==="PUBLIC"?"Public":"Private"}
                    </span>
                  </div>
                `).join(""):'<div style="text-align: center; color: #85858b; font-size: 11px; padding: 10px;">Scrolling page to detect group cards...</div>'}
          </div>
        `:""}

        <!-- Progress Bar when running -->
        ${w.isRunning||w.total>0?`
          <div class="progress-container">
            <div class="progress-bar" style="width: ${p}%;"></div>
          </div>
        `:""}

        <!-- Status Message Box -->
        <div class="message-box">
          ${w.message}
        </div>

        <!-- Action Buttons -->
        <div class="btn-row">
          ${!w.isRunning&&!u?`<button id="btn-start-campaign" class="btn btn-post-primary">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>
                   <span>Start join and post (${oe>0?oe:r})</span>
                 </button>`:w.isRunning?`<button id="btn-pause-campaign" class="btn btn-pause">Pause</button>
                 <button id="btn-stop-campaign" class="btn btn-stop">Stop</button>`:`<button id="btn-resume-campaign" class="btn btn-post-primary">Resume</button>
                 <button id="btn-stop-campaign" class="btn btn-stop">Stop</button>`}
        </div>
        `:`
        <!-- ================= JOIN ONLY MODE ================= -->
        <div class="stats-grid">
          <div class="stat-item">
            <div class="stat-num" style="color: #60a5fa;">${r}</div>
            <div class="stat-label">Found</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" style="color: #4cc38a;">${t.joinedCount}</div>
            <div class="stat-label">Joined</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" style="color: #e5a044;">${t.requestedCount}</div>
            <div class="stat-label">Pending</div>
          </div>
          <div class="stat-item">
            <div class="stat-num" style="color: #ededed;">${t.alreadyJoinedCount}</div>
            <div class="stat-label">Member</div>
          </div>
        </div>

        <div class="message-box">
          ${t.message||"Ready to join discovered groups on this search page and save them to your directory."}
        </div>

        <div class="btn-row">
          ${!l&&t.status!=="PAUSED"?`<button id="btn-start-join" class="btn btn-join-primary">
                   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg>
                   <span>Auto-join all groups</span>
                 </button>`:l?`<button id="btn-pause-join" class="btn btn-pause">Pause</button>
                 <button id="btn-stop-join" class="btn btn-stop">Stop</button>`:`<button id="btn-resume-join" class="btn btn-join-primary">Resume</button>
                 <button id="btn-stop-join" class="btn btn-stop">Stop</button>`}
        </div>
        `}

      <!-- Footer Actions -->
      <div class="footer-actions">
        <span style="font-size: 10px; color: #85858b;">Groups saved locally</span>
        <button id="btn-view-groups" class="link-btn">View groups and queue</button>
      </div>
    </div>
  `,Ho(t,e)}function Ho(t,e){var d,f,p,g,b,v,k,h,C,M,E,I,j,z,H,q,Z,V,$e,Me,ce,ne,ke,Ce,D,ee,ye;if(!m)return;(d=m.getElementById("agp-dock-close"))==null||d.addEventListener("click",()=>{J&&(J.remove(),J=null,m=null)}),(f=m.getElementById("agp-dock-min"))==null||f.addEventListener("click",()=>{Lt=!0,B(t,e)}),(p=m.getElementById("btn-view-groups"))==null||p.addEventListener("click",()=>{var y;try{typeof chrome<"u"&&((y=chrome.runtime)!=null&&y.sendMessage)&&chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"})}catch{}}),(g=m.getElementById("tab-post"))==null||g.addEventListener("click",()=>{Qe="POST_AND_JOIN",B(t,e)}),(b=m.getElementById("tab-join"))==null||b.addEventListener("click",()=>{Qe="JOIN_ONLY",B(t,e)});const o=m.getElementById("agp-caption-input");o&&(o.addEventListener("input",()=>{S=o.value,Q();const y=m==null?void 0:m.querySelector(".char-count");y&&(y.textContent=`${S.length} chars`);const A=m==null?void 0:m.getElementById("agp-preview-body");A&&(A.innerHTML=ve(S))}),o.addEventListener("paste",y=>{var L;const A=(L=y.clipboardData)==null?void 0:L.getData("text/html");if(A&&(/<(h[1-6]|b|strong|i|em|s|u|ul|ol|li|blockquote)[\s>]/i.test(A)||/data-lexical/i.test(A))){y.preventDefault();const _=Do(A),U=o.selectionStart,K=o.selectionEnd,F=o.value.substring(0,U),ie=o.value.substring(K);S=F+_+ie,o.value=S,Q(),o.focus(),o.setSelectionRange(U+_.length,U+_.length),re("📋 Styled text pasted with full design!");const se=m==null?void 0:m.querySelector(".char-count");se&&(se.textContent=`${S.length} chars`);const fe=m==null?void 0:m.getElementById("agp-preview-body");fe&&(fe.innerHTML=ve(S))}}));const n=(y,A)=>{if(!o)return;const L=o.selectionStart,_=o.selectionEnd;if(L!==_){const F=o.value.substring(L,_),ie=y(F);S=o.value.substring(0,L)+ie+o.value.substring(_),o.value=S,Q(),o.focus(),o.setSelectionRange(L,L+ie.length)}else if(A!==void 0){S=o.value.substring(0,L)+A+o.value.substring(_),o.value=S,Q(),o.focus();const F=L+Math.floor(A.length/2);o.setSelectionRange(F,F)}else S.trim()&&(S=y(S),o.value=S,Q(),o.focus());const U=m==null?void 0:m.querySelector(".char-count");U&&(U.textContent=`${S.length} chars`);const K=m==null?void 0:m.getElementById("agp-preview-body");K&&(K.innerHTML=ve(S))};(v=m.getElementById("tb-h1"))==null||v.addEventListener("click",()=>{if(!o)return;const y=o.selectionStart,A=o.selectionEnd;if(y!==A)n(U=>at(U,1));else{const U=o.value.substring(0,y),K=o.value.substring(A),F=U.lastIndexOf(`
`),ie=K.indexOf(`
`),se=F===-1?0:F+1,fe=ie===-1?o.value.length:y+ie,Bt=o.value.substring(se,fe),Nt=at(Bt,1);S=o.value.substring(0,se)+Nt+o.value.substring(fe),o.value=S,Q(),o.focus()}re("Heading 1 applied");const L=m==null?void 0:m.querySelector(".char-count");L&&(L.textContent=`${S.length} chars`);const _=m==null?void 0:m.getElementById("agp-preview-body");_&&(_.innerHTML=ve(S))}),(k=m.getElementById("tb-h2"))==null||k.addEventListener("click",()=>{if(!o)return;const y=o.selectionStart,A=o.selectionEnd;if(y!==A)n(U=>at(U,2));else{const U=o.value.substring(0,y),K=o.value.substring(A),F=U.lastIndexOf(`
`),ie=K.indexOf(`
`),se=F===-1?0:F+1,fe=ie===-1?o.value.length:y+ie,Bt=o.value.substring(se,fe),Nt=at(Bt,2);S=o.value.substring(0,se)+Nt+o.value.substring(fe),o.value=S,Q(),o.focus()}re("Heading 2 applied");const L=m==null?void 0:m.querySelector(".char-count");L&&(L.textContent=`${S.length} chars`);const _=m==null?void 0:m.getElementById("agp-preview-body");_&&(_.innerHTML=ve(S))}),(h=m.getElementById("tb-bold"))==null||h.addEventListener("click",()=>{n(y=>Mo(y),"****"),re("Bold applied")}),(C=m.getElementById("tb-italic"))==null||C.addEventListener("click",()=>{n(y=>Go(y),"**"),re("Italic applied")}),(M=m.getElementById("tb-strike"))==null||M.addEventListener("click",()=>{n(y=>de(y,"strikethrough")),re("Strikethrough applied")}),(E=m.getElementById("tb-bullets"))==null||E.addEventListener("click",()=>{n(y=>$o(y),`
  • `),re("Bullet list applied")}),(I=m.getElementById("tb-numbers"))==null||I.addEventListener("click",()=>{n(y=>Bo(y),`
  1. `),re("Numbered list applied")}),(j=m.getElementById("tb-quote"))==null||j.addEventListener("click",()=>{n(y=>No(y),`
> `),re("Blockquote applied")});const r=m.getElementById("tb-select-style");r==null||r.addEventListener("change",()=>{r.value&&(n(y=>de(y,r.value)),re(`Applied ${r.value}`),r.value="")}),(z=m.getElementById("tb-auto-design"))==null||z.addEventListener("click",()=>{if(!S.trim()){re("Type a caption first");return}S=Oo(S),o&&(o.value=S),Q(),re("Caption structured");const y=m==null?void 0:m.querySelector(".char-count");y&&(y.textContent=`${S.length} chars`);const A=m==null?void 0:m.getElementById("agp-preview-body");A&&(A.innerHTML=ve(S))});const i=m.getElementById("tb-select-sales");i==null||i.addEventListener("change",()=>{if(i.value&&o){const y=Vt.find(A=>A.id===i.value);if(y){const A=y.content.replace("{price}","১,৫০০ ৳").replace("{location}","ঢাকা / সারা বাংলাদেশ").replace("{contact_info}","ইনবক্স করুন / 017xxxxxxxx"),L=o.selectionStart,_=o.selectionEnd,U=o.value.substring(0,L),K=o.value.substring(_),F=U.length===0||U.endsWith(`

`)?"":U.endsWith(`
`)?`
`:`

`;S=U+F+A+`
`+K,o.value=S,Q(),re(`Inserted ${y.name}`),o.focus(),o.setSelectionRange(L+F.length+A.length+1,L+F.length+A.length+1);const se=m==null?void 0:m.querySelector(".char-count");se&&(se.textContent=`${S.length} chars`);const fe=m==null?void 0:m.getElementById("agp-preview-body");fe&&(fe.innerHTML=ve(S))}i.value=""}});const a=m.getElementById("tb-select-borders");a==null||a.addEventListener("change",()=>{if(a.value&&o){const y=a.value,A=o.selectionStart,L=o.selectionEnd,_=o.value.substring(0,A),U=o.value.substring(L),K=_.length===0||_.endsWith(`
`)?"":`
`,F=U.startsWith(`
`)?"":`
`;S=_+K+y+F+U,o.value=S,Q(),re("Divider inserted"),o.focus(),o.setSelectionRange(A+K.length+y.length+F.length,A+K.length+y.length+F.length);const ie=m==null?void 0:m.querySelector(".char-count");ie&&(ie.textContent=`${S.length} chars`);const se=m==null?void 0:m.getElementById("agp-preview-body");se&&(se.innerHTML=ve(S)),a.value=""}}),(H=m.getElementById("tb-btn-preview"))==null||H.addEventListener("click",()=>{Ye=!Ye,B(t,e)}),(q=m.getElementById("btn-clear-caption"))==null||q.addEventListener("click",()=>{S="",Q(),B(t,e)});const s=m.getElementById("agp-file-input");(Z=m.getElementById("btn-trigger-upload"))==null||Z.addEventListener("click",()=>{s==null||s.click()}),s&&s.addEventListener("change",async()=>{if(s.files&&s.files.length>0){Ke=!0,B(t,e);const y=Array.from(s.files),A=[];for(const L of y)try{const _=await Qt(L);_&&A.push(_)}catch(_){console.warn("[AGP:SearchPoster] File convert error:",_)}W=[...W,...A],await Q(),Ke=!1,s.value="",B(t,e)}});const l=m.getElementById("agp-media-container");l&&(l.addEventListener("dragover",y=>{y.preventDefault(),l.classList.add("drag-over")}),l.addEventListener("dragleave",y=>{y.preventDefault(),l.classList.remove("drag-over")}),l.addEventListener("drop",async y=>{var A;if(y.preventDefault(),l.classList.remove("drag-over"),(A=y.dataTransfer)!=null&&A.files&&y.dataTransfer.files.length>0){Ke=!0,B(t,e);const L=Array.from(y.dataTransfer.files),_=[];for(const U of L)try{const K=await Qt(U);K&&_.push(K)}catch(K){console.warn("[AGP:SearchPoster] Drag drop convert error:",K)}W=[...W,..._],await Q(),Ke=!1,B(t,e)}})),m.querySelectorAll(".photo-remove-btn").forEach(y=>{y.addEventListener("click",A=>{A.stopPropagation();const L=y.getAttribute("data-index");if(L!==null){const _=parseInt(L,10);!isNaN(_)&&_>=0&&_<W.length&&(W.splice(_,1),Q(),B(t,e))}})}),(V=m.getElementById("btn-clear-photos"))==null||V.addEventListener("click",()=>{W=[],Q(),B(t,e)});const c=m.getElementById("agp-select-target");c&&c.addEventListener("change",()=>{oe=parseInt(c.value,10)||0,Q(),B(t,e)});const u=m.getElementById("agp-select-delay");u&&u.addEventListener("change",()=>{me=parseInt(u.value,10)||0,Q()}),($e=m.getElementById("btn-toggle-groups"))==null||$e.addEventListener("click",()=>{Xe=!Xe,B(t,e)}),(Me=m.getElementById("btn-start-campaign"))==null||Me.addEventListener("click",()=>{Vo(t,e)}),(ce=m.getElementById("btn-pause-campaign"))==null||ce.addEventListener("click",()=>{var y;try{typeof chrome<"u"&&((y=chrome.runtime)!=null&&y.sendMessage)&&(chrome.runtime.sendMessage({type:"PAUSE_QUEUE"}),w.isPaused=!0,w.status="PAUSED",w.message="Posting campaign paused.",B(t,e))}catch{}}),(ne=m.getElementById("btn-resume-campaign"))==null||ne.addEventListener("click",()=>{var y;try{typeof chrome<"u"&&((y=chrome.runtime)!=null&&y.sendMessage)&&(chrome.runtime.sendMessage({type:"RESUME_QUEUE"}),w.isPaused=!1,w.status="RUNNING",w.message="Resuming campaign...",B(t,e))}catch{}}),(ke=m.getElementById("btn-stop-campaign"))==null||ke.addEventListener("click",()=>{var y;try{typeof chrome<"u"&&((y=chrome.runtime)!=null&&y.sendMessage)&&(chrome.runtime.sendMessage({type:"STOP_QUEUE"}),w.isRunning=!1,w.isPaused=!1,w.status="IDLE",w.message="Campaign stopped.",ue&&(clearInterval(ue),ue=null),B(t,e))}catch{}}),(Ce=m.getElementById("btn-start-join"))==null||Ce.addEventListener("click",()=>{te.getInstance().start(e||{searchUrl:window.location.href,delaySec:0,maxGroups:0,autoAnswerQuestions:!0,defaultAnswer:"Yes, I agree to the group rules and guidelines.",saveToGroups:!0})}),(D=m.getElementById("btn-pause-join"))==null||D.addEventListener("click",()=>{te.getInstance().pause()}),(ee=m.getElementById("btn-resume-join"))==null||ee.addEventListener("click",()=>{te.getInstance().resume()}),(ye=m.getElementById("btn-stop-join"))==null||ye.addEventListener("click",()=>{te.getInstance().stop()})}async function Vo(t,e){var u;if(!S.trim()&&W.length===0){w.message="Add a caption, photo, or video before starting.",B(t,e);return}let o=Oe();const n=oe>0?oe:o.length||10;let r=0;for(;o.length<n&&r<3;)r++,w.status="SCANNING",w.message=`Scanning search results (${o.length}/${n} groups)...`,B(t,e),window.scrollBy({top:1e3,behavior:"smooth"}),await new Promise(d=>setTimeout(d,400)),o=Oe();if(o.length===0){w.status="ERROR",w.message="No Facebook groups detected. Scroll the page or check the search link.",B(t,e);return}const i=oe>0?o.slice(0,oe):o,a=[],s=[];for(const d of i){const f=d.item.groupId||d.item.id,p=d.item.url||`https://www.facebook.com/groups/${encodeURIComponent(f)}/`,g={id:f,groupId:f,name:d.item.name||"Facebook Group",url:p,category:"Search Result",privacy:d.item.privacy,enabled:!0,selected:!0,status:"READY",postCount:0,verified:!0,source:"facebook-ui",createdAt:Date.now(),updatedAt:Date.now()};a.push(g),s.push(g.id)}const l=`search_post_${Date.now()}`,c={id:l,title:S.slice(0,40)||"Product Post",productName:S.slice(0,30)||"Product",caption:S,description:S,images:W,createdAt:Date.now(),updatedAt:Date.now()};w.isRunning=!0,w.isPaused=!1,w.status="RUNNING",w.total=s.length,w.completed=0,w.failed=0,w.skipped=0,w.message=`Queue started: visiting and posting to ${s.length} groups`,B(t,e),eo();try{typeof chrome<"u"&&((u=chrome.runtime)!=null&&u.sendMessage)&&chrome.runtime.sendMessage({type:"CREATE_AND_START_QUEUE",payload:{groupIds:s,postId:l,delaySec:me,groups:a,post:c}},d=>{d!=null&&d.success?console.log("[AGP:SearchPoster] Campaign successfully queued & running."):(console.warn("[AGP:SearchPoster] Queue start error:",d==null?void 0:d.error),w.status="ERROR",w.isRunning=!1,w.message=`Failed to start: ${(d==null?void 0:d.error)||"Unknown error"}`,B(t,e))})}catch(d){console.error("[AGP:SearchPoster] Error starting campaign:",d),w.status="ERROR",w.isRunning=!1,w.message=`Error starting campaign: ${String(d)}`,B(t,e)}(async()=>{try{const d=await Ct(),f=new Map(d.map(b=>[b.groupId?b.groupId.toLowerCase():b.id.toLowerCase(),b])),p=[];for(const b of a){const v=b.groupId?b.groupId.toLowerCase():b.id.toLowerCase();f.has(v)||(p.push(b),f.set(v,b))}p.length>0&&await Et([...d,...p]);const g=await Co();await Eo([c,...g.filter(b=>b.id!==l)])}catch(d){console.warn("[AGP:SearchPoster] Background group persistence warning:",d)}})()}console.log("[AGP:Content] Facebook Assistant Content Script initialized.");let Se=null,T=null,x=null,Le=!1,gt=!1,De=null,ft=!1;function $t(){R&&(clearInterval(R),R=null),Y=!1,we=!0,ft=!0;try{chrome.runtime.sendMessage({type:"STOP_QUEUE"})}catch{}Se&&(Se.remove(),Se=null,T=null),N("🛑 Auto-Posting বন্ধ করা হয়েছে (Stopped & Closed)")}async function Ko(t){try{return await navigator.clipboard.writeText(t),!0}catch{const o=document.createElement("textarea");o.value=t,o.readOnly=!0,o.style.cssText="position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;",document.body.appendChild(o),o.select();const n=document.execCommand("copy");return document.body.removeChild(o),n}}async function to(t,e){try{if(navigator.clipboard&&window.ClipboardItem){const o=new Blob([t],{type:"text/plain"}),n=new Blob([e],{type:"text/html"});return await navigator.clipboard.write([new window.ClipboardItem({"text/plain":o,"text/html":n})]),!0}}catch{}try{const o=r=>{var i,a;r.preventDefault(),(i=r.clipboardData)==null||i.setData("text/plain",t),(a=r.clipboardData)==null||a.setData("text/html",e)};document.addEventListener("copy",o);const n=document.execCommand("copy");if(document.removeEventListener("copy",o),n)return!0}catch{}return Ko(t)}function N(t,e=!1){if(T){const o=T.getElementById("agp-toast");o&&o.remove();const n=document.createElement("div");n.id="agp-toast",n.innerText=t,n.style.cssText=`
      position: absolute;
      top: 12px;
      left: 50%;
      transform: translateX(-50%);
      background: ${e?"#e5484d":"#19191b"};
      color: #ededed;
      border: 1px solid ${e?"rgba(229, 72, 77, 0.4)":"rgba(237, 237, 237, 0.14)"};
      font-size: 12px;
      font-weight: 500;
      padding: 6px 12px;
      border-radius: 8px;
      box-shadow: 0 8px 24px rgba(0,0,0,0.45);
      z-index: 1000;
      pointer-events: none;
      animation: fadeInOut 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    `,T.appendChild(n),setTimeout(()=>n.remove(),2400);return}if(typeof document<"u"&&document.body){const o=document.getElementById("agp-global-toast");o&&o.remove();const n=document.createElement("div");n.id="agp-global-toast",n.innerText=t,n.style.cssText=`
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${e?"#e5484d":"#19191b"};
      color: #ededed;
      border: 1px solid ${e?"rgba(229, 72, 77, 0.4)":"rgba(237, 237, 237, 0.14)"};
      font-size: 13px;
      font-weight: 500;
      padding: 10px 16px;
      border-radius: 10px;
      box-shadow: 0 12px 28px rgba(0,0,0,0.5);
      z-index: 2147483647;
      pointer-events: none;
      opacity: 0;
      transform: translateY(-8px);
      transition: opacity 0.18s cubic-bezier(0.22, 1, 0.36, 1), transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    `,document.body.appendChild(n),requestAnimationFrame(()=>{n.style.opacity="1",n.style.transform="translateY(0)"}),setTimeout(()=>{n.style.opacity="0",n.style.transform="translateY(-10px)",setTimeout(()=>n.remove(),400)},3e3)}}let Y=!1,O="Preparing auto-post...",R=null,we=!1;const P=t=>new Promise(e=>setTimeout(e,t));async function Yo(t,e="media_1"){try{if(!t||typeof t!="string")return null;let o="image/jpeg",n=null;if(t.startsWith("data:")||t.startsWith("blob:")||t.startsWith("http://")||t.startsWith("https://"))try{const u=await fetch(t);(u.ok||t.startsWith("data:")||t.startsWith("blob:"))&&(n=await u.blob(),n&&n.size>0&&(o=(n.type||"").toLowerCase()||"image/jpeg"))}catch(u){console.warn("[AGP:AutoPost] fetch blob parsing failed, falling back to manual decode:",u)}if(!n||n.size===0){let u=t;if(t.startsWith("data:")){const d=t.indexOf(",");if(d!==-1){const f=t.slice(0,d);u=t.slice(d+1);const p=f.match(/:(.*?);/);o=p?p[1].toLowerCase():"image/jpeg"}}try{const d=atob(u.trim().replace(/\s/g,"")),f=new Uint8Array(d.length);for(let p=0;p<d.length;p++)f[p]=d.charCodeAt(p);if(f.length===0)return null;f.length>8&&f[4]===102&&f[5]===116&&f[6]===121&&f[7]===112&&(o="video/mp4"),n=new Blob([f.buffer],{type:o})}catch(d){return console.warn("[AGP:AutoPost] base64 decode failed:",d),null}}if(!n||n.size===0)return null;const r=o.startsWith("video/");let i="jpg";o.includes("video/mp4")||o.includes("mp4")?i="mp4":o.includes("video/webm")||o.includes("webm")?i="webm":o.includes("video/quicktime")||o.includes("mov")?i="mov":o.includes("video/x-m4v")||o.includes("m4v")?i="m4v":o.includes("video/mkv")||o.includes("matroska")?i="mkv":r?i="mp4":o.includes("png")?i="png":o.includes("webp")?i="webp":o.includes("gif")&&(i="gif");const a=Date.now(),s=e.replace(/\D/g,"")||"1",c=`${r?"VID":"IMG"}_${a}_${s}.${i}`;return new File([n],c,{type:o,lastModified:a})}catch(o){return console.warn("[AGP:AutoPost] mediaToFile error:",o),null}}function G(t){if(!t)return!1;if(t.offsetParent!==null)return!0;try{const e=window.getComputedStyle(t);if(e.display==="none"||e.visibility==="hidden"||e.opacity==="0")return!1;const o=t.getBoundingClientRect();return o.width>0&&o.height>0}catch{return!1}}function pe(t){if(!t)return!0;const e=t.tagName.toUpperCase();if(e==="IMG"||e==="SVG"||e==="VIDEO"||e==="AUDIO"||t.closest('[role="tab"], [role="tablist"], [role="navigation"], nav, [role="menu"], [role="menuitem"]')||t.closest('[data-pagelet*="CoverPhoto"], [data-pagelet*="GroupCover"], [data-pagelet*="GroupBanner"], div[data-pagelet="CoverPhoto"]')||t.closest('[data-pagelet*="MediaViewer"], div[aria-label*="Photo viewer" i]')||t.closest('a[href*="/photo/"], a[href*="/photos/"], a[href*="/media/"], a[href*="/album/"], a[href*="/videos/"], a[href*="/posts/"], a[href*="/permalink/"]')||t.closest('[data-pagelet*="Comment"], [aria-label*="Comment as" i], [aria-label="Write a comment" i], [aria-label*="Actions for this post" i], [aria-label*="Like" i]'))return!0;const o=(t.getAttribute("aria-label")||"").toLowerCase();return!!(o.includes("cover photo")||o.includes("কভার ফটো")||o.startsWith("photo:")||o.includes("photo by")||o.includes("profile picture")||o.includes("প্রোফাইল ছবি")||t.getAttribute("role")==="img")}const Qo=["what's on your mind","whats on your mind","what is on your mind","write something","write something to","create a public post","create a post","create post","write post","start discussion","write discussion","what are you selling","sell something","anonymous post","পোস্ট তৈরি করুন","একটি পোস্ট তৈরি করুন","কিছু লিখুন","পাবলিক পোস্ট","আপনার মনে কী আছে","আপনার মনে কি আছে","আপনার মনে কি চলছে","কী ভাবছেন","কি ভাবছেন","আলোচনা শুরু করুন","কী বিক্রি করছেন","কি বিক্রি করছেন","কিছু বিক্রি করুন","বেনামী পোস্ট"];function Mt(t,e,o){const n=(e||"").toLowerCase(),r=(t||"").toLowerCase().replace(/\u2026/g,"...").trim(),i=(o||"").toLowerCase();for(const a of Qo)if(n.includes(a)||i.includes(a)||r.startsWith(a)||r.length<120&&r.includes(a))return!0;return!1}async function oo(){if(!(window.location.href.includes("/photo")||!!document.querySelector('[data-pagelet*="MediaViewer"], div[aria-label="Close"][role="button"], img[data-visualcompletion="media-vc-image"]')))return!1;console.log("[AGP:AutoPost] Photo theater viewer detected! Closing it to return to group page...");const e=document.querySelector('[aria-label="Close" i][role="button"], [aria-label="Close" i], [aria-label="Exit" i], div[aria-label="Close" i], [data-pagelet*="MediaViewer"] [aria-label*="Close" i]');if(e&&G(e))try{return e.click(),await P(350),!0}catch{}try{window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",keyCode:27,which:27,bubbles:!0})),window.dispatchEvent(new KeyboardEvent("keyup",{key:"Escape",code:"Escape",keyCode:27,which:27,bubbles:!0})),await P(300)}catch{}if(window.location.href.includes("/photo"))try{window.history.back(),await P(500)}catch{}return!0}function Xo(){const t=Array.from(document.querySelectorAll('[role="tab"], a[role="tab"], [role="tablist"] a, a[href*="/discussion"]'));for(const e of t){const o=(e.textContent||"").trim().toLowerCase(),n=(e.getAttribute("href")||"").toLowerCase();if(o==="discussion"||o==="আলোচনা"||n.endsWith("/discussion")||n.endsWith("/discussion/")||n.includes("/discussion/?"))try{return e.click(),console.log('[AGP:AutoPost] Clicked "Discussion" tab to reveal composer.'),!0}catch{}}return!1}function ge(){const t=Array.from(document.querySelectorAll('[data-pagelet="GroupInlineComposer"], [data-pagelet="FeedInlineComposer"], [data-pagelet="GroupComposer"], [data-pagelet*="Composer" i]'));for(const r of t){if(pe(r))continue;const i=Array.from(r.querySelectorAll('[role="button"], button, div[tabindex="0"], span, textarea, input'));for(const l of i){if(pe(l))continue;const c=l.getAttribute("aria-label")||"",u=l.textContent||"",d=l.getAttribute("placeholder")||"";if(Mt(u,c,d)){const f=l.closest('[role="button"], button')||l.closest('[tabindex="0"]')||l;if(f&&G(f)&&!pe(f))return f}}const a=r.querySelector('[aria-label*="Photo/video" i], [aria-label*="Photo / video" i], [aria-label*="Add Photos" i], [aria-label*="ছবি/ভিডিও" i], [aria-label*="ছবি" i], [aria-label*="Photo" i]');if(a&&G(a)&&!pe(a)){const l=a.closest('[role="button"], button')||a;if(l&&G(l)&&!pe(l))return l}const s=r.querySelector('div[role="button"][tabindex="0"], div[role="button"]');if(s&&G(s)&&!pe(s))return s}const e=document.querySelector('[role="main"] div[role="feed"], div[role="feed"]');if(e){const r=Array.from(e.children).slice(0,3);e.previousElementSibling&&r.unshift(e.previousElementSibling);for(const i of r){if(i.querySelector('a[href*="/posts/"], a[href*="/permalink/"], [aria-label="Like" i]'))continue;const a=Array.from(i.querySelectorAll('[role="button"], button, [tabindex="0"]'));for(const l of a){if(pe(l))continue;const c=l.getAttribute("aria-label")||"",u=l.textContent||"",d=l.getAttribute("placeholder")||"";if(Mt(u,c,d)&&G(l))return l}const s=i.querySelector('[aria-label*="Photo/video" i], [aria-label*="ছবি/ভিডিও" i]');if(s&&G(s)&&!pe(s))return s.closest('[role="button"], button')||s}}const o=Array.from(document.querySelectorAll('[role="main"] div[role="button"][tabindex="0"], [role="main"] [role="button"], [role="main"] button, div[role="button"][tabindex="0"], button'));for(const r of o){if(pe(r))continue;const i=r.getAttribute("aria-label")||"",a=(r.textContent||"").trim();if((a.length<100||i)&&Mt(a,i)&&G(r))return r}const n=Array.from(document.querySelectorAll('div[data-sigil*="m-composer"], div#MComposer, a[href*="/composer/"], textarea[name="status"], textarea[name="xc_message"], button[value="Post"], div[role="button"][data-sigil*="touchable"]'));for(const r of n)if(G(r)&&!pe(r))return r;return null}function le(){var o;const t=Array.from(document.querySelectorAll('[role="dialog"], [aria-modal="true"], div[data-pagelet*="ComposerModal"]'));for(const n of t){if(!G(n)||(o=n.getAttribute("data-pagelet"))!=null&&o.toLowerCase().includes("mediaviewer")||n.querySelector('[data-pagelet*="MediaViewer"], img[data-visualcompletion="media-vc-image"], div[aria-label*="Photo viewer" i]')||n.closest('[role="article"]')||n.querySelector('[data-pagelet*="ChatTab"], [aria-label*="Messenger" i], [aria-label*="Chats" i]'))continue;const r=(n.textContent||"").toLowerCase(),i=(n.getAttribute("aria-label")||"").toLowerCase(),a=!!(n.querySelector('[aria-label="Post" i], [aria-label="Publish" i], [aria-label="পোস্ট" i], [aria-label="সাবমিট" i], div[aria-label="Next" i], [role="button"][aria-label="Post" i]')||Array.from(n.querySelectorAll('[role="button"], button')).some(u=>{const d=(u.textContent||"").trim().toLowerCase();return d==="post"||d==="publish"||d==="পোস্ট"||d==="পোস্ট করুন"||d==="next"||d==="পরবর্তী"})),s=!!(n.querySelector('[aria-label*="Add to your post" i], [aria-label*="আপনার পোস্টে যোগ করুন" i], [aria-label*="Photo/video" i]')||r.includes("add to your post")||r.includes("আপনার পোস্টে যোগ করুন")),l=i.includes("create post")||i.includes("create a post")||i.includes("create a public post")||i.includes("পোস্ট তৈরি করুন")||r.includes("create a public post")||r.includes("create post")||r.includes("পোস্ট তৈরি করুন")||r.includes("what are you selling")||r.includes("কী বিক্রি করছেন")||!!n.querySelector('h2, [role="heading"]');if(!!n.querySelector('div[role="textbox"][contenteditable="true"], div[contenteditable="true"], textarea[name="xc_message"], textarea[name="status"], textarea[placeholder*="Write something" i], textarea')&&(a||s||l)||a&&s)return n}const e=Array.from(document.querySelectorAll('[data-pagelet*="Composer"] div[role="textbox"][contenteditable="true"], [data-pagelet*="InlineComposer"] div[role="textbox"][contenteditable="true"], form[action*="/composer/"] textarea, div#MComposer textarea, div[data-sigil*="m-composer"] textarea, textarea[name="xc_message"], textarea[name="status"]'));for(const n of e){if(!G(n)||n.closest('[aria-label*="Comment" i], [data-pagelet*="Comment"]'))continue;const r=n.closest('[data-pagelet*="Composer"], [data-pagelet*="InlineComposer"], form, div#MComposer, div[data-sigil*="m-composer"], [data-mcomponent="MContainer"]')||n.parentElement;if(r&&G(r))return r}return null}function Ue(){if(!!document.querySelector('[data-pagelet="GroupFeed"], [data-pagelet="GroupHeader"], [data-pagelet="GroupComposer"], [data-pagelet*="Composer"], [role="feed"], div#MComposer, form[action*="/composer/"]'))return!1;if(window.location.href.toLowerCase().includes("/groups/grp_"))return!0;const o=(document.body?document.body.innerText:"").toLowerCase(),n=(document.title||"").toLowerCase();return!!(n.includes("page not found")||n.includes("content not found")||o.length>30&&["this content isn't available right now","this content isn't available","content isn't available right now","the link you followed may be broken","page may have been removed","এই কন্টেন্টটি এখন উপলব্ধ নয়","এই লিঙ্কটি হয়তো ত্রুটিপূর্ণ"].some(i=>o.includes(i)))}async function Zo(t=15e3){const e=Date.now();let o=0;for(;Date.now()-e<t;){if(o++,le()||ge()||xe()||Re()||bt().forbidden)return!0;if(document.body&&(document.body.innerText||"").length>50&&Ue())return!1;O=`⚡ Waiting for group to load (${Math.round((Date.now()-e)/1e3)}s)...`,$(),(o===12||o===28)&&(window.scrollBy({top:150,behavior:"instant"}),await P(100),window.scrollBy({top:-150,behavior:"instant"})),await P(250)}return!!(le()||ge()||xe()||Re())}async function en(){if(Ue())return null;await oo();let t=le();if(t)return t;let e=ge();if(!e){if(Xo(),await P(250),t=le(),t)return t;e=ge()}if(!e){if(window.scrollTo({top:350,behavior:"instant"}),await P(250),t=le(),t)return t;e=ge()}if(!e){if(window.scrollTo({top:0,behavior:"instant"}),await P(200),t=le(),t)return t;e=ge()}if(!e){const i=Date.now();let a=0;for(;Date.now()-i<12e3;){if(t=le(),t)return t;if(e=ge(),e)break;a++,a%12===0&&(window.scrollBy({top:200,behavior:"instant"}),await P(100),window.scrollBy({top:-200,behavior:"instant"})),await P(250)}}if(!e)return console.log("[AGP:AutoPost] Composer trigger not found on page."),null;if(t=le(),t)return t;e.scrollIntoView({behavior:"instant",block:"center"}),await P(60);try{e.focus()}catch{}try{e.dispatchEvent(new TouchEvent("touchstart",{bubbles:!0,cancelable:!0})),e.dispatchEvent(new TouchEvent("touchend",{bubbles:!0,cancelable:!0}))}catch{}const o={bubbles:!0,cancelable:!0,view:window,button:0,buttons:1,detail:1},n={bubbles:!0,cancelable:!0,view:window,button:0,buttons:0,detail:1};e.dispatchEvent(new PointerEvent("pointerdown",o)),e.dispatchEvent(new MouseEvent("mousedown",o)),e.dispatchEvent(new PointerEvent("pointerup",n)),e.dispatchEvent(new MouseEvent("mouseup",n)),e.click();const r=Date.now();for(;Date.now()-r<8e3;){if(t=le(),t)return t;await P(50)}if(!t){const i=e.closest('[data-pagelet*="Composer"], div[role="feed"] > div, div#MComposer');if(i){const a=i.querySelector('[aria-label*="Photo/video" i], [aria-label*="ছবি/ভিডিও" i], [aria-label*="Photo" i]');if(a&&G(a)&&!pe(a))try{if(a.click(),await P(500),t=le(),t)return t}catch{}}}return await oo()&&console.warn("[AGP:AutoPost] Accidental photo viewer closed."),null}async function no(t,e){var v;if(!e||!e.trim())return!0;const o=qo(kt(e)).replace(/\r\n/g,`
`).replace(/\r/g,`
`),n=o.split(`
`);to(o.trim(),At(o)).catch(()=>{});let r=null;const i=Date.now(),a=['div[role="textbox"][contenteditable="true"]','div[data-lexical-editor="true"][contenteditable="true"]','div[contenteditable="true"]:not([aria-label*="comment" i]):not([aria-label*="মন্তব্য" i])','div[data-editor="true"]','div[aria-label*="Create a public post" i][contenteditable="true"]','div[aria-label*="Write something" i][contenteditable="true"]','div[aria-label*="কিছু লিখুন" i][contenteditable="true"]','div[aria-label*="পাবলিক পোস্ট" i][contenteditable="true"]','div[aria-placeholder*="Create a public post" i]','div[aria-placeholder*="Write something" i]','textarea[name="xc_message"]','textarea[name="status"]','textarea[aria-label*="Write something" i]','textarea[placeholder*="Write something" i]','textarea[placeholder*="Create a public post" i]',"textarea"];for(;Date.now()-i<4e3;){for(const k of a){const h=t.querySelector(k)||document.querySelector(`[role="dialog"] ${k}`);if(h&&G(h)){r=h;break}}if(r)break;await P(10)}if(!r)return console.warn("[AGP:AutoPost] Create post editor not found inside modal."),!1;if(r instanceof HTMLTextAreaElement){r.scrollIntoView({behavior:"instant",block:"center"}),r.focus();const k=(v=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:v.set;return k?k.call(r,o):r.value=o,r.dispatchEvent(new InputEvent("input",{bubbles:!0,inputType:"insertFromPaste",data:o})),r.dispatchEvent(new Event("change",{bubbles:!0})),await P(25),r.value.trim().length>0}const s=(r.textContent||"").trim(),l=o.trim().slice(0,30);if(s.length>=o.trim().length*.7&&(!l||s.includes(l)))return console.log("[AGP:AutoPost] Editor already contains caption. Skipping duplicate injection."),!0;r.scrollIntoView({behavior:"instant",block:"center"}),window.focus(),r.focus();const c={bubbles:!0,cancelable:!0,view:window};r.dispatchEvent(new PointerEvent("pointerdown",c)),r.dispatchEvent(new MouseEvent("mousedown",c)),r.dispatchEvent(new PointerEvent("pointerup",c)),r.dispatchEvent(new MouseEvent("mouseup",c)),r.dispatchEvent(new MouseEvent("click",c)),r.dispatchEvent(new FocusEvent("focus",{bubbles:!1})),r.dispatchEvent(new FocusEvent("focusin",{bubbles:!0}));try{const k="agp_inj_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),h=new Promise(M=>{const E=I=>{I.data&&I.data.type==="AGP_MAIN_INJECT_CAPTION_RESPONSE"&&I.data.messageId===k&&(window.removeEventListener("message",E),M(!!I.data.success))};window.addEventListener("message",E),setTimeout(()=>{window.removeEventListener("message",E),M(!1)},250)});if(window.postMessage({type:"AGP_MAIN_INJECT_CAPTION",messageId:k,caption:o},"*"),await h&&(console.log("[AGP:AutoPost] MAIN world injection succeeded with exact layout!"),(r.textContent||"").trim().length>0))return!0}catch(k){console.warn("[AGP:AutoPost] MAIN world bridge error, using direct content injection:",k)}const u=(r.textContent||"").trim();if(u.length>=o.trim().length*.7&&(!l||u.includes(l)))return console.log("[AGP:AutoPost] Editor already populated by bridge. Skipping fallback Strategy 2."),!0;const d=window.getSelection();if(d){const k=document.createRange();k.selectNodeContents(r),d.removeAllRanges(),d.addRange(k),r.dispatchEvent(new InputEvent("beforeinput",{bubbles:!0,cancelable:!0,inputType:"deleteContentBackward"}))}document.execCommand("selectAll",!1),document.execCommand("delete",!1),await P(10);const f=r.querySelector("p")||r;if(f.dispatchEvent(new MouseEvent("mousedown",c)),f.dispatchEvent(new MouseEvent("mouseup",c)),f.click(),d){const k=document.createRange();f.childNodes.length>0?(k.setStart(f,0),k.setEnd(f,f.childNodes.length)):k.selectNodeContents(f),k.collapse(!0),d.removeAllRanges(),d.addRange(k)}document.dispatchEvent(new Event("selectionchange"));let p=!1;const g=At(o);try{const k=new DataTransfer;k.setData("text/plain",o),k.setData("text/html",g);const h=new ClipboardEvent("paste",{bubbles:!0,cancelable:!0,clipboardData:k});r.dispatchEvent(h),await P(20);let C=(r.textContent||"").trim();if((!C||C.length<5)&&(r.dispatchEvent(new InputEvent("beforeinput",{bubbles:!0,cancelable:!0,inputType:"insertFromPaste",dataTransfer:k})),await P(15),C=(r.textContent||"").trim()),!C||C.length<5)try{document.execCommand("insertHTML",!1,g),await P(15),C=(r.textContent||"").trim()}catch{}const M=r.querySelectorAll("p, h1, h2, h3, ul, ol, li, blockquote"),E=r.querySelectorAll("h1, h2, ul, ol, blockquote").length>0;C.length>0&&(!o.includes(`
`)||M.length>1||E||C.length>=o.trim().length*.4)&&(console.log("[AGP:AutoPost] Direct Native Paste event succeeded. Block count:",M.length),p=!0)}catch(k){console.warn("[AGP:AutoPost] Native paste event error:",k)}if(!p)try{console.log("[AGP:AutoPost] Trying Strategy 3: Line-by-line Enter keystrokes with non-collapsing spacing..."),document.execCommand("selectAll",!1),document.execCommand("delete",!1),await P(10);for(let h=0;h<n.length;h++){const C=n[h],M=h===n.length-1;C.length>0?document.execCommand("insertText",!1,C):document.execCommand("insertText",!1," "),M||(r.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0,cancelable:!0})),r.dispatchEvent(new InputEvent("beforeinput",{inputType:"insertParagraph",bubbles:!0,cancelable:!0})),document.execCommand("insertParagraph",!1),r.dispatchEvent(new InputEvent("input",{inputType:"insertParagraph",bubbles:!0})),r.dispatchEvent(new KeyboardEvent("keyup",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0})))}await P(15),(r.textContent||"").trim().length>0&&(console.log("[AGP:AutoPost] Strategy 3 succeeded."),p=!0)}catch(k){console.warn("[AGP:AutoPost] Strategy 3 error:",k)}return r.dispatchEvent(new Event("input",{bubbles:!0})),r.dispatchEvent(new Event("change",{bubbles:!0})),document.dispatchEvent(new Event("selectionchange")),await P(15),(r.textContent||"").trim().length>0}function tn(t){const e=t.querySelector('[aria-label*="Photo/video" i], [aria-label*="Photo / video" i], [aria-label*="Add photo" i], [aria-label*="Add Photos" i], [aria-label*="Add photos or videos" i], [aria-label*="Add video" i], [aria-label*="Add Photos/videos" i], [aria-label*="ফটো/ভিডিও" i], [aria-label*="Photo" i], [aria-label*="Video" i], [aria-label*="ছবি/ভিডিও" i], [aria-label*="ছবি" i], [aria-label*="ভিডিও" i], div[aria-label*="Photo" i], div[aria-label*="Video" i], div[aria-label*="ফটো" i], div[aria-label*="ভিডিও" i]');if(e&&G(e))return e;const o=Array.from(t.querySelectorAll('[role="button"], button, div[tabindex="0"]'));for(const r of o){const i=(r.getAttribute("aria-label")||"").toLowerCase();if((i.includes("photo")||i.includes("video")||i.includes("image")||i.includes("ফটো")||i.includes("ছবি")||i.includes("ভিডিও"))&&G(r))return r}const n=Array.from(t.querySelectorAll("span, div, p"));for(const r of n){const i=(r.textContent||"").trim().toLowerCase();if(i==="add to your post"||i==="আপনার পোস্টে যোগ করুন"||i.includes("add to your post")){const a=r.closest("div"),s=(a==null?void 0:a.parentElement)||a,l=s==null?void 0:s.querySelector('[role="button"], img, svg');if(l&&G(l))return l.closest('[role="button"]')||l}}return null}function ro(t){return t.querySelector('input[type="file"][accept*="video"]')||t.querySelector('input[type="file"][accept*="image"]')||t.querySelector('input[type="file"]')||document.querySelector('[role="dialog"] input[type="file"]')||document.querySelector('form[action*="/composer/"] input[type="file"], div#MComposer input[type="file"]')||document.querySelector('input[type="file"]')}function qe(t){var o;const e=(t.textContent||"").toLowerCase();if(e.includes("your file can't be uploaded")||e.includes("file can't be uploaded")||e.includes("আপলোড করা যাবে না")||e.includes("আপলোড করা যায়নি")||e.includes("couldn't be uploaded")||e.includes("error uploading")){const n=Array.from(t.querySelectorAll("span, div, p")).find(r=>{const i=(r.textContent||"").toLowerCase();return i.includes("your file can't be uploaded")||i.includes("file can't be uploaded")||i.includes("আপলোড করা যাবে না")||i.includes("আপলোড করা যায়নি")||i.includes("couldn't be uploaded")});return((o=n==null?void 0:n.textContent)==null?void 0:o.trim())||"Your file can't be uploaded"}return null}async function on(t,e){if(!e||e.length===0)return!0;const o=e.some(c=>c.includes("video")||c.includes(".mp4")||c.includes(".mov")||c.includes(".webm")||c.includes("data:video"));let n=ro(t);if(!n){const c=tn(t);if(c){c.scrollIntoView({behavior:"instant",block:"center"}),c.dispatchEvent(new PointerEvent("pointerdown",{bubbles:!0,cancelable:!0})),c.dispatchEvent(new MouseEvent("mousedown",{bubbles:!0,cancelable:!0})),c.dispatchEvent(new PointerEvent("pointerup",{bubbles:!0,cancelable:!0})),c.dispatchEvent(new MouseEvent("mouseup",{bubbles:!0,cancelable:!0})),c.click();const u=Date.now();for(;Date.now()-u<2500&&(n=ro(t),!n);)await P(20)}}if(!n)return console.warn("[AGP:AutoPost] File input not found inside create post modal."),!1;const r=new DataTransfer,i=await Promise.all(e.map((c,u)=>Yo(c,`media_${u+1}`)));for(const c of i)c&&c.size>0&&(r.items.add(c),console.log(`[AGP:AutoPost] Prepared media file: ${c.name} (${c.type}, ${c.size} bytes)`));if(r.files.length===0)return console.warn("[AGP:AutoPost] No valid non-empty files prepared from mediaList."),!1;n.files=r.files;const a=n._valueTracker;a&&a.setValue(""),n.dispatchEvent(new Event("change",{bubbles:!0,cancelable:!0})),n.dispatchEvent(new Event("input",{bubbles:!0,cancelable:!0}));const s=o?12e3:4e3,l=Date.now();for(;Date.now()-l<s;){const c=qe(t);if(c)return console.warn("[AGP:AutoPost] Facebook upload error detected:",c),!1;if(!!t.querySelector('video, img[src*="blob:"], img[src*="data:"], img[src*="fbcdn.net"], div[aria-label*="Video" i], div[aria-label*="Photo" i], div[data-pagelet*="MediaViewer"], div[aria-label*="Edit" i], button[aria-label*="Edit" i], div[aria-label*="Remove" i], div[role="button"][aria-label*="Edit" i]')){console.log("[AGP:AutoPost] Media preview mounted immediately in composer.");break}await P(10)}return!qe(t)}const io=["add groups","add to groups","post in more groups","post to more groups","share to more groups","share to groups","post in more places","post to more places","more groups","cross-post","crosspost","গ্রুপ যোগ করুন","গ্রুপ যোগ","আরও গ্রুপ","আরও গ্রুপে পোস্ট","আরও জায়গায় পোস্ট","গ্রুপে পোস্ট করুন","+ groups","+ add groups","+ গ্রুপ"];function so(t){const e=['[aria-label*="Add groups" i]','[aria-label*="Post in more groups" i]','[aria-label*="Post to more groups" i]','[aria-label*="Share to more groups" i]','[aria-label*="Post in more places" i]','[aria-label*="গ্রুপ যোগ করুন" i]','[aria-label*="আরও গ্রুপ" i]','[aria-label*="গ্রুপে পোস্ট" i]','div[role="button"][aria-label*="groups" i]','button[aria-label*="groups" i]'];for(const r of e){const i=t.querySelector(r);if(i&&G(i))return i}const o=Array.from(t.querySelectorAll('[role="button"], button, div[tabindex="0"]'));for(const r of o){if(!G(r))continue;const i=(r.getAttribute("aria-label")||"").toLowerCase().trim(),a=(r.textContent||"").toLowerCase().trim();if(!(i==="close"||i==="post"||i==="publish"||a==="post"||a==="publish")){for(const s of io)if(i.includes(s)||a===s||a.length<40&&a.includes(s))return r}}const n=Array.from(document.querySelectorAll('[role="dialog"] [role="button"]'));for(const r of n){if(!G(r))continue;const i=(r.textContent||"").toLowerCase().trim();for(const a of io)if(i===a||i.length<35&&i.includes(a))return r}return null}async function nn(t){const e=so(t);if(!e)return null;console.log('[AGP:CrossPost] Found "Add groups" trigger button. Clicking to open groups list...'),e.scrollIntoView({behavior:"instant",block:"center"}),await P(60);const o={bubbles:!0,cancelable:!0,view:window};e.dispatchEvent(new PointerEvent("pointerdown",o)),e.dispatchEvent(new MouseEvent("mousedown",o)),e.dispatchEvent(new PointerEvent("pointerup",o)),e.dispatchEvent(new MouseEvent("mouseup",o)),e.click();const n=Date.now();for(;Date.now()-n<3e3;){const r=Array.from(document.querySelectorAll('[role="dialog"], [role="menu"], div[aria-modal="true"], div[data-pagelet*="Group"]'));for(const a of r)if(a!==t&&G(a)){const s=!!a.querySelector('input[type="checkbox"], div[role="checkbox"], div[aria-checked]'),l=!!a.querySelector('[role="list"], [role="listbox"], [role="menu"]');if(s||l)return a}const i=t.querySelector('[role="listbox"], [role="list"], div[data-testid*="group_list"]');if(i&&G(i))return i;await P(40)}return null}async function rn(t,e=9,o=[]){const n=[],r=[];let i=0;const a=Array.from(t.querySelectorAll('input[type="checkbox"], div[role="checkbox"], [aria-checked]'));if(console.log(`[AGP:CrossPost] Found ${a.length} checkboxes in groups selector modal. Target count: ${e}`),o.length>0)for(const s of o){if(i>=e)break;if(!s.groupName||!s.groupName.trim())continue;const l=s.groupName.trim().toLowerCase();for(const c of a){if(i>=e)break;if(((c.closest('div[role="listitem"], li, tr, [role="row"], div')||c).textContent||"").toLowerCase().includes(l)){c.getAttribute("aria-checked")==="true"||c.checked||(c.click(),await P(40),i++,n.push(s.id),r.push(s.groupName),console.log(`[AGP:CrossPost] Selected target group #${i}: ${s.groupName}`));break}}}if(i<e&&a.length>0)for(const s of a){if(i>=e)break;if(!(s.getAttribute("aria-checked")==="true"||s.checked)){s.click(),await P(40);const c=s.closest('div[role="listitem"], li, tr, [role="row"]')||s.parentElement,u=((c==null?void 0:c.textContent)||`Group ${i+1}`).trim().slice(0,40);i++,r.push(u);const d=o[i-1];d&&!n.includes(d.id)&&n.push(d.id),console.log(`[AGP:CrossPost] Sequentially checked group #${i}: ${u}`)}}return{selectedCount:i,selectedItemIds:n,selectedGroupNames:r}}async function sn(t){const e=Array.from(t.querySelectorAll('[role="button"], button')).find(n=>{const r=(n.textContent||n.getAttribute("aria-label")||"").toLowerCase().trim();return r==="done"||r==="save"||r==="apply"||r==="confirm"||r==="সম্পন্ন"||r==="ঠিক আছে"||r==="সংরক্ষণ"||r==="যোগ করুন"||r.includes("done")||r.includes("save")||r.includes("সম্পন্ন")});if(e&&G(e))return e.click(),await P(250),!0;const o=t.querySelector('[aria-label="Close" i], [aria-label="Back" i]');return o&&G(o)?(o.click(),await P(200),!0):!1}async function an(t,e=[],o=9){try{if(!so(t))return console.log('[AGP:CrossPost] "Add groups" trigger not present on this composer. Proceeding with single post.'),{count:0,selectedItemIds:[],selectedGroupNames:[]};O='⚡ Step 3.5: Opening "Add groups" (৯টি গ্রুপ সিলেকশন)...',$();const r=await nn(t);if(!r)return console.warn("[AGP:CrossPost] Could not open groups selection modal."),{count:0,selectedItemIds:[],selectedGroupNames:[]};O=`⚡ Step 3.5: Selecting ${o} groups in "Add groups"...`,$();const i=await rn(r,o,e);return await P(150),await sn(r),await P(200),i.selectedCount>0&&(O=`⚡ Step 3.5: ${i.selectedCount} groups selected in "Add groups"!`,$(),N(`⚡ "Add groups" এ ${i.selectedCount}টি গ্রুপ সিলেক্ট করা হয়েছে!`,!0)),{count:i.selectedCount,selectedItemIds:i.selectedItemIds,selectedGroupNames:i.selectedGroupNames}}catch(n){return console.warn("[AGP:CrossPost] Error during multi-group cross-posting:",n),{count:0,selectedItemIds:[],selectedGroupNames:[]}}}function ao(t,e){return t.includes("joined")||t.includes("যোগ দিয়েছেন")||t.includes("মেম্বার")||t.includes("member")||t.includes("leave group")||t.includes("গ্রুপ ত্যাগ")||e.includes("joined")||e.includes("যোগ দিয়েছেন")||e.includes("member")}function xe(){const t=['[aria-label*="Join group" i]','[aria-label*="Join Group" i]','[aria-label*="গ্রুপে যোগ দিন" i]','[aria-label*="যোগ দিন" i]','[aria-label*="গ্রুপে যুক্ত হন" i]','[aria-label*="Request to join" i]','[aria-label*="Request to Join" i]','[aria-label*="গ্রুপে যোগ দেওয়ার অনুরোধ" i]','[aria-label*="যোগ দেওয়ার অনুরোধ" i]','[aria-label*="গ্রুপে যোগদানের অনুরোধ" i]','div[role="button"][aria-label*="Join" i]','div[role="button"][aria-label*="যোগ" i]','button[aria-label*="Join" i]','button[aria-label*="যোগ" i]'];for(const o of t){const n=document.querySelector(o);if(n&&G(n)){const r=(n.innerText||n.textContent||"").trim().toLowerCase(),i=(n.getAttribute("aria-label")||"").toLowerCase();if(!ao(r,i))return n}}const e=Array.from(document.querySelectorAll('div[role="main"] [role="button"], div[role="main"] button, div[role="region"] [role="button"], [role="banner"] [role="button"], div[role="button"], button'));for(const o of e){if(!G(o))continue;const n=(o.innerText||o.textContent||"").trim().toLowerCase(),r=(o.getAttribute("aria-label")||"").toLowerCase();if(!ao(n,r)&&(n==="join group"||n==="join"||n==="গ্রুপে যোগ দিন"||n==="যোগ দিন"||n==="গ্রুপে যুক্ত হন"||n==="request to join"||n==="request to join group"||n==="যোগ দেওয়ার অনুরোধ"||n==="যোগ দেওয়ার অনুরোধ জানান"||n.includes("join group")||n.includes("গ্রুপে যোগ দিন")))return o}return null}function Re(){const t=!!xe(),e=!!ge();return t&&!e}async function lo(){const t=xe();if(!t)return{success:!1,isInstantMember:!1,reason:"Join button not found"};console.log("[AGP:AutoJoin] Found Join button. Executing automatic join click..."),O="⚡ Auto-joining group (গ্রুপে যোগ দেওয়া হচ্ছে)...",$(),N("⚡ Auto-joining group...",!0),t.scrollIntoView({behavior:"instant",block:"center"}),await P(10);const e={bubbles:!0,cancelable:!0,view:window};t.dispatchEvent(new PointerEvent("pointerdown",e)),t.dispatchEvent(new MouseEvent("mousedown",e)),t.dispatchEvent(new PointerEvent("pointerup",e)),t.dispatchEvent(new MouseEvent("mouseup",e)),t.click();const o=Date.now();let n=null;for(;Date.now()-o<350&&(n=document.querySelector('div[role="dialog"]'),!(n&&G(n)));){const l=ge();if(l&&G(l))break;await P(15)}if(n&&G(n)){console.log("[AGP:AutoJoin] Rules agreement or membership question dialog detected. Handling...");const l=Array.from(n.querySelectorAll('input[type="checkbox"], div[role="checkbox"]'));for(const d of l)d.getAttribute("aria-checked")==="true"||d.checked||d.click();const c=Array.from(n.querySelectorAll('textarea, input[type="text"]'));for(const d of c)(!d.value||!d.value.trim())&&(d.value="Agree",d.dispatchEvent(new Event("input",{bubbles:!0})),d.dispatchEvent(new Event("change",{bubbles:!0})));const u=Array.from(n.querySelectorAll('button, [role="button"], input[type="submit"]')).find(d=>{const f=(d.innerText||d.textContent||d.getAttribute("aria-label")||"").trim().toLowerCase();return f==="submit"||f==="send"||f==="agree"||f==="confirm"||f==="সাবমিট"||f==="জমা দিন"||f==="সম্মতি দিচ্ছি"||f.includes("submit")||f.includes("সাবমিট")});if(u&&G(u)){console.log("[AGP:AutoJoin] Clicking modal submit button..."),u.click();const d=Date.now();for(;Date.now()-d<600&&document.querySelector('div[role="dialog"]');)await P(20)}}const r=Date.now();for(;Date.now()-r<3500;){let l=ge();if(l&&G(l))return console.log("[AGP:AutoJoin] Instant membership granted! Composer available."),N("✅ Joined group! Post box ready.",!0),{success:!0,isInstantMember:!0,reason:"Instant member"};Date.now()-r>1e3&&window.scrollY<200&&window.scrollBy({top:300,behavior:"instant"}),await P(25)}const i=(document.body?document.body.innerText:"").toLowerCase();return i.includes("requested")||i.includes("pending")||i.includes("অনুরোধ করা হয়েছে")||i.includes("cancel request")||i.includes("অনুরোধ বাতিল")?(console.log("[AGP:AutoJoin] Join request sent (Pending admin approval)."),{success:!0,isInstantMember:!1,reason:"Join request pending admin approval"}):ge()?{success:!0,isInstantMember:!0,reason:"Instant member"}:xe()?{success:!0,isInstantMember:!1,reason:"Join submitted"}:(console.log("[AGP:AutoJoin] Join button disappeared. Group is joined, proceeding to post..."),{success:!0,isInstantMember:!0,reason:"Instant member"})}function bt(){if(Ue())return{forbidden:!0,reason:"Group unavailable or broken link"};const t=(document.body?document.body.innerText:"").toLowerCase();return t.includes("only admins can post")||t.includes("শুধুমাত্র অ্যাডমিনরা এই গ্রুপে পোস্ট করতে পারবেন")||t.includes("শুধুমাত্র অ্যাডমিনরা পোস্ট করতে পারবেন")||t.includes("posting is paused for this group")||t.includes("posting is turned off")||t.includes("এই গ্রুপের জন্য পোস্ট করা সাময়িকভাবে বন্ধ আছে")||t.includes("posting in this group has been paused")?{forbidden:!0,reason:"Posting is paused or admin-only in this group"}:t.includes("you can't post to this group")||t.includes("you've been temporarily blocked")||t.includes("you have been muted")||t.includes("আপনার অ্যাকাউন্ট সাময়িকভাবে ব্লক করা হয়েছে")||t.includes("আপনাকে এই গ্রুপে পোস্ট করা থেকে সাময়িকভাবে নিষিদ্ধ করা হয়েছে")?{forbidden:!0,reason:"Account restricted or muted in this group"}:{forbidden:!1,reason:""}}let co=!1;async function uo(t,e){for(let n=1;n<=6;n++){try{if(await new Promise(i=>{let a=!1;const s=setTimeout(()=>{a||i(!1)},3e3);chrome.runtime.sendMessage({type:t,payload:e},l=>{a=!0,clearTimeout(s),chrome.runtime.lastError||!l||l.success===!1?i(!1):i(!0)})})){console.log(`[AGP:Content] ${t} successfully delivered to service worker on attempt ${n}`);return}}catch{}console.warn(`[AGP:Content] ${t} unacknowledged on attempt ${n}. Retrying in 800ms...`),await P(800)}}async function X(t){if(!(co||!(x!=null&&x.queueItem))){co=!0,Y=!1,R&&(clearInterval(R),R=null);try{window.onbeforeunload=null}catch{}console.warn(`[AGP:AutoPost] Auto-skipping group: ${t}`),O=`⚡ Auto-skipping: ${t}...`,$(),N(`⚡ Auto-skipping: ${t}...`,!0),await P(150),await uo("SKIP_CURRENT_ITEM",{itemId:x.queueItem.id,reason:t})}}async function ln(t,e=15e3){const o=Date.now();let n=0;for(;Date.now()-o<e;){const r=[t,...Array.from(document.querySelectorAll('[role="dialog"], form[action*="/composer/"], div#MComposer'))];for(const i of r){const a=Array.from(i.querySelectorAll('[role="button"], button, input[type="submit"]'));for(const s of a){const l=(s.getAttribute("aria-label")||"").toLowerCase().trim(),c=s instanceof HTMLInputElement?(s.value||"").toLowerCase().trim():"",u=(s.textContent||c||"").toLowerCase().trim(),d=s.getAttribute("aria-disabled")==="true"||s.disabled||s.classList.contains("aria-disabled")||s.classList.contains("disabled");if((u==="next"||l==="next"||u==="পরবর্তী"||l==="পরবর্তী")&&!d){s.click(),await P(500);break}if((l==="post"||l==="publish"||l==="submit"||l==="submit for review"||l==="পোস্ট"||l==="সাবমিট"||l==="পোস্ট করুন"||l==="সাবমিট করুন"||l.includes("post to group")||l.includes("গ্রুপে পোস্ট")||l.includes("submit for review")||l.includes("রিভিউ")||u==="post"||u==="পোস্ট"||u==="publish"||u==="submit"||u==="submit for review"||u==="পোস্ট করুন"||u==="সাবমিট"||u==="সাবমিট করুন"||u==="post to group"||u==="পাবলিশ"||u.includes("submit for review")||u.includes("রিভিউয়ের জন্য সাবমিট"))&&!d){s.scrollIntoView({behavior:"instant",block:"center"}),s.style.outline="3px solid #10b981";try{s.focus()}catch{}try{s.dispatchEvent(new TouchEvent("touchstart",{bubbles:!0,cancelable:!0})),s.dispatchEvent(new TouchEvent("touchend",{bubbles:!0,cancelable:!0}))}catch{}const p={bubbles:!0,cancelable:!0,view:window,button:0,buttons:1,detail:1},g={bubbles:!0,cancelable:!0,view:window,button:0,buttons:0,detail:1};return s.dispatchEvent(new PointerEvent("pointerdown",p)),s.dispatchEvent(new MouseEvent("mousedown",p)),s.dispatchEvent(new PointerEvent("pointerup",g)),s.dispatchEvent(new MouseEvent("mouseup",g)),s.click(),!0}}}if(Date.now()-n>2500){n=Date.now();const i=Math.round((Date.now()-o)/1e3);i>=4&&(O=`⚡ Step 4/4: Media processing & uploading (${i}s)...`,$())}await P(20)}return!1}async function Ze(){if(Y||!x||!x.queueItem)return;if(Ue()){await X("Group unavailable on Facebook");return}if(!x.isGroupMatch&&!window.location.href.toLowerCase().includes("/groups/")){await X("Wrong group URL detected");return}if(Re()||xe()){Y=!0,O="⚡ Step 0/4: Auto-joining group (গ্রুপে যোগ দেওয়া হচ্ছে)...",$(),N("⚡ Auto-joining group...",!0);const e=await lo();if(e.isInstantMember)console.log("[AGP:AutoPost] Successfully auto-joined group! Proceeding with post immediately..."),O="⚡ Joined! Step 1/4: Opening Post Box...",$(),N("✅ Joined! Now opening post box...",!0);else{O=`⚡ ${e.reason}. Advancing to next group...`,$(),N(`⚡ ${e.reason}`,!0),await P(100),await X(e.reason);return}}const t=bt();if(t.forbidden){await X(t.reason);return}Y=!0,O="⚡ Step 1/4: Opening Post Box...",$();try{let e=await en();if(e||(await P(1200),e=le()),!e){if(Ue()){await X("Group unavailable on Facebook");return}const E=bt();if(E.forbidden){await X(E.reason);return}if(xe()||Re()){Y=!1,await Ze();return}await X("Could not open Facebook post box");return}O="⚡ Step 2/4: Typing caption...",$();const o=x.caption||x.formattedPost||"";o&&o.trim()&&(await no(e,o)||(console.warn("[AGP:AutoPost] Caption injection check returned false, but clipboard has caption. Proceeding to photos..."),N("⚠️ Caption in clipboard (Ctrl+V ready)")));const n=x.media||[],r=n.some(E=>E.includes("video")||E.includes(".mp4")||E.includes(".mov")||E.includes(".webm")||E.includes("data:video")),i=n.filter(E=>!E.includes("video")&&!E.includes(".mp4")&&!E.includes(".mov")&&!E.includes(".webm")&&!E.includes("data:video")).length,a=n.length-i;if(n.length>0){let E=`${n.length} files`;if(i>0&&a>0?E=`${i} photos + ${a} video`:a>0?E=`${a} video`:E=`${i} photos`,O=`⚡ Step 3/4: Attaching ${E}...`,$(),!await on(e,n)){const j=qe(e);if(j){console.warn("[AGP:AutoPost] Upload rejected by Facebook:",j),O=`❌ Upload failed: ${j}`,$(),await X(`Media rejected by Facebook: ${j}`);return}console.warn("[AGP:AutoPost] Media attachment warning - continuing post workflow")}}let s=[];const l=x.upcomingQueueItems||[],c=x.multiGroupBatchSize||9,u=await an(e,l,c);if(u.count>0&&(s=u.selectedItemIds),O=r?"⚡ Step 4/4: Video uploading & submitting post... (ভিডিও আপলোড হচ্ছে)":"⚡ Step 4/4: Submitting post...",$(),!await ln(e,r?9e4:2e4)){const E=qe(e);E?await X(`Facebook upload error: ${E}`):await X("Post button disabled or timed out");return}O="⚡ Post submitted! Shifting to next group...",$();const p=Date.now();let g=!1;const b=r?25e3:3500;for(;Date.now()-p<b;){const E=le();if(!E){console.log("[AGP:AutoPost] Composer dialog closed cleanly. Post submitted successfully!"),g=!0;break}const I=qe(E);if(I){console.warn("[AGP:AutoPost] Post aborted due to Facebook file error:",I),O=`❌ Upload error: ${I}`,$(),await X(`Facebook upload error: ${I}`);return}const j=Array.from(document.querySelectorAll('[role="dialog"]'));for(const z of j){const H=(z.textContent||"").toLowerCase();if(H.includes("pending")||H.includes("approval")||H.includes("admin")||H.includes("অনুমোদনের অপেক্ষায়")||H.includes("অনুমোদন")||H.includes("সাবমিট করা হয়েছে")||H.includes("আপনার পোস্টটি জমা দেওয়া হয়েছে")){const q=Array.from(z.querySelectorAll('[role="button"], button')).find(Z=>{const V=(Z.textContent||"").toLowerCase().trim();return V==="done"||V==="ok"||V==="ঠিক আছে"||V==="close"||V==="বন্ধ করুন"||V==="got it"});if(q){q.click(),g=!0;break}}}if(g)break;await P(10)}if(!g){const E=le();if(E){const I=qe(E);if(I){console.warn("[AGP:AutoPost] Facebook upload error remained:",I),O=`❌ Upload failed: ${I}`,$(),await X(`Facebook upload error: ${I}`);return}if(!!E.querySelector('[aria-disabled="true"], button[disabled]')){console.warn("[AGP:AutoPost] Post button remained disabled after wait"),O="❌ Post button stayed disabled",$(),await X("Post button disabled or upload blocked by Facebook");return}}}try{window.onbeforeunload=null}catch{}O="⚡ Post submitted! Moving to next group...",$();const v=x.queueIndex,k=x.totalQueueItems,h=(x.postedCount||v-1)+1,C=s.length,M=h+C;C>0?N(`⚡ Auto-Posted to Group #${v} + ${C} groups via "Add groups"! (${M}/${k} done)`):N(`⚡ Auto-Posted to Group #${v}! (${h}/${k} done)`),await uo("MARK_AS_POSTED",{itemId:x.queueItem.id,additionalItemIds:s})}catch(e){const o=e instanceof Error?e.message:String(e);console.log("[AGP:AutoPost] Routine caught error, auto-skipping:",o),await X(o||"Posting failed")}}async function cn(){if(we||Y||!(x!=null&&x.queueItem)||(O="⚡ Loading Facebook group (পেজ লোড হচ্ছে)...",$(),await Zo(15e3),we||Y))return;if(Ue()){O="Group unavailable on Facebook. Auto-skipping...",$(),await X("Group unavailable on Facebook");return}if(!x.isGroupMatch&&!window.location.href.toLowerCase().includes("/groups/")){O="Wrong group detected. Auto-skipping to next group...",$(),N("Wrong group detected; auto-skipping",!0),await X("Wrong group URL detected");return}if(Re()||xe()){O="Not joined yet; auto-joining group...",$(),N("Auto-joining group",!0),R&&clearInterval(R),R=null,!we&&!Y&&Ze();return}const t=bt();if(t.forbidden){O=`Cannot post: ${t.reason}. Auto-skipping...`,$(),await X(t.reason);return}O="Posting in progress...",$(),R&&clearInterval(R),R=null,!we&&!Y&&Ze()}function $(){var g,b,v,k,h,C,M,E,I,j,z,H,q,Z,V,$e,Me,ce,ne,ke,Ce;if(ft||!T)return;const t=Ie(),e=Je();if(!t.isGroupPage){const D=!!(De!=null&&De.isRunning),ee=!!(De!=null&&De.isPaused),ye=0,y=0,A=0;T.innerHTML=`
      <style>
        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        }
        @keyframes statusFade {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
        .launcher-pill {
          position: fixed;
          bottom: 24px;
          right: 24px;
          background: #19191b;
          color: #ededed;
          padding: 8px 14px;
          border-radius: 9999px;
          display: flex;
          align-items: center;
          gap: 9px;
          border: 1px solid rgba(237, 237, 237, 0.14);
          box-shadow: 0 12px 28px rgba(0, 0, 0, 0.55);
          cursor: pointer;
          z-index: 2147483647;
          user-select: none;
          font-variant-numeric: tabular-nums;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .launcher-pill:hover {
          background: #232325;
          border-color: rgba(237, 237, 237, 0.24);
        }
        .badge-logo {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }
        .launcher-title {
          font-size: 12.5px;
          font-weight: 600;
          letter-spacing: -0.01em;
          color: #ededed;
        }
        .status-pill {
          font-size: 11px;
          font-weight: 500;
          padding: 2px 8px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .status-pill.running {
          background: rgba(76, 195, 138, 0.12);
          color: #4cc38a;
          border: 1px solid rgba(76, 195, 138, 0.3);
        }
        .status-pill.ready {
          background: #232325;
          color: #a1a1a6;
          border: 1px solid rgba(237, 237, 237, 0.08);
        }
        .status-pill.paused {
          background: rgba(229, 160, 68, 0.12);
          color: #e5a044;
          border: 1px solid rgba(229, 160, 68, 0.3);
        }
        .pulse-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #4cc38a;
          animation: statusFade 1.8s ease-in-out infinite;
        }
        .panel-root {
          position: fixed;
          bottom: 24px;
          right: 24px;
          width: 360px;
          max-width: calc(100vw - 24px);
          max-height: calc(100vh - 32px);
          background: #141415;
          color: #ededed;
          border-radius: 14px;
          border: 1px solid rgba(237, 237, 237, 0.14);
          box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
          z-index: 2147483647;
          overflow-y: auto;
          font-variant-numeric: tabular-nums;
        }
        @media (max-width: 480px) {
          .panel-root {
            bottom: 8px !important;
            right: 8px !important;
            left: 8px !important;
            width: auto !important;
            max-width: none !important;
            border-radius: 12px !important;
          }
          .launcher-pill {
            bottom: 12px !important;
            right: 12px !important;
          }
        }
        .panel-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 14px;
          background: #0f0f10;
          border-bottom: 1px solid rgba(237, 237, 237, 0.08);
          user-select: none;
        }
        .header-title {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          font-weight: 600;
          color: #ededed;
          letter-spacing: -0.01em;
        }
        .header-actions {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .icon-btn {
          background: transparent;
          border: none;
          color: #85858b;
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .icon-btn:hover {
          background: #232325;
          color: #ededed;
        }
        .close-btn {
          background: transparent;
          border: none;
          color: #85858b;
          cursor: pointer;
          width: 24px;
          height: 24px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 6px;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .close-btn:hover {
          background: rgba(229, 72, 77, 0.14);
          color: #e5484d;
        }
        .launcher-close-btn {
          color: #85858b;
          width: 20px;
          height: 20px;
          border-radius: 9999px;
          border: none;
          background: #232325;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
          margin-left: 2px;
        }
        .launcher-close-btn:hover {
          background: #e5484d;
          color: #ffffff;
        }
        .panel-body {
          padding: 14px;
        }
        .info-card {
          background: #19191b;
          border: 1px solid rgba(237, 237, 237, 0.08);
          border-radius: 10px;
          padding: 10px 12px;
          margin-bottom: 12px;
        }
        .info-card-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 12px;
          color: #a1a1a6;
          margin-bottom: 6px;
        }
        .info-card-row:last-child {
          margin-bottom: 0;
        }
        .info-card strong {
          color: #ededed;
          font-weight: 500;
        }
        .primary-btn {
          background: #2563eb;
          color: #ffffff;
          width: 100%;
          height: 36px;
          font-size: 12px;
          font-weight: 600;
          padding: 0 12px;
          border-radius: 8px;
          margin-bottom: 8px;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .primary-btn:hover {
          background: #1d4ed8;
        }
        .action-btn {
          background: #232325;
          color: #ededed;
          border: 1px solid rgba(237, 237, 237, 0.08);
          height: 32px;
          padding: 0 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 500;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .action-btn:hover {
          background: #2c2c2f;
          border-color: rgba(237, 237, 237, 0.16);
        }
        .button-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-bottom: 8px;
        }
        .progress-container {
          background: #19191b;
          border: 1px solid rgba(237, 237, 237, 0.08);
          border-radius: 10px;
          padding: 10px 12px;
          margin-bottom: 10px;
        }
        .progress-label {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 11px;
          font-weight: 500;
          color: #ededed;
          margin-bottom: 6px;
        }
        .progress-bar-bg {
          width: 100%;
          height: 4px;
          background: #232325;
          border-radius: 2px;
          overflow: hidden;
        }
        .progress-bar-fill {
          height: 100%;
          background: #4cc38a;
          border-radius: 2px;
          transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1);
        }
      </style>

      ${Le?`
        <div class="launcher-pill" id="agp-launcher-btn" title="Open AI Group Poster assistant">
          <div class="badge-logo">
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
              <rect x="2" y="2" width="24" height="24" rx="6" fill="#2563EB"/>
              <path d="M8.5 10.5H15.5V17.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>
              <path d="M9.5 18.5L18.5 9.5M18.5 9.5H12.5M18.5 9.5V15.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span class="launcher-title">AI Group Poster</span>
          ${D?`
            <span class="status-pill running">
              <span class="pulse-dot"></span>
              Posting (${ye}/${y})
            </span>
          `:ee?`
            <span class="status-pill paused">Paused</span>
          `:`
            <span class="status-pill ready">Ready</span>
          `}
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#85858b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
          <button class="launcher-close-btn" id="agp-launcher-close" title="Close assistant">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      `:`
        <div class="panel-root">
          <div class="panel-header">
            <div class="header-title">
              <div class="badge-logo">
                <svg width="22" height="22" viewBox="0 0 28 28" fill="none">
                  <rect x="2" y="2" width="24" height="24" rx="6" fill="#2563EB"/>
                  <path d="M8.5 10.5H15.5V17.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>
                  <path d="M9.5 18.5L18.5 9.5M18.5 9.5H12.5M18.5 9.5V15.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>
              <span>AI Group Poster</span>
              ${D?'<span class="status-pill running"><span class="pulse-dot"></span> Posting</span>':ee?'<span class="status-pill paused">Paused</span>':'<span class="status-pill ready">Ready</span>'}
            </div>
            <div class="header-actions">
              <button class="icon-btn" id="agp-toggle-btn" title="Minimize">Minimize</button>
              <button class="close-btn" id="agp-close-btn" title="Close assistant">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
          </div>

          <div class="panel-body">
            ${D?`
              <div class="progress-container">
                <div class="progress-label">
                  <span>Posting: <strong style="font-weight:600;">${ye} of ${y}</strong> groups</span>
                  <span>${A}%</span>
                </div>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: ${A}%"></div>
                </div>
              </div>

              <div class="info-card">
                <div class="info-card-row">
                  <span>Current group</span>
                  <strong>Active group</strong>
                </div>
                <div class="info-card-row">
                  <span>Pacing</span>
                  <span style="color: #4cc38a; font-weight: 500;">Immediate</span>
                </div>
              </div>

              

              <button class="action-btn" id="btn-pause-queue" style="width: 100%; margin-bottom: 8px;">
                Pause queue
              </button>
            `:`
              <div class="info-card">
                <div class="info-card-row">
                  <span>Signed in as</span>
                  <strong>${e.name||"Facebook user"}</strong>
                </div>
                <div class="info-card-row">
                  <span>Pacing</span>
                  <span style="color: #ededed; font-weight: 500;">0s delay</span>
                </div>
                <div class="info-card-row">
                  <span>Status</span>
                  <span style="color: #4cc38a; font-weight: 500;">Ready</span>
                </div>
              </div>

              ${ee?`
                <button class="primary-btn" id="btn-resume-queue">
                  Resume posting queue
                </button>
              `:`
                <button class="primary-btn" id="btn-open-dashboard">
                  Open dashboard
                </button>
              `}

              <div class="button-grid">
                <button class="action-btn" id="btn-sync-groups">Sync groups</button>
                <button class="action-btn" id="btn-start-queue">Start queue</button>
              </div>
            `}

            ${D?`
              <button class="action-btn" id="btn-open-dashboard" style="width: 100%;">
                Open dashboard
              </button>
            `:""}
          </div>
        </div>
      `}
    `,(g=T.getElementById("agp-launcher-btn"))==null||g.addEventListener("click",L=>{var _;(_=L.target)!=null&&_.closest("#agp-launcher-close")||(Le=!1,$())}),(b=T.getElementById("agp-toggle-btn"))==null||b.addEventListener("click",()=>{Le=!0,$()}),(v=T.getElementById("agp-close-btn"))==null||v.addEventListener("click",L=>{L.stopPropagation(),$t()}),(k=T.getElementById("agp-launcher-close"))==null||k.addEventListener("click",L=>{L.stopPropagation(),$t()}),(h=T.getElementById("btn-focus-tab"))==null||h.addEventListener("click",()=>{}),(C=T.getElementById("btn-pause-queue"))==null||C.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"PAUSE_QUEUE"},()=>{N("Auto-posting paused"),et()})}),(M=T.getElementById("btn-resume-queue"))==null||M.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"RESUME_QUEUE"},()=>{N("Resuming auto-posting..."),et()})}),(E=T.getElementById("btn-start-queue"))==null||E.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"START_QUEUE"},()=>{N("Starting auto-posting queue..."),et()})}),(I=T.getElementById("btn-sync-groups"))==null||I.addEventListener("click",()=>{window.location.href="https://www.facebook.com/groups/joins/?nav_source=tab"}),(j=T.getElementById("btn-open-dashboard"))==null||j.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"})});return}const o=x==null?void 0:x.group,n=x==null?void 0:x.post,r=(x==null?void 0:x.queueIndex)||1,i=(x==null?void 0:x.totalQueueItems)||1,a=(x==null?void 0:x.postedCount)??Math.max(0,r-1),s=i>0?Math.round(a/i*100):0,l=(x==null?void 0:x.formattedPost)||(n==null?void 0:n.description)||"",c=(x==null?void 0:x.caption)||(n==null?void 0:n.caption)||(n==null?void 0:n.description)||"",u=x!=null&&x.media?x.media.length:n!=null&&n.images?n.images.length:0,d=x?x.isGroupMatch:!0,f=(x==null?void 0:x.expectedGroupName)||(o==null?void 0:o.name)||"Expected Group",p=t.groupName||"Current Page";T.innerHTML=`
    <style>
      * {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      }
      @keyframes fadeInOut {
        0% { opacity: 0; transform: translate(-50%, -4px); }
        15% { opacity: 1; transform: translate(-50%, 0); }
        85% { opacity: 1; transform: translate(-50%, 0); }
        100% { opacity: 0; transform: translate(-50%, -4px); }
      }
      @keyframes statusFade {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.45; }
      }
      .panel-root {
        position: fixed;
        bottom: 24px;
        right: 24px;
        width: 376px;
        max-width: calc(100vw - 24px);
        max-height: calc(100vh - 32px);
        background: #141415;
        color: #ededed;
        border-radius: 14px;
        border: 1px solid rgba(237, 237, 237, 0.14);
        box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
        z-index: 2147483647;
        overflow-y: auto;
        font-variant-numeric: tabular-nums;
      }
      @media (max-width: 640px) {
        .panel-root {
          bottom: 8px !important;
          left: 8px !important;
          right: 8px !important;
          width: auto !important;
          max-width: calc(100vw - 16px) !important;
          max-height: 70vh !important;
          border-radius: 12px !important;
        }
        .panel-body {
          padding: 12px !important;
        }
      }
      .panel-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 12px 14px;
        background: #0f0f10;
        border-bottom: 1px solid rgba(237, 237, 237, 0.08);
        user-select: none;
      }
      .header-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        font-weight: 600;
        color: #ededed;
        letter-spacing: -0.01em;
      }
      .badge-logo {
        width: 22px;
        height: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .autopilot-pill {
        font-size: 10px;
        font-weight: 500;
        background: rgba(76, 195, 138, 0.12);
        color: #4cc38a;
        border: 1px solid rgba(76, 195, 138, 0.3);
        padding: 2px 7px;
        border-radius: 6px;
      }
      .header-actions {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .icon-btn {
        background: transparent;
        border: none;
        color: #85858b;
        cursor: pointer;
        padding: 4px 8px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 500;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .icon-btn:hover {
        background: #232325;
        color: #ededed;
      }
      .icon-btn.close-btn {
        color: #85858b;
        width: 24px;
        height: 24px;
        padding: 0;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-left: 2px;
      }
      .icon-btn.close-btn:hover {
        background: rgba(229, 72, 77, 0.14);
        color: #e5484d;
      }
      .panel-body {
        padding: 14px;
        display: ${Le?"none":"block"};
      }
      .warning-box {
        background: rgba(229, 72, 77, 0.12);
        border: 1px solid rgba(229, 72, 77, 0.32);
        color: #f4a2a5;
        padding: 10px 12px;
        border-radius: 8px;
        margin-bottom: 12px;
        font-size: 11px;
        line-height: 1.45;
      }

      /* Total Posted Progress Bar */
      .progress-container {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 10px;
        padding: 10px 12px;
        margin-bottom: 10px;
      }
      .progress-label {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 11px;
        font-weight: 500;
        color: #ededed;
        margin-bottom: 6px;
      }
      .progress-bar-bg {
        width: 100%;
        height: 4px;
        background: #232325;
        border-radius: 2px;
        overflow: hidden;
      }
      .progress-bar-fill {
        height: 100%;
        background: #4cc38a;
        border-radius: 2px;
        transition: width 300ms cubic-bezier(0.22, 1, 0.36, 1);
      }

      /* Live Auto-Post Status Box */
      .autopost-box {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 10px;
        padding: 10px 12px;
        margin-bottom: 10px;
      }
      .autopost-header {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        font-weight: 500;
        color: #a1a1a6;
        margin-bottom: 3px;
      }
      .pulse-dot {
        width: 6px;
        height: 6px;
        background: #4cc38a;
        border-radius: 50%;
        animation: statusFade 1.8s ease-in-out infinite;
      }
      .autopost-status-text {
        font-size: 12px;
        font-weight: 500;
        color: #ededed;
        line-height: 1.4;
      }

      .meta-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
      }
      .group-name {
        font-size: 12px;
        font-weight: 600;
        color: #ededed;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 210px;
      }
      .queue-badge {
        font-size: 11px;
        font-weight: 500;
        background: #232325;
        color: #a1a1a6;
        padding: 2px 8px;
        border-radius: 6px;
        border: 1px solid rgba(237, 237, 237, 0.08);
        font-variant-numeric: tabular-nums;
      }
      .post-card {
        background: #19191b;
        border: 1px solid rgba(237, 237, 237, 0.08);
        border-radius: 10px;
        padding: 10px 12px;
        margin-bottom: 10px;
      }
      .post-title {
        font-size: 11.5px;
        font-weight: 600;
        color: #ededed;
        margin-bottom: 4px;
      }
      .media-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 10px;
        font-weight: 500;
        background: #232325;
        color: #60a5fa;
        border: 1px solid rgba(237, 237, 237, 0.08);
        padding: 2px 7px;
        border-radius: 6px;
        margin-bottom: 6px;
      }
      .post-preview {
        font-size: 11px;
        color: #a1a1a6;
        max-height: ${gt?"160px":"55px"};
        overflow-y: auto;
        white-space: pre-wrap;
        line-height: 1.45;
        border-left: 2px solid #3b82f6;
        padding-left: 8px;
      }
      .button-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        margin-bottom: 8px;
      }
      .action-btn {
        background: #232325;
        color: #ededed;
        border: 1px solid rgba(237, 237, 237, 0.08);
        height: 32px;
        padding: 0 10px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .action-btn:hover {
        background: #2c2c2f;
        border-color: rgba(237, 237, 237, 0.16);
      }
      .auto-btn {
        background: #2563eb;
        color: #ffffff;
        width: 100%;
        height: 36px;
        font-size: 12px;
        font-weight: 600;
        padding: 0 12px;
        border-radius: 8px;
        margin-bottom: 6px;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .auto-btn:hover {
        background: #1d4ed8;
      }
      .auto-btn.running {
        background: #e5a044;
        color: #141415;
      }
      .auto-btn.running:hover {
        background: #d4923a;
      }
      .primary-btn {
        background: #ededed;
        color: #141415;
        border: none;
        width: 100%;
        height: 34px;
        font-size: 12px;
        font-weight: 600;
        padding: 0 12px;
        border-radius: 8px;
        margin-bottom: 8px;
      }
      .primary-btn:hover {
        background: #d8d8dc;
      }
      .workflow-row {
        display: flex;
        gap: 6px;
      }
      .secondary-btn {
        flex: 1;
        height: 30px;
        background: #19191b;
        color: #a1a1a6;
        border: 1px solid rgba(237, 237, 237, 0.08);
        padding: 0 8px;
        border-radius: 8px;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 150ms cubic-bezier(0.22, 1, 0.36, 1), color 150ms cubic-bezier(0.22, 1, 0.36, 1);
      }
      .secondary-btn:hover {
        background: #232325;
        color: #ededed;
      }
      .link-btn {
        background: transparent;
        color: #60a5fa;
        border: none;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        padding: 4px;
        margin-top: 6px;
        width: 100%;
        text-align: center;
      }
      .link-btn:hover {
        color: #93c5fd;
        text-decoration: underline;
      }
    </style>

    <div class="panel-root">
      <div class="panel-header">
        <div class="header-title">
          <div class="badge-logo">
            <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
              <rect x="2" y="2" width="24" height="24" rx="6" fill="#2563EB"/>
              <path d="M8.5 10.5H15.5V17.5" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity="0.45"/>
              <path d="M9.5 18.5L18.5 9.5M18.5 9.5H12.5M18.5 9.5V15.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
          <span>AI Group Poster</span>
          <span class="autopilot-pill">Active</span>
        </div>
        <div class="header-actions">
          <button class="icon-btn" id="agp-toggle-btn">
            ${Le?"Expand":"Minimize"}
          </button>
          <button class="icon-btn close-btn" id="agp-close-btn" title="Close assistant">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
      </div>

      <div class="panel-body">
        ${d?"":`
          <div class="warning-box">
            <strong style="font-weight: 600;">Wrong group detected</strong><br/>
            Expected: <strong>${f}</strong><br/>
            Current page: <em>${p}</em><br/>
            <span style="font-size: 11px; color: #f4a2a5;">Skipping to next group...</span>
          </div>
        `}

        <div class="progress-container">
          <div class="progress-label">
            <span>Posted: <strong style="font-weight: 600;">${a} of ${i}</strong> groups</span>
            <span>${s}%</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width: ${s}%"></div>
          </div>
        </div>

        <div class="autopost-box">
          <div class="autopost-header">
            <span class="pulse-dot"></span>
            <span>${Y?"Posting in progress":we?"Queue paused":"Queue active"}</span>
          </div>
          <div class="autopost-status-text">${O}</div>
        </div>

        <div class="meta-row">
          <span class="group-name" title="${f}">${f}</span>
          <span class="queue-badge">${r} / ${i}</span>
        </div>

        <div class="post-card">
          <div class="post-title">${(n==null?void 0:n.productName)||(n==null?void 0:n.title)||"Prepared listing"}</div>
          ${u>0?((n==null?void 0:n.images)||(x==null?void 0:x.media)||[]).some(D=>D.includes("video")||D.includes("data:video")||D.endsWith(".mp4")||D.endsWith(".webm")||D.endsWith(".mov"))?`<div class="media-badge" style="color:#4cc38a;border-color:rgba(76,195,138,0.3);">Video attached (${u})</div>`:`<div class="media-badge">${u} photos attached</div>`:""}
          <div class="post-preview">${c||l||"No prepared caption."}</div>
        </div>

        <button class="auto-btn ${Y?"running":""}" id="btn-auto-post">
          ${Y?"Pause auto-posting":"Auto-post now"}
        </button>

        ${Re()||xe()?`<button class="action-btn" id="btn-auto-join" style="background:#232325;color:#60a5fa;border-color:rgba(59,130,246,0.35);font-weight:600;margin-bottom:6px;width:100%;">
                Join group automatically
              </button>`:""}

        <button class="action-btn primary-btn" id="btn-mark-posted">
          Mark posted and open next
        </button>

        <div class="button-grid" style="grid-template-columns: repeat(3, minmax(0, 1fr));">
          <button class="action-btn" id="btn-toggle-caption">
            ${gt?"Collapse":"View"}
          </button>
          <button class="action-btn" id="btn-copy-caption">Copy</button>
          <button class="action-btn" id="btn-paste-caption" style="color: #60a5fa; border-color: rgba(59, 130, 246, 0.35);" title="Paste caption into composer">Paste</button>
        </div>

        <div class="workflow-row">
          <button class="secondary-btn" id="btn-skip">Skip group</button>
          <button class="secondary-btn" id="btn-pause">Pause session</button>
        </div>

        <button class="link-btn" id="btn-open-dashboard">
          Open extension dashboard
        </button>
      </div>
    </div>
  `,(z=T.getElementById("agp-toggle-btn"))==null||z.addEventListener("click",()=>{Le=!Le,$()}),(H=T.getElementById("agp-close-btn"))==null||H.addEventListener("click",D=>{D.stopPropagation(),$t()}),(q=T.getElementById("btn-auto-post"))==null||q.addEventListener("click",()=>{Y?(we=!0,Y=!1,O="Auto-posting paused by user",R&&clearInterval(R),N("Auto-posting paused"),$()):(we=!1,R&&clearInterval(R),Ze())}),(Z=T.getElementById("btn-auto-join"))==null||Z.addEventListener("click",async()=>{const D=T==null?void 0:T.getElementById("btn-auto-join");D&&(D.textContent="⏳ Joining..."),(await lo()).isInstantMember&&Ze()}),(V=T.getElementById("btn-toggle-caption"))==null||V.addEventListener("click",()=>{gt=!gt,$()}),($e=T.getElementById("btn-copy-caption"))==null||$e.addEventListener("click",async()=>{const ee=kt(c||l).replace(/\r\n/g,`
`).replace(/\r/g,`
`).trim(),ye=At(ee);await to(ee,ye)&&N("📋 Caption & Design copied (Ctrl+V ready)!")}),(Me=T.getElementById("btn-paste-caption"))==null||Me.addEventListener("click",async()=>{const ee=kt(c||l).replace(/\r\n/g,`
`).replace(/\r/g,`
`).trim(),ye=document.querySelector('[role="dialog"]')||document.body;N("✨ Pasting caption with exact styling..."),await no(ye,ee)?N("✅ Caption pasted with exact design!"):N("⚠️ Click inside post box and press Ctrl+V",!0)}),(ce=T.getElementById("btn-mark-posted"))==null||ce.addEventListener("click",()=>{var D;R&&clearInterval(R);try{window.onbeforeunload=null}catch{}chrome.runtime.sendMessage({type:"MARK_AS_POSTED",payload:{itemId:(D=x==null?void 0:x.queueItem)==null?void 0:D.id}},()=>{N("Marked as Posted! Moving to next group...")})}),(ne=T.getElementById("btn-skip"))==null||ne.addEventListener("click",()=>{var D;R&&clearInterval(R);try{window.onbeforeunload=null}catch{}chrome.runtime.sendMessage({type:"SKIP_CURRENT_ITEM",payload:{itemId:(D=x==null?void 0:x.queueItem)==null?void 0:D.id,reason:"Skipped by user"}},()=>{N("Skipped group. Moving to next...")})}),(ke=T.getElementById("btn-pause"))==null||ke.addEventListener("click",()=>{R&&clearInterval(R),we=!0,Y=!1,chrome.runtime.sendMessage({type:"PAUSE_QUEUE"},()=>{N("Posting Session Paused")})}),(Ce=T.getElementById("btn-open-dashboard"))==null||Ce.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"})})}function dn(){ft||(Se||(Se=document.createElement("div"),Se.id="ai-group-poster-dock-root",document.body.appendChild(Se),T=Se.attachShadow({mode:"open"})),$())}function et(){var o;if(ft)return;const t=Ie(),e=Je();if(e.isLoggedIn&&chrome.runtime.sendMessage({type:"FB_USER_PROFILE_DETECTED",payload:e}),t.isGroupPage){chrome.runtime.sendMessage({type:"FB_PAGE_DETECTED",payload:{url:t.canonicalUrl,groupIdOrSlug:t.groupIdOrSlug,pageTitle:t.groupName}});const n=(r=0)=>{chrome.runtime.sendMessage({type:"GET_ACTIVE_POST_FOR_TAB",payload:{url:t.canonicalUrl}},i=>{if(chrome.runtime.lastError){r<2&&setTimeout(()=>n(r+1),450*(r+1));return}if(i!=null&&i.isUserTab){r<1&&setTimeout(()=>n(r+1),450);return}i&&i.payload&&(x=i.payload,dn(),x&&x.queueItem&&cn())})};n(0)}else Ro()&&(console.log("[AGP:Content] Facebook Group Search Page detected."),Tt(),typeof chrome<"u"&&((o=chrome.storage)!=null&&o.local)&&chrome.storage.local.get(["agp_pending_auto_join","agp_auto_join_config"],n=>{const r=n==null?void 0:n.agp_pending_auto_join,i=n==null?void 0:n.agp_auto_join_config;if(r&&r.active&&Date.now()-(r.requestedAt||0)<9e4){console.log("[AGP:Content] Detected pending Auto-Join request. Starting auto-joiner..."),chrome.storage.local.remove("agp_pending_auto_join");const a=r.config||i||{searchUrl:window.location.href,delaySec:0,maxGroups:0,autoAnswerQuestions:!0,defaultAnswer:"Yes, I agree to the group rules and guidelines.",saveToGroups:!0};Tt(a),setTimeout(()=>{te.getInstance().start(a)},1500)}}))}let tt=!1;function po(t=0,e){if(typeof document>"u"||!document.body)return;tt=!1;const o=document.getElementById("agp-sync-window-overlay");o&&o.remove();const n=document.createElement("div");n.id="agp-sync-window-overlay",n.innerHTML=`
    <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
      <div style="display: flex; align-items: center; gap: 8px;">
        <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: #4cc38a;"></span>
        <span style="font-weight: 600; font-size: 13.5px; color: #ededed; letter-spacing: -0.01em;">
          Syncing Facebook groups
        </span>
      </div>
      <div id="agp-sync-counter-badge" style="background: #232325; border: 1px solid rgba(237, 237, 237, 0.1); color: #4cc38a; font-weight: 500; font-size: 11px; padding: 2px 8px; border-radius: 6px; font-variant-numeric: tabular-nums;">
        ${t} found
      </div>
    </div>
    <div id="agp-sync-status-text" style="font-size: 12px; color: #ededed; margin-bottom: 4px; font-weight: 500;">
      Scrolling automatically to scan joined groups...
    </div>
    <div style="font-size: 11px; color: #85858b; margin-bottom: 12px;">
      Keep this tab active while scanning completes.
    </div>
    <div style="display: flex; gap: 8px;">
      <button id="agp-sync-finish-btn" type="button" style="flex: 1; height: 34px; background: #2563eb; color: #ffffff; font-weight: 600; font-size: 12px; padding: 0 12px; border-radius: 8px; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; font-variant-numeric: tabular-nums;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        Save and finish (<span id="agp-sync-btn-count">${t}</span>)
      </button>
      <button id="agp-sync-cancel-btn" type="button" style="height: 34px; background: #232325; color: #a1a1a6; font-weight: 500; font-size: 12px; padding: 0 12px; border-radius: 8px; border: 1px solid rgba(237, 237, 237, 0.1); cursor: pointer;">
        Cancel
      </button>
    </div>
  `,n.style.cssText=`
    position: fixed;
    top: 18px;
    left: 50%;
    transform: translateX(-50%);
    width: 380px;
    max-width: 90vw;
    background: #141415;
    color: #ededed;
    padding: 14px 16px;
    border-radius: 12px;
    border: 1px solid rgba(237, 237, 237, 0.14);
    box-shadow: 0 18px 44px rgba(0, 0, 0, 0.65);
    z-index: 2147483647;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    pointer-events: auto;
    text-align: left;
    line-height: 1.45;
  `,document.body.appendChild(n);const r=document.getElementById("agp-sync-finish-btn");r&&(r.onclick=()=>{tt=!0,r.innerHTML="<span>Saving...</span>",r.style.opacity="0.7",r.style.pointerEvents="none"});const i=document.getElementById("agp-sync-cancel-btn");i&&(i.onclick=()=>{tt=!0,ot()})}function mt(t,e){const o=document.getElementById("agp-sync-counter-badge");o&&(o.innerText=e?`${t} / ${e} Found`:`${t} Found`);const n=document.getElementById("agp-sync-btn-count");n&&(n.innerText=String(t));const r=document.getElementById("agp-sync-status-text");r&&t>0&&(r.innerText=`Found ${t} groups. Scrolling for more...`)}function ot(){const t=document.getElementById("agp-sync-window-overlay");t&&t.remove()}let ht=null;chrome.runtime.onMessage.addListener((t,e,o)=>{if(t.type==="START_GROUP_DISCOVERY")return(async()=>{try{console.log("[AGP:Content] Starting deep group discovery scan on current Facebook page...");const n=Je(),r=n.userId||n.name||void 0;po(),go();const i=await Dt({maxRounds:350,stagnantLimit:35,scrollDelayMs:300,accountContext:r,shouldStop:()=>tt,onBatchDiscovered:async(c,u,d)=>{ht=d;const f=yt(),p=[...c];for(const g of f)p.find(b=>b.groupId.toLowerCase()===g.groupId.toLowerCase())||p.push(g);mt(p.length);try{chrome.runtime.sendMessage({type:"GROUP_BATCH_DISCOVERED",payload:{liveGroups:p,verifiedCount:p.length,duplicatesRemoved:(d==null?void 0:d.duplicatesRemoved)||0,debugMetrics:d}})}catch{}try{await st(p,{syncMode:"merge",accountContext:r})}catch(g){console.warn("[AGP:Content] Progressive batch merge error:",g)}},onProgress:(c,u,d,f)=>{ht=f;const p=he.size,g=Math.max(c,p);mt(g,d);try{chrome.runtime.sendMessage({type:"GROUP_DISCOVERY_PROGRESS",payload:{foundCount:g,status:u,targetCount:d,debugMetrics:f}})}catch{}}}),a=yt();if(a.length>0)try{await st(a,{syncMode:"merge",accountContext:r})}catch{}const s=[...i.groups];for(const c of a)s.find(u=>u.groupId.toLowerCase()===c.groupId.toLowerCase())||s.push(c);const l=Math.max(i.totalFound,s.length);ht=i.debugMetrics,ot(),o({success:!0,payload:{groups:s,sourceUrl:window.location.href,isLoggedIn:i.isLoggedIn,totalFoundOnPage:l,profile:n,outcome:i.outcome,completionReason:i.completionReason,isPartial:i.isPartial,debugMetrics:i.debugMetrics}})}catch(n){ot();const r=n instanceof Error?n.message:String(n);o({success:!1,error:r})}})(),!0;if(t.type==="CANCEL_GROUP_DISCOVERY")return ot(),N("AI Group Poster: Discovery cancelled.",!0),o({success:!0}),!1;if(t.type==="GET_DEBUG_METRICS")return o({success:!0,debugMetrics:ht}),!1;if(t.type==="CHECK_FACEBOOK_SESSION"){const n=rt(),r=Je();return o({success:!0,isLoggedIn:n,profile:r,currentUrl:window.location.href}),!1}if(t.type==="GET_FACEBOOK_USER_INFO")return(async()=>{try{const n=rt(),r=Je();let a=wt(r.userId||r.name||void 0).items;o({success:!0,isLoggedIn:n,profile:r,groups:a,totalGroups:a.length,currentUrl:window.location.href})}catch(n){const r=n instanceof Error?n.message:String(n);o({success:!1,error:r})}})(),!0;if(t.type==="START_AUTO_JOIN"||t.type==="AUTO_JOIN_START_ON_PAGE")return(async()=>{try{const n=t.payload||{},r={...n,delaySec:typeof n.delaySec=="number"?n.delaySec:0};Tt(r);const i=await te.getInstance().start(r);o({success:!0,state:i})}catch(n){const r=n instanceof Error?n.message:String(n);o({success:!1,error:r})}})(),!0;if(t.type==="PAUSE_AUTO_JOIN"||t.type==="AUTO_JOIN_PAUSE_ON_PAGE")return te.getInstance().pause(),o({success:!0}),!1;if(t.type==="RESUME_AUTO_JOIN"||t.type==="AUTO_JOIN_RESUME_ON_PAGE")return te.getInstance().resume(),o({success:!0}),!1;if(t.type==="STOP_AUTO_JOIN"||t.type==="AUTO_JOIN_STOP_ON_PAGE")return te.getInstance().stop(),o({success:!0}),!1;if(t.type==="GET_AUTO_JOIN_STATE"){const n=te.getInstance().getState();return o({success:!0,state:n}),!1}});let Gt=!1,he=new Map;function go(){if(typeof window>"u"||window.__agpFetchIntercepted)return;window.__agpFetchIntercepted=!0;const t=window.fetch;window.fetch=async function(...e){var n;const o=await t.apply(this,e);try{const r=typeof e[0]=="string"?e[0]:((n=e[0])==null?void 0:n.url)||"";(r.includes("/api/graphql")||r.includes("graphql"))&&o.clone().text().then(a=>{a.includes("Group")&&(a.includes("/groups/")||a.includes('__typename":"Group"'))&&un(a)}).catch(()=>{})}catch{}return o},console.log("[AGP:Content] GraphQL response interceptor installed")}function un(t){try{const e=/"__typename"\s*:\s*"Group"[^}]*?"id"\s*:\s*"(\d+)"[^}]*?"name"\s*:\s*"([^"]+)"/g;let o;for(;(o=e.exec(t))!==null;){const r=o[1],i=o[2].trim();r&&i&&i.length>=2&&he.set(r,{name:i,id:r})}const n=/"node"\s*:\s*\{\s*"__typename"\s*:\s*"Group"\s*,\s*"id"\s*:\s*"(\d+)"\s*,\s*"name"\s*:\s*"([^"]+)"/g;for(;(o=n.exec(t))!==null;){const r=o[1],i=o[2].trim();r&&i&&i.length>=2&&he.set(r,{name:i,id:r})}he.size>0&&console.log(`[AGP:Content] GraphQL interceptor: total ${he.size} groups captured`)}catch{}}function yt(){const t=[];for(const[e,o]of he)t.push({name:o.name,url:`https://www.facebook.com/groups/${e}/`,groupId:e,privacy:"UNKNOWN",imageUrl:o.imageUrl});return t}async function fo(){const t=window.location.href.toLowerCase();if((t.includes("/groups/joins")||t.includes("category=membership"))&&!Gt){Gt=!0,console.log("[AGP:Content] Detected Your Groups page (/groups/joins/)! Starting full auto-scan of all joined groups..."),N("AI Group Poster: Auto-scanning your joined groups..."),go(),po(0);try{const e=await Dt({maxRounds:350,stagnantLimit:35,scrollDelayMs:300,shouldStop:()=>tt,onBatchDiscovered:async(r,i)=>{const a=yt(),s=[...r];for(const l of a)s.find(c=>c.groupId===l.groupId)||s.push(l);mt(s.length);try{await st(s,{syncMode:"merge"})}catch(l){console.warn("[AGP:Content] Batch save err:",l)}},onProgress:(r,i,a)=>{const s=he.size,l=Math.max(r,s);mt(l,a),N(`AI Group Poster: Found ${l}${a?` / ${a}`:""} groups...`);try{chrome.runtime.sendMessage({type:"GROUP_DISCOVERY_PROGRESS",payload:{foundCount:l,status:i,targetCount:a}})}catch{}}}),o=yt();if(o.length>0)try{await st(o,{syncMode:"merge"}),console.log(`[AGP:Content] Final merge: added ${o.length} intercepted groups`)}catch{}const n=Math.max(e.totalFound,he.size);N(`AI Group Poster: Sync complete! Found ${n} groups.`)}catch(e){console.warn("[AGP:Content] Auto-scan err:",e)}finally{Gt=!1,setTimeout(ot,1500)}}}window.addEventListener("message",t=>{if(!(t.source!==window||!t.data)){if(t.data.type==="AGP_MAIN_GRAPHQL_GROUPS"&&Array.isArray(t.data.groups)){for(const e of t.data.groups)e.id&&e.name&&he.set(e.id,{name:e.name,id:e.id});console.log(`[AGP:Content] Intercepted ${he.size} groups from MAIN world GraphQL`)}t.data.type==="AGP_MAIN_URL_CHANGED"&&nt()}}),chrome.runtime.onMessage.addListener(t=>{t&&t.type==="AGP_NAVIGATE_TO_GROUP"&&nt()}),mo(),et(),setTimeout(fo,100);let bo=window.location.href;function nt(){window.location.href!==bo&&(bo=window.location.href,mo(),et(),setTimeout(fo,100))}function mo(){const t=window.location.hostname.toLowerCase();if(t.startsWith("m.")||t.includes("mbasic.")){try{if(sessionStorage.getItem("agp_mobile_banner_dismissed")==="1")return}catch{}if(document.getElementById("agp-mobile-banner"))return;const e=document.createElement("div");e.id="agp-mobile-banner",e.style.cssText=`
      position: fixed;
      top: 8px;
      left: 8px;
      right: 8px;
      z-index: 2147483646;
      background: #19191b;
      border: 1px solid rgba(237, 237, 237, 0.14);
      border-radius: 10px;
      padding: 8px 12px;
      color: #ededed;
      font-family: -apple-system, Roboto, sans-serif;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    `,e.innerHTML=`
      <div style="font-size: 11px; line-height: 1.4; color: #a1a1a6;">
        <strong style="font-weight: 600; color: #ededed;">AI Group Poster:</strong> Mobile web active. For full desktop composer tools in Kiwi Browser, open menu (<strong style="color:#ededed;">⋮</strong>) and enable <strong style="color:#ededed;">Desktop site</strong>.
      </div>
      <button id="agp-close-banner-btn" type="button" aria-label="Dismiss tip" style="background: #232325; border: 1px solid rgba(237,237,237,0.1); border-radius: 6px; color: #ededed; font-size: 12px; cursor: pointer; width: 24px; height: 24px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center;">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    `,document.body.appendChild(e);const o=document.getElementById("agp-close-banner-btn");o&&(o.onclick=()=>{try{sessionStorage.setItem("agp_mobile_banner_dismissed","1")}catch{}e.remove()})}}window.addEventListener("popstate",nt,{passive:!0}),window.addEventListener("hashchange",nt,{passive:!0}),setInterval(nt,1e3);let je=null;function pn(){if(Y||x&&x.queueItem)try{je||(je=chrome.runtime.connect({name:"AGP_QUEUE_KEEPALIVE"}),je.onDisconnect.addListener(()=>{je=null})),je.postMessage({type:"PING",timestamp:Date.now()})}catch{je=null}}setInterval(pn,8e3),setInterval(()=>{if(Y||x&&x.queueItem)try{chrome.runtime.sendMessage({type:"KEEPALIVE_PING"},()=>{chrome.runtime.lastError})}catch{}},5e3)})();
