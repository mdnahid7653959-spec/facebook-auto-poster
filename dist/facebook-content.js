var an=Object.defineProperty;var ln=(Pe,be,Ie)=>be in Pe?an(Pe,be,{enumerable:!0,configurable:!0,writable:!0,value:Ie}):Pe[be]=Ie;var Ae=(Pe,be,Ie)=>ln(Pe,typeof be!="symbol"?be+"":be,Ie);(function(){"use strict";function Pe(t){const e=[];if(!t||typeof t!="string")return{valid:!1,errors:["URL is required"]};const n=t.trim();if(!n)return{valid:!1,errors:["URL cannot be empty"]};let o=n;/^https?:\/\//i.test(o)||(o="https://"+o);let r;try{r=new URL(o)}catch{return{valid:!1,errors:["Invalid URL format"]}}const i=["facebook.com","www.facebook.com","web.facebook.com","m.facebook.com"],a=r.hostname.toLowerCase();i.some(g=>a===g||a.endsWith("."+g))||e.push("URL must be a Facebook domain (e.g. facebook.com, web.facebook.com)");const l=r.pathname.split("/").filter(Boolean),c=l.indexOf("groups");if(c===-1||c>=l.length-1)return e.push("URL must point directly to a Facebook group (e.g. /groups/group_name)"),{valid:!1,errors:e};const u=decodeURIComponent(l[c+1]);if(!u||["feed","discover","joins","about","settings","notifications","search","categories","create","help","privacy","support"].includes(u.toLowerCase()))return e.push("URL must point to a specific group, not a feed or discovery page"),{valid:!1,errors:e};const b=l.slice(c+2).map(g=>g.toLowerCase()),p=["permalink","posts","user","photos","videos","events","files","stories"];if(b.some(g=>p.includes(g)))return e.push("URL points to an individual post or permalink inside a group, not the group itself"),{valid:!1,errors:e};if(r.searchParams.has("comment_id")||r.searchParams.has("notif_id")||r.searchParams.has("notif_t"))return e.push("URL is a notification or comment permalink, not a group page"),{valid:!1,errors:e};const f=`https://www.facebook.com/groups/${u}/`;return{valid:e.length===0,errors:e,cleanUrl:f,groupId:u}}const be={META_OG_TITLE:'meta[property="og:title"]',HEADER_H1:'h1[dir="auto"], h1 span'};function Ie(){if(typeof window>"u")return{isGroupPage:!1,groupIdOrSlug:"",groupName:"",canonicalUrl:"",isReady:!1};const t=window.location.href,e=Pe(t);if(!e.valid||!e.groupId)return{isGroupPage:!1,groupIdOrSlug:"",groupName:"",canonicalUrl:t,isReady:!1};let n="";const o=document.querySelector(be.META_OG_TITLE);if(o&&o.content&&(n=o.content.replace(/\s*\|\s*Facebook.*$/i,"").trim()),!n){const i=document.querySelector(be.HEADER_H1);i&&i.innerText&&(n=i.innerText.trim())}!n&&document.title&&(n=document.title.replace(/\s*\|\s*Facebook.*$/i,"").trim()),n||(n=e.groupId.replace(/[-_.]+/g," "),n=n.charAt(0).toUpperCase()+n.slice(1));const r=document.readyState==="interactive"||document.readyState==="complete";return{isGroupPage:!0,groupIdOrSlug:e.groupId,groupName:n,canonicalUrl:e.cleanUrl||t,isReady:r}}const vt=new Set(["feed","discover","create","notifications","search","categories","joins","member-requests","expert_badge","settings","about","events","media","files","chats","manage","canvas","support","buy_sell_discussion","permalink","user","profile.php","hashtag","messages","marketplace","stories","reels","watch","gaming","members","photos","videos","posts"]),ze=new Set(["view group","visit","open","view","join","group","groups","view all","see all","see more","গ্রুপ দেখুন","দেখুন","সব দেখুন","যোগ দিন","গ্রুপে যান","আরও দেখুন"]);function bo(t){const e={"০":"0","১":"1","২":"2","৩":"3","৪":"4","৫":"5","৬":"6","৭":"7","৮":"8","৯":"9"};return t.replace(/[০-৯]/g,n=>e[n]||n)}function mo(t){if(typeof document>"u")return{count:null,status:"UNAVAILABLE",rawText:""};const n=Array.from(document.querySelectorAll('h1, h2, h3, h4, span[dir="auto"], strong, div, p')),o=[/(?:All groups you['’]?ve joined|Groups you['’]?ve joined)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i,/(?:আপনার যোগ দেওয়া সমস্ত গ্রুপ|আপনার যোগ দেওয়া সব গ্রুপ|আপনি যেসব গ্রুপে যোগ দিয়েছেন|যোগ দেওয়া সমস্ত গ্রুপ|যোগ দেওয়া সব গ্রুপ|যোগ দেওয়া গ্রুপ|সব গ্রুপ)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i,/^All groups you['’]?ve joined\s*[:\-•]?\s*([0-9,kKmM\u09E6-\u09EF.]+)$/i],r=[/(?:Joined Groups|Your Groups|আমার গ্রুপ)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i,/(?:Groups|গ্রুপ)\s*\(([0-9,kKmM\u09E6-\u09EF.]+)\)/i],i=a=>{const s=bo(a).replace(/,/g,"").trim().toLowerCase();if(s.endsWith("k")){const c=parseFloat(s.replace("k",""));return isNaN(c)?null:Math.round(c*1e3)}if(s.endsWith("m")){const c=parseFloat(s.replace("m",""));return isNaN(c)?null:Math.round(c*1e6)}const l=parseInt(s,10);return isNaN(l)?null:l};for(const a of n){const s=(a.textContent||"").trim();if(!(s.length>120||s.length<3))for(const l of o){const c=s.match(l);if(c&&c[1]){const u=i(c[1]);if(u!==null&&u>0)return{count:u,status:"CONFIRMED",rawText:s}}}}for(const a of n){const s=(a.textContent||"").trim();if(!(s.length>80||s.length<3))for(const l of r){const c=s.match(l);if(c&&c[1]){const u=i(c[1]);if(u!==null&&u>0)return{count:u,status:"UNCERTAIN",rawText:s}}}}return{count:null,status:"UNAVAILABLE",rawText:""}}function ho(t=document){const e=["end of results","no more groups to show","you’ve reached the end","you've reached the end","সব গ্রুপ দেখানো হয়েছে","ফলাফলের সমাপ্তি"],n=t.querySelectorAll('div[role="status"], span[dir="auto"], div, p');for(const o of n){const r=(o.textContent||"").trim().toLowerCase();if(!(r.length>100||r.length<5)){for(const i of e)if(r.includes(i))return!0}}return!1}function Fe(t){if(!t)return"";let e=t.trim();return e=e.replace(/^(?:Profile photo of|Profile picture of|Photo of|Cover photo of|প্রোফাইল ছবি|কভার ছবি)\s*/i,""),e=e.replace(/^(?:Visit group|Visit|Open group|Open|View group|View|গ্রুপ দেখুন|দেখুন|গ্রুপে যান)\s*/i,""),e=e.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i,""),e=e.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i,""),e=e.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i,""),e=e.replace(/\s*·\s*\d+.*members.*$/i,""),e=e.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i,""),e=e.replace(/\s*·\s*[^\n]+/i,""),e.trim()}function yo(t){var d,b;const e=p=>({valid:!1,reason:p,name:"",url:"",groupId:"",privacy:"UNKNOWN"}),n=t.href||t.getAttribute("href")||"";if(!n||!n.includes("/groups/"))return e("Not a group link");if(n.includes("/permalink/")||n.includes("/posts/")||n.includes("/photos/")||n.includes("/videos/")||n.includes("comment_id=")||n.includes("notif_id="))return e("Post or photo permalink, not a group home");let o="";try{const f=new URL(n,"https://www.facebook.com").pathname.split("/").filter(Boolean),g=f.indexOf("groups");if(g!==-1&&f[g+1]){const y=f[g+1];try{o=decodeURIComponent(y)}catch{o=y}if(f.length>g+2){const x=f[g+2].toLowerCase();if(["posts","permalink","photos","videos","user","media"].includes(x))return e("Post or photo permalink, not a group home")}}}catch{return e("Malformed URL")}if(!o||vt.has(o.toLowerCase()))return e("Non-group system path");if(t.closest('[aria-label*="Notification" i], [aria-label*="বিজ্ঞপ্তি" i], [data-pagelet*="Notification" i]'))return e("Inside notification flyout");let r=t.closest('div[role="listitem"], div[role="article"], div[role="gridcell"], li, div[role="row"]');if(!r){let p=t.parentElement;for(let f=0;f<7&&p&&p!==document.body;f++){const g=(p.textContent||"").toLowerCase(),y=p.querySelectorAll?p.querySelectorAll('a[href*="/groups/"]').length:0;if(y>=1&&y<=5&&(g.includes("view group")||g.includes("visited")||g.includes("last active")||g.includes("গ্রুপ দেখুন"))){r=p;break}p=p.parentElement}r||(r=((d=t.parentElement)==null?void 0:d.parentElement)||t.parentElement)}if(r){const p=(r.textContent||"").toLowerCase();if(p.includes("sponsored")||p.includes("বিজ্ঞাপন")||r.querySelector('[aria-label*="Sponsored" i], [aria-label*="বিজ্ঞাপন" i]'))return e("Sponsored advertisement");if((r.querySelectorAll?Array.from(r.querySelectorAll('a[href*="/groups/"]')):[]).length<=4){if(p.includes("requested to join")||p.includes("অনুরোধ পাঠানো হয়েছে")||p.includes("answer questions")||p.includes("update responses")||p.includes("suggested for you")||p.includes("আপনার জন্য প্রস্তাবিত")||p.includes("suggested groups")||p.includes("প্রস্তাবিত গ্রুপ"))return e("Unjoined or suggested group");if(r.querySelectorAll){const y=Array.from(r.querySelectorAll('button, [role="button"]'));for(const x of y){const h=(x.textContent||x.getAttribute("aria-label")||"").trim().toLowerCase();if((h==="join"||h==="join group"||h==="যোগ দিন"||h==="গ্রুপে যোগ দিন"||h==="request to join")&&!p.includes("view group")&&!p.includes("গ্রুপ দেখুন")&&!p.includes("visited")&&!p.includes("last active"))return e("Card has Join button, not joined")}}}}let i="";const a=(t.getAttribute("aria-label")||"").trim();if(a&&a.length>=2&&!ze.has(a.toLowerCase())&&(i=Fe(a)),!i){const p=(t.textContent||t.innerText||"").trim(),f=Fe(p);f&&f.length>=2&&!ze.has(f.toLowerCase())&&(i=f)}if(!i){const p=Array.from(t.querySelectorAll('h1, h2, h3, h4, span[dir="auto"], strong, span'));for(const f of p){const g=Fe((f.textContent||"").trim()),y=g.toLowerCase();if(g.length>=2&&!ze.has(y)&&!y.includes("last active")&&!y.includes("you last visited")&&!y.includes("members")&&!y.includes("সদস্য")&&!y.includes("ago")){i=g;break}}}if(!i&&r){const p=r.querySelector('h1, h2, h3, h4, [role="heading"]');if(p&&p.textContent){const f=Fe(p.textContent.trim());f.length>=2&&!ze.has(f.toLowerCase())&&(i=f)}}if(!i&&r){const p=Array.from(r.querySelectorAll('h1, h2, h3, h4, span[dir="auto"], strong, a[href*="/groups/"] > span, a[href*="/groups/"], div[dir="auto"]'));for(const f of p){if(f===t)continue;const g=Fe((f.textContent||"").trim()),y=g.toLowerCase();if(g.length>=2&&g.length<200&&!ze.has(y)&&!y.includes("view group")&&!y.includes("you last visited")&&!y.includes("last active")&&!y.includes("members")&&!y.includes("সদস্য")&&!y.includes("hours ago")&&!y.includes("minutes ago")&&!y.includes("days ago")&&!y.includes("weeks ago")&&!y.includes("ঘণ্টা আগে")&&!y.includes("দিন আগে")&&!y.includes("সপ্তাহ আগে")&&!/^\d+\s*(hours?|minutes?|days?|weeks?)\s*ago$/i.test(y)){i=g;break}}}i||(i=o.split(/[-_.]+/).filter(Boolean).map(p=>p.charAt(0).toUpperCase()+p.slice(1)).join(" "));let s="";const l=r!=null&&r.querySelector?r.querySelector("img, image")||t.querySelector("img, image"):null;l&&(s=l.getAttribute("src")||l.getAttribute("href")||((b=l.href)==null?void 0:b.baseVal)||"",(s.includes("/rsrc.php/")||s.includes("spacer")||s.includes("1x1"))&&(s=""));let c="UNKNOWN";const u=p=>{const f=(p||"").toLowerCase();return f.includes("public group")||f.includes("পাবলিক গ্রুপ")||f.includes("public")||f.includes("পাবলিক")?"PUBLIC":f.includes("private group")||f.includes("প্রাইভেট গ্রুপ")||f.includes("private")||f.includes("প্রাইভেট")?"PRIVATE":"UNKNOWN"};if(r){const p=u(r.textContent||"");if(p!=="UNKNOWN")c=p;else if(r.querySelectorAll){const f=Array.from(r.querySelectorAll("span, div, p"));for(const g of f){const y=u(g.textContent||"");if(y!=="UNKNOWN"){c=y;break}}}}return c==="UNKNOWN"&&(c=u(t.textContent||"")),{valid:!0,name:i,url:`https://www.facebook.com/groups/${o}/`,groupId:o,imageUrl:s,privacy:c}}function rt(){if(typeof document>"u")return!1;const t=typeof window<"u"?window.location.href:"";if(t.includes("/login")||t.includes("/recover")||t.includes("/checkpoint"))return!1;const e=document.body&&(document.body.innerText||document.body.textContent)||"";return e.includes("What's on your mind")||e.includes("আপনার মনে কী আছে")||e.includes("কী ভাবছেন")||e.includes("Professional dashboard")||e.includes("Ads Manager")||e.includes("Meta Business Suite")?!0:!!document.querySelector('[role="navigation"], [data-pagelet="LeftRail"], [aria-label="Facebook"], input[placeholder*="Search" i], [aria-label*="profile" i], [aria-label*="Account" i], a[href*="/me/"], a[href*="/groups/"]')||!!(document.cookie&&document.cookie.includes("c_user"))}function Je(){var s,l;if(typeof document>"u")return{isLoggedIn:!1,name:"",profileUrl:""};let t="",e="",n="",o="";if(document.body){const u=(document.body.innerText||document.body.textContent||"").match(/(?:What['’]s on your mind|আপনার মনে কী আছে|কী ভাবছেন)[,?\s]+([^?!\n]+?)(?:\?|$)/i);if(u&&u[1]){const d=u[1].trim().replace(/[?,!]+$/,"").trim();d.length>=2&&d.length<=50&&!d.toLowerCase().includes("facebook")&&(t=d)}}const r=Array.from(document.querySelectorAll('a[href*="/me/"], a[href*="facebook.com/profile"], [role="navigation"] a[href]'));for(const c of r){const u=c.getAttribute("href")||c.href||"",d=c.querySelector('span[dir="auto"], span, strong, h1'),b=(d?d.textContent:c.innerText||c.textContent||"").trim();if(b&&b.length>=2&&b.length<=35&&!["Home","Friends","Feeds","Groups","Watch","Marketplace","Memories","Saved","Video","Settings","Meta AI","Professional dashboard","Ads Manager","Ad Center","Meta Business Suite","See more","See all","Facebook","Menu","Notifications"].includes(b)){t||(t=b),!e&&u&&(e=u);const f=c.querySelector("image, img");if(f&&!n&&(n=f.getAttribute("src")||((s=f.href)==null?void 0:s.baseVal)||""),t)break}}const i=document.querySelector('[aria-label="Your profile" i], [aria-label*="Your profile" i], [aria-label*="Account Controls" i], [aria-label*="আপনার প্রোফাইল" i]');if(i&&!n){const c=i.querySelector("image, img");c&&(n=c.getAttribute("src")||((l=c.href)==null?void 0:l.baseVal)||"")}try{const c=Array.from(document.querySelectorAll("script"));for(const u of c){const d=u.textContent||"";if(d.includes('"NAME":')||d.includes('"USER_ID":')||d.includes('"short_name":')){const b=d.match(/"NAME":\s*"([^"]+)"/)||d.match(/"short_name":\s*"([^"]+)"/);if(b&&b[1]&&!t)try{t=JSON.parse(`"${b[1]}"`)}catch{t=b[1]}const p=d.match(/"USER_ID":\s*"(\d+)"/);if(p&&p[1]&&!o&&(o=p[1]),t)break}}}catch{}if(!o&&document.cookie){const c=document.cookie.match(/c_user=(\d+)/);c&&(o=c[1])}const a=rt()||!!(t||o);return{isLoggedIn:a,name:t||(a?"Facebook User":""),profileUrl:e||"https://www.facebook.com",avatarUrl:n,userId:o}}function vo(t){if(typeof document>"u")return[];const e=new Map,n=Date.now();try{const o=Array.from(document.querySelectorAll("script"));for(const r of o){const i=r.textContent||"";if(i.length<40)continue;const a=[/"__typename"\s*:\s*"Group"[\s\S]{0,500}?"id"\s*:\s*"(\d+)"[\s\S]{0,500}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g,/"__typename"\s*:\s*"Group"[\s\S]{0,500}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,500}?"id"\s*:\s*"(\d+)"/g,/"node"\s*:\s*\{[\s\S]{0,120}?"__typename"\s*:\s*"Group"[\s\S]{0,350}?"id"\s*:\s*"(\d+)"[\s\S]{0,350}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"/g,/"node"\s*:\s*\{[\s\S]{0,120}?"__typename"\s*:\s*"Group"[\s\S]{0,350}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,350}?"id"\s*:\s*"(\d+)"/g,/\{"id"\s*:\s*"(\d+)"[\s\S]{0,300}?"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,300}?(?:"__typename"\s*:\s*"Group"|url"\s*:\s*"https:[^"]*?\/groups\/[^"]+?")/g,/\{"name"\s*:\s*"([^"\\]*(?:\\.[^"\\]*)*)"[\s\S]{0,300}?"id"\s*:\s*"(\d+)"[\s\S]{0,300}?(?:"__typename"\s*:\s*"Group"|url"\s*:\s*"https:[^"]*?\/groups\/[^"]+?")/g];for(const s of a){let l;for(;(l=s.exec(i))!==null;){let c="",u="";if(/^\d+$/.test(l[1])?(c=l[1],u=l[2]):/^\d+$/.test(l[2])&&(c=l[2],u=l[1]),c&&u){u=u.trim();try{u=u.replace(/\\u[\dA-Fa-f]{4}/g,b=>String.fromCharCode(parseInt(b.replace("\\u",""),16)))}catch{}const d=i.slice(Math.max(0,l.index-350),Math.min(i.length,l.index+600));if(d.includes('"__typename":"User"')||d.includes('"__typename":"Actor"')||d.includes('"__typename":"Story"')||d.includes('"__typename":"Comment"')||d.includes('"__typename":"Page"')||t&&u.toLowerCase()===t.toLowerCase())continue;if(u.length>=2&&!e.has(c)){let b="";const f=i.slice(Math.max(0,l.index-500),Math.min(i.length,l.index+1e3)).match(/"(?:uri|url|cover_photo|image)"\s*:\s*\{[^}]*"uri"\s*:\s*"([^"]+)"/);if(f&&f[1]){let g=f[1];try{g=g.replace(/\\u[\dA-Fa-f]{4}/g,y=>String.fromCharCode(parseInt(y.replace("\\u",""),16)))}catch{}!g.includes("/rsrc.php/")&&!g.includes("1x1")&&(b=g.replace(/\\\//g,"/"))}e.set(c,{name:Ut(u,c),url:`https://www.facebook.com/groups/${c}/`,groupId:c,privacy:"UNKNOWN",imageUrl:b,verified:!0,source:"facebook-ui",accountContext:t,discoveredAt:n})}}}}}}catch(o){console.warn("[AGP:Discovery] Script tags extraction warning:",o)}return Array.from(e.values())}function wt(t){if(typeof document>"u")return{items:[],rejectedCount:0};const e=new Map;let n=0;const o=Date.now(),r=vo(t);for(const a of r)e.set(a.groupId.toLowerCase(),a);const i=Array.from(document.querySelectorAll('a[href*="/groups/"]'));for(const a of i){const s=yo(a);if(!s.valid||!s.name||!s.url||!s.groupId){n++;continue}const l=s.groupId.toLowerCase(),c=e.get(l);c?(!c.imageUrl&&s.imageUrl&&(c.imageUrl=s.imageUrl),s.name&&c.name.length<s.name.length&&(c.name=s.name),s.privacy!=="UNKNOWN"&&(c.privacy=s.privacy)):e.set(l,{name:s.name,url:s.url,groupId:s.groupId,privacy:s.privacy,imageUrl:s.imageUrl,verified:!0,source:"facebook-ui",accountContext:t,discoveredAt:o})}return{items:Array.from(e.values()),rejectedCount:n}}function Ot(){if(typeof document>"u")return 0;let t=0;const e=Array.from(document.querySelectorAll('div[role="button"], button, span[dir="auto"], [role="navigation"] [role="button"], [data-pagelet="LeftRail"] [role="button"]'));for(const n of e){const o=(n.textContent||n.getAttribute("aria-label")||"").trim().toLowerCase();if(o==="see more"||o==="আরও দেখুন"||o==="see all"||o==="সব দেখুন"||o==="see all groups"||o==="সব গ্রুপ দেখুন"||o==="view more")try{(n.closest('[role="button"], button')||n).click(),t++}catch{}}return t}async function Dt(t={}){var h,E,L,O,A,oe;const e=t.maxRounds||350,n=t.stagnantLimit||35,o=t.scrollDelayMs!==void 0?t.scrollDelayMs:250,r=t.accountContext,i=Date.now(),a=rt(),s=new Map;let l=0,c=0,u=0,d=0;const b=mo(),p=b.count,f=b.status;console.log(`[AGP:Engine] Discovery started. Target count: ${p??"N/A"} (Status: ${f})`);const g=J=>({candidateCount:s.size+c,verifiedCount:s.size,duplicatesRemoved:l,rejectedCount:c,scrollIterations:d,mutationEvents:u,targetCount:p,targetCountStatus:f,completionReason:J,scanDurationMs:Date.now()-i,lastNewGroupTimestamp:s.size>0?Date.now():null}),y=J=>{let ge=0;for(const q of J){const Z=q.groupId.toLowerCase();s.has(Z)?l++:(s.set(Z,q),ge++)}return ge};let x=null;typeof MutationObserver<"u"&&typeof document<"u"&&(x=new MutationObserver(J=>{u+=J.length}),x.observe(document.body||document.documentElement,{childList:!0,subtree:!0}));try{try{Ot()}catch{}const J=wt(r);if(c+=J.rejectedCount,y(J.items)>0&&t.onBatchDiscovered)try{await t.onBatchDiscovered(Array.from(s.values()),s.size,g(null))}catch{}if(t.onProgress){const ae=p?`Found ${s.size} of ${p} groups...`:`Found ${s.size} groups...`;t.onProgress(s.size,ae,p,g(null))}if(f==="CONFIRMED"&&p!==null&&s.size>=p){const ae=g("TARGET_REACHED");return console.log(`[AGP:Engine] Target count of ${p} confirmed on initial scan.`),{isLoggedIn:a,groups:Array.from(s.values()),totalFound:s.size,targetCount:p,isPartial:!1,outcome:"COMPLETE",completionReason:"TARGET_REACHED",debugMetrics:ae}}let q=0,Z="PARTIAL",le="STAGNANT_TIMEOUT";for(let ae=0;ae<e;ae++){if(d++,t.shouldStop&&t.shouldStop()){console.log("[AGP:Engine] Progressive scan stopped by user request."),Z=s.size>0?"COMPLETE":"PARTIAL",le="USER_CANCELLED";break}if(ae%3===0)try{Ot()}catch{}const ee=Array.from(document.querySelectorAll('a[href*="/groups/"]'));if(ee.length>0){const v=ee[ee.length-1];try{v.scrollIntoView({block:"end",inline:"nearest",behavior:"auto"})}catch{}}const ke=document.querySelector('[role="main"], [data-pagelet*="Group"]');if(ke&&ke.lastElementChild)try{ke.lastElementChild.scrollIntoView({block:"end",behavior:"auto"})}catch{}const Ee=Math.max(((h=document.documentElement)==null?void 0:h.scrollHeight)||0,((E=document.scrollingElement)==null?void 0:E.scrollHeight)||0,((L=document.body)==null?void 0:L.scrollHeight)||0);window.scrollTo(0,Ee),document.scrollingElement&&(document.scrollingElement.scrollTop=Ee),document.documentElement&&(document.documentElement.scrollTop=Ee);const G=Array.from(document.querySelectorAll("div, main, section"));for(const v of G)if(v.scrollHeight>v.clientHeight+80){const S=window.getComputedStyle(v);(S.overflowY==="auto"||S.overflowY==="scroll")&&(v.scrollTop=v.scrollHeight,v.dispatchEvent(new Event("scroll",{bubbles:!0})))}window.dispatchEvent(new Event("scroll",{bubbles:!0}));try{window.dispatchEvent(new WheelEvent("wheel",{deltaY:2500,bubbles:!0})),(O=document.body)==null||O.dispatchEvent(new KeyboardEvent("keydown",{key:"PageDown",code:"PageDown",bubbles:!0}))}catch{}await new Promise(v=>setTimeout(v,o));const Y=wt(r);if(c+=Y.rejectedCount,y(Y.items)>0){if(q=0,t.onBatchDiscovered)try{await t.onBatchDiscovered(Array.from(s.values()),s.size,g(null))}catch{}if(t.onProgress){const v=p?`Scanning Facebook Groups... ${s.size} of ${p} discovered`:`Scanning Facebook Groups... ${s.size} groups discovered`;t.onProgress(s.size,v,p,g(null))}if(f==="CONFIRMED"&&p!==null&&s.size>=p){console.log(`[AGP:Engine] Target count reached: ${s.size} >= ${p}.`),Z="COMPLETE",le="TARGET_REACHED";break}}else{if(q++,ho()){console.log("[AGP:Engine] Explicit end-of-list indicator detected."),Z="COMPLETE",le="LIST_END";break}if(window.scrollBy(0,-600),ee.length>5&&((A=ee[Math.max(0,ee.length-6)])==null||A.scrollIntoView({block:"center",behavior:"instant"})),await new Promise(v=>setTimeout(v,300)),window.scrollBy(0,1200),ee.length>0&&((oe=ee[ee.length-1])==null||oe.scrollIntoView({block:"end",behavior:"smooth"})),f==="CONFIRMED"&&p!==null&&s.size<p&&q<45){window.scrollBy(0,-1e3),await new Promise(v=>setTimeout(v,350)),window.scrollBy(0,2500);continue}if(q>=n){console.log(`[AGP:Engine] Scan complete/stagnant after ${q} attempts. Total verified: ${s.size}`),Z="PARTIAL",le="STAGNANT_TIMEOUT";break}}}try{window.scrollTo({top:0,behavior:"smooth"})}catch{}const Me=Z!=="COMPLETE",$e=g(le);return{isLoggedIn:a,groups:Array.from(s.values()),totalFound:s.size,targetCount:p,isPartial:Me,outcome:Z,completionReason:le,debugMetrics:$e}}finally{x&&x.disconnect()}}function Ut(t,e){if(!t||!t.trim())return e?e.split(/[-_.]+/).filter(Boolean).map(o=>o.charAt(0).toUpperCase()+o.slice(1)).join(" "):"Facebook Group";let n=t.trim();return n=n.replace(/^(?:Visit|Open|View|গ্রুপ দেখুন|দেখুন)\s+/i,""),n=n.replace(/\s*(?:Last active|You last visited|last visited|active)\s+[^\n]+/i,""),n=n.replace(/\s*(?:গত|আগে|মিনিট আগে|ঘণ্টা আগে|দিন আগে)[^\n]*/i,""),n=n.replace(/\s*·\s*(?:Public group|Private group|পাবলিক গ্রুপ|প্রাইভেট গ্রুপ).*$/i,""),n=n.replace(/\s*·\s*\d+.*members.*$/i,""),n=n.replace(/\s*·\s*[০-৯\d]+.*সদস্য.*$/i,""),n=n.replace(/\s*·\s*[^\n]+/i,""),(n.toLowerCase()==="visit"||n.toLowerCase()==="group"||n.toLowerCase()==="view group")&&e?e.split(/[-_.]+/).filter(Boolean).map(o=>o.charAt(0).toUpperCase()+o.slice(1)).join(" "):n.trim()||"Facebook Group"}function xt(t="id"){const e=Math.random().toString(36).substring(2,9),n=Date.now().toString(36);return`${t}_${n}_${e}`}function kt(t){if(!t)return"";if(!t.includes("{")||!t.includes("|"))return t;let e=t,n=0;const o=/\{([^{}]+)\}/g;for(;n<10&&o.test(e);)n++,e=e.replace(o,(r,i)=>{if(i.includes("|")){const a=i.split("|").map(s=>s.trim()).filter(Boolean);if(a.length>0)return a[Math.floor(Math.random()*a.length)]}return r});return e=e.replace(/\{([^{}\r\n]+?)(?=[.,!?\r\n]|$)/g,(r,i)=>i.includes("|")?i.split("|").map(s=>s.trim()).filter(Boolean)[0]||"":r),e}const Rt={status:"IDLE",searchUrl:"",query:"",totalFound:0,joinedCount:0,requestedCount:0,alreadyJoinedCount:0,failedCount:0,skippedCount:0,currentIndex:0,currentGroupName:"",countdownSec:0,message:"Enter any Facebook search link to start auto-joining.",groups:[]},ie={GROUPS:"agp_groups",ACCOUNT_GROUPS:"agp_facebook_groups_by_account",POSTS:"agp_posts",LOGS:"agp_logs",FACEBOOK_ACCOUNT:"agp_facebook_account"},qt=()=>{var t;return typeof chrome<"u"&&!!((t=chrome.storage)!=null&&t.local)},We={};async function _e(t,e){if(qt())return new Promise(n=>{chrome.storage.local.get([t],o=>{if(chrome.runtime.lastError){console.warn(`Storage get error for ${t}:`,chrome.runtime.lastError),n(We[t]!==void 0?We[t]:e);return}o&&o[t]!==void 0?n(o[t]):n(e)})});try{if(typeof window<"u"&&window.localStorage){const n=window.localStorage.getItem(t);if(n!==null)return JSON.parse(n)}}catch(n){console.warn("LocalStorage access failed:",n)}return We[t]!==void 0?We[t]:e}async function Ge(t,e){if(We[t]=e,qt())return new Promise((n,o)=>{chrome.storage.local.set({[t]:e},()=>{chrome.runtime.lastError?o(chrome.runtime.lastError):n()})});try{typeof window<"u"&&window.localStorage&&window.localStorage.setItem(t,JSON.stringify(e))}catch(n){console.warn("LocalStorage set failed:",n)}}function jt(t){return t&&t.trim().toLowerCase().replace(/[^a-z0-9_\u0980-\u09FF]/gi,"_")||"default_account"}async function it(){return _e(ie.ACCOUNT_GROUPS,{})}let zt=!1;async function Ft(){const t=await it(),e=new Map,n=a=>{if(!a||!a.id||He(a))return;const s=(a.groupId||a.url||a.id).toLowerCase();if(!e.has(s))e.set(s,{...a});else{const l=e.get(s);a.name&&(!l.name||a.name.length>l.name.length)&&(l.name=a.name),a.imageUrl&&!l.imageUrl&&(l.imageUrl=a.imageUrl),a.privacy&&a.privacy!=="UNKNOWN"&&(l.privacy=a.privacy)}};for(const a of Object.keys(t)){const s=t[a];s&&Array.isArray(s.groups)&&s.groups.forEach(n)}(await _e(ie.GROUPS,[])).forEach(n);const r=Array.from(e.values());return r.filter(a=>a.selected).length>50&&(r.forEach(a=>{a.selected=!1}),zt||(zt=!0,wo().catch(()=>{}))),r}async function wo(){var o;const t=await it();let e=!1;for(const r of Object.keys(t))(o=t[r])!=null&&o.groups&&Array.isArray(t[r].groups)&&(t[r].groups=t[r].groups.map(i=>({...i,selected:!1})),e=!0);e&&await Ge(ie.ACCOUNT_GROUPS,t);const n=await _e(ie.GROUPS,[]);if(n.some(r=>r.selected)){const r=n.map(i=>({...i,selected:!1}));await Ge(ie.GROUPS,r)}}async function Et(t){if(t==="all")return Ft();const e=await St(),n=jt(t||(e==null?void 0:e.userId)||(e==null?void 0:e.name)),o=await it();if(o[n]&&Array.isArray(o[n].groups)&&o[n].groups.length>0){const l=o[n].groups.filter(c=>!He(c));if(l.length>0)return l.filter(c=>c.selected).length>50&&l.forEach(c=>{c.selected=!1}),l}const i=(await _e(ie.GROUPS,[])).filter(s=>!He(s));if(i.length>0)return i.filter(s=>s.selected).length>50&&i.forEach(s=>{s.selected=!1}),i;const a=await Ft();return a.length>0?a:[]}async function Ct(t,e){const n=(t||[]).filter(s=>!He(s)),o=await St(),r=jt(e||(o==null?void 0:o.userId)||(o==null?void 0:o.name)),i=await it(),a=i[r]||{accountContext:r,accountInfo:o||{isLoggedIn:!0,name:"Facebook User",lastSyncedAt:Date.now()},groups:[],lastSyncedAt:Date.now()};i[r]={...a,groups:n,lastSyncedAt:Date.now()},await Ge(ie.ACCOUNT_GROUPS,i),await Ge(ie.GROUPS,n)}function He(t){if(!t)return!0;const e=(t.name||"").trim().toLowerCase(),n=(t.url||"").trim().toLowerCase();if(e.startsWith("unread")||e.includes("commented on")||e.includes("also commented")||e.includes("likes your")||e.includes("liked your")||e.includes("reacted to")||e.includes("shared a post")||e.includes("shared your post")||e.includes("invited you")||e.includes("mentioned you")||e.includes("requested to join")||e.includes("মন্তব্য করেছেন")||e.includes("মতামত দিয়েছেন")||e.includes("লাইক দিয়েছেন")||e.includes("শেয়ার করেছেন")||n.includes("/permalink/")||n.includes("/posts/")||n.includes("/user/")||n.includes("/profile.php")||n.includes("/friends/")||n.includes("/people/")||n.includes("/photos/")||n.includes("/videos/")||n.includes("/events/")||n.includes("/files/")||n.includes("comment_id=")||n.includes("notif_id=")||n.includes("notif_t=")||n.includes("reply_comment_id="))return!0;const o=new Set(["about","about group","feed","discover","create","notifications","search","categories","joins","settings","help","privacy","terms","policies","support","messages","marketplace"]),r=e.replace(/\s*group\s*$/i,"").trim();return!!(o.has(e)||o.has(r)||t.groupId&&o.has(t.groupId.toLowerCase()))}async function xo(){return _e(ie.POSTS,[])}async function ko(t){await Ge(ie.POSTS,t)}async function Eo(){return _e(ie.LOGS,[])}async function Co(t){await Ge(ie.LOGS,t)}async function So(t){const e=await Eo();e.unshift(t),e.length>300&&(e.length=300),await Co(e)}async function St(){return _e(ie.FACEBOOK_ACCOUNT,null)}class Ao{async writeLog(e,n,o,r){const i={id:xt("log"),timestamp:Date.now(),level:e,source:n,message:o,details:r},a=`[AGP:${n.toUpperCase()}][${e}]`;e==="ERROR"?console.error(a,o,r||""):e==="WARNING"?console.warn(a,o,r||""):console.log(a,o,r||"");try{await So(i)}catch(s){console.warn("Failed to persist log entry:",s)}return i}info(e,n,o){return this.writeLog("INFO",e,n,o)}success(e,n,o){return this.writeLog("SUCCESS",e,n,o)}warning(e,n,o){return this.writeLog("WARNING",e,n,o)}error(e,n,o){return this.writeLog("ERROR",e,n,o)}}const Po=new Ao;async function st(t,e){var x;const n=(e==null?void 0:e.accountContext)||((x=await St())==null?void 0:x.name)||"default_account",o=await Et(n),r=new Map,i=new Map,a=new Map,s=h=>h.trim().toLowerCase().replace(/\s+/g," ");o.forEach(h=>{h.groupId&&r.set(h.groupId.toLowerCase(),h),h.url&&i.set(h.url.toLowerCase().replace(/\/$/,""),h),h.name&&a.set(s(h.name),h)});let l=0,c=0;const u=Date.now(),d=[],b=new Set;for(const h of t){if(He(h))continue;const E=(h.groupId||"").toLowerCase(),L=(h.url||"").toLowerCase().replace(/\/$/,""),O=s(h.name||"");let A=(E?r.get(E):void 0)||(L?i.get(L):void 0)||(O&&O.length>=3?a.get(O):void 0);const oe=Ut(h.name||"",h.groupId);if(A)c++,b.add(A.id),oe&&(!A.name||A.name.includes("·")||A.name.length<oe.length)&&(A.name=oe),h.imageUrl&&!A.imageUrl&&(A.imageUrl=h.imageUrl),h.privacy&&h.privacy!=="UNKNOWN"&&(A.privacy=h.privacy),A.verified=!0,A.source="facebook-ui",A.accountContext=n,A.discoveredAt=u,A.updatedAt=u;else{l++;const J=h.groupId?`grp_${h.groupId.replace(/[^a-zA-Z0-9_-]/g,"")}`:xt("grp"),ge=h.url.startsWith("http")?h.url:`https://www.facebook.com/groups/${h.groupId}/`,q={id:J,name:oe,url:ge,groupId:h.groupId,privacy:h.privacy||"UNKNOWN",imageUrl:h.imageUrl,category:"Discovered",enabled:!0,selected:!1,status:"READY",postCount:0,verified:!0,source:"facebook-ui",accountContext:n,discoveredAt:u,createdAt:u,updatedAt:u};d.push(q),E&&r.set(E,q),L&&i.set(L,q),O&&a.set(O,q),b.add(q.id)}}let p;if((e==null?void 0:e.syncMode)==="exact"){const h=L=>L.source==="manual"||L.category&&L.category!=="Discovered",E=o.filter(L=>b.has(L.id)||h(L));p=[...d,...E]}else p=[...d,...o];const f=[],g=new Set,y=new Set;for(const h of p){const E=h.url.toLowerCase().replace(/\/$/,"");!g.has(h.id)&&!y.has(E)&&(g.add(h.id),y.add(E),f.push(h))}return await Ct(f,n),await Po.info("dashboard",`Group discovery merged (${(e==null?void 0:e.syncMode)||"merge"}): ${l} imported, ${c} duplicates, total ${f.length}`),{imported:l,duplicates:c,totalStored:f.length,verifiedCount:f.filter(h=>h.verified).length}}const Io={a:"ᴀ",b:"ʙ",c:"ᴄ",d:"ᴅ",e:"ᴇ",f:"ғ",g:"ɢ",h:"ʜ",i:"ɪ",j:"ᴊ",k:"ᴋ",l:"ʟ",m:"ᴍ",n:"ɴ",o:"ᴏ",p:"ᴘ",q:"ǫ",r:"ʀ",s:"s",t:"ᴛ",u:"ᴜ",v:"ᴠ",w:"ᴡ",x:"x",y:"ʏ",z:"ᴢ"},Jt={"ᴀ":"a",ʙ:"b","ᴄ":"c","ᴅ":"d","ᴇ":"e",ғ:"f",ɢ:"g",ʜ:"h",ɪ:"i","ᴊ":"j","ᴋ":"k",ʟ:"l","ᴍ":"m",ɴ:"n","ᴏ":"o","ᴘ":"p",ǫ:"q",ʀ:"r","ᴛ":"t","ᴜ":"u","ᴠ":"v","ᴡ":"w",ʏ:"y","ᴢ":"z"};function _o(t,e){const n=t.charCodeAt(0);if(e==="normal")return Wt(t);if(e==="small-caps"){const o=t.toLowerCase();return Io[o]||t}if(n>=65&&n<=90){const o=n-65;switch(e){case"sans-italic":return String.fromCodePoint(120328+o);case"sans-bold":return String.fromCodePoint(120276+o);case"sans-bold-italic":return String.fromCodePoint(120380+o);case"serif-bold":return String.fromCodePoint(119808+o);case"serif-italic":return String.fromCodePoint(119860+o);case"monospace":return String.fromCodePoint(120432+o);case"script":{const r={66:8492,69:8496,70:8497,72:8459,73:8464,76:8466,77:8499,82:8475};return String.fromCodePoint(r[n]||119964+o)}case"bold-script":return String.fromCodePoint(120016+o);case"fraktur":{const r={67:8493,72:8460,73:8465,82:8476,90:8488};return String.fromCodePoint(r[n]||120068+o)}case"bold-fraktur":return String.fromCodePoint(120172+o);case"double-struck":{const r={67:8450,72:8461,78:8469,80:8473,81:8474,82:8477,90:8484};return String.fromCodePoint(r[n]||120120+o)}case"bubble":return String.fromCodePoint(9398+o);case"bubble-black":return String.fromCodePoint(127312+o);case"square":return String.fromCodePoint(127280+o);case"square-black":return String.fromCodePoint(127344+o)}}if(n>=97&&n<=122){const o=n-97;switch(e){case"sans-italic":return String.fromCodePoint(120354+o);case"sans-bold":return String.fromCodePoint(120302+o);case"sans-bold-italic":return String.fromCodePoint(120406+o);case"serif-bold":return String.fromCodePoint(119834+o);case"serif-italic":return t==="h"?"ℎ":String.fromCodePoint(119886+o);case"monospace":return String.fromCodePoint(120458+o);case"script":{const r={101:8495,103:8458,111:8500};return String.fromCodePoint(r[n]||119990+o)}case"bold-script":return String.fromCodePoint(120042+o);case"fraktur":return String.fromCodePoint(120094+o);case"bold-fraktur":return String.fromCodePoint(120198+o);case"double-struck":return String.fromCodePoint(120146+o);case"bubble":return String.fromCodePoint(9424+o);case"bubble-black":return String.fromCodePoint(127312+o);case"square":return String.fromCodePoint(127280+o);case"square-black":return String.fromCodePoint(127344+o)}}if(n>=48&&n<=57){const o=n-48;switch(e){case"sans-bold":case"sans-bold-italic":return String.fromCodePoint(120812+o);case"serif-bold":return String.fromCodePoint(120782+o);case"monospace":return String.fromCodePoint(120822+o);case"double-struck":return String.fromCodePoint(120792+o);case"bubble":return o===0?"⓪":String.fromCodePoint(9312+(o-1));case"bubble-black":return o===0?"⓿":String.fromCodePoint(10122+(o-1));default:return t}}return t}function Wt(t){if(Jt[t])return Jt[t];const e=t.codePointAt(0);return e?e===8462?"h":e===8492?"B":e===8496?"E":e===8497?"F":e===8459?"H":e===8464?"I":e===8466?"L":e===8499?"M":e===8475?"R":e===8495?"e":e===8458?"g":e===8500?"o":e===8493?"C":e===8460?"H":e===8465?"I":e===8476?"R":e===8488?"Z":e===8450?"C":e===8461?"H":e===8469?"N":e===8473?"P":e===8474?"Q":e===8477?"R":e===8484?"Z":e>=119808&&e<=119833?String.fromCharCode(65+(e-119808)):e>=119834&&e<=119859?String.fromCharCode(97+(e-119834)):e>=119860&&e<=119885?String.fromCharCode(65+(e-119860)):e>=119886&&e<=119911?String.fromCharCode(97+(e-119886)):e>=119912&&e<=119937?String.fromCharCode(65+(e-119912)):e>=119938&&e<=119963?String.fromCharCode(97+(e-119938)):e>=119964&&e<=119989?String.fromCharCode(65+(e-119964)):e>=119990&&e<=120015?String.fromCharCode(97+(e-119990)):e>=120016&&e<=120041?String.fromCharCode(65+(e-120016)):e>=120042&&e<=120067?String.fromCharCode(97+(e-120042)):e>=120068&&e<=120093?String.fromCharCode(65+(e-120068)):e>=120094&&e<=120119?String.fromCharCode(97+(e-120094)):e>=120172&&e<=120197?String.fromCharCode(65+(e-120172)):e>=120198&&e<=120223?String.fromCharCode(97+(e-120198)):e>=120120&&e<=120145?String.fromCharCode(65+(e-120120)):e>=120146&&e<=120171?String.fromCharCode(97+(e-120146)):e>=120276&&e<=120301?String.fromCharCode(65+(e-120276)):e>=120302&&e<=120327?String.fromCharCode(97+(e-120302)):e>=120328&&e<=120353?String.fromCharCode(65+(e-120328)):e>=120354&&e<=120379?String.fromCharCode(97+(e-120354)):e>=120380&&e<=120405?String.fromCharCode(65+(e-120380)):e>=120406&&e<=120431?String.fromCharCode(97+(e-120406)):e>=120432&&e<=120457?String.fromCharCode(65+(e-120432)):e>=120458&&e<=120483?String.fromCharCode(97+(e-120458)):e>=9398&&e<=9423?String.fromCharCode(65+(e-9398)):e>=9424&&e<=9449?String.fromCharCode(97+(e-9424)):e>=127312&&e<=127337?String.fromCharCode(65+(e-127312)):e>=127280&&e<=127305?String.fromCharCode(65+(e-127280)):e>=127344&&e<=127369?String.fromCharCode(65+(e-127344)):e>=120782&&e<=120791?String.fromCharCode(48+(e-120782)):e>=120792&&e<=120801?String.fromCharCode(48+(e-120792)):e>=120812&&e<=120821?String.fromCharCode(48+(e-120812)):e>=120822&&e<=120831?String.fromCharCode(48+(e-120822)):e===9450?"0":e>=9312&&e<=9320?String.fromCharCode(49+(e-9312)):e===9471?"0":e>=10122&&e<=10130?String.fromCharCode(49+(e-10122)):t:t}function Be(t){if(!t)return"";const e=t.replace(/[\u0336\u0335\u0332]/g,"");let n="";for(const o of e)n+=Wt(o);return n}function ce(t,e){if(!t)return"";if(e==="normal")return Be(t);if(e==="strikethrough")return t.replace(/[\u0336\u0335]/g,"").split("").map(i=>i===`
`||i==="\r"||i===" "?i:i+"̶").join("");if(e==="underline")return t.replace(/\u0332/g,"").split("").map(i=>i===`
`||i==="\r"||i===" "?i:i+"̲").join("");if(e==="uppercase")return Be(t).toUpperCase();if(e==="lowercase")return Be(t).toLowerCase();if(e==="titlecase")return Be(t).replace(/\b\w+/g,i=>i.charAt(0).toUpperCase()+i.slice(1).toLowerCase());let n="";const o=Be(t);for(const r of o)n+=_o(r,e);return n}function Lo(t){return Ht(t,"bullet")}function Ht(t,e){const n=r=>{switch(e){case"bullet":return"  • ";case"check":return"  ✓ ";case"arrow":return"  ➤ ";case"star":return"  ★ ";case"diamond":return"  ❖ ";case"number":return`  ${r+1}. `}};return t?t.split(`
`).map((r,i)=>{const a=r.trim();if(!a)return r;const s=a.replace(/^([•*\-–—✓✔➤➔★⭐◆❖]|\d+[\.\)])\s*/,"");return n(i)+s}).join(`
`):n(0)}function at(t,e=1){const n=e===1?"# ":"## ";return!t||!t.trim()?n:t.split(`
`).map(r=>{const i=r.trim();return i?i.startsWith("## ")?e===1?"# "+i.slice(3):i:i.startsWith("# ")?e===2?"## "+i.slice(2):i:n+i:r}).join(`
`)}function To(t){if(!t)return"****";const e=t.trim();return e.startsWith("**")&&e.endsWith("**")&&e.length>=4?e.slice(2,-2):`**${t}**`}function Mo(t){if(!t)return"**";const e=t.trim();return e.startsWith("*")&&e.endsWith("*")&&e.length>=2&&!e.startsWith("**")?e.slice(1,-1):`*${t}*`}function $o(t){return!t||!t.trim()?"  1. ":Ht(t,"number")}function Go(t){return!t||!t.trim()?"> ":t.split(`
`).map(n=>{const o=n.trim();return o?o.startsWith("> ")?o:`> ${o}`:n}).join(`
`)}function Bo(t){if(!t||!t.trim())return t;const n=Be(t).split(`
`),o=[];let r=!1;for(let i=0;i<n.length;i++){const a=n[i],s=a.trim();if(!s){o.push("");continue}if(!r){r=!0,o.push(ce(s,"sans-italic"));continue}if(/^(model|brand|device|item|condition|color|varient|variant)\s*[:=]/i.test(s)){const c=s.match(/^([^:=]+[:=]\s*)(.*)$/);if(c){const u=ce(c[1],"sans-italic"),d=c[2];o.push(u+d);continue}}if((/^[•*\-–—✓✔➤➔★⭐◆❖]/.test(s)||/^(ram|rom|storage|storege|camera|battery|display|processor|chipset|condition|screen|charger|box|accessories|sound|sim|dual|official|unofficial|gaming|phone|fast)/i.test(s)||!s.includes(".")&&s.length<40&&!s.toLowerCase().includes("exchange")&&!s.toLowerCase().includes("price"))&&!s.toLowerCase().includes("exchange")&&!s.toLowerCase().includes("inbox")){const c=s.replace(/^[•*\-–—✓✔➤➔★⭐◆❖\s]+/,"");o.push("  • "+c);continue}if(s.toLowerCase().includes("exchange")||s.toLowerCase().includes("price")||s.toLowerCase().includes("inbox")||s.toLowerCase().includes("call")||s.toLowerCase().includes("contact")||s.toLowerCase().includes("location")){o.push(ce(s,"sans-italic"));continue}o.push(a)}return o.join(`
`)}function At(t){if(!t)return"<p><br></p>";const e=t.split(`
`),n=[];let o=!1,r=[],i=!1,a=[],s=!1,l=[];const c=()=>{o&&r.length>0&&(n.push("<ul>"+r.map(p=>`<li>${p}</li>`).join("")+"</ul>"),r=[],o=!1)},u=()=>{i&&a.length>0&&(n.push("<ol>"+a.map(p=>`<li>${p}</li>`).join("")+"</ol>"),a=[],i=!1)},d=()=>{s&&l.length>0&&(n.push("<blockquote>"+l.map(p=>`<p>${p}</p>`).join("")+"</blockquote>"),l=[],s=!1)},b=()=>{c(),u(),d()};for(let p=0;p<e.length;p++){const f=e[p],g=f.trim();if(!g){b(),n.push("<p><br></p>");continue}const x=g.match(/^<h1\b[^>]*>(.*?)<\/h1>$/i)||g.match(/^#\s+(.+)$/)||g.match(/^h1:\s*(.+)$/i);if(x){b(),n.push(`<h1>${Ne(x[1])}</h1>`);continue}const E=g.match(/^<h[23]\b[^>]*>(.*?)<\/h[23]>$/i)||g.match(/^##\s+(.+)$/)||g.match(/^###\s+(.+)$/)||g.match(/^h[23]:\s*(.+)$/i);if(E){b(),n.push(`<h2>${Ne(E[1])}</h2>`);continue}const O=g.match(/^<blockquote\b[^>]*>(.*?)<\/blockquote>$/i)||g.match(/^>\s*(.+)$/)||g.match(/^[❝❞]\s*(.+?)[❝❞]?$/);if(O){c(),u(),s=!0,l.push(Ne(O[1]));continue}const A=g.match(/^(\d+)[\.\)]\s+(.*)$/);if(A){c(),d(),i=!0,a.push(Ne(A[2]));continue}const J=g.match(/^<li\b[^>]*>(.*?)<\/li>$/i)||g.match(/^[•✓✔➤➔★⭐◆❖]\s*(.*)$/)||g.match(/^[\-*–—]\s+(.*)$/);if(J){u(),d(),o=!0,r.push(Ne(J[1]));continue}b(),n.push(`<p>${Ne(f)}</p>`)}return b(),n.join("")}function Ne(t){if(!t)return"";let e=t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");return e=e.replace(/\*\*\*(.+?)\*\*\*/g,'<strong><em style="font-style: italic;">$1</em></strong>'),e=e.replace(/___(.+?)___/g,'<strong><em style="font-style: italic;">$1</em></strong>'),e=e.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>"),e=e.replace(/__(.+?)__/g,"<strong>$1</strong>"),e=e.replace(/\*([^*\n]+?)\*/g,'<em style="font-style: italic;">$1</em>'),e=e.replace(/_([^_\n]+?)_/g,'<em style="font-style: italic;">$1</em>'),e=e.replace(/~~(.+?)~~/g,"<s>$1</s>"),e=e.replace(/`([^`\n]+?)`/g,"<code>$1</code>"),e=e.replace(/&lt;(\/?)strong&gt;/gi,"<$1strong>").replace(/&lt;(\/?)b&gt;/gi,"<$1strong>").replace(/&lt;(\/?)em&gt;/gi,"<$1em>").replace(/&lt;(\/?)i&gt;/gi,"<$1em>").replace(/&lt;(\/?)s&gt;/gi,"<$1s>").replace(/&lt;(\/?)del&gt;/gi,"<$1s>").replace(/&lt;(\/?)u&gt;/gi,"<$1u>").replace(/&lt;(\/?)code&gt;/gi,"<$1code>").replace(/&lt;br\s*\/?&gt;/gi,"<br>"),e}function No(t,e){if(!t||!t.trim())return"";const n=/<(h[1-6]|blockquote|ol)[\s>]/i.test(t)||/data-lexical/i.test(t)||/[\u0980-\u09FF]/.test(t)||(e==null?void 0:e.mode)==="markdown";if(typeof DOMParser<"u")try{const i=new DOMParser().parseFromString(t,"text/html");if(i&&i.body){if(!n&&(e==null?void 0:e.mode)!=="markdown"){i.querySelectorAll('i, em, span[style*="italic"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=ce(d,"sans-italic"))}),i.querySelectorAll('b, strong, span[style*="bold"], span[style*="700"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=ce(d,"sans-bold"))}),i.querySelectorAll('s, strike, del, span[style*="line-through"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=ce(d,"strikethrough"))}),i.querySelectorAll('u, ins, span[style*="underline"]').forEach(u=>{const d=u.textContent||"";d.trim()&&(u.textContent=ce(d,"underline"))}),i.querySelectorAll("li").forEach(u=>{const d=(u.textContent||"").trim();u.textContent="  • "+d+`
`}),i.querySelectorAll("br").forEach(u=>u.replaceWith(`
`)),i.querySelectorAll("p, div").forEach(u=>{u.appendChild(document.createTextNode(`
`))});const c=(i.body.textContent||"").trim();if(c.length>0)return c.replace(/\r\n/g,`
`).replace(/\r/g,`
`).replace(/\n{3,}/g,`

`).trim()}const a=c=>{if(c.nodeType===Node.TEXT_NODE)return c.textContent||"";if(c.nodeType!==Node.ELEMENT_NODE)return"";const u=c,d=u.tagName.toLowerCase();if(d==="br")return`
`;let b="";u.childNodes.forEach(E=>{b+=a(E)});const p=(u.getAttribute("style")||"").toLowerCase(),f=d==="strong"||d==="b"||p.includes("font-weight: bold")||p.includes("font-weight:bold")||p.includes("font-weight: 700")||p.includes("font-weight:700")||p.includes("font-weight: 800")||p.includes("font-weight: 900"),g=d==="em"||d==="i"||p.includes("font-style: italic")||p.includes("font-style:italic"),y=d==="s"||d==="strike"||d==="del"||p.includes("line-through"),x=d==="u"||d==="ins"||p.includes("underline");if(!b.trim())return b;let h=b;if(f){const E=h.trim();(!E.startsWith("**")||!E.endsWith("**"))&&(h=`**${E}**`)}if(g){const E=h.trim();(!E.startsWith("*")||!E.endsWith("*"))&&(h=`*${E}*`)}if(y){const E=h.trim();(!E.startsWith("~~")||!E.endsWith("~~"))&&(h=`~~${E}~~`)}return x&&(h=`<u>${h.trim()}</u>`),d==="code"&&(h=`\`${h.trim()}\``),h},s=[],l=c=>{if(c.nodeType===Node.TEXT_NODE){const b=(c.textContent||"").trim();b&&s.push(b);return}if(c.nodeType!==Node.ELEMENT_NODE)return;const u=c,d=u.tagName.toLowerCase();if(d==="h1"){const b=a(u).trim();b&&s.push(`# ${b}`);return}if(d==="h2"){const b=a(u).trim();b&&s.push(`## ${b}`);return}if(d==="h3"||d==="h4"||d==="h5"||d==="h6"){const b=a(u).trim();b&&s.push(`## ${b}`);return}if(d==="blockquote"){const b=a(u).trim();b&&b.split(`
`).forEach(p=>{const f=p.trim();f&&s.push(`> ${f}`)});return}if(d==="ul"){Array.from(u.querySelectorAll(":scope > li, li")).forEach(p=>{const f=a(p).trim();f&&s.push(`  • ${f}`)});return}if(d==="ol"){Array.from(u.querySelectorAll(":scope > li, li")).forEach((p,f)=>{const g=a(p).trim();g&&s.push(`  ${f+1}. ${g}`)});return}if(d==="p"||d==="div"){if(Array.from(u.children).some(f=>/^(h[1-6]|p|div|ul|ol|blockquote)$/i.test(f.tagName))){u.childNodes.forEach(f=>l(f));return}const p=a(u).trim();p?s.push(p):(u.querySelector("br")||u.innerHTML.includes("<br>"))&&s.push("");return}u.childNodes.forEach(b=>l(b))};if(i.body.childNodes.forEach(c=>l(c)),s.length>0)return s.join(`
`)}}catch{}let o=t;return o=o.replace(/<h1\b[^>]*>(.*?)<\/h1>/gi,(r,i)=>`# ${i.trim()}

`),o=o.replace(/<h2\b[^>]*>(.*?)<\/h2>/gi,(r,i)=>`## ${i.trim()}

`),o=o.replace(/<h3\b[^>]*>(.*?)<\/h3>/gi,(r,i)=>`## ${i.trim()}

`),o=o.replace(/<blockquote\b[^>]*>(.*?)<\/blockquote>/gi,(r,i)=>`> ${i.trim()}

`),o=o.replace(/<li\b[^>]*>(.*?)<\/li>/gi,(r,i)=>`  • ${i.trim()}
`),n?(o=o.replace(/<(b|strong)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`**${a.trim()}**`),o=o.replace(/<(i|em)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`*${a.trim()}*`)):(o=o.replace(/<(i|em)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>ce(a,"sans-italic")),o=o.replace(/<(b|strong)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>ce(a,"sans-bold"))),o=o.replace(/<(s|del|strike)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`~~${a.trim()}~~`),o=o.replace(/<(u|ins)\b[^>]*>(.*?)<\/\1>/gi,(r,i,a)=>`<u>${a.trim()}</u>`),o=o.replace(/<br\s*\/?>/gi,`
`),o=o.replace(/<\/(p|div)>/gi,`
`),o=o.replace(/<[^>]+>/g,""),o.replace(/\r\n/g,`
`).replace(/\r/g,`
`).replace(/\n{3,}/g,`

`).trim()}const Oo=[{name:"Double Line (সমান লাইন)",value:"══════════════════════════════"},{name:"Thick Line (মোটা লাইন)",value:"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"},{name:"Thin Line (চিকন লাইন)",value:"──────────────────────────────"},{name:"Star Sparkle (তারকা বর্ডার)",value:"•┈┈┈••✦••┈┈┈••✦••┈┈┈••✦••┈┈┈•"},{name:"Flower Border (ফুলের বর্ডার)",value:"✿════════════════════════════✿"},{name:"Block Blocks (বক্স প্যাটার্ন)",value:"▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄▀▄"},{name:"Dashed Dots (ডট লাইন)",value:"┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈"},{name:"Double Arrow Star (স্টার অ্যারো)",value:"»»————-　★　————-««"}],Vt=[{id:"price-cut",name:"Price Cut (ডিসকাউন্ট মূল্য)",icon:"💰",content:"💰 Regular Price: ̶২̶,̶৫̶০̶০̶ ৳  ➔  Offer Price: {price}"},{id:"cod-delivery",name:"Cash on Delivery (ক্যাশ অন ডেলিভারি)",icon:"🚚",content:"🚚 সারা বাংলাদেশে ক্যাশ অন হোম ডেলিভারি (প্রোডাক্ট দেখে পেমেন্ট করার সুবিধা)!"},{id:"location",name:"Location (ঠিকানা / লোকেশন)",icon:"📍",content:"📍 Location: {location}"},{id:"contact-whatsapp",name:"Phone / WhatsApp (কল ও হোয়াটসঅ্যাপ)",icon:"📞",content:"📞 Call / WhatsApp: {contact_info}"},{id:"condition-fresh",name:"100% Fresh Condition (কন্ডিশন)",icon:"⚡",content:"⚡ Condition: ১০০% ফুল ফ্রেশ, কোনো স্ক্র্যাচ বা সমস্যা নেই।"},{id:"warranty",name:"Warranty / Replacement (ওয়ারেন্টি)",icon:"🎁",content:"🎁 ৭ দিনের রিপ্লেসমেন্ট এবং ১ বছরের ফ্রি সার্ভিস ওয়ারেন্টি!"},{id:"urgency-stock",name:"Limited Stock (সীমিত স্টক সতর্কতা)",icon:"🚨",content:"🚨 Limited Stock Available! অফার শেষ হওয়ার আগেই দ্রুত অর্ডার করুন!"},{id:"inbox-cta",name:"Inbox CTA (ইনবক্স আহ্বান)",icon:"💬",content:"👉 অর্ডার করতে অথবা যেকোনো তথ্যের জন্য এখনই ইনবক্স করুন!"},{id:"exchange-offer",name:"Exchange Offer (এক্সচেঞ্জ অফার)",icon:"🔄",content:"🔄 যেকোনো ব্যবহৃত ফোন/ডিভাইসের সাথে এক্সচেঞ্জ পসিবল (শর্ত প্রযোজ্য)।"}];function Do(t){if(!t||typeof t!="string")return t||"";const e=t.trim();if(e.length<30)return t;const n=e.length,o=Math.floor(n/2);for(let i=-15;i<=15;i++){const a=o+i;if(a>15&&a<n-15){const s=e.slice(0,a).trim(),l=e.slice(a).trim();if(s.length>=15&&s===l)return s}}const r=e.split(`
`).filter(i=>i.trim().length>0);if(r.length>=4){const i=Math.floor(r.length/2),a=r.slice(0,i).join(`
`).trim(),s=r.slice(i).join(`
`).trim();if(a.length>=25&&a===s)return a}return t}function Kt(t){try{const n=new URL(t.startsWith("http")?t:`https://${t}`).searchParams.get("q");return n?decodeURIComponent(n.replace(/\+/g," ")):""}catch{return""}}function Uo(){if(typeof window>"u")return!1;const t=window.location.href.toLowerCase();return(t.includes("facebook.com")||t.includes("fb.com"))&&t.includes("/search")}function lt(t){var l;if(!t)return!1;const e=t.tagName.toLowerCase(),n=t.getAttribute("role")||"",o=e==="button"||n==="button"||e==="a"||t.getAttribute("tabindex")!==null,r=(t.innerText||t.textContent||"").trim().toLowerCase(),i=(t.getAttribute("aria-label")||"").trim().toLowerCase(),a=(((l=t.querySelector("[aria-label]"))==null?void 0:l.getAttribute("aria-label"))||"").trim().toLowerCase(),s=`${r} | ${i} | ${a}`.toLowerCase();return s.includes("joined")||s.includes("view group")||s.includes("edit membership")||s.includes("যোগ দিয়েছেন")||s.includes("যুক্ত হয়েছেন")||s.includes("গ্রুপ দেখুন")||s.includes("requested")||s.includes("pending")||s.includes("cancel request")||s.includes("অনুরোধ পাঠানো")||s.includes("অনুরোধ করা হয়েছে")||s.includes("share")||s.includes("শেয়ার")||s.includes("message")||s.includes("মেসেজ")||s.includes("close")||s.includes("menu")||s.includes("search")||s.includes("notifications")?!1:!!(r==="join"||r==="join group"||r==="+ join"||r==="+ join group"||r==="request to join"||r==="answer questions"||r==="যোগ দিন"||r==="+ যোগ দিন"||r==="গ্রুপে যোগ দিন"||r==="যুক্ত হোন"||r==="+ যুক্ত হোন"||r==="গ্রুপে যুক্ত হোন"||r==="যোগ দেওয়ার অনুরোধ"||r==="যোগ দেয়ার অনুরোধ"||i==="join"||i==="join group"||i.includes("join group")||i.includes("request to join")||i.includes("যোগ দিন")||i.includes("যুক্ত হোন")||i.includes("অনুরোধ")||o&&(r.startsWith("join ")||r.endsWith(" join")||r.includes("join group")||r.includes("যোগ দিন")||r.includes("যুক্ত হোন")||r.includes("join")&&r.length<=16))}function ct(t){if(!t)return!1;const e=(t.innerText||t.textContent||"").trim().toLowerCase(),n=(t.getAttribute("aria-label")||"").trim().toLowerCase(),o=`${e} ${n}`.toLowerCase();return o.includes("joined")||o.includes("view group")||o.includes("edit membership")||o.includes("যোগ দিয়েছেন")||o.includes("যুক্ত হয়েছেন")||o.includes("গ্রুপ দেখুন")}function dt(t){if(!t)return!1;const e=(t.innerText||t.textContent||"").trim().toLowerCase(),n=(t.getAttribute("aria-label")||"").trim().toLowerCase(),o=`${e} ${n}`.toLowerCase();return o.includes("requested")||o.includes("pending")||o.includes("cancel request")||o.includes("অনুরোধ পাঠানো")||o.includes("অনুরোধ করা হয়েছে")}function Ce(t){if(!t||typeof t!="string"||t.includes("/permalink/")||t.includes("/posts/")||t.includes("/photos/")||t.includes("/videos/")||t.includes("/user/")||t.includes("comment_id=")||t.includes("notif_id="))return null;const e=t.match(/(?:facebook\.com|fb\.com)?\/groups\/([^/?#]+)/i);if(!e||!e[1])return null;try{const n=decodeURIComponent(e[1]).trim().toLowerCase();return!n||vt.has(n)?null:n}catch{const n=e[1].trim().toLowerCase();return!n||vt.has(n)?null:n}}function Pt(t,e,n){let o="";const r=t.querySelector('span[dir="auto"], strong, h1, h2, h3, h4');if(r&&r.textContent&&r.textContent.trim().length>=2&&(o=r.textContent.trim()),!o){const a=(t.getAttribute("aria-label")||"").trim();a&&a.length>=2&&!a.toLowerCase().includes("view group")&&!a.toLowerCase().includes("গ্রুপ দেখুন")&&(o=a)}if(!o&&t.textContent&&(o=t.textContent.trim()),!o||o.length<2){const a=e.querySelector('h1, h2, h3, h4, [role="heading"], strong');o=((a==null?void 0:a.textContent)||"").trim()}o=o.split(`
`)[0].trim(),o=o.replace(/^(?:Profile photo of|Profile picture of|Photo of|Cover photo of|প্রোফাইল ছবি|কভার ছবি)\s*/i,"");const i=o.toLowerCase();return(i==="join"||i==="যোগ দিন"||i==="view group"||i==="গ্রুপ দেখুন"||i==="visit"||i==="joined")&&(o=""),(!o||o.length<2)&&(o=n.split(/[-_.]+/).map(a=>a.charAt(0).toUpperCase()+a.slice(1)).join(" ")),o}function It(t){const e=(t.innerText||t.textContent||"").toLowerCase();return e.includes("public")||e.includes("পাবলিক")?"PUBLIC":e.includes("private")||e.includes("প্রাইভেট")?"PRIVATE":"UNKNOWN"}function _t(t){const e=(t.innerText||"").split(`
`).map(n=>n.trim()).filter(Boolean);for(const n of e){const o=n.toLowerCase();if((o.includes("member")||o.includes("সদস্য")||o.includes("post")||o.includes("পোস্ট"))&&(o.includes("public")||o.includes("private")||o.includes("পাবলিক")||o.includes("প্রাইভেট")||/\d/.test(n)))return n}return""}function Oe(){if(typeof document>"u")return[];const t=[],e=new Set,n=Array.from(document.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"], [aria-label*="Join" i], [aria-label*="যোগ" i], [aria-label*="যুক্ত" i]'));for(const i of n){if(!lt(i))continue;let a=i.parentElement,s=null,l=null;for(let f=0;f<25&&a&&a!==document.body;f++){const g=Array.from(a.querySelectorAll('a[href*="/groups/"]')).filter(y=>{const x=y.href||y.getAttribute("href")||"";return!!Ce(x)});if(g.length>0){const y=new Set(g.map(x=>Ce(x.href||x.getAttribute("href")||"")).filter(Boolean));if(y.size===1)s=g[0],l=a;else if(y.size>1)break}a=a.parentElement}if(!s)continue;const c=Ce(s.href||s.getAttribute("href")||"");if(!c||e.has(c))continue;e.add(c);const u=l||i.closest('div[role="feed"] > div')||i.parentElement||i,d=Pt(s,u,c),b=It(u),p=_t(u);t.push({cardElement:u,item:{id:c,groupId:c,name:d,url:`https://www.facebook.com/groups/${encodeURIComponent(c)}/`,privacy:b,membersText:p||void 0,status:"READY_TO_JOIN"},joinButton:i})}const o=Array.from(document.querySelectorAll('a[href*="/groups/"]'));for(const i of o){const a=Ce(i.href||i.getAttribute("href")||"");if(!a||e.has(a))continue;let s=i.parentElement,l=null,c=null,u="READY_TO_JOIN";for(let f=0;f<25&&s&&s!==document.body;f++){const g=Array.from(s.querySelectorAll('a[href*="/groups/"]')).filter(h=>{const E=h.href||h.getAttribute("href")||"";return!!Ce(E)});if(new Set(g.map(h=>Ce(h.href||h.getAttribute("href")||"")).filter(Boolean)).size>1)break;l=s;const x=Array.from(s.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"], [aria-label]'));for(const h of x){if(ct(h)){u="ALREADY_JOINED",c=null;break}if(dt(h)){u="REQUESTED",c=null;break}if(lt(h)){u="READY_TO_JOIN",c=h;break}}if(c||u!=="READY_TO_JOIN")break;s=s.parentElement}if(l||(l=i.closest('div[role="feed"] > div')||i.closest('div[role="article"]')||i.parentElement||i),u==="READY_TO_JOIN"&&!c&&l){const f=Array.from(l.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"]'));for(const g of f)if(!ct(g)&&!dt(g)){const y=(g.innerText||g.textContent||g.getAttribute("aria-label")||"").trim().toLowerCase();if(y&&!y.includes("more")&&!y.includes("menu")&&!y.includes("share")&&!y.includes("close")){c=g;break}}}e.add(a);const d=Pt(i,l,a),b=It(l),p=_t(l);t.push({cardElement:l,item:{id:a,groupId:a,name:d,url:`https://www.facebook.com/groups/${encodeURIComponent(a)}/`,privacy:b,membersText:p||void 0,status:u},joinButton:c})}const r=Array.from(document.querySelectorAll('div[role="feed"] > div, div[role="main"] div[role="article"], div[data-pagelet*="GroupSearchResult"], div[data-sigil*="result"], div[data-mcomponent="MContainer"]'));for(const i of r){const a=Array.from(i.querySelectorAll('a[href*="/groups/"]')).filter(y=>!!Ce(y.href||y.getAttribute("href")||""));if(a.length===0)continue;const s=Array.from(new Set(a.map(y=>Ce(y.href||y.getAttribute("href")||"")).filter(Boolean)));if(s.length!==1)continue;const l=s[0];if(e.has(l))continue;e.add(l);const c=a[0],u=Pt(c,i,l),d=It(i),b=_t(i);let p=null,f="READY_TO_JOIN";const g=Array.from(i.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"]'));for(const y of g){if(ct(y)){f="ALREADY_JOINED";break}if(dt(y)){f="REQUESTED";break}if(lt(y)){f="READY_TO_JOIN",p=y;break}}t.push({cardElement:i,item:{id:l,groupId:l,name:u,url:`https://www.facebook.com/groups/${encodeURIComponent(l)}/`,privacy:d,membersText:b||void 0,status:f},joinButton:p})}return t}function Ve(t){if(!t)return;try{t.scrollIntoView({behavior:"auto",block:"center"})}catch{}t.focus();const e=t.closest('div[role="button"], button, a[role="button"]')||t;e.focus();const n={bubbles:!0,cancelable:!0,view:window};try{e.dispatchEvent(new TouchEvent("touchstart",{bubbles:!0,cancelable:!0})),e.dispatchEvent(new TouchEvent("touchend",{bubbles:!0,cancelable:!0}))}catch{}if(e.dispatchEvent(new PointerEvent("pointerdown",n)),e.dispatchEvent(new MouseEvent("mousedown",n)),e.dispatchEvent(new PointerEvent("pointerup",n)),e.dispatchEvent(new MouseEvent("mouseup",n)),e.click(),e!==t)try{t.dispatchEvent(new MouseEvent("click",n)),t.click()}catch{}}async function Ro(t){let e=document.querySelector('div[role="dialog"]');if((!e||e.offsetParent===null&&e.getBoundingClientRect().height<=50)&&(await new Promise(s=>setTimeout(s,30)),e=document.querySelector('div[role="dialog"]')),!e||e.offsetParent===null&&e.getBoundingClientRect().height<=50)return!1;console.log("[AGP:AutoJoiner] Membership questions modal detected. Fast auto-answering...");const n=Array.from(e.querySelectorAll('input[type="checkbox"], div[role="checkbox"]'));for(const s of n)(s instanceof HTMLInputElement?s.checked:s.getAttribute("aria-checked")==="true")||Ve(s);const o=Array.from(e.querySelectorAll('input[type="radio"], div[role="radio"]'));o.length>0&&(o.some(l=>l instanceof HTMLInputElement?l.checked:l.getAttribute("aria-checked")==="true")||Ve(o[0]));const r=Array.from(e.querySelectorAll('textarea, input[type="text"]'));for(const s of r)(!s.value||s.value.trim()==="")&&(s.focus(),s.value=t||"Yes, I agree to the group rules and guidelines.",s.dispatchEvent(new Event("input",{bubbles:!0})),s.dispatchEvent(new Event("change",{bubbles:!0})));const i=Array.from(e.querySelectorAll('button, div[role="button"], input[type="submit"]'));for(const s of i){const l=(s.innerText||s.textContent||s.getAttribute("aria-label")||"").trim().toLowerCase();if(l==="submit"||l==="জমা দিন"||l==="send"||l==="confirm"||l==="next"||l==="পরবর্তী"||l==="done"||l==="অনুরোধ পাঠান"||l.includes("submit")||l.includes("জমা")){Ve(s),await new Promise(c=>setTimeout(c,15));break}}const a=document.querySelector('div[role="dialog"]');if(a){const s=Array.from(a.querySelectorAll('button, div[role="button"]'));for(const l of s){const c=(l.innerText||l.textContent||l.getAttribute("aria-label")||"").trim().toLowerCase();if(c==="submit"||c==="জমা দিন"||c==="done"||c.includes("submit")){Ve(l),await new Promise(u=>setTimeout(u,15));break}}}return!0}const Te=class Te{constructor(){Ae(this,"state",{...Rt});Ae(this,"config",{searchUrl:"",delaySec:0,maxGroups:0,autoAnswerQuestions:!0,defaultAnswer:"Yes, I agree to the group rules and guidelines.",saveToGroups:!0});Ae(this,"isRunning",!1);Ae(this,"isPaused",!1);Ae(this,"shouldStop",!1);Ae(this,"onProgressCallbacks",[])}static getInstance(){return Te.instance||(Te.instance=new Te),Te.instance}subscribe(e){this.onProgressCallbacks.push(e)}getState(){return{...this.state}}broadcastState(){var e;for(const n of this.onProgressCallbacks)try{n(this.state)}catch{}try{typeof chrome<"u"&&((e=chrome.runtime)!=null&&e.sendMessage)&&chrome.runtime.sendMessage({type:"AUTO_JOIN_PROGRESS",payload:this.state})}catch{}}pause(){this.isRunning&&!this.isPaused&&(this.isPaused=!0,this.state.status="PAUSED",this.state.message="Auto-Join paused by user.",this.broadcastState())}resume(){this.isRunning&&this.isPaused&&(this.isPaused=!1,this.state.status="JOINING",this.state.message="Resuming group auto-joining...",this.broadcastState())}stop(){this.shouldStop=!0,this.isRunning=!1,this.isPaused=!1,this.state.status="STOPPED",this.state.message="Auto-Join stopped by user.",this.broadcastState()}async start(e){if(this.isRunning)return console.warn("[AGP:AutoJoiner] Already running."),this.state;this.config={...this.config,...e,delaySec:typeof e.delaySec=="number"?e.delaySec:0},this.isRunning=!0,this.isPaused=!1,this.shouldStop=!1;const n=Kt(window.location.href);this.state={...Rt,status:"SEARCHING",searchUrl:window.location.href,query:n,message:`Scanning Facebook group search results for "${n}"...`,startedAt:Date.now()},this.broadcastState();try{let o=0;const r=new Set;for(;!this.shouldStop;){for(;this.isPaused&&!this.shouldStop;)await new Promise(s=>setTimeout(s,500));if(this.shouldStop)break;const i=Oe();if(this.state.groups=i.map(s=>s.item),this.state.totalFound=i.length,this.state.alreadyJoinedCount=i.filter(s=>s.item.status==="ALREADY_JOINED").length,this.state.requestedCount=i.filter(s=>s.item.status==="REQUESTED").length,this.state.joinedCount=i.filter(s=>s.item.status==="JOINED").length,this.config.saveToGroups)for(const s of i)s.item.status==="ALREADY_JOINED"&&!r.has(s.item.groupId)&&(r.add(s.item.groupId),await this.saveGroupToDatabase(s.item));const a=i.find(s=>s.item.status==="READY_TO_JOIN"&&!r.has(s.item.groupId));if(a){o=0;const{cardElement:s,item:l}=a;let c=a.joinButton;if(!c&&s){const u=Array.from(s.querySelectorAll('div[role="button"], button, a[role="button"], [role="button"]'));for(const d of u)if(lt(d)){c=d;break}if(!c){for(const d of u)if(!ct(d)&&!dt(d)){const b=(d.innerText||d.textContent||d.getAttribute("aria-label")||"").toLowerCase();if(!b.includes("more")&&!b.includes("menu")&&!b.includes("share")&&!b.includes("close")){c=d;break}}}}if(r.add(l.groupId),this.config.maxGroups>0&&this.state.joinedCount+this.state.requestedCount>=this.config.maxGroups){this.state.message=`Reached target limit of ${this.config.maxGroups} groups.`;break}if(c){this.state.status="JOINING",this.state.currentGroupName=l.name,l.status="JOINING",this.state.message=`Joining: "${l.name}"...`,this.broadcastState();try{s.scrollIntoView({behavior:"auto",block:"nearest"}),s.style.outline="3px solid #10b981",s.style.boxShadow="0 0 15px rgba(16, 185, 129, 0.45)",s.style.borderRadius="8px"}catch{}try{console.log(`[AGP:AutoJoiner] Triggering instant click on Join button for: "${l.name}"`),Ve(c),this.config.autoAnswerQuestions&&await Ro(this.config.defaultAnswer),l.status="JOINED",l.joinedAt=Date.now(),this.state.joinedCount++,this.config.saveToGroups&&await this.saveGroupToDatabase(l),this.state.message=`Joined "${l.name}" (${l.status})`,this.broadcastState()}catch(d){console.error("[AGP:AutoJoiner] Join error on",l.name,d),l.status="FAILED",l.error=String(d),this.state.failedCount++,this.broadcastState()}finally{try{s.style.outline="2px solid rgba(16, 185, 129, 0.35)",s.style.boxShadow="none"}catch{}}const u=typeof this.config.delaySec=="number"?this.config.delaySec:0;if(u<=0)this.state.countdownSec=0,await new Promise(d=>setTimeout(d,30));else{for(let d=u;d>0&&!this.shouldStop;d--){for(;this.isPaused&&!this.shouldStop;)await new Promise(b=>setTimeout(b,200));if(this.shouldStop)break;this.state.countdownSec=d,this.state.message=`Waiting ${d}s before next group...`,this.broadcastState(),await new Promise(b=>setTimeout(b,1e3))}this.state.countdownSec=0}}}else{this.state.message="Loading more Facebook groups on this page...",this.broadcastState();const s=document.body.scrollHeight;if(window.scrollBy({top:1800,behavior:"auto"}),window.dispatchEvent(new Event("scroll",{bubbles:!0})),await new Promise(u=>setTimeout(u,120)),!Oe().some(u=>u.item.status==="READY_TO_JOIN"&&!r.has(u.item.groupId))&&document.body.scrollHeight===s){if(o++,o>=3)break}else o=0}}this.shouldStop||(this.state.status="COMPLETED",this.state.message=`Auto-join complete! Joined ${this.state.joinedCount} groups, requested ${this.state.requestedCount} groups.`)}catch(o){console.error("[AGP:AutoJoiner] Execution error:",o),this.state.status="ERROR",this.state.message=`Error: ${(o==null?void 0:o.message)||String(o)}`}finally{this.isRunning=!1,this.isPaused=!1,this.state.finishedAt=Date.now(),this.broadcastState()}return this.state}async saveGroupToDatabase(e){var n;try{const o=await Et();if(!o.some(i=>i.groupId&&i.groupId.toLowerCase()===e.groupId.toLowerCase()||i.url&&i.url.toLowerCase().includes(e.groupId.toLowerCase()))){const i={id:xt(),name:e.name,url:e.url,groupId:e.groupId,privacy:e.privacy,category:this.config.selectedCategory||"Auto Joined",enabled:!0,selected:!1,status:"READY",postCount:0,verified:!0,source:"facebook-ui",createdAt:Date.now(),updatedAt:Date.now()};await Ct([...o,i]),console.log(`[AGP:AutoJoiner] Saved "${e.name}" (${e.groupId}) to My Facebook Groups database.`);try{typeof chrome<"u"&&((n=chrome.runtime)!=null&&n.sendMessage)&&chrome.runtime.sendMessage({type:"AUTO_JOIN_SAVE_GROUPS",payload:{group:i}})}catch{}}}catch(o){console.warn("[AGP:AutoJoiner] Save to database error:",o)}}};Ae(Te,"instance");let Q=Te,z=null,m=null,C="",F=[],Ke=!1,Ye=!1,Qe="POST_AND_JOIN",X=0,me=0,Xe=!1,Lt=!1,Yt=!1,w={isRunning:!1,isPaused:!1,status:"IDLE",message:"Ready to auto-join and post to Facebook groups from this search page.",total:0,completed:0,skipped:0,failed:0,currentGroupName:""},de=null;function ut(t){return!t||typeof t!="string"?!1:t.startsWith("data:video")||t.includes("video/")||t.startsWith("blob:")||/\.(mp4|mov|webm|m4v|mkv|avi)($|\?)/i.test(t)}function Qt(t){return new Promise(e=>{if(t.type.startsWith("video/")||/\.(mp4|mov|webm|m4v|mkv|avi|3gp|flv)$/i.test(t.name)){const r=new FileReader;r.onload=i=>{var s;let a=((s=i.target)==null?void 0:s.result)||"";if(a&&(a.startsWith("data:application/octet-stream")||a.startsWith("data:;base64"))){let l="video/mp4";/\.webm$/i.test(t.name)?l="video/webm":/\.mov$/i.test(t.name)?l="video/quicktime":/\.mkv$/i.test(t.name)&&(l="video/x-matroska"),a=a.replace(/^data:[^;]*;base64/,`data:${l};base64`)}e(a)},r.onerror=()=>e(""),r.readAsDataURL(t);return}const o=new FileReader;o.onload=r=>{var s;const i=((s=r.target)==null?void 0:s.result)||"";if(!i)return e("");const a=new Image;a.onload=()=>{let l=a.width,c=a.height;const u=1280;(l>u||c>u)&&(l>c?(c=Math.round(c*u/l),l=u):(l=Math.round(l*u/c),c=u));const d=document.createElement("canvas");d.width=l,d.height=c;const b=d.getContext("2d");b?(b.drawImage(a,0,0,l,c),e(d.toDataURL("image/jpeg",.82))):e(i)},a.onerror=()=>e(i),a.src=i},o.onerror=()=>e(""),o.readAsDataURL(t)})}async function V(){var t;try{typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)&&await chrome.storage.local.set({agp_search_poster_caption:C,agp_search_poster_photos:F,agp_search_poster_delay:me,agp_search_poster_target:X})}catch(e){console.warn("[AGP:SearchPoster] Failed to save draft to storage:",e)}}async function qo(){var t;if(!Yt){Yt=!0;try{if(typeof chrome<"u"&&((t=chrome.storage)!=null&&t.local)){const e=await chrome.storage.local.get(["agp_search_poster_caption","agp_search_poster_photos","agp_search_poster_delay","agp_search_poster_target"]);typeof(e==null?void 0:e.agp_search_poster_caption)=="string"&&(C=e.agp_search_poster_caption),Array.isArray(e==null?void 0:e.agp_search_poster_photos)&&(F=e.agp_search_poster_photos),typeof(e==null?void 0:e.agp_search_poster_delay)=="number"?me=e.agp_search_poster_delay:me=0,typeof(e==null?void 0:e.agp_search_poster_target)=="number"&&(X=e.agp_search_poster_target)}}catch(e){console.warn("[AGP:SearchPoster] Failed to load draft from storage:",e)}}}function te(t){if(!m)return;const e=m.getElementById("agp-dock-toast");e&&e.remove();const n=document.createElement("div");n.id="agp-dock-toast",n.textContent=t,n.style.cssText=`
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
  `,m.appendChild(n),setTimeout(()=>n.remove(),2200)}function ve(t){if(!t||!t.trim())return'<span style="color: #85858b;">No caption written yet. Use the toolbar above to format your post or paste listing copy.</span>';const e=i=>i.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"),n=i=>{let a=e(i);return a=a.replace(/\*\*(.+?)\*\*/g,'<strong style="font-weight: 600; color: #ededed;">$1</strong>'),a=a.replace(/\*([^*\n]+?)\*/g,'<em style="font-style: italic; color: #ededed;">$1</em>'),a=a.replace(/~~(.+?)~~/g,'<s style="color: #85858b;">$1</s>'),a=a.replace(/&lt;u&gt;(.+?)&lt;\/u&gt;/g,'<u style="text-decoration: underline;">$1</u>'),a=a.replace(/`([^`\n]+?)`/g,'<code style="background: rgba(237,237,237,0.08); padding: 1px 4px; border-radius: 3px; font-family: ui-monospace, monospace;">$1</code>'),a},o=t.split(`
`),r=[];for(let i=0;i<o.length;i++){const a=o[i],s=a.trim();if(!s){r.push('<div style="height: 8px;"></div>');continue}if(s.startsWith("# ")){r.push(`<h1 style="font-size: 14px; font-weight: 600; color: #ededed; margin: 4px 0 2px 0; line-height: 1.35;">${n(s.replace(/^#\s*/,""))}</h1>`);continue}if(s.startsWith("## ")||s.startsWith("### ")){r.push(`<h2 style="font-size: 12.5px; font-weight: 600; color: #ededed; margin: 3px 0 2px 0; line-height: 1.35;">${n(s.replace(/^#{2,3}\s*/,""))}</h2>`);continue}if(s.startsWith("> ")||s.startsWith("❝")){const l=s.replace(/^>\s*/,"").replace(/^[❝❞]\s*/,"");r.push(`<blockquote style="border-left: 2px solid #3b82f6; background: rgba(59, 130, 246, 0.08); padding: 4px 8px; margin: 4px 0; border-radius: 0 4px 4px 0; font-size: 11px; color: #a1a1a6;">${n(l)}</blockquote>`);continue}if(/^[•✓✔➤➔★⭐◆❖]/.test(s)||/^[\-*–—]\s+/.test(s)){const l=s.match(/^([•✓✔➤➔★⭐◆❖\-*–—]+)\s*(.*)$/),c=l?l[1]:"•",u=l?l[2]:s;r.push(`<div style="display: flex; align-items: flex-start; gap: 6px; padding-left: 4px; font-size: 11.5px; line-height: 1.45; color: #ededed;"><span style="color: #60a5fa; font-weight: 600; flex-shrink: 0;">${e(c)}</span><span>${n(u)}</span></div>`);continue}if(/^(\d+)[\.\)]\s+/.test(s)){const l=s.match(/^(\d+)[\.\)]\s+(.*)$/),c=l?l[1]:"1",u=l?l[2]:s;r.push(`<div style="display: flex; align-items: flex-start; gap: 6px; padding-left: 4px; font-size: 11.5px; line-height: 1.45; color: #ededed;"><span style="color: #a1a1a6; font-weight: 600; flex-shrink: 0; font-variant-numeric: tabular-nums;">${e(c)}.</span><span>${n(u)}</span></div>`);continue}r.push(`<div style="font-size: 11.5px; line-height: 1.45; color: #ededed;">${n(a)}</div>`)}return r.join("")}async function Tt(t){if(typeof document>"u")return;await qo();const e=Q.getInstance(),n=e.getState();if(!z){z=document.createElement("div"),z.id="agp-auto-joiner-root";const o=window.innerWidth<=640;z.style.cssText=`
      position: fixed;
      bottom: ${o?"10px":"24px"};
      right: ${o?"10px":"24px"};
      ${o?"left: 10px; max-width: calc(100vw - 20px);":""}
      z-index: 2147483646;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    `,m=z.attachShadow({mode:"open"}),document.body.appendChild(z),e.subscribe(r=>{$(r,t)}),Fo(t)}$(n,t),zo(t)}let Xt=null,Zt=-1,pt=null;function jo(t){if(!m)return;const e=t.length,n=m.getElementById("btn-toggle-groups");if(n){const s=n.querySelector("strong");s&&(s.textContent=`${e} Groups`)}const o=m.querySelector('#agp-select-target option[value="0"]');o&&(o.textContent=`All Found (${e})`);const r=m.getElementById("btn-start-campaign");if(r&&!w.isRunning){const s=X>0?X:e;r.innerHTML=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 3 20 12 6 21 6 3"></polygon></svg><span>Start join and post (${s})</span>`}const i=m.querySelector(".groups-list-box");i&&(t.length>0?i.innerHTML=t.map(s=>`
        <div class="group-row">
          <span style="max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${s.item.name}">
            ${s.item.name}
          </span>
          <span class="group-badge" style="background: ${s.item.privacy==="PUBLIC"?"rgba(16, 185, 129, 0.2)":"rgba(245, 158, 11, 0.2)"}; color: ${s.item.privacy==="PUBLIC"?"#34d399":"#fbbf24"};">
            ${s.item.privacy}
          </span>
        </div>
      `).join(""):i.innerHTML='<div style="text-align: center; color: #64748b; font-size: 11px; padding: 10px;">Scrolling page to detect group cards...</div>');const a=m.querySelector(".stats-grid .stat-item:first-child .stat-num");a&&(a.textContent=String(e))}function zo(t){if(Xt)return;const e=()=>{var r;if(w.isRunning)return;const o=Oe();if(o.length!==Zt&&(Zt=o.length,jo(o),!(((r=m==null?void 0:m.activeElement)==null?void 0:r.id)==="agp-caption-input")&&!Xe)){const a=Q.getInstance();$(a.getState(),t)}};Xt=setInterval(e,1200),setTimeout(e,300),setTimeout(e,800),setTimeout(e,1600),setTimeout(e,3e3);let n=null;window.addEventListener("scroll",()=>{n&&clearTimeout(n),n=setTimeout(e,300)},{passive:!0}),typeof MutationObserver<"u"&&document.body&&(pt&&pt.disconnect(),pt=new MutationObserver(()=>{n&&clearTimeout(n),n=setTimeout(e,450)}),pt.observe(document.body,{childList:!0,subtree:!0}))}function Fo(t){var e;try{typeof chrome<"u"&&((e=chrome.runtime)!=null&&e.sendMessage)&&chrome.runtime.sendMessage({type:"GET_QUEUE_STATE"},n=>{var i,a;const o=(n==null?void 0:n.state)||((i=n==null?void 0:n.payload)==null?void 0:i.state),r=(n==null?void 0:n.stats)||((a=n==null?void 0:n.payload)==null?void 0:a.stats);if(n!=null&&n.success&&(o!=null&&o.isRunning)){w.isRunning=!0,w.isPaused=!!o.isPaused,w.status=o.isPaused?"PAUSED":"RUNNING",w.total=(r==null?void 0:r.total)||0,w.completed=(r==null?void 0:r.completed)||0,w.failed=(r==null?void 0:r.failed)||0,w.skipped=(r==null?void 0:r.skipped)||0,w.currentGroupName=o.expectedGroupName||"Facebook Group",w.message=`Auto-posting in progress (${w.completed}/${w.total} done)...`,eo();const s=Q.getInstance();$(s.getState(),t)}})}catch{}}function eo(){de&&clearInterval(de),de=setInterval(()=>{var t;try{typeof chrome<"u"&&((t=chrome.runtime)!=null&&t.sendMessage)&&chrome.runtime.sendMessage({type:"GET_QUEUE_STATE"},e=>{var i,a;if(chrome.runtime.lastError||!(e!=null&&e.success))return;const n=(e==null?void 0:e.state)||((i=e==null?void 0:e.payload)==null?void 0:i.state),o=(e==null?void 0:e.stats)||((a=e==null?void 0:e.payload)==null?void 0:a.stats);if(!n||!o)return;n.isRunning?(w.isRunning=!0,w.isPaused=!!n.isPaused,w.status=n.isPaused?"PAUSED":"RUNNING",w.total=o.total||0,w.completed=o.completed||0,w.failed=o.failed||0,w.skipped=o.skipped||0,w.currentGroupName=n.expectedGroupName||"",w.message=w.isPaused?"Campaign paused by user.":`🚀 Posting to: "${w.currentGroupName||"Group"}" (${w.completed}/${w.total} done)...`):w.isRunning&&(w.isRunning=!1,w.isPaused=!1,w.status="COMPLETED",w.completed=o.completed||w.completed,w.total=o.total||w.total,w.message=`🎉 Campaign Finished! Successfully posted to ${w.completed} groups.`,clearInterval(de),de=null);const r=Q.getInstance();$(r.getState())})}catch{de&&(clearInterval(de),de=null)}},1e3)}function $(t,e){if(!m)return;const n=Kt(window.location.href),o=Oe(),r=o.length||t.totalFound,i=F.filter(f=>!ut(f)).length,a=F.filter(f=>ut(f)).length;let s="0 Media";i>0&&a>0?s=`${i} Photos + ${a} Video${a>1?"s":""}`:a>0?s=`${a} Video${a>1?"s":""}`:i>0&&(s=`${i} Photo${i>1?"s":""}`);const l=t.status==="SEARCHING"||t.status==="JOINING",c=w.isRunning&&!w.isPaused,u=w.isPaused,d=l||c,b=c?"#4cc38a":u?"#e5a044":t.status==="JOINING"?"#4cc38a":t.status==="SEARCHING"?"#60a5fa":t.status==="PAUSED"?"#e5a044":w.status==="COMPLETED"?"#4cc38a":"#60a5fa";if(Lt){z&&(z.style.left="auto",z.style.width="auto",z.style.right=window.innerWidth<=640?"12px":"24px",z.style.bottom=window.innerWidth<=640?"12px":"24px");const f=w.isRunning?`Posting ${w.completed}/${w.total}`:l?`Joining ${t.joinedCount}`:`Group assistant · ${r}`;m.innerHTML=`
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
          background: ${b};
          ${d?"animation: statusFade 1.8s ease-in-out infinite;":""}
        }
        @keyframes statusFade {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.45; }
        }
      </style>
      <div id="agp-dock-expand" class="mini-badge">
        <div class="dot"></div>
        <span style="font-size: 12px; font-weight: 600; letter-spacing: -0.01em;">${f}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#85858b" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" y1="3" x2="14" y2="10"></line><line x1="3" y1="21" x2="10" y2="14"></line></svg>
      </div>
    `;const g=m.getElementById("agp-dock-expand");g&&(g.onclick=()=>{Lt=!1,$(t,e)});return}if(z){const f=window.innerWidth<=640;z.style.left=f?"8px":"auto",z.style.right=f?"8px":"24px",z.style.bottom=f?"8px":"24px",z.style.width=f?"calc(100vw - 16px)":"auto"}const p=w.total>0?Math.min(100,Math.round(w.completed/w.total*100)):0;m.innerHTML=`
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
        color: ${b};
        border: 1px solid rgba(237, 237, 237, 0.08);
      }
      .status-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: ${b};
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
            <div class="subtitle" title="${n||"Facebook Groups"}">
              ${n?`Search: "${n}"`:"Group search results"}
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
              ${C?'<button id="btn-clear-caption" class="action-link">Clear</button>':""}
              <span class="char-count" style="margin-top: 0;">${C.length} chars</span>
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
                  ${Vt.map(f=>`<option value="${f.id}">${f.name}</option>`).join("")}
                </select>
                <select id="tb-select-borders" class="tb-select" title="Insert divider">
                  <option value="" disabled selected>Dividers</option>
                  ${Oo.map(f=>`<option value="${f.value}">${f.name}</option>`).join("")}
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
          >${C}</textarea>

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
                ${ve(C)}
              </div>
              ${F.length>0?`
                <div style="margin-top: 8px; border-radius: 8px; overflow: hidden; border: 1px solid rgba(237,237,237,0.08); background: #0f0f10; max-height: 120px; display: flex; align-items: center; justify-content: center;">
                  ${ut(F[0])?`<video src="${F[0]}#t=0.1" style="max-height: 120px; width: 100%; object-fit: cover;" muted></video>`:`<img src="${F[0]}" style="max-height: 120px; width: 100%; object-fit: cover;" alt="Preview" />`}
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
            ${F.length>0?'<button id="btn-clear-photos" class="action-link">Remove all</button>':""}
          </div>
          <input
            type="file"
            id="agp-file-input"
            accept="image/*,video/*,.mp4,.mov,.webm,.m4v,.mkv"
            multiple
            style="display: none;"
          />
          <div class="photos-container" id="agp-media-container">
            ${F.map((f,g)=>{const y=ut(f);return`
                  <div class="photo-thumb-wrapper ${y?"is-video":""}" title="${y?"Video":"Photo"} #${g+1}">
                    ${y?`
                        <video src="${f}#t=0.1" class="photo-thumb-img photo-thumb-video" muted playsinline preload="metadata" onloadedmetadata="this.currentTime=0.1"></video>
                        <div class="media-video-overlay">
                          <span class="media-video-badge">Video</span>
                        </div>
                        `:`
                        <img src="${f}" class="photo-thumb-img" alt="Photo ${g+1}" />
                        `}
                    <span class="media-index-pill">${String(g+1).padStart(2,"0")}</span>
                    <button class="photo-remove-btn" data-index="${g}" title="Remove">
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
              <option value="0" ${X===0?"selected":""}>All found (${r})</option>
              <option value="5" ${X===5?"selected":""}>Top 5 groups</option>
              <option value="10" ${X===10?"selected":""}>Top 10 groups</option>
              <option value="20" ${X===20?"selected":""}>Top 20 groups</option>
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
            ${o.length>0?o.map(f=>`
                  <div class="group-row">
                    <span style="max-width: 260px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${f.item.name}">
                      ${f.item.name}
                    </span>
                    <span class="group-badge" style="background: ${f.item.privacy==="PUBLIC"?"rgba(76, 195, 138, 0.14)":"rgba(229, 160, 68, 0.14)"}; color: ${f.item.privacy==="PUBLIC"?"#4cc38a":"#e5a044"};">
                      ${f.item.privacy==="PUBLIC"?"Public":"Private"}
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
                   <span>Start join and post (${X>0?X:r})</span>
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
  `,Jo(t,e)}function Jo(t,e){var d,b,p,f,g,y,x,h,E,L,O,A,oe,J,ge,q,Z,le,Me,$e,ae,ee,ke,Ee,G,Y,ye;if(!m)return;(d=m.getElementById("agp-dock-close"))==null||d.addEventListener("click",()=>{z&&(z.remove(),z=null,m=null)}),(b=m.getElementById("agp-dock-min"))==null||b.addEventListener("click",()=>{Lt=!0,$(t,e)}),(p=m.getElementById("btn-view-groups"))==null||p.addEventListener("click",()=>{var v;try{typeof chrome<"u"&&((v=chrome.runtime)!=null&&v.sendMessage)&&chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"})}catch{}}),(f=m.getElementById("tab-post"))==null||f.addEventListener("click",()=>{Qe="POST_AND_JOIN",$(t,e)}),(g=m.getElementById("tab-join"))==null||g.addEventListener("click",()=>{Qe="JOIN_ONLY",$(t,e)});const n=m.getElementById("agp-caption-input");n&&(n.addEventListener("input",()=>{C=n.value,V();const v=m==null?void 0:m.querySelector(".char-count");v&&(v.textContent=`${C.length} chars`);const S=m==null?void 0:m.getElementById("agp-preview-body");S&&(S.innerHTML=ve(C))}),n.addEventListener("paste",v=>{var _;const S=(_=v.clipboardData)==null?void 0:_.getData("text/html");if(S&&(/<(h[1-6]|b|strong|i|em|s|u|ul|ol|li|blockquote)[\s>]/i.test(S)||/data-lexical/i.test(S))){v.preventDefault();const P=No(S),U=n.selectionStart,W=n.selectionEnd,j=n.value.substring(0,U),ne=n.value.substring(W);C=j+P+ne,n.value=C,V(),n.focus(),n.setSelectionRange(U+P.length,U+P.length),te("📋 Styled text pasted with full design!");const re=m==null?void 0:m.querySelector(".char-count");re&&(re.textContent=`${C.length} chars`);const fe=m==null?void 0:m.getElementById("agp-preview-body");fe&&(fe.innerHTML=ve(C))}}));const o=(v,S)=>{if(!n)return;const _=n.selectionStart,P=n.selectionEnd;if(_!==P){const j=n.value.substring(_,P),ne=v(j);C=n.value.substring(0,_)+ne+n.value.substring(P),n.value=C,V(),n.focus(),n.setSelectionRange(_,_+ne.length)}else if(S!==void 0){C=n.value.substring(0,_)+S+n.value.substring(P),n.value=C,V(),n.focus();const j=_+Math.floor(S.length/2);n.setSelectionRange(j,j)}else C.trim()&&(C=v(C),n.value=C,V(),n.focus());const U=m==null?void 0:m.querySelector(".char-count");U&&(U.textContent=`${C.length} chars`);const W=m==null?void 0:m.getElementById("agp-preview-body");W&&(W.innerHTML=ve(C))};(y=m.getElementById("tb-h1"))==null||y.addEventListener("click",()=>{if(!n)return;const v=n.selectionStart,S=n.selectionEnd;if(v!==S)o(U=>at(U,1));else{const U=n.value.substring(0,v),W=n.value.substring(S),j=U.lastIndexOf(`
`),ne=W.indexOf(`
`),re=j===-1?0:j+1,fe=ne===-1?n.value.length:v+ne,Bt=n.value.substring(re,fe),Nt=at(Bt,1);C=n.value.substring(0,re)+Nt+n.value.substring(fe),n.value=C,V(),n.focus()}te("Heading 1 applied");const _=m==null?void 0:m.querySelector(".char-count");_&&(_.textContent=`${C.length} chars`);const P=m==null?void 0:m.getElementById("agp-preview-body");P&&(P.innerHTML=ve(C))}),(x=m.getElementById("tb-h2"))==null||x.addEventListener("click",()=>{if(!n)return;const v=n.selectionStart,S=n.selectionEnd;if(v!==S)o(U=>at(U,2));else{const U=n.value.substring(0,v),W=n.value.substring(S),j=U.lastIndexOf(`
`),ne=W.indexOf(`
`),re=j===-1?0:j+1,fe=ne===-1?n.value.length:v+ne,Bt=n.value.substring(re,fe),Nt=at(Bt,2);C=n.value.substring(0,re)+Nt+n.value.substring(fe),n.value=C,V(),n.focus()}te("Heading 2 applied");const _=m==null?void 0:m.querySelector(".char-count");_&&(_.textContent=`${C.length} chars`);const P=m==null?void 0:m.getElementById("agp-preview-body");P&&(P.innerHTML=ve(C))}),(h=m.getElementById("tb-bold"))==null||h.addEventListener("click",()=>{o(v=>To(v),"****"),te("Bold applied")}),(E=m.getElementById("tb-italic"))==null||E.addEventListener("click",()=>{o(v=>Mo(v),"**"),te("Italic applied")}),(L=m.getElementById("tb-strike"))==null||L.addEventListener("click",()=>{o(v=>ce(v,"strikethrough")),te("Strikethrough applied")}),(O=m.getElementById("tb-bullets"))==null||O.addEventListener("click",()=>{o(v=>Lo(v),`
  • `),te("Bullet list applied")}),(A=m.getElementById("tb-numbers"))==null||A.addEventListener("click",()=>{o(v=>$o(v),`
  1. `),te("Numbered list applied")}),(oe=m.getElementById("tb-quote"))==null||oe.addEventListener("click",()=>{o(v=>Go(v),`
> `),te("Blockquote applied")});const r=m.getElementById("tb-select-style");r==null||r.addEventListener("change",()=>{r.value&&(o(v=>ce(v,r.value)),te(`Applied ${r.value}`),r.value="")}),(J=m.getElementById("tb-auto-design"))==null||J.addEventListener("click",()=>{if(!C.trim()){te("Type a caption first");return}C=Bo(C),n&&(n.value=C),V(),te("Caption structured");const v=m==null?void 0:m.querySelector(".char-count");v&&(v.textContent=`${C.length} chars`);const S=m==null?void 0:m.getElementById("agp-preview-body");S&&(S.innerHTML=ve(C))});const i=m.getElementById("tb-select-sales");i==null||i.addEventListener("change",()=>{if(i.value&&n){const v=Vt.find(S=>S.id===i.value);if(v){const S=v.content.replace("{price}","১,৫০০ ৳").replace("{location}","ঢাকা / সারা বাংলাদেশ").replace("{contact_info}","ইনবক্স করুন / 017xxxxxxxx"),_=n.selectionStart,P=n.selectionEnd,U=n.value.substring(0,_),W=n.value.substring(P),j=U.length===0||U.endsWith(`

`)?"":U.endsWith(`
`)?`
`:`

`;C=U+j+S+`
`+W,n.value=C,V(),te(`Inserted ${v.name}`),n.focus(),n.setSelectionRange(_+j.length+S.length+1,_+j.length+S.length+1);const re=m==null?void 0:m.querySelector(".char-count");re&&(re.textContent=`${C.length} chars`);const fe=m==null?void 0:m.getElementById("agp-preview-body");fe&&(fe.innerHTML=ve(C))}i.value=""}});const a=m.getElementById("tb-select-borders");a==null||a.addEventListener("change",()=>{if(a.value&&n){const v=a.value,S=n.selectionStart,_=n.selectionEnd,P=n.value.substring(0,S),U=n.value.substring(_),W=P.length===0||P.endsWith(`
`)?"":`
`,j=U.startsWith(`
`)?"":`
`;C=P+W+v+j+U,n.value=C,V(),te("Divider inserted"),n.focus(),n.setSelectionRange(S+W.length+v.length+j.length,S+W.length+v.length+j.length);const ne=m==null?void 0:m.querySelector(".char-count");ne&&(ne.textContent=`${C.length} chars`);const re=m==null?void 0:m.getElementById("agp-preview-body");re&&(re.innerHTML=ve(C)),a.value=""}}),(ge=m.getElementById("tb-btn-preview"))==null||ge.addEventListener("click",()=>{Ye=!Ye,$(t,e)}),(q=m.getElementById("btn-clear-caption"))==null||q.addEventListener("click",()=>{C="",V(),$(t,e)});const s=m.getElementById("agp-file-input");(Z=m.getElementById("btn-trigger-upload"))==null||Z.addEventListener("click",()=>{s==null||s.click()}),s&&s.addEventListener("change",async()=>{if(s.files&&s.files.length>0){Ke=!0,$(t,e);const v=Array.from(s.files),S=[];for(const _ of v)try{const P=await Qt(_);P&&S.push(P)}catch(P){console.warn("[AGP:SearchPoster] File convert error:",P)}F=[...F,...S],await V(),Ke=!1,s.value="",$(t,e)}});const l=m.getElementById("agp-media-container");l&&(l.addEventListener("dragover",v=>{v.preventDefault(),l.classList.add("drag-over")}),l.addEventListener("dragleave",v=>{v.preventDefault(),l.classList.remove("drag-over")}),l.addEventListener("drop",async v=>{var S;if(v.preventDefault(),l.classList.remove("drag-over"),(S=v.dataTransfer)!=null&&S.files&&v.dataTransfer.files.length>0){Ke=!0,$(t,e);const _=Array.from(v.dataTransfer.files),P=[];for(const U of _)try{const W=await Qt(U);W&&P.push(W)}catch(W){console.warn("[AGP:SearchPoster] Drag drop convert error:",W)}F=[...F,...P],await V(),Ke=!1,$(t,e)}})),m.querySelectorAll(".photo-remove-btn").forEach(v=>{v.addEventListener("click",S=>{S.stopPropagation();const _=v.getAttribute("data-index");if(_!==null){const P=parseInt(_,10);!isNaN(P)&&P>=0&&P<F.length&&(F.splice(P,1),V(),$(t,e))}})}),(le=m.getElementById("btn-clear-photos"))==null||le.addEventListener("click",()=>{F=[],V(),$(t,e)});const c=m.getElementById("agp-select-target");c&&c.addEventListener("change",()=>{X=parseInt(c.value,10)||0,V(),$(t,e)});const u=m.getElementById("agp-select-delay");u&&u.addEventListener("change",()=>{me=parseInt(u.value,10)||0,V()}),(Me=m.getElementById("btn-toggle-groups"))==null||Me.addEventListener("click",()=>{Xe=!Xe,$(t,e)}),($e=m.getElementById("btn-start-campaign"))==null||$e.addEventListener("click",()=>{Wo(t,e)}),(ae=m.getElementById("btn-pause-campaign"))==null||ae.addEventListener("click",()=>{var v;try{typeof chrome<"u"&&((v=chrome.runtime)!=null&&v.sendMessage)&&(chrome.runtime.sendMessage({type:"PAUSE_QUEUE"}),w.isPaused=!0,w.status="PAUSED",w.message="Posting campaign paused.",$(t,e))}catch{}}),(ee=m.getElementById("btn-resume-campaign"))==null||ee.addEventListener("click",()=>{var v;try{typeof chrome<"u"&&((v=chrome.runtime)!=null&&v.sendMessage)&&(chrome.runtime.sendMessage({type:"RESUME_QUEUE"}),w.isPaused=!1,w.status="RUNNING",w.message="Resuming campaign...",$(t,e))}catch{}}),(ke=m.getElementById("btn-stop-campaign"))==null||ke.addEventListener("click",()=>{var v;try{typeof chrome<"u"&&((v=chrome.runtime)!=null&&v.sendMessage)&&(chrome.runtime.sendMessage({type:"STOP_QUEUE"}),w.isRunning=!1,w.isPaused=!1,w.status="IDLE",w.message="Campaign stopped.",de&&(clearInterval(de),de=null),$(t,e))}catch{}}),(Ee=m.getElementById("btn-start-join"))==null||Ee.addEventListener("click",()=>{Q.getInstance().start(e||{searchUrl:window.location.href,delaySec:0,maxGroups:0,autoAnswerQuestions:!0,defaultAnswer:"Yes, I agree to the group rules and guidelines.",saveToGroups:!0})}),(G=m.getElementById("btn-pause-join"))==null||G.addEventListener("click",()=>{Q.getInstance().pause()}),(Y=m.getElementById("btn-resume-join"))==null||Y.addEventListener("click",()=>{Q.getInstance().resume()}),(ye=m.getElementById("btn-stop-join"))==null||ye.addEventListener("click",()=>{Q.getInstance().stop()})}async function Wo(t,e){var u;if(!C.trim()&&F.length===0){w.message="Add a caption, photo, or video before starting.",$(t,e);return}let n=Oe();const o=X>0?X:n.length||10;let r=0;for(;n.length<o&&r<3;)r++,w.status="SCANNING",w.message=`Scanning search results (${n.length}/${o} groups)...`,$(t,e),window.scrollBy({top:1e3,behavior:"smooth"}),await new Promise(d=>setTimeout(d,400)),n=Oe();if(n.length===0){w.status="ERROR",w.message="No Facebook groups detected. Scroll the page or check the search link.",$(t,e);return}const i=X>0?n.slice(0,X):n,a=[],s=[];for(const d of i){const b=d.item.groupId||d.item.id,p=d.item.url||`https://www.facebook.com/groups/${encodeURIComponent(b)}/`,f={id:b,groupId:b,name:d.item.name||"Facebook Group",url:p,category:"Search Result",privacy:d.item.privacy,enabled:!0,selected:!0,status:"READY",postCount:0,verified:!0,source:"facebook-ui",createdAt:Date.now(),updatedAt:Date.now()};a.push(f),s.push(f.id)}const l=`search_post_${Date.now()}`,c={id:l,title:C.slice(0,40)||"Product Post",productName:C.slice(0,30)||"Product",caption:C,description:C,images:F,createdAt:Date.now(),updatedAt:Date.now()};w.isRunning=!0,w.isPaused=!1,w.status="RUNNING",w.total=s.length,w.completed=0,w.failed=0,w.skipped=0,w.message=`Queue started: visiting and posting to ${s.length} groups`,$(t,e),eo();try{typeof chrome<"u"&&((u=chrome.runtime)!=null&&u.sendMessage)&&chrome.runtime.sendMessage({type:"CREATE_AND_START_QUEUE",payload:{groupIds:s,postId:l,delaySec:me,groups:a,post:c}},d=>{d!=null&&d.success?console.log("[AGP:SearchPoster] Campaign successfully queued & running."):(console.warn("[AGP:SearchPoster] Queue start error:",d==null?void 0:d.error),w.status="ERROR",w.isRunning=!1,w.message=`Failed to start: ${(d==null?void 0:d.error)||"Unknown error"}`,$(t,e))})}catch(d){console.error("[AGP:SearchPoster] Error starting campaign:",d),w.status="ERROR",w.isRunning=!1,w.message=`Error starting campaign: ${String(d)}`,$(t,e)}(async()=>{try{const d=await Et(),b=new Map(d.map(g=>[g.groupId?g.groupId.toLowerCase():g.id.toLowerCase(),g])),p=[];for(const g of a){const y=g.groupId?g.groupId.toLowerCase():g.id.toLowerCase();b.has(y)||(p.push(g),b.set(y,g))}p.length>0&&await Ct([...d,...p]);const f=await xo();await ko([c,...f.filter(g=>g.id!==l)])}catch(d){console.warn("[AGP:SearchPoster] Background group persistence warning:",d)}})()}console.log("[AGP:Content] Facebook Assistant Content Script initialized.");let Se=null,T=null,k=null,Le=!1,gt=!1,De=null,ft=!1;function Mt(){R&&(clearInterval(R),R=null),H=!1,we=!0,ft=!0;try{chrome.runtime.sendMessage({type:"STOP_QUEUE"})}catch{}Se&&(Se.remove(),Se=null,T=null),B("🛑 Auto-Posting বন্ধ করা হয়েছে (Stopped & Closed)")}async function Ho(t){try{return await navigator.clipboard.writeText(t),!0}catch{const n=document.createElement("textarea");n.value=t,n.readOnly=!0,n.style.cssText="position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;",document.body.appendChild(n),n.select();const o=document.execCommand("copy");return document.body.removeChild(n),o}}async function to(t,e){try{if(navigator.clipboard&&window.ClipboardItem){const n=new Blob([t],{type:"text/plain"}),o=new Blob([e],{type:"text/html"});return await navigator.clipboard.write([new window.ClipboardItem({"text/plain":n,"text/html":o})]),!0}}catch{}try{const n=r=>{var i,a;r.preventDefault(),(i=r.clipboardData)==null||i.setData("text/plain",t),(a=r.clipboardData)==null||a.setData("text/html",e)};document.addEventListener("copy",n);const o=document.execCommand("copy");if(document.removeEventListener("copy",n),o)return!0}catch{}return Ho(t)}function B(t,e=!1){if(T){const n=T.getElementById("agp-toast");n&&n.remove();const o=document.createElement("div");o.id="agp-toast",o.innerText=t,o.style.cssText=`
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
    `,T.appendChild(o),setTimeout(()=>o.remove(),2400);return}if(typeof document<"u"&&document.body){const n=document.getElementById("agp-global-toast");n&&n.remove();const o=document.createElement("div");o.id="agp-global-toast",o.innerText=t,o.style.cssText=`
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
    `,document.body.appendChild(o),requestAnimationFrame(()=>{o.style.opacity="1",o.style.transform="translateY(0)"}),setTimeout(()=>{o.style.opacity="0",o.style.transform="translateY(-10px)",setTimeout(()=>o.remove(),400)},3e3)}}let H=!1,N="Preparing auto-post...",R=null,we=!1;const I=t=>new Promise(e=>setTimeout(e,t));async function Vo(t,e="media_1"){try{if(!t||typeof t!="string")return null;let n="image/jpeg",o=null;if(t.startsWith("data:")||t.startsWith("blob:")||t.startsWith("http://")||t.startsWith("https://"))try{const u=await fetch(t);(u.ok||t.startsWith("data:")||t.startsWith("blob:"))&&(o=await u.blob(),o&&o.size>0&&(n=(o.type||"").toLowerCase()||"image/jpeg"))}catch(u){console.warn("[AGP:AutoPost] fetch blob parsing failed, falling back to manual decode:",u)}if(!o||o.size===0){let u=t;if(t.startsWith("data:")){const d=t.indexOf(",");if(d!==-1){const b=t.slice(0,d);u=t.slice(d+1);const p=b.match(/:(.*?);/);n=p?p[1].toLowerCase():"image/jpeg"}}try{const d=atob(u.trim().replace(/\s/g,"")),b=new Uint8Array(d.length);for(let p=0;p<d.length;p++)b[p]=d.charCodeAt(p);if(b.length===0)return null;b.length>8&&b[4]===102&&b[5]===116&&b[6]===121&&b[7]===112&&(n="video/mp4"),o=new Blob([b.buffer],{type:n})}catch(d){return console.warn("[AGP:AutoPost] base64 decode failed:",d),null}}if(!o||o.size===0)return null;const r=n.startsWith("video/");let i="jpg";n.includes("video/mp4")||n.includes("mp4")?i="mp4":n.includes("video/webm")||n.includes("webm")?i="webm":n.includes("video/quicktime")||n.includes("mov")?i="mov":n.includes("video/x-m4v")||n.includes("m4v")?i="m4v":n.includes("video/mkv")||n.includes("matroska")?i="mkv":r?i="mp4":n.includes("png")?i="png":n.includes("webp")?i="webp":n.includes("gif")&&(i="gif");const a=Date.now(),s=e.replace(/\D/g,"")||"1",c=`${r?"VID":"IMG"}_${a}_${s}.${i}`;return new File([o],c,{type:n,lastModified:a})}catch(n){return console.warn("[AGP:AutoPost] mediaToFile error:",n),null}}function D(t){if(!t)return!1;if(t.offsetParent!==null)return!0;try{const e=window.getComputedStyle(t);if(e.display==="none"||e.visibility==="hidden"||e.opacity==="0")return!1;const n=t.getBoundingClientRect();return n.width>0&&n.height>0}catch{return!1}}function ue(t){if(!t)return!0;const e=t.tagName.toUpperCase();if(e==="IMG"||e==="SVG"||e==="VIDEO"||e==="AUDIO"||t.closest('[role="tab"], [role="tablist"], [role="navigation"], nav, [role="menu"], [role="menuitem"]')||t.closest('[data-pagelet*="CoverPhoto"], [data-pagelet*="GroupCover"], [data-pagelet*="GroupBanner"], div[data-pagelet="CoverPhoto"]')||t.closest('[data-pagelet*="MediaViewer"], div[aria-label*="Photo viewer" i]')||t.closest('a[href*="/photo/"], a[href*="/photos/"], a[href*="/media/"], a[href*="/album/"], a[href*="/videos/"], a[href*="/posts/"], a[href*="/permalink/"]')||t.closest('[data-pagelet*="Comment"], [aria-label*="Comment as" i], [aria-label="Write a comment" i], [aria-label*="Actions for this post" i], [aria-label*="Like" i]'))return!0;const n=(t.getAttribute("aria-label")||"").toLowerCase();return!!(n.includes("cover photo")||n.includes("কভার ফটো")||n.startsWith("photo:")||n.includes("photo by")||n.includes("profile picture")||n.includes("প্রোফাইল ছবি")||t.getAttribute("role")==="img")}const Ko=["what's on your mind","whats on your mind","what is on your mind","write something","write something to","create a public post","create a post","create post","write post","start discussion","write discussion","what are you selling","sell something","anonymous post","পোস্ট তৈরি করুন","একটি পোস্ট তৈরি করুন","কিছু লিখুন","পাবলিক পোস্ট","আপনার মনে কী আছে","আপনার মনে কি আছে","আপনার মনে কি চলছে","কী ভাবছেন","কি ভাবছেন","আলোচনা শুরু করুন","কী বিক্রি করছেন","কি বিক্রি করছেন","কিছু বিক্রি করুন","বেনামী পোস্ট"];function $t(t,e,n){const o=(e||"").toLowerCase(),r=(t||"").toLowerCase().replace(/\u2026/g,"...").trim(),i=(n||"").toLowerCase();for(const a of Ko)if(o.includes(a)||i.includes(a)||r.startsWith(a)||r.length<120&&r.includes(a))return!0;return!1}async function oo(){if(!(window.location.href.includes("/photo")||!!document.querySelector('[data-pagelet*="MediaViewer"], div[aria-label="Close"][role="button"], img[data-visualcompletion="media-vc-image"]')))return!1;console.log("[AGP:AutoPost] Photo theater viewer detected! Closing it to return to group page...");const e=document.querySelector('[aria-label="Close" i][role="button"], [aria-label="Close" i], [aria-label="Exit" i], div[aria-label="Close" i], [data-pagelet*="MediaViewer"] [aria-label*="Close" i]');if(e&&D(e))try{return e.click(),await I(350),!0}catch{}try{window.dispatchEvent(new KeyboardEvent("keydown",{key:"Escape",code:"Escape",keyCode:27,which:27,bubbles:!0})),window.dispatchEvent(new KeyboardEvent("keyup",{key:"Escape",code:"Escape",keyCode:27,which:27,bubbles:!0})),await I(300)}catch{}if(window.location.href.includes("/photo"))try{window.history.back(),await I(500)}catch{}return!0}function Yo(){const t=Array.from(document.querySelectorAll('[role="tab"], a[role="tab"], [role="tablist"] a, a[href*="/discussion"]'));for(const e of t){const n=(e.textContent||"").trim().toLowerCase(),o=(e.getAttribute("href")||"").toLowerCase();if(n==="discussion"||n==="আলোচনা"||o.endsWith("/discussion")||o.endsWith("/discussion/")||o.includes("/discussion/?"))try{return e.click(),console.log('[AGP:AutoPost] Clicked "Discussion" tab to reveal composer.'),!0}catch{}}return!1}function pe(){const t=Array.from(document.querySelectorAll('[data-pagelet="GroupInlineComposer"], [data-pagelet="FeedInlineComposer"], [data-pagelet="GroupComposer"], [data-pagelet*="Composer" i]'));for(const r of t){if(ue(r))continue;const i=Array.from(r.querySelectorAll('[role="button"], button, div[tabindex="0"], span, textarea, input'));for(const l of i){if(ue(l))continue;const c=l.getAttribute("aria-label")||"",u=l.textContent||"",d=l.getAttribute("placeholder")||"";if($t(u,c,d)){const b=l.closest('[role="button"], button')||l.closest('[tabindex="0"]')||l;if(b&&D(b)&&!ue(b))return b}}const a=r.querySelector('[aria-label*="Photo/video" i], [aria-label*="Photo / video" i], [aria-label*="Add Photos" i], [aria-label*="ছবি/ভিডিও" i], [aria-label*="ছবি" i], [aria-label*="Photo" i]');if(a&&D(a)&&!ue(a)){const l=a.closest('[role="button"], button')||a;if(l&&D(l)&&!ue(l))return l}const s=r.querySelector('div[role="button"][tabindex="0"], div[role="button"]');if(s&&D(s)&&!ue(s))return s}const e=document.querySelector('[role="main"] div[role="feed"], div[role="feed"]');if(e){const r=Array.from(e.children).slice(0,3);e.previousElementSibling&&r.unshift(e.previousElementSibling);for(const i of r){if(i.querySelector('a[href*="/posts/"], a[href*="/permalink/"], [aria-label="Like" i]'))continue;const a=Array.from(i.querySelectorAll('[role="button"], button, [tabindex="0"]'));for(const l of a){if(ue(l))continue;const c=l.getAttribute("aria-label")||"",u=l.textContent||"",d=l.getAttribute("placeholder")||"";if($t(u,c,d)&&D(l))return l}const s=i.querySelector('[aria-label*="Photo/video" i], [aria-label*="ছবি/ভিডিও" i]');if(s&&D(s)&&!ue(s))return s.closest('[role="button"], button')||s}}const n=Array.from(document.querySelectorAll('[role="main"] div[role="button"][tabindex="0"], [role="main"] [role="button"], [role="main"] button, div[role="button"][tabindex="0"], button'));for(const r of n){if(ue(r))continue;const i=r.getAttribute("aria-label")||"",a=(r.textContent||"").trim();if((a.length<100||i)&&$t(a,i)&&D(r))return r}const o=Array.from(document.querySelectorAll('div[data-sigil*="m-composer"], div#MComposer, a[href*="/composer/"], textarea[name="status"], textarea[name="xc_message"], button[value="Post"], div[role="button"][data-sigil*="touchable"]'));for(const r of o)if(D(r)&&!ue(r))return r;return null}function se(){var n;const t=Array.from(document.querySelectorAll('[role="dialog"], [aria-modal="true"], div[data-pagelet*="ComposerModal"]'));for(const o of t){if(!D(o)||(n=o.getAttribute("data-pagelet"))!=null&&n.toLowerCase().includes("mediaviewer")||o.querySelector('[data-pagelet*="MediaViewer"], img[data-visualcompletion="media-vc-image"], div[aria-label*="Photo viewer" i]')||o.closest('[role="article"]')||o.querySelector('[data-pagelet*="ChatTab"], [aria-label*="Messenger" i], [aria-label*="Chats" i]'))continue;const r=(o.textContent||"").toLowerCase(),i=(o.getAttribute("aria-label")||"").toLowerCase(),a=!!(o.querySelector('[aria-label="Post" i], [aria-label="Publish" i], [aria-label="পোস্ট" i], [aria-label="সাবমিট" i], div[aria-label="Next" i], [role="button"][aria-label="Post" i]')||Array.from(o.querySelectorAll('[role="button"], button')).some(u=>{const d=(u.textContent||"").trim().toLowerCase();return d==="post"||d==="publish"||d==="পোস্ট"||d==="পোস্ট করুন"||d==="next"||d==="পরবর্তী"})),s=!!(o.querySelector('[aria-label*="Add to your post" i], [aria-label*="আপনার পোস্টে যোগ করুন" i], [aria-label*="Photo/video" i]')||r.includes("add to your post")||r.includes("আপনার পোস্টে যোগ করুন")),l=i.includes("create post")||i.includes("create a post")||i.includes("create a public post")||i.includes("পোস্ট তৈরি করুন")||r.includes("create a public post")||r.includes("create post")||r.includes("পোস্ট তৈরি করুন")||r.includes("what are you selling")||r.includes("কী বিক্রি করছেন")||!!o.querySelector('h2, [role="heading"]');if(!!o.querySelector('div[role="textbox"][contenteditable="true"], div[contenteditable="true"], textarea[name="xc_message"], textarea[name="status"], textarea[placeholder*="Write something" i], textarea')&&(a||s||l)||a&&s)return o}const e=Array.from(document.querySelectorAll('[data-pagelet*="Composer"] div[role="textbox"][contenteditable="true"], [data-pagelet*="InlineComposer"] div[role="textbox"][contenteditable="true"], form[action*="/composer/"] textarea, div#MComposer textarea, div[data-sigil*="m-composer"] textarea, textarea[name="xc_message"], textarea[name="status"]'));for(const o of e){if(!D(o)||o.closest('[aria-label*="Comment" i], [data-pagelet*="Comment"]'))continue;const r=o.closest('[data-pagelet*="Composer"], [data-pagelet*="InlineComposer"], form, div#MComposer, div[data-sigil*="m-composer"], [data-mcomponent="MContainer"]')||o.parentElement;if(r&&D(r))return r}return null}function Ue(){if(!!document.querySelector('[data-pagelet="GroupFeed"], [data-pagelet="GroupHeader"], [data-pagelet="GroupComposer"], [data-pagelet*="Composer"], [role="feed"], div#MComposer, form[action*="/composer/"]'))return!1;if(window.location.href.toLowerCase().includes("/groups/grp_"))return!0;const n=(document.body?document.body.innerText:"").toLowerCase(),o=(document.title||"").toLowerCase();return!!(o.includes("page not found")||o.includes("content not found")||n.length>30&&["this content isn't available right now","this content isn't available","content isn't available right now","the link you followed may be broken","page may have been removed","এই কন্টেন্টটি এখন উপলব্ধ নয়","এই লিঙ্কটি হয়তো ত্রুটিপূর্ণ"].some(i=>n.includes(i)))}async function Qo(t=15e3){const e=Date.now();let n=0;for(;Date.now()-e<t;){if(n++,se()||pe()||xe()||qe()||bt().forbidden)return!0;if(document.body&&(document.body.innerText||"").length>50&&Ue())return!1;N=`⚡ Waiting for group to load (${Math.round((Date.now()-e)/1e3)}s)...`,M(),(n===12||n===28)&&(window.scrollBy({top:150,behavior:"instant"}),await I(100),window.scrollBy({top:-150,behavior:"instant"})),await I(250)}return!!(se()||pe()||xe()||qe())}async function Xo(){if(Ue())return null;await oo();let t=se();if(t)return t;let e=pe();if(!e){if(Yo(),await I(250),t=se(),t)return t;e=pe()}if(!e){if(window.scrollTo({top:350,behavior:"instant"}),await I(250),t=se(),t)return t;e=pe()}if(!e){if(window.scrollTo({top:0,behavior:"instant"}),await I(200),t=se(),t)return t;e=pe()}if(!e){const i=Date.now();let a=0;for(;Date.now()-i<12e3;){if(t=se(),t)return t;if(e=pe(),e)break;a++,a%12===0&&(window.scrollBy({top:200,behavior:"instant"}),await I(100),window.scrollBy({top:-200,behavior:"instant"})),await I(250)}}if(!e)return console.log("[AGP:AutoPost] Composer trigger not found on page."),null;if(t=se(),t)return t;e.scrollIntoView({behavior:"instant",block:"center"}),await I(60);try{e.focus()}catch{}try{e.dispatchEvent(new TouchEvent("touchstart",{bubbles:!0,cancelable:!0})),e.dispatchEvent(new TouchEvent("touchend",{bubbles:!0,cancelable:!0}))}catch{}const n={bubbles:!0,cancelable:!0,view:window,button:0,buttons:1,detail:1},o={bubbles:!0,cancelable:!0,view:window,button:0,buttons:0,detail:1};e.dispatchEvent(new PointerEvent("pointerdown",n)),e.dispatchEvent(new MouseEvent("mousedown",n)),e.dispatchEvent(new PointerEvent("pointerup",o)),e.dispatchEvent(new MouseEvent("mouseup",o)),e.click();const r=Date.now();for(;Date.now()-r<8e3;){if(t=se(),t)return t;await I(50)}if(!t){const i=e.closest('[data-pagelet*="Composer"], div[role="feed"] > div, div#MComposer');if(i){const a=i.querySelector('[aria-label*="Photo/video" i], [aria-label*="ছবি/ভিডিও" i], [aria-label*="Photo" i]');if(a&&D(a)&&!ue(a))try{if(a.click(),await I(500),t=se(),t)return t}catch{}}}return await oo()&&console.warn("[AGP:AutoPost] Accidental photo viewer closed."),null}async function no(t,e){var y;if(!e||!e.trim())return!0;const n=Do(kt(e)).replace(/\r\n/g,`
`).replace(/\r/g,`
`),o=n.split(`
`);to(n.trim(),At(n)).catch(()=>{});let r=null;const i=Date.now(),a=['div[role="textbox"][contenteditable="true"]','div[data-lexical-editor="true"][contenteditable="true"]','div[contenteditable="true"]:not([aria-label*="comment" i]):not([aria-label*="মন্তব্য" i])','div[data-editor="true"]','div[aria-label*="Create a public post" i][contenteditable="true"]','div[aria-label*="Write something" i][contenteditable="true"]','div[aria-label*="কিছু লিখুন" i][contenteditable="true"]','div[aria-label*="পাবলিক পোস্ট" i][contenteditable="true"]','div[aria-placeholder*="Create a public post" i]','div[aria-placeholder*="Write something" i]','textarea[name="xc_message"]','textarea[name="status"]','textarea[aria-label*="Write something" i]','textarea[placeholder*="Write something" i]','textarea[placeholder*="Create a public post" i]',"textarea"];for(;Date.now()-i<4e3;){for(const x of a){const h=t.querySelector(x)||document.querySelector(`[role="dialog"] ${x}`);if(h&&D(h)){r=h;break}}if(r)break;await I(10)}if(!r)return console.warn("[AGP:AutoPost] Create post editor not found inside modal."),!1;if(r instanceof HTMLTextAreaElement){r.scrollIntoView({behavior:"instant",block:"center"}),r.focus();const x=(y=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value"))==null?void 0:y.set;return x?x.call(r,n):r.value=n,r.dispatchEvent(new InputEvent("input",{bubbles:!0,inputType:"insertFromPaste",data:n})),r.dispatchEvent(new Event("change",{bubbles:!0})),await I(25),r.value.trim().length>0}const s=(r.textContent||"").trim(),l=n.trim().slice(0,30);if(s.length>=n.trim().length*.7&&(!l||s.includes(l)))return console.log("[AGP:AutoPost] Editor already contains caption. Skipping duplicate injection."),!0;r.scrollIntoView({behavior:"instant",block:"center"}),window.focus(),r.focus();const c={bubbles:!0,cancelable:!0,view:window};r.dispatchEvent(new PointerEvent("pointerdown",c)),r.dispatchEvent(new MouseEvent("mousedown",c)),r.dispatchEvent(new PointerEvent("pointerup",c)),r.dispatchEvent(new MouseEvent("mouseup",c)),r.dispatchEvent(new MouseEvent("click",c)),r.dispatchEvent(new FocusEvent("focus",{bubbles:!1})),r.dispatchEvent(new FocusEvent("focusin",{bubbles:!0}));try{const x="agp_inj_"+Date.now()+"_"+Math.random().toString(36).slice(2,7),h=new Promise(L=>{const O=A=>{A.data&&A.data.type==="AGP_MAIN_INJECT_CAPTION_RESPONSE"&&A.data.messageId===x&&(window.removeEventListener("message",O),L(!!A.data.success))};window.addEventListener("message",O),setTimeout(()=>{window.removeEventListener("message",O),L(!1)},250)});if(window.postMessage({type:"AGP_MAIN_INJECT_CAPTION",messageId:x,caption:n},"*"),await h&&(console.log("[AGP:AutoPost] MAIN world injection succeeded with exact layout!"),(r.textContent||"").trim().length>0))return!0}catch(x){console.warn("[AGP:AutoPost] MAIN world bridge error, using direct content injection:",x)}const u=(r.textContent||"").trim();if(u.length>=n.trim().length*.7&&(!l||u.includes(l)))return console.log("[AGP:AutoPost] Editor already populated by bridge. Skipping fallback Strategy 2."),!0;const d=window.getSelection();if(d){const x=document.createRange();x.selectNodeContents(r),d.removeAllRanges(),d.addRange(x),r.dispatchEvent(new InputEvent("beforeinput",{bubbles:!0,cancelable:!0,inputType:"deleteContentBackward"}))}document.execCommand("selectAll",!1),document.execCommand("delete",!1),await I(10);const b=r.querySelector("p")||r;if(b.dispatchEvent(new MouseEvent("mousedown",c)),b.dispatchEvent(new MouseEvent("mouseup",c)),b.click(),d){const x=document.createRange();b.childNodes.length>0?(x.setStart(b,0),x.setEnd(b,b.childNodes.length)):x.selectNodeContents(b),x.collapse(!0),d.removeAllRanges(),d.addRange(x)}document.dispatchEvent(new Event("selectionchange"));let p=!1;const f=At(n);try{const x=new DataTransfer;x.setData("text/plain",n),x.setData("text/html",f);const h=new ClipboardEvent("paste",{bubbles:!0,cancelable:!0,clipboardData:x});r.dispatchEvent(h),await I(20);let E=(r.textContent||"").trim();if((!E||E.length<5)&&(r.dispatchEvent(new InputEvent("beforeinput",{bubbles:!0,cancelable:!0,inputType:"insertFromPaste",dataTransfer:x})),await I(15),E=(r.textContent||"").trim()),!E||E.length<5)try{document.execCommand("insertHTML",!1,f),await I(15),E=(r.textContent||"").trim()}catch{}const L=r.querySelectorAll("p, h1, h2, h3, ul, ol, li, blockquote"),O=r.querySelectorAll("h1, h2, ul, ol, blockquote").length>0;E.length>0&&(!n.includes(`
`)||L.length>1||O||E.length>=n.trim().length*.4)&&(console.log("[AGP:AutoPost] Direct Native Paste event succeeded. Block count:",L.length),p=!0)}catch(x){console.warn("[AGP:AutoPost] Native paste event error:",x)}if(!p)try{console.log("[AGP:AutoPost] Trying Strategy 3: Line-by-line Enter keystrokes with non-collapsing spacing..."),document.execCommand("selectAll",!1),document.execCommand("delete",!1),await I(10);for(let h=0;h<o.length;h++){const E=o[h],L=h===o.length-1;E.length>0?document.execCommand("insertText",!1,E):document.execCommand("insertText",!1," "),L||(r.dispatchEvent(new KeyboardEvent("keydown",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0,cancelable:!0})),r.dispatchEvent(new InputEvent("beforeinput",{inputType:"insertParagraph",bubbles:!0,cancelable:!0})),document.execCommand("insertParagraph",!1),r.dispatchEvent(new InputEvent("input",{inputType:"insertParagraph",bubbles:!0})),r.dispatchEvent(new KeyboardEvent("keyup",{key:"Enter",code:"Enter",keyCode:13,which:13,bubbles:!0})))}await I(15),(r.textContent||"").trim().length>0&&(console.log("[AGP:AutoPost] Strategy 3 succeeded."),p=!0)}catch(x){console.warn("[AGP:AutoPost] Strategy 3 error:",x)}return r.dispatchEvent(new Event("input",{bubbles:!0})),r.dispatchEvent(new Event("change",{bubbles:!0})),document.dispatchEvent(new Event("selectionchange")),await I(15),(r.textContent||"").trim().length>0}function Zo(t){const e=t.querySelector('[aria-label*="Photo/video" i], [aria-label*="Photo / video" i], [aria-label*="Add photo" i], [aria-label*="Add Photos" i], [aria-label*="Add photos or videos" i], [aria-label*="Add video" i], [aria-label*="Add Photos/videos" i], [aria-label*="ফটো/ভিডিও" i], [aria-label*="Photo" i], [aria-label*="Video" i], [aria-label*="ছবি/ভিডিও" i], [aria-label*="ছবি" i], [aria-label*="ভিডিও" i], div[aria-label*="Photo" i], div[aria-label*="Video" i], div[aria-label*="ফটো" i], div[aria-label*="ভিডিও" i]');if(e&&D(e))return e;const n=Array.from(t.querySelectorAll('[role="button"], button, div[tabindex="0"]'));for(const r of n){const i=(r.getAttribute("aria-label")||"").toLowerCase();if((i.includes("photo")||i.includes("video")||i.includes("image")||i.includes("ফটো")||i.includes("ছবি")||i.includes("ভিডিও"))&&D(r))return r}const o=Array.from(t.querySelectorAll("span, div, p"));for(const r of o){const i=(r.textContent||"").trim().toLowerCase();if(i==="add to your post"||i==="আপনার পোস্টে যোগ করুন"||i.includes("add to your post")){const a=r.closest("div"),s=(a==null?void 0:a.parentElement)||a,l=s==null?void 0:s.querySelector('[role="button"], img, svg');if(l&&D(l))return l.closest('[role="button"]')||l}}return null}function ro(t){return t.querySelector('input[type="file"][accept*="video"]')||t.querySelector('input[type="file"][accept*="image"]')||t.querySelector('input[type="file"]')||document.querySelector('[role="dialog"] input[type="file"]')||document.querySelector('form[action*="/composer/"] input[type="file"], div#MComposer input[type="file"]')||document.querySelector('input[type="file"]')}function Re(t){var n;const e=(t.textContent||"").toLowerCase();if(e.includes("your file can't be uploaded")||e.includes("file can't be uploaded")||e.includes("আপলোড করা যাবে না")||e.includes("আপলোড করা যায়নি")||e.includes("couldn't be uploaded")||e.includes("error uploading")){const o=Array.from(t.querySelectorAll("span, div, p")).find(r=>{const i=(r.textContent||"").toLowerCase();return i.includes("your file can't be uploaded")||i.includes("file can't be uploaded")||i.includes("আপলোড করা যাবে না")||i.includes("আপলোড করা যায়নি")||i.includes("couldn't be uploaded")});return((n=o==null?void 0:o.textContent)==null?void 0:n.trim())||"Your file can't be uploaded"}return null}async function en(t,e){if(!e||e.length===0)return!0;const n=e.some(c=>c.includes("video")||c.includes(".mp4")||c.includes(".mov")||c.includes(".webm")||c.includes("data:video"));let o=ro(t);if(!o){const c=Zo(t);if(c){c.scrollIntoView({behavior:"instant",block:"center"}),c.dispatchEvent(new PointerEvent("pointerdown",{bubbles:!0,cancelable:!0})),c.dispatchEvent(new MouseEvent("mousedown",{bubbles:!0,cancelable:!0})),c.dispatchEvent(new PointerEvent("pointerup",{bubbles:!0,cancelable:!0})),c.dispatchEvent(new MouseEvent("mouseup",{bubbles:!0,cancelable:!0})),c.click();const u=Date.now();for(;Date.now()-u<2500&&(o=ro(t),!o);)await I(20)}}if(!o)return console.warn("[AGP:AutoPost] File input not found inside create post modal."),!1;const r=new DataTransfer,i=await Promise.all(e.map((c,u)=>Vo(c,`media_${u+1}`)));for(const c of i)c&&c.size>0&&(r.items.add(c),console.log(`[AGP:AutoPost] Prepared media file: ${c.name} (${c.type}, ${c.size} bytes)`));if(r.files.length===0)return console.warn("[AGP:AutoPost] No valid non-empty files prepared from mediaList."),!1;o.files=r.files;const a=o._valueTracker;a&&a.setValue(""),o.dispatchEvent(new Event("change",{bubbles:!0,cancelable:!0})),o.dispatchEvent(new Event("input",{bubbles:!0,cancelable:!0}));const s=n?12e3:4e3,l=Date.now();for(;Date.now()-l<s;){const c=Re(t);if(c)return console.warn("[AGP:AutoPost] Facebook upload error detected:",c),!1;if(!!t.querySelector('video, img[src*="blob:"], img[src*="data:"], img[src*="fbcdn.net"], div[aria-label*="Video" i], div[aria-label*="Photo" i], div[data-pagelet*="MediaViewer"], div[aria-label*="Edit" i], button[aria-label*="Edit" i], div[aria-label*="Remove" i], div[role="button"][aria-label*="Edit" i]')){console.log("[AGP:AutoPost] Media preview mounted immediately in composer.");break}await I(10)}return!Re(t)}function io(t,e){return t.includes("joined")||t.includes("যোগ দিয়েছেন")||t.includes("মেম্বার")||t.includes("member")||t.includes("leave group")||t.includes("গ্রুপ ত্যাগ")||e.includes("joined")||e.includes("যোগ দিয়েছেন")||e.includes("member")}function xe(){const t=['[aria-label*="Join group" i]','[aria-label*="Join Group" i]','[aria-label*="গ্রুপে যোগ দিন" i]','[aria-label*="যোগ দিন" i]','[aria-label*="গ্রুপে যুক্ত হন" i]','[aria-label*="Request to join" i]','[aria-label*="Request to Join" i]','[aria-label*="গ্রুপে যোগ দেওয়ার অনুরোধ" i]','[aria-label*="যোগ দেওয়ার অনুরোধ" i]','[aria-label*="গ্রুপে যোগদানের অনুরোধ" i]','div[role="button"][aria-label*="Join" i]','div[role="button"][aria-label*="যোগ" i]','button[aria-label*="Join" i]','button[aria-label*="যোগ" i]'];for(const n of t){const o=document.querySelector(n);if(o&&D(o)){const r=(o.innerText||o.textContent||"").trim().toLowerCase(),i=(o.getAttribute("aria-label")||"").toLowerCase();if(!io(r,i))return o}}const e=Array.from(document.querySelectorAll('div[role="main"] [role="button"], div[role="main"] button, div[role="region"] [role="button"], [role="banner"] [role="button"], div[role="button"], button'));for(const n of e){if(!D(n))continue;const o=(n.innerText||n.textContent||"").trim().toLowerCase(),r=(n.getAttribute("aria-label")||"").toLowerCase();if(!io(o,r)&&(o==="join group"||o==="join"||o==="গ্রুপে যোগ দিন"||o==="যোগ দিন"||o==="গ্রুপে যুক্ত হন"||o==="request to join"||o==="request to join group"||o==="যোগ দেওয়ার অনুরোধ"||o==="যোগ দেওয়ার অনুরোধ জানান"||o.includes("join group")||o.includes("গ্রুপে যোগ দিন")))return n}return null}function qe(){const t=!!xe(),e=!!pe();return t&&!e}async function so(){const t=xe();if(!t)return{success:!1,isInstantMember:!1,reason:"Join button not found"};console.log("[AGP:AutoJoin] Found Join button. Executing automatic join click..."),N="⚡ Auto-joining group (গ্রুপে যোগ দেওয়া হচ্ছে)...",M(),B("⚡ Auto-joining group...",!0),t.scrollIntoView({behavior:"instant",block:"center"}),await I(10);const e={bubbles:!0,cancelable:!0,view:window};t.dispatchEvent(new PointerEvent("pointerdown",e)),t.dispatchEvent(new MouseEvent("mousedown",e)),t.dispatchEvent(new PointerEvent("pointerup",e)),t.dispatchEvent(new MouseEvent("mouseup",e)),t.click();const n=Date.now();let o=null;for(;Date.now()-n<350&&(o=document.querySelector('div[role="dialog"]'),!(o&&D(o)));){const l=pe();if(l&&D(l))break;await I(15)}if(o&&D(o)){console.log("[AGP:AutoJoin] Rules agreement or membership question dialog detected. Handling...");const l=Array.from(o.querySelectorAll('input[type="checkbox"], div[role="checkbox"]'));for(const d of l)d.getAttribute("aria-checked")==="true"||d.checked||d.click();const c=Array.from(o.querySelectorAll('textarea, input[type="text"]'));for(const d of c)(!d.value||!d.value.trim())&&(d.value="Agree",d.dispatchEvent(new Event("input",{bubbles:!0})),d.dispatchEvent(new Event("change",{bubbles:!0})));const u=Array.from(o.querySelectorAll('button, [role="button"], input[type="submit"]')).find(d=>{const b=(d.innerText||d.textContent||d.getAttribute("aria-label")||"").trim().toLowerCase();return b==="submit"||b==="send"||b==="agree"||b==="confirm"||b==="সাবমিট"||b==="জমা দিন"||b==="সম্মতি দিচ্ছি"||b.includes("submit")||b.includes("সাবমিট")});if(u&&D(u)){console.log("[AGP:AutoJoin] Clicking modal submit button..."),u.click();const d=Date.now();for(;Date.now()-d<600&&document.querySelector('div[role="dialog"]');)await I(20)}}const r=Date.now();for(;Date.now()-r<3500;){let l=pe();if(l&&D(l))return console.log("[AGP:AutoJoin] Instant membership granted! Composer available."),B("✅ Joined group! Post box ready.",!0),{success:!0,isInstantMember:!0,reason:"Instant member"};Date.now()-r>1e3&&window.scrollY<200&&window.scrollBy({top:300,behavior:"instant"}),await I(25)}const i=(document.body?document.body.innerText:"").toLowerCase();return i.includes("requested")||i.includes("pending")||i.includes("অনুরোধ করা হয়েছে")||i.includes("cancel request")||i.includes("অনুরোধ বাতিল")?(console.log("[AGP:AutoJoin] Join request sent (Pending admin approval)."),{success:!0,isInstantMember:!1,reason:"Join request pending admin approval"}):pe()?{success:!0,isInstantMember:!0,reason:"Instant member"}:xe()?{success:!0,isInstantMember:!1,reason:"Join submitted"}:(console.log("[AGP:AutoJoin] Join button disappeared. Group is joined, proceeding to post..."),{success:!0,isInstantMember:!0,reason:"Instant member"})}function bt(){if(Ue())return{forbidden:!0,reason:"Group unavailable or broken link"};const t=(document.body?document.body.innerText:"").toLowerCase();return t.includes("only admins can post")||t.includes("শুধুমাত্র অ্যাডমিনরা এই গ্রুপে পোস্ট করতে পারবেন")||t.includes("শুধুমাত্র অ্যাডমিনরা পোস্ট করতে পারবেন")||t.includes("posting is paused for this group")||t.includes("posting is turned off")||t.includes("এই গ্রুপের জন্য পোস্ট করা সাময়িকভাবে বন্ধ আছে")||t.includes("posting in this group has been paused")?{forbidden:!0,reason:"Posting is paused or admin-only in this group"}:t.includes("you can't post to this group")||t.includes("you've been temporarily blocked")||t.includes("you have been muted")||t.includes("আপনার অ্যাকাউন্ট সাময়িকভাবে ব্লক করা হয়েছে")||t.includes("আপনাকে এই গ্রুপে পোস্ট করা থেকে সাময়িকভাবে নিষিদ্ধ করা হয়েছে")?{forbidden:!0,reason:"Account restricted or muted in this group"}:{forbidden:!1,reason:""}}let ao=!1;async function lo(t,e){for(let o=1;o<=6;o++){try{if(await new Promise(i=>{let a=!1;const s=setTimeout(()=>{a||i(!1)},3e3);chrome.runtime.sendMessage({type:t,payload:e},l=>{a=!0,clearTimeout(s),chrome.runtime.lastError||!l||l.success===!1?i(!1):i(!0)})})){console.log(`[AGP:Content] ${t} successfully delivered to service worker on attempt ${o}`);return}}catch{}console.warn(`[AGP:Content] ${t} unacknowledged on attempt ${o}. Retrying in 800ms...`),await I(800)}}async function K(t){if(!(ao||!(k!=null&&k.queueItem))){ao=!0,H=!1,R&&(clearInterval(R),R=null);try{window.onbeforeunload=null}catch{}console.warn(`[AGP:AutoPost] Auto-skipping group: ${t}`),N=`⚡ Auto-skipping: ${t}...`,M(),B(`⚡ Auto-skipping: ${t}...`,!0),await I(150),await lo("SKIP_CURRENT_ITEM",{itemId:k.queueItem.id,reason:t})}}async function tn(t,e=15e3){const n=Date.now();let o=0;for(;Date.now()-n<e;){const r=[t,...Array.from(document.querySelectorAll('[role="dialog"], form[action*="/composer/"], div#MComposer'))];for(const i of r){const a=Array.from(i.querySelectorAll('[role="button"], button, input[type="submit"]'));for(const s of a){const l=(s.getAttribute("aria-label")||"").toLowerCase().trim(),c=s instanceof HTMLInputElement?(s.value||"").toLowerCase().trim():"",u=(s.textContent||c||"").toLowerCase().trim(),d=s.getAttribute("aria-disabled")==="true"||s.disabled||s.classList.contains("aria-disabled")||s.classList.contains("disabled");if((u==="next"||l==="next"||u==="পরবর্তী"||l==="পরবর্তী")&&!d){s.click(),await I(500);break}if((l==="post"||l==="publish"||l==="submit"||l==="submit for review"||l==="পোস্ট"||l==="সাবমিট"||l==="পোস্ট করুন"||l==="সাবমিট করুন"||l.includes("post to group")||l.includes("গ্রুপে পোস্ট")||l.includes("submit for review")||l.includes("রিভিউ")||u==="post"||u==="পোস্ট"||u==="publish"||u==="submit"||u==="submit for review"||u==="পোস্ট করুন"||u==="সাবমিট"||u==="সাবমিট করুন"||u==="post to group"||u==="পাবলিশ"||u.includes("submit for review")||u.includes("রিভিউয়ের জন্য সাবমিট"))&&!d){s.scrollIntoView({behavior:"instant",block:"center"}),s.style.outline="3px solid #10b981";try{s.focus()}catch{}try{s.dispatchEvent(new TouchEvent("touchstart",{bubbles:!0,cancelable:!0})),s.dispatchEvent(new TouchEvent("touchend",{bubbles:!0,cancelable:!0}))}catch{}const p={bubbles:!0,cancelable:!0,view:window,button:0,buttons:1,detail:1},f={bubbles:!0,cancelable:!0,view:window,button:0,buttons:0,detail:1};return s.dispatchEvent(new PointerEvent("pointerdown",p)),s.dispatchEvent(new MouseEvent("mousedown",p)),s.dispatchEvent(new PointerEvent("pointerup",f)),s.dispatchEvent(new MouseEvent("mouseup",f)),s.click(),!0}}}if(Date.now()-o>2500){o=Date.now();const i=Math.round((Date.now()-n)/1e3);i>=4&&(N=`⚡ Step 4/4: Media processing & uploading (${i}s)...`,M())}await I(20)}return!1}async function Ze(){if(H||!k||!k.queueItem)return;if(Ue()){await K("Group unavailable on Facebook");return}if(!k.isGroupMatch&&!window.location.href.toLowerCase().includes("/groups/")){await K("Wrong group URL detected");return}if(qe()||xe()){H=!0,N="⚡ Step 0/4: Auto-joining group (গ্রুপে যোগ দেওয়া হচ্ছে)...",M(),B("⚡ Auto-joining group...",!0);const e=await so();if(e.isInstantMember)console.log("[AGP:AutoPost] Successfully auto-joined group! Proceeding with post immediately..."),N="⚡ Joined! Step 1/4: Opening Post Box...",M(),B("✅ Joined! Now opening post box...",!0);else{N=`⚡ ${e.reason}. Advancing to next group...`,M(),B(`⚡ ${e.reason}`,!0),await I(100),await K(e.reason);return}}const t=bt();if(t.forbidden){await K(t.reason);return}H=!0,N="⚡ Step 1/4: Opening Post Box...",M();try{let e=await Xo();if(e||(await I(1200),e=se()),!e){if(Ue()){await K("Group unavailable on Facebook");return}const g=bt();if(g.forbidden){await K(g.reason);return}if(xe()||qe()){H=!1,await Ze();return}await K("Could not open Facebook post box");return}N="⚡ Step 2/4: Typing caption...",M();const n=k.caption||k.formattedPost||"";n&&n.trim()&&(await no(e,n)||(console.warn("[AGP:AutoPost] Caption injection check returned false, but clipboard has caption. Proceeding to photos..."),B("⚠️ Caption in clipboard (Ctrl+V ready)")));const o=k.media||[],r=o.some(g=>g.includes("video")||g.includes(".mp4")||g.includes(".mov")||g.includes(".webm")||g.includes("data:video")),i=o.filter(g=>!g.includes("video")&&!g.includes(".mp4")&&!g.includes(".mov")&&!g.includes(".webm")&&!g.includes("data:video")).length,a=o.length-i;if(o.length>0){let g=`${o.length} files`;if(i>0&&a>0?g=`${i} photos + ${a} video`:a>0?g=`${a} video`:g=`${i} photos`,N=`⚡ Step 3/4: Attaching ${g}...`,M(),!await en(e,o)){const x=Re(e);if(x){console.warn("[AGP:AutoPost] Upload rejected by Facebook:",x),N=`❌ Upload failed: ${x}`,M(),await K(`Media rejected by Facebook: ${x}`);return}console.warn("[AGP:AutoPost] Media attachment warning - continuing post workflow")}}if(N=r?"⚡ Step 4/4: Video uploading & submitting post... (ভিডিও আপলোড হচ্ছে)":"⚡ Step 4/4: Submitting post...",M(),!await tn(e,r?9e4:2e4)){const g=Re(e);g?await K(`Facebook upload error: ${g}`):await K("Post button disabled or timed out");return}N="⚡ Post submitted! Shifting to next group...",M();const c=Date.now();let u=!1;const d=r?25e3:3500;for(;Date.now()-c<d;){const g=se();if(!g){console.log("[AGP:AutoPost] Composer dialog closed cleanly. Post submitted successfully!"),u=!0;break}const y=Re(g);if(y){console.warn("[AGP:AutoPost] Post aborted due to Facebook file error:",y),N=`❌ Upload error: ${y}`,M(),await K(`Facebook upload error: ${y}`);return}const x=Array.from(document.querySelectorAll('[role="dialog"]'));for(const h of x){const E=(h.textContent||"").toLowerCase();if(E.includes("pending")||E.includes("approval")||E.includes("admin")||E.includes("অনুমোদনের অপেক্ষায়")||E.includes("অনুমোদন")||E.includes("সাবমিট করা হয়েছে")||E.includes("আপনার পোস্টটি জমা দেওয়া হয়েছে")){const L=Array.from(h.querySelectorAll('[role="button"], button')).find(O=>{const A=(O.textContent||"").toLowerCase().trim();return A==="done"||A==="ok"||A==="ঠিক আছে"||A==="close"||A==="বন্ধ করুন"||A==="got it"});if(L){L.click(),u=!0;break}}}if(u)break;await I(10)}if(!u){const g=se();if(g){const y=Re(g);if(y){console.warn("[AGP:AutoPost] Facebook upload error remained:",y),N=`❌ Upload failed: ${y}`,M(),await K(`Facebook upload error: ${y}`);return}if(!!g.querySelector('[aria-disabled="true"], button[disabled]')){console.warn("[AGP:AutoPost] Post button remained disabled after wait"),N="❌ Post button stayed disabled",M(),await K("Post button disabled or upload blocked by Facebook");return}}}try{window.onbeforeunload=null}catch{}N="⚡ Post submitted! Moving to next group...",M();const b=k.queueIndex,p=k.totalQueueItems,f=(k.postedCount||b-1)+1;B(`⚡ Auto-Posted to Group #${b}! (${f}/${p} done)`),await lo("MARK_AS_POSTED",{itemId:k.queueItem.id})}catch(e){const n=e instanceof Error?e.message:String(e);console.log("[AGP:AutoPost] Routine caught error, auto-skipping:",n),await K(n||"Posting failed")}}async function on(){if(we||H||!(k!=null&&k.queueItem)||(N="⚡ Loading Facebook group (পেজ লোড হচ্ছে)...",M(),await Qo(15e3),we||H))return;if(Ue()){N="Group unavailable on Facebook. Auto-skipping...",M(),await K("Group unavailable on Facebook");return}if(!k.isGroupMatch&&!window.location.href.toLowerCase().includes("/groups/")){N="Wrong group detected. Auto-skipping to next group...",M(),B("Wrong group detected; auto-skipping",!0),await K("Wrong group URL detected");return}if(qe()||xe()){N="Not joined yet; auto-joining group...",M(),B("Auto-joining group",!0),R&&clearInterval(R),R=null,!we&&!H&&Ze();return}const t=bt();if(t.forbidden){N=`Cannot post: ${t.reason}. Auto-skipping...`,M(),await K(t.reason);return}N="Posting in progress...",M(),R&&clearInterval(R),R=null,!we&&!H&&Ze()}function M(){var f,g,y,x,h,E,L,O,A,oe,J,ge,q,Z,le,Me,$e,ae,ee,ke,Ee;if(ft||!T)return;const t=Ie(),e=Je();if(!t.isGroupPage){const G=!!(De!=null&&De.isRunning),Y=!!(De!=null&&De.isPaused),ye=0,v=0,S=0;T.innerHTML=`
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
          ${G?`
            <span class="status-pill running">
              <span class="pulse-dot"></span>
              Posting (${ye}/${v})
            </span>
          `:Y?`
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
              ${G?'<span class="status-pill running"><span class="pulse-dot"></span> Posting</span>':Y?'<span class="status-pill paused">Paused</span>':'<span class="status-pill ready">Ready</span>'}
            </div>
            <div class="header-actions">
              <button class="icon-btn" id="agp-toggle-btn" title="Minimize">Minimize</button>
              <button class="close-btn" id="agp-close-btn" title="Close assistant">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
          </div>

          <div class="panel-body">
            ${G?`
              <div class="progress-container">
                <div class="progress-label">
                  <span>Posting: <strong style="font-weight:600;">${ye} of ${v}</strong> groups</span>
                  <span>${S}%</span>
                </div>
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" style="width: ${S}%"></div>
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

              ${Y?`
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

            ${G?`
              <button class="action-btn" id="btn-open-dashboard" style="width: 100%;">
                Open dashboard
              </button>
            `:""}
          </div>
        </div>
      `}
    `,(f=T.getElementById("agp-launcher-btn"))==null||f.addEventListener("click",_=>{var P;(P=_.target)!=null&&P.closest("#agp-launcher-close")||(Le=!1,M())}),(g=T.getElementById("agp-toggle-btn"))==null||g.addEventListener("click",()=>{Le=!0,M()}),(y=T.getElementById("agp-close-btn"))==null||y.addEventListener("click",_=>{_.stopPropagation(),Mt()}),(x=T.getElementById("agp-launcher-close"))==null||x.addEventListener("click",_=>{_.stopPropagation(),Mt()}),(h=T.getElementById("btn-focus-tab"))==null||h.addEventListener("click",()=>{}),(E=T.getElementById("btn-pause-queue"))==null||E.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"PAUSE_QUEUE"},()=>{B("Auto-posting paused"),et()})}),(L=T.getElementById("btn-resume-queue"))==null||L.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"RESUME_QUEUE"},()=>{B("Resuming auto-posting..."),et()})}),(O=T.getElementById("btn-start-queue"))==null||O.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"START_QUEUE"},()=>{B("Starting auto-posting queue..."),et()})}),(A=T.getElementById("btn-sync-groups"))==null||A.addEventListener("click",()=>{window.location.href="https://www.facebook.com/groups/joins/?nav_source=tab"}),(oe=T.getElementById("btn-open-dashboard"))==null||oe.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"})});return}const n=k==null?void 0:k.group,o=k==null?void 0:k.post,r=(k==null?void 0:k.queueIndex)||1,i=(k==null?void 0:k.totalQueueItems)||1,a=(k==null?void 0:k.postedCount)??Math.max(0,r-1),s=i>0?Math.round(a/i*100):0,l=(k==null?void 0:k.formattedPost)||(o==null?void 0:o.description)||"",c=(k==null?void 0:k.caption)||(o==null?void 0:o.caption)||(o==null?void 0:o.description)||"",u=k!=null&&k.media?k.media.length:o!=null&&o.images?o.images.length:0,d=k?k.isGroupMatch:!0,b=(k==null?void 0:k.expectedGroupName)||(n==null?void 0:n.name)||"Expected Group",p=t.groupName||"Current Page";T.innerHTML=`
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
            Expected: <strong>${b}</strong><br/>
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
            <span>${H?"Posting in progress":we?"Queue paused":"Queue active"}</span>
          </div>
          <div class="autopost-status-text">${N}</div>
        </div>

        <div class="meta-row">
          <span class="group-name" title="${b}">${b}</span>
          <span class="queue-badge">${r} / ${i}</span>
        </div>

        <div class="post-card">
          <div class="post-title">${(o==null?void 0:o.productName)||(o==null?void 0:o.title)||"Prepared listing"}</div>
          ${u>0?((o==null?void 0:o.images)||(k==null?void 0:k.media)||[]).some(G=>G.includes("video")||G.includes("data:video")||G.endsWith(".mp4")||G.endsWith(".webm")||G.endsWith(".mov"))?`<div class="media-badge" style="color:#4cc38a;border-color:rgba(76,195,138,0.3);">Video attached (${u})</div>`:`<div class="media-badge">${u} photos attached</div>`:""}
          <div class="post-preview">${c||l||"No prepared caption."}</div>
        </div>

        <button class="auto-btn ${H?"running":""}" id="btn-auto-post">
          ${H?"Pause auto-posting":"Auto-post now"}
        </button>

        ${qe()||xe()?`<button class="action-btn" id="btn-auto-join" style="background:#232325;color:#60a5fa;border-color:rgba(59,130,246,0.35);font-weight:600;margin-bottom:6px;width:100%;">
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
  `,(J=T.getElementById("agp-toggle-btn"))==null||J.addEventListener("click",()=>{Le=!Le,M()}),(ge=T.getElementById("agp-close-btn"))==null||ge.addEventListener("click",G=>{G.stopPropagation(),Mt()}),(q=T.getElementById("btn-auto-post"))==null||q.addEventListener("click",()=>{H?(we=!0,H=!1,N="Auto-posting paused by user",R&&clearInterval(R),B("Auto-posting paused"),M()):(we=!1,R&&clearInterval(R),Ze())}),(Z=T.getElementById("btn-auto-join"))==null||Z.addEventListener("click",async()=>{const G=T==null?void 0:T.getElementById("btn-auto-join");G&&(G.textContent="⏳ Joining..."),(await so()).isInstantMember&&Ze()}),(le=T.getElementById("btn-toggle-caption"))==null||le.addEventListener("click",()=>{gt=!gt,M()}),(Me=T.getElementById("btn-copy-caption"))==null||Me.addEventListener("click",async()=>{const Y=kt(c||l).replace(/\r\n/g,`
`).replace(/\r/g,`
`).trim(),ye=At(Y);await to(Y,ye)&&B("📋 Caption & Design copied (Ctrl+V ready)!")}),($e=T.getElementById("btn-paste-caption"))==null||$e.addEventListener("click",async()=>{const Y=kt(c||l).replace(/\r\n/g,`
`).replace(/\r/g,`
`).trim(),ye=document.querySelector('[role="dialog"]')||document.body;B("✨ Pasting caption with exact styling..."),await no(ye,Y)?B("✅ Caption pasted with exact design!"):B("⚠️ Click inside post box and press Ctrl+V",!0)}),(ae=T.getElementById("btn-mark-posted"))==null||ae.addEventListener("click",()=>{var G;R&&clearInterval(R);try{window.onbeforeunload=null}catch{}chrome.runtime.sendMessage({type:"MARK_AS_POSTED",payload:{itemId:(G=k==null?void 0:k.queueItem)==null?void 0:G.id}},()=>{B("Marked as Posted! Moving to next group...")})}),(ee=T.getElementById("btn-skip"))==null||ee.addEventListener("click",()=>{var G;R&&clearInterval(R);try{window.onbeforeunload=null}catch{}chrome.runtime.sendMessage({type:"SKIP_CURRENT_ITEM",payload:{itemId:(G=k==null?void 0:k.queueItem)==null?void 0:G.id,reason:"Skipped by user"}},()=>{B("Skipped group. Moving to next...")})}),(ke=T.getElementById("btn-pause"))==null||ke.addEventListener("click",()=>{R&&clearInterval(R),we=!0,H=!1,chrome.runtime.sendMessage({type:"PAUSE_QUEUE"},()=>{B("Posting Session Paused")})}),(Ee=T.getElementById("btn-open-dashboard"))==null||Ee.addEventListener("click",()=>{chrome.runtime.sendMessage({type:"OPEN_DASHBOARD"})})}function nn(){ft||(Se||(Se=document.createElement("div"),Se.id="ai-group-poster-dock-root",document.body.appendChild(Se),T=Se.attachShadow({mode:"open"})),M())}function et(){var n;if(ft)return;const t=Ie(),e=Je();if(e.isLoggedIn&&chrome.runtime.sendMessage({type:"FB_USER_PROFILE_DETECTED",payload:e}),t.isGroupPage){chrome.runtime.sendMessage({type:"FB_PAGE_DETECTED",payload:{url:t.canonicalUrl,groupIdOrSlug:t.groupIdOrSlug,pageTitle:t.groupName}});const o=(r=0)=>{chrome.runtime.sendMessage({type:"GET_ACTIVE_POST_FOR_TAB",payload:{url:t.canonicalUrl}},i=>{if(chrome.runtime.lastError){r<2&&setTimeout(()=>o(r+1),450*(r+1));return}if(i!=null&&i.isUserTab){r<1&&setTimeout(()=>o(r+1),450);return}i&&i.payload&&(k=i.payload,nn(),k&&k.queueItem&&on())})};o(0)}else Uo()&&(console.log("[AGP:Content] Facebook Group Search Page detected."),Tt(),typeof chrome<"u"&&((n=chrome.storage)!=null&&n.local)&&chrome.storage.local.get(["agp_pending_auto_join","agp_auto_join_config"],o=>{const r=o==null?void 0:o.agp_pending_auto_join,i=o==null?void 0:o.agp_auto_join_config;if(r&&r.active&&Date.now()-(r.requestedAt||0)<9e4){console.log("[AGP:Content] Detected pending Auto-Join request. Starting auto-joiner..."),chrome.storage.local.remove("agp_pending_auto_join");const a=r.config||i||{searchUrl:window.location.href,delaySec:0,maxGroups:0,autoAnswerQuestions:!0,defaultAnswer:"Yes, I agree to the group rules and guidelines.",saveToGroups:!0};Tt(a),setTimeout(()=>{Q.getInstance().start(a)},1500)}}))}let tt=!1;function co(t=0,e){if(typeof document>"u"||!document.body)return;tt=!1;const n=document.getElementById("agp-sync-window-overlay");n&&n.remove();const o=document.createElement("div");o.id="agp-sync-window-overlay",o.innerHTML=`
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
  `,o.style.cssText=`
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
  `,document.body.appendChild(o);const r=document.getElementById("agp-sync-finish-btn");r&&(r.onclick=()=>{tt=!0,r.innerHTML="<span>Saving...</span>",r.style.opacity="0.7",r.style.pointerEvents="none"});const i=document.getElementById("agp-sync-cancel-btn");i&&(i.onclick=()=>{tt=!0,ot()})}function mt(t,e){const n=document.getElementById("agp-sync-counter-badge");n&&(n.innerText=e?`${t} / ${e} Found`:`${t} Found`);const o=document.getElementById("agp-sync-btn-count");o&&(o.innerText=String(t));const r=document.getElementById("agp-sync-status-text");r&&t>0&&(r.innerText=`Found ${t} groups. Scrolling for more...`)}function ot(){const t=document.getElementById("agp-sync-window-overlay");t&&t.remove()}let ht=null;chrome.runtime.onMessage.addListener((t,e,n)=>{if(t.type==="START_GROUP_DISCOVERY")return(async()=>{try{console.log("[AGP:Content] Starting deep group discovery scan on current Facebook page...");const o=Je(),r=o.userId||o.name||void 0;co(),uo();const i=await Dt({maxRounds:350,stagnantLimit:35,scrollDelayMs:300,accountContext:r,shouldStop:()=>tt,onBatchDiscovered:async(c,u,d)=>{ht=d;const b=yt(),p=[...c];for(const f of b)p.find(g=>g.groupId.toLowerCase()===f.groupId.toLowerCase())||p.push(f);mt(p.length);try{chrome.runtime.sendMessage({type:"GROUP_BATCH_DISCOVERED",payload:{liveGroups:p,verifiedCount:p.length,duplicatesRemoved:(d==null?void 0:d.duplicatesRemoved)||0,debugMetrics:d}})}catch{}try{await st(p,{syncMode:"merge",accountContext:r})}catch(f){console.warn("[AGP:Content] Progressive batch merge error:",f)}},onProgress:(c,u,d,b)=>{ht=b;const p=he.size,f=Math.max(c,p);mt(f,d);try{chrome.runtime.sendMessage({type:"GROUP_DISCOVERY_PROGRESS",payload:{foundCount:f,status:u,targetCount:d,debugMetrics:b}})}catch{}}}),a=yt();if(a.length>0)try{await st(a,{syncMode:"merge",accountContext:r})}catch{}const s=[...i.groups];for(const c of a)s.find(u=>u.groupId.toLowerCase()===c.groupId.toLowerCase())||s.push(c);const l=Math.max(i.totalFound,s.length);ht=i.debugMetrics,ot(),n({success:!0,payload:{groups:s,sourceUrl:window.location.href,isLoggedIn:i.isLoggedIn,totalFoundOnPage:l,profile:o,outcome:i.outcome,completionReason:i.completionReason,isPartial:i.isPartial,debugMetrics:i.debugMetrics}})}catch(o){ot();const r=o instanceof Error?o.message:String(o);n({success:!1,error:r})}})(),!0;if(t.type==="CANCEL_GROUP_DISCOVERY")return ot(),B("AI Group Poster: Discovery cancelled.",!0),n({success:!0}),!1;if(t.type==="GET_DEBUG_METRICS")return n({success:!0,debugMetrics:ht}),!1;if(t.type==="CHECK_FACEBOOK_SESSION"){const o=rt(),r=Je();return n({success:!0,isLoggedIn:o,profile:r,currentUrl:window.location.href}),!1}if(t.type==="GET_FACEBOOK_USER_INFO")return(async()=>{try{const o=rt(),r=Je();let a=wt(r.userId||r.name||void 0).items;n({success:!0,isLoggedIn:o,profile:r,groups:a,totalGroups:a.length,currentUrl:window.location.href})}catch(o){const r=o instanceof Error?o.message:String(o);n({success:!1,error:r})}})(),!0;if(t.type==="START_AUTO_JOIN"||t.type==="AUTO_JOIN_START_ON_PAGE")return(async()=>{try{const o=t.payload||{},r={...o,delaySec:typeof o.delaySec=="number"?o.delaySec:0};Tt(r);const i=await Q.getInstance().start(r);n({success:!0,state:i})}catch(o){const r=o instanceof Error?o.message:String(o);n({success:!1,error:r})}})(),!0;if(t.type==="PAUSE_AUTO_JOIN"||t.type==="AUTO_JOIN_PAUSE_ON_PAGE")return Q.getInstance().pause(),n({success:!0}),!1;if(t.type==="RESUME_AUTO_JOIN"||t.type==="AUTO_JOIN_RESUME_ON_PAGE")return Q.getInstance().resume(),n({success:!0}),!1;if(t.type==="STOP_AUTO_JOIN"||t.type==="AUTO_JOIN_STOP_ON_PAGE")return Q.getInstance().stop(),n({success:!0}),!1;if(t.type==="GET_AUTO_JOIN_STATE"){const o=Q.getInstance().getState();return n({success:!0,state:o}),!1}});let Gt=!1,he=new Map;function uo(){if(typeof window>"u"||window.__agpFetchIntercepted)return;window.__agpFetchIntercepted=!0;const t=window.fetch;window.fetch=async function(...e){var o;const n=await t.apply(this,e);try{const r=typeof e[0]=="string"?e[0]:((o=e[0])==null?void 0:o.url)||"";(r.includes("/api/graphql")||r.includes("graphql"))&&n.clone().text().then(a=>{a.includes("Group")&&(a.includes("/groups/")||a.includes('__typename":"Group"'))&&rn(a)}).catch(()=>{})}catch{}return n},console.log("[AGP:Content] GraphQL response interceptor installed")}function rn(t){try{const e=/"__typename"\s*:\s*"Group"[^}]*?"id"\s*:\s*"(\d+)"[^}]*?"name"\s*:\s*"([^"]+)"/g;let n;for(;(n=e.exec(t))!==null;){const r=n[1],i=n[2].trim();r&&i&&i.length>=2&&he.set(r,{name:i,id:r})}const o=/"node"\s*:\s*\{\s*"__typename"\s*:\s*"Group"\s*,\s*"id"\s*:\s*"(\d+)"\s*,\s*"name"\s*:\s*"([^"]+)"/g;for(;(n=o.exec(t))!==null;){const r=n[1],i=n[2].trim();r&&i&&i.length>=2&&he.set(r,{name:i,id:r})}he.size>0&&console.log(`[AGP:Content] GraphQL interceptor: total ${he.size} groups captured`)}catch{}}function yt(){const t=[];for(const[e,n]of he)t.push({name:n.name,url:`https://www.facebook.com/groups/${e}/`,groupId:e,privacy:"UNKNOWN",imageUrl:n.imageUrl});return t}async function po(){const t=window.location.href.toLowerCase();if((t.includes("/groups/joins")||t.includes("category=membership"))&&!Gt){Gt=!0,console.log("[AGP:Content] Detected Your Groups page (/groups/joins/)! Starting full auto-scan of all joined groups..."),B("AI Group Poster: Auto-scanning your joined groups..."),uo(),co(0);try{const e=await Dt({maxRounds:350,stagnantLimit:35,scrollDelayMs:300,shouldStop:()=>tt,onBatchDiscovered:async(r,i)=>{const a=yt(),s=[...r];for(const l of a)s.find(c=>c.groupId===l.groupId)||s.push(l);mt(s.length);try{await st(s,{syncMode:"merge"})}catch(l){console.warn("[AGP:Content] Batch save err:",l)}},onProgress:(r,i,a)=>{const s=he.size,l=Math.max(r,s);mt(l,a),B(`AI Group Poster: Found ${l}${a?` / ${a}`:""} groups...`);try{chrome.runtime.sendMessage({type:"GROUP_DISCOVERY_PROGRESS",payload:{foundCount:l,status:i,targetCount:a}})}catch{}}}),n=yt();if(n.length>0)try{await st(n,{syncMode:"merge"}),console.log(`[AGP:Content] Final merge: added ${n.length} intercepted groups`)}catch{}const o=Math.max(e.totalFound,he.size);B(`AI Group Poster: Sync complete! Found ${o} groups.`)}catch(e){console.warn("[AGP:Content] Auto-scan err:",e)}finally{Gt=!1,setTimeout(ot,1500)}}}window.addEventListener("message",t=>{if(!(t.source!==window||!t.data)){if(t.data.type==="AGP_MAIN_GRAPHQL_GROUPS"&&Array.isArray(t.data.groups)){for(const e of t.data.groups)e.id&&e.name&&he.set(e.id,{name:e.name,id:e.id});console.log(`[AGP:Content] Intercepted ${he.size} groups from MAIN world GraphQL`)}t.data.type==="AGP_MAIN_URL_CHANGED"&&nt()}}),chrome.runtime.onMessage.addListener(t=>{t&&t.type==="AGP_NAVIGATE_TO_GROUP"&&nt()}),fo(),et(),setTimeout(po,100);let go=window.location.href;function nt(){window.location.href!==go&&(go=window.location.href,fo(),et(),setTimeout(po,100))}function fo(){const t=window.location.hostname.toLowerCase();if(t.startsWith("m.")||t.includes("mbasic.")){try{if(sessionStorage.getItem("agp_mobile_banner_dismissed")==="1")return}catch{}if(document.getElementById("agp-mobile-banner"))return;const e=document.createElement("div");e.id="agp-mobile-banner",e.style.cssText=`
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
    `,document.body.appendChild(e);const n=document.getElementById("agp-close-banner-btn");n&&(n.onclick=()=>{try{sessionStorage.setItem("agp_mobile_banner_dismissed","1")}catch{}e.remove()})}}window.addEventListener("popstate",nt,{passive:!0}),window.addEventListener("hashchange",nt,{passive:!0}),setInterval(nt,1e3);let je=null;function sn(){if(H||k&&k.queueItem)try{je||(je=chrome.runtime.connect({name:"AGP_QUEUE_KEEPALIVE"}),je.onDisconnect.addListener(()=>{je=null})),je.postMessage({type:"PING",timestamp:Date.now()})}catch{je=null}}setInterval(sn,8e3),setInterval(()=>{if(H||k&&k.queueItem)try{chrome.runtime.sendMessage({type:"KEEPALIVE_PING"},()=>{chrome.runtime.lastError})}catch{}},5e3)})();
