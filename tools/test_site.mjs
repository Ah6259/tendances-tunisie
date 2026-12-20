// Test du site Tendances de recherche en Tunisie (après « python robot/construire_site.py ») :
//   npm install --no-save --no-package-lock jsdom ; node tools/test_site.mjs
// Minimums, jamais des nombres exacts (le robot qui ajoute ne doit jamais être bloqué).
import { readFileSync, existsSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lire = f => readFileSync(join(root, f), "utf8");
let ok = 0, ko = 0;
const check = (nom, cond) => { if (cond) ok++; else { ko++; console.log("ÉCHEC " + nom); } };
const SITE = "https://tendances.clicvia.com/";

const A = JSON.parse(lire("donnees/analyse.json"));
const M = JSON.parse(lire("donnees/tendances.json"));
const CATS = ["immobilier", "automobile", "emploi", "education", "tourisme", "sante", "commerce", "technologie", "administration", "energie", "finance", "football", "sport", "divertissement", "meteo", "politique", "religion", "autre"];
const fixes = ["", "semaine/", "opportunites/", "mots-tapes/", "historique/", "a-propos/", ...CATS.map(c => `categorie/${c}/`)];
const mots = readdirSync(join(root, "mot")).map(m => `mot/${m}/`);
const pages = [...fixes, ...mots];

// ---- 1. données
check("données : au moins 50 tendances en mémoire, chacune avec mot, catégorie, première et dernière lecture", Object.keys(M.tendances).length >= 50
  && Object.values(M.tendances).every(t => t.mot && t.categorie && t.vu_premier && t.vu_dernier));
check("données : l'analyse a une date, des listes et les 17 catégories", A.maj && Array.isArray(A.aujourdhui) && Array.isArray(A.semaine) && CATS.every(c => A.categories[c]));
check("données : chaque tendance de la semaine a un volume ou une hausse (jamais vide)", A.semaine.every(x => x.volume || x.hausse));
check("données : au moins 20 pages de mots", A.pages_mots.length >= 20 && mots.length >= 20);

// ---- 2. toutes les pages : FR + AR + EN (anglais depuis le 03/11/2026, demande d'Ahmed), en-tête, sécurité, propre
for (const p of pages) {
  const fr = p + "index.html", ar = "ar/" + p + "index.html", en = "en/" + p + "index.html";
  check(`${p || "accueil"} : existe en français, en arabe et en anglais`, [fr, ar, en].every(f => existsSync(join(root, f))));
  if (![fr, ar, en].every(f => existsSync(join(root, f)))) continue;
  const h = lire(fr), ha = lire(ar), he = lire(en);
  const propre = x => /<title>[^<]{10,}<\/title>/.test(x) && /name="description" content="[^"]{30,}"/.test(x) && x.includes('http-equiv="Content-Security-Policy"')
    && /content="(noindex, follow, )?noai, noimageai"/.test(x) && !/undefined|NaN|\[object|None\b/.test(x.replace(/"@type"|lastmod/g, ""))
    && !/<script>(?!\s*$)/.test(x.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, "")) && (x.match(/<h1[ >]/g) || []).length === 1
    && x.includes("Source des données") && x.includes("google.com/trends");
  check(`${p || "accueil"} : titre, description, CSP, noai, un seul h1, source Google Trends citée, aucun trou`, propre(h) && propre(ha) && propre(he));
  check(`${p || "accueil"} : adresse officielle + hreflang fr/ar/en/x-default identiques sur les 3 versions`,
    h.includes(`<link rel="canonical" href="${SITE}${p}">`) && ha.includes(`<link rel="canonical" href="${SITE}ar/${p}">`) && he.includes(`<link rel="canonical" href="${SITE}en/${p}">`)
    && [`hreflang="fr" href="${SITE}${p}"`, `hreflang="ar" href="${SITE}ar/${p}"`, `hreflang="en" href="${SITE}en/${p}"`, `hreflang="x-default" href="${SITE}${p}"`].every(l => h.includes(l) && ha.includes(l) && he.includes(l)));
  // 28/11/2026 (§ 73) : la page française ne garde plus les textes arabes et anglais cachés (une page = une seule langue)
  check(`${p || "accueil"} : pages française (lang=fr), arabe (lang=ar dir=rtl) et anglaise (lang=en) chacune sans les textes des autres langues`,
    h.includes('<html lang="fr"') && !h.includes('data-l="ar"') && !h.includes('data-l="en"') && !/data-(ar|en)-[a-z-]+=/.test(h + ha + he) && ha.includes('<html lang="ar" dir="rtl"') && !ha.includes('data-l="fr"') && !ha.includes('data-l="en"') && ha.includes('data-fixe')
    && he.includes('<html lang="en" dir="ltr"') && !he.includes('data-l="fr"') && !he.includes('data-l="ar"') && he.includes('data-fixe') && /<title>[^<]{10,}<\/title>/.test(he) && !/<title>[^<]*(Tendances de recherche|recherche en Tunisie)/.test(he));
  check(`${p || "accueil"} : scripts du site seulement (page.js, app.js, avis.js), ?v= identique`,
    ["page.js", "app.js", "avis.js"].every(s => h.includes(`assets/${s}?v=`)) && new Set([...h.matchAll(/\?v=([0-9a-f]{8})/g)].map(m => m[1])).size === 1);
}
// ---- 2 bis. § 73 (28/11/2026, Ahmed : « une page = une seule langue, y compris les textes CACHÉS ») : sur TOUTES les pages construites,
// title (page et SVG), alt, aria-label, title=, placeholder et meta description / og / twitter sont dans la langue de la page. Seules exceptions :
// les mots cherchés (contenu, entre « » ou guillemets, ou écrits dans le texte visible de la page) et le bouton de langue.
{
  const AR = /[؀-ۿ]/, PETITS = /^(le|la|les|des|du|de|une|un|pour|avec|sur|dans|ou|et|au|aux|vos|votre|voir|par|est|en|recherches|donné)$/i;
  const phraseFr = v => !AR.test(v) && ((v.match(/[A-Za-zÀ-ÿ’']{2,}/g) || []).filter(w => PETITS.test(w)).length >= 1) && (v.match(/[A-Za-zÀ-ÿ’']{2,}/g) || []).length >= 3
    && /[àâçéèêëîïôûù]|\b(le|la|les|des|du|une|pour|avec|dans)\b/i.test(v);
  const caches = h => { const out = [], s = h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "");
    for (const m of s.matchAll(/<title\b([^>]*)>([^<]*)<\/title>/g)) if (!/\blang="/.test(m[1])) out.push(["title", m[2]]);
    for (const m of s.matchAll(/<[a-zA-Z][^<>]*>/g)) { const b = m[0];
      if (/\slang="/.test(b) && !/^<html\b/i.test(b)) continue;
      if (/class="[^"]*\blangue\b|\shreflang=/.test(b)) continue;
      for (const a of b.matchAll(/\s(alt|aria-label|title|placeholder)="([^"]*)"/g)) out.push([a[1], a[2]]);
      if (/^<meta\b/.test(b) && /(?:name|property)="(?:description|og:title|og:description|og:image:alt|twitter:title|twitter:description)"/.test(b)) { const c = b.match(/\scontent="([^"]*)"/); if (c) out.push(["meta", c[1]]); } }
    return out; };
  const visibleDe = h => (h.match(/<body\b[\s\S]*$/) || [""])[0].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ");
  const fautes = [];
  for (const p of pages) for (const [l, pre] of [["fr", ""], ["ar", "ar/"], ["en", "en/"]]) {
    const f = pre + p + "index.html"; if (!existsSync(join(root, f))) continue;
    const h = lire(f), vis = visibleDe(h);
    for (const [k, v0] of caches(h)) {
      const v = v0.replace(/&[a-z#0-9]+;/gi, " ").replace(/“[^”]*”|«[^»]*»|"[^"]*"/g, " ");
      const arabe = (v.match(/[؀-ۿ][؀-ۿ\s]*[؀-ۿ]|[؀-ۿ]/g) || []).filter(x => !vis.includes(x.trim()));
      const faute = l === "ar" ? phraseFr(v) : l === "en" ? (arabe.length > 0 || phraseFr(v)) : arabe.length > 0;
      if (faute) fautes.push(`${f} : ${k} « ${v0.slice(0, 60)} »`);
    }
  }
  check("§ 73 : textes cachés (title, alt, aria-label, placeholder, meta) dans la langue de CHAQUE page — FR sans arabe, AR sans phrase française, EN sans arabe ni français"
    + (fautes.length ? " :\n    " + fautes.slice(0, 8).join("\n    ") + (fautes.length > 8 ? `\n    … et ${fautes.length - 8} autres` : "") : ""), fautes.length === 0);
}
check("version ?v= identique sur toutes les pages (règle § 21)", new Set(pages.map(p => (lire(p + "index.html").match(/\?v=([0-9a-f]{8})/) || [])[1])).size === 1);

// ---- 3. accueil
const acc = lire("index.html");
check("accueil : 4 cases de chiffres, toutes CLIQUABLES (01/11/2026, Ahmed) vers aujourd'hui, semaine, nouveautés, historique", (acc.match(/<a class="chiffre" href="/g) || []).length === 4 && ["#aujourdhui", "semaine/", "#nouveautes", "historique/"].every(h => acc.includes(`<a class="chiffre" href="${h}"`)));
check("barre Masquer : 5 catégories masquables dont la météo, en 3 langues", lire("assets/app.js").includes('["meteo", "🌦️", "Météo", "الطقس", "Weather"]'));
check("accueil anglais : titre, h1 et barre de filtres en anglais, sélecteur de catégories en anglais seulement", (() => { const e = lire("en/index.html"), s = lire("en/semaine/index.html");
  return e.includes("What Tunisians are searching on Google") && s.includes('<select data-l="en"') && !s.includes('<select data-l="fr"') && s.includes('<option value="">All categories</option>'); })());
check("accueil : listes Aujourd'hui, Nouveautés, Hausses, Opportunités (aperçu), Qui redescend / revient", ["aujourdhui", "nouveautes", "hausses", "opportunites-apercu", "retombees", "recurrents"].every(i => acc.includes(`id="${i}"`)));
check("accueil : grille des 17 catégories, chacune vers sa page", CATS.every(c => acc.includes(`href="categorie/${c}/"`)) && acc.includes('id="categories"'));
check("accueil : chaque ligne = mot (lien vers sa page), catégorie, nombres ; limite de 10 lignes", /<li class="tendance" data-cat="[a-z]+" data-mot="[^"]+"><span class="rang">1<\/span><span class="mot" dir="(ltr|rtl)"><a href="mot\/[^"]+\/">/.test(acc) && acc.includes('data-limite="10"'));
check("accueil : « Comment ça marche » compact (details) + lien vers À propos", acc.includes('id="comment"') && acc.includes('href="a-propos/"'));
// § 66.6 (Ahmed, 06/12/2026) : « Comment ça marche ? » REPLIÉ au départ, titre + nombre d'étapes, sur l'accueil FR, AR et EN
for (const [nom, h] of [["FR", acc], ["AR", lire("ar/index.html")], ["EN", lire("en/index.html")]]) {
  const m = h.match(/<section class="carte" id="comment"><details class="comment-pli"( open)?><summary><h2>[\s\S]*?<\/h2><span class="comment-n">[\s\S]*?\d[\s\S]*?<\/span><\/summary>/);
  check(`accueil ${nom} : « Comment ça marche ? » compact (§ 66 : replié, titre + nombre d'étapes)`, !!m && !m[1]);
}
check("accueil : section Votre avis (e-mail obligatoire, Formspree mwlpakqj, champs site et page, piège)", acc.includes('id="avis-form"') && acc.includes("formspree.io/f/mwlpakqj")
  && /name="email"[^>]*required/.test(acc) && acc.includes('name="site" value="Tendances de recherche en Tunisie"') && acc.includes('name="page"') && acc.includes('name="_gotcha"'));
check("accueil : JSON-LD WebSite + Dataset (données ouvertes)", acc.includes('"@type": "WebSite"') && acc.includes('"@type": "Dataset"') && acc.includes("donnees/analyse.json"));
check("accueil : aperçu de partage JPEG 1200×630 présent", acc.includes("assets/og-image.jpg") && existsSync(join(root, "assets/og-image.jpg")) && acc.includes('og:image:width" content="1200"'));
check("accueil : site tout neuf expliqué OU plus de 14 jours de relevés", acc.includes('class="premiere"') || (new Date(A.jour) - new Date(A.totaux.premiere_lecture.slice(0, 10))) / 864e5 >= 14);

// ---- 4. pages spéciales
const sem = lire("semaine/index.html");
check("semaine : filtre catégorie + recherche + compte + liste limitée", sem.includes("data-filtre-cat") && sem.includes("data-recherche") && sem.includes("data-compte") && sem.includes('id="semaine"'));
check("semaine : le filtre propose chaque catégorie présente dans la liste de la semaine (17/12 : seulement elles)", [...new Set(A.semaine.map(x => x.categorie))].every(c => sem.includes(`<option value="${c}">`)));
const opp = lire("opportunites/index.html");
check("opportunités : méthode expliquée + liste (ou texte « pas d'opportunité ») + lien mots tapés", opp.includes("Comment on les repère") && (opp.includes('id="opportunites"') || opp.includes("Pas d’opportunité")) && opp.includes('href="../mots-tapes/"'));
const mt = lire("mots-tapes/index.html");
check("mots tapés : explication + 3 sections (nouvelles, par catégorie, disparues)", mt.includes("suggestions") && mt.includes("Nouvelles expressions") && mt.includes("Par catégorie") && mt.includes("Expressions qui ont disparu"));
const hist = lire("historique/index.html");
check("historique : frise par jour + semaines + mois", hist.includes('class="frise"') && hist.includes("Par semaine") && hist.includes("Par mois") && hist.includes('class="barre"'));
for (const c of CATS) {
  const h = lire(`categorie/${c}/index.html`);
  check(`catégorie ${c} : h1 propre, liste ou texte vide, liens vers les autres catégories`, /<h1>/.test(h) && (h.includes('id="cat-semaine"')) && CATS.filter(x => x !== c).every(x => h.includes(`categorie/${x}/`)));
}
// pages de mots
for (const pm of A.pages_mots.slice(0, 30)) {
  const h = lire(`mot/${pm.slug}/index.html`).replace(/&#x27;|&#39;/g, "'");
  check(`mot « ${pm.mot} » : titre avec le mot, épisodes, catégorie, lien Google Trends, fil d'Ariane JSON-LD`,
    h.includes(`« ${pm.mot.replace(/&/g, "&amp;")} »`) && h.includes("Les fois où ce mot est monté") && h.includes(`categorie/${pm.categorie}/`) && h.includes("trends.google.com/trends/explore?geo=TN") && h.includes('"BreadcrumbList"'));
}
check("mots : aucune page orpheline (chaque dossier mot/ est dans l'analyse)", mots.every(m => A.pages_mots.some(pm => `mot/${pm.slug}/` === m)));

// ---- 5. « Comment fonctionne le site ? » (règle § 44) : chaque fonction visible est expliquée en FR, en AR et en EN
const ap = lire("a-propos/index.html"), apa = lire("ar/a-propos/index.html"), ape = lire("en/a-propos/index.html");
const FONCTIONS = [
  ["liste Aujourd'hui", acc.includes('id="aujourdhui"'), /Aujourd’hui.*24 heures/, /اليوم.*24 ساعة/, /Today.*24 hours/],
  ["Nouveautés", acc.includes('id="nouveautes"'), /Nouveautés.*jamais vus/, /الجديد.*لم تظهر/, /New.*never seen/],
  ["Hausses inhabituelles", acc.includes('id="hausses"'), /Hausses inhabituelles.*500/, /ارتفاعات غير معتادة.*500/, /Unusual rises.*500/],
  ["Opportunités", existsSync(join(root, "opportunites/index.html")), /Opportunités.*intention/, /الفرص.*نية/, /Opportunities.*intent/],
  ["Catégories", acc.includes('id="categories"'), /catégorie \(immobilier/, /فئة \(عقارات/, /category \(real estate/],
  ["Mots tapés", existsSync(join(root, "mots-tapes/index.html")), /Mots tapés.*suggestions|Mots tapés.*propose/, /الكلمات المكتوبة.*يقترحها/, /Typed words.*suggests/],
  ["Historique", existsSync(join(root, "historique/index.html")), /Historique.*par jour, par semaine et par mois/, /السجل.*اليوم والأسبوع والشهر/, /History.*by day, by week and by month/],
  ["page de chaque mot", mots.length > 0, /Chaque mot a sa page/, /لكل كلمة صفحتها/, /Every word has its page/],
  ["Qui redescend / revient", acc.includes('id="retombees"'), /Qui redescend.*3 jours/, /ما يتراجع.*3 أيام/, /Fading.*3 different days/],
  ["filtres et Voir les N autres", sem.includes("data-filtre-cat"), /filtrent par catégorie.*Voir les N autres/, /تُصفّى حسب الفئة/, /filtered by category.*Show N more/],
  ["masquer le football", lire("assets/app.js").includes("tendances-masquer"), /Masquer.*football par défaut.*météo/, /إخفاء.*كرة القدم افتراضيًا.*الطقس/, /Hide.*football by default.*weather/],
  ["cases de chiffres cliquables", acc.includes('<a class="chiffre"'), /cases de chiffres.*liens/, /خانات الأرقام.*روابط/, /number boxes.*links/],
  ["trois langues", existsSync(join(root, "ar/index.html")) && existsSync(join(root, "en/index.html")), /français, en arabe et en anglais.*adresse/, /بالفرنسية والعربية والإنجليزية.*عنوانها/, /French, Arabic and English.*address/],
  ["bouton Partager", lire("assets/page.js").includes("partagerLien"), /bouton rond « Partager »/, /الزر الدائري «شارك»/, /round “Share” button/],
  ["Votre avis", acc.includes('id="avis-form"'), /Votre avis.*e-mail obligatoire/, /رأيك.*البريد الإلكتروني إجباري/, /Your feedback.*e-mail required/],
  ["données ouvertes", existsSync(join(root, "donnees/analyse.json")), /données ouvertes.*analyse\.json/, /بيانات مفتوحة.*analyse\.json/, /open data.*analyse\.json/],
  ["mise à jour automatique", existsSync(join(root, ".github/workflows/maj.yml")), /deux lectures par jour.*une par semaine/, /قراءتان في اليوم.*واحدة في الأسبوع/, /two readings a day.*one a week/],
  ["page introuvable, confidentialité, conditions", existsSync(join(root, "404.html")), /Page introuvable.*Confidentialité.*Conditions d’utilisation/, /صفحة غير موجودة.*الخصوصية.*شروط الاستعمال/, /Page not found.*Privacy.*Terms of use/],
];
const manque = [];
for (const [nom, sur, fr, ar, en] of FONCTIONS) if (sur && !(fr.test(ap.replace(/&#39;|&#x27;/g, "’")) && ar.test(apa) && en.test(ape.replace(/&#39;|&#x27;/g, "'")))) manque.push(nom);
check(`À propos : chaque fonction du site expliquée en FR, AR et EN (${FONCTIONS.length} fonctions)` + (manque.length ? " — manque : " + manque.join(", ") : ""), manque.length === 0);
check("À propos : méthode, limites, données ouvertes, FAQ JSON-LD", ap.includes("D’où viennent les chiffres") && ap.includes("ne disent pas") && ap.includes('id="donnees"') && ap.includes('"FAQPage"'));

// ---- 6. fichiers de visibilité et de sécurité (règle § 8, consigne sécurité)
const plan = lire("sitemap.xml"), robots = lire("robots.txt");
const noidx = f => /<meta name="robots" content="[^"]*noindex/.test(lire(f));
// VIS.3 (27/11/2026) : plan RÉDUIT — pages principales et catégories (FR, AR, EN), et 25 pages de mots au plus (les plus récentes),
// chacune dans les 3 langues ; les autres pages de mots restent en ligne, sans noindex
const motsPlan = [...plan.matchAll(new RegExp(`<loc>${SITE.replace(/[.]/g, "\.")}mot/([^/<]+)/</loc>`, "g"))].map(m => m[1]);
check(`sitemap RÉDUIT (VIS.3) : ${(plan.match(/<url>/g) || []).length} adresses ; pages principales et catégories en FR, AR et EN ; ${motsPlan.length} pages de mots (25 au plus), chacune en 3 langues ; avec lastmod, hreflang, aucune adresse étrangère`,
  (plan.match(/<url>/g) || []).length <= 160 && motsPlan.length >= 5 && motsPlan.length <= 25 && motsPlan.every(s => plan.includes(`<loc>${SITE}ar/mot/${s}/</loc>`) && plan.includes(`<loc>${SITE}en/mot/${s}/</loc>`))
  && pages.filter(p => !p.startsWith("mot/") && !noidx(p + "index.html")).every(p => plan.includes(`<loc>${SITE}${p}</loc>`) && plan.includes(`<loc>${SITE}ar/${p}</loc>`) && plan.includes(`<loc>${SITE}en/${p}</loc>`))
  && /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/.test(plan) && [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].every(m => m[1].startsWith(SITE)) && !plan.includes("ah6259.github.io"));
check("robots.txt : moteurs autorisés, robots d'IA d'entraînement refusés, assistants qui citent autorisés, Sitemap", robots.includes("User-agent: Googlebot\nAllow: /") && robots.includes("User-agent: GPTBot\nDisallow: /")
  && robots.includes("User-agent: ClaudeBot\nDisallow: /") && robots.includes("OAI-SearchBot") && robots.includes(`Sitemap: ${SITE}sitemap.xml`));
check("llms.txt, manifeste, service worker, clé IndexNow, licence, favicon, icônes", ["llms.txt", "manifest.webmanifest", "sw.js", "377f054ba9c5ed40d6796adc8d87d1e8.txt", "LICENSE", "favicon.ico", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/icon-maskable-512.png", "assets/apple-touch-icon.png"].every(f => existsSync(join(root, f))));
check("aucun lien vers une ancienne adresse ni vers un concurrent", !pages.some(p => /ah6259\.github\.io|semrush|similarweb|exploding/i.test(lire(p + "index.html"))));
check("lien « Tous nos services » vers clicvia.com dans le pied (page.js)", lire("assets/page.js").includes('https://clicvia.com/'));
// Page 404 commune (17/11/2026, règle commune § 58 point 14 ; modèle : outils communs/page-404 de projets-ahmed) : sinon GitHub montre sa page anglaise
check("page 404 commune à la racine publiée : 404.html (nom du site, couleur) + 404.js qui cherche la page (« Recherche de la page »)",
  existsSync(join(root, "404.html")) && existsSync(join(root, "404.js")) && lire("404.html").includes("<title>Page introuvable — Tendances Tunisie</title>")
  && lire("404.html").includes('<script src="/404.js"></script>') && lire("404.js").includes("Recherche de la page"));
check("aucun secret dans le dépôt", !/ghp_[A-Za-z0-9]{20,}|github_pat_|[0-9]{8,10}:[A-Za-z0-9_-]{30,}|EAA[A-Za-z0-9]{40,}/.test(pages.map(p => lire(p + "index.html")).join("") + lire("robot/collecte.py") + lire("robot/mots.py")));
check("manifeste : id, icônes maskable, couleur du thème", (() => { const m = JSON.parse(lire("manifest.webmanifest")); return m.id && m.icons.some(i => i.purpose === "maskable") && m.theme_color === "#5B21B6"; })());

// ---- 7. avec jsdom : en-tête, pied, langue, listes « Voir les N autres », filtre
let JSDOM = null;
try { ({ JSDOM } = await import("jsdom")); } catch (e) { console.log("(jsdom absent : tests navigateur sautés)"); }
if (JSDOM) {
  const ouvrir = async (f, url) => {
    const dom = new JSDOM(lire(f), { url: url || SITE + f.replace(/index\.html$/, ""), runScripts: "outside-only", pretendToBeVisual: true });
    dom.window.allerVers = u => { dom.window.__alle = u; };
    for (const s of ["assets/page.js", "assets/app.js", "assets/avis.js"]) dom.window.eval(lire(s));
    dom.window.document.dispatchEvent(new dom.window.Event("DOMContentLoaded"));
    await new Promise(r => setTimeout(r, 30));
    return dom.window;
  };
  const w = await ouvrir("index.html");
  const d = w.document;
  // masquage (01/11/2026, Ahmed) : football caché par défaut, rangs renumérotés, bouton pour le remontrer ; page de catégorie jamais masquée
  const footAcc = d.querySelectorAll('ul.tendances > li[data-cat="football"]');
  check("jsdom : barre « Masquer » présente, football masqué par défaut dans les classements", d.querySelector(".masquage button[data-cat=football][aria-pressed=true]") && [...footAcc].every(li => li.classList.contains("cachee-masque")));
  check("jsdom : les rangs visibles recommencent à 1 sans trou", (() => { const r = [...d.querySelectorAll("#semaine > li:not(.cachee-masque) .rang, #aujourdhui > li:not(.cachee-masque) .rang")].slice(0, 5).map(x => +x.textContent); return r.length === 0 || r[0] === 1; })());
  d.querySelector(".masquage button[data-cat=football]").click();
  check("jsdom : un clic remontre le football et garde le choix", d.querySelector(".masquage button[data-cat=football][aria-pressed=false]") && [...footAcc].every(li => !li.classList.contains("cachee-masque")) && w.localStorage.getItem("tendances-masquer") === "[]");
  w.localStorage.removeItem("tendances-masquer");
  const wf = await ouvrir("categorie/football/index.html");
  check("jsdom : la page de la catégorie Football montre ses lignes malgré le masquage par défaut", wf.document.body.getAttribute("data-categorie") === "football" && [...wf.document.querySelectorAll('ul.tendances > li[data-cat="football"]')].every(li => !li.classList.contains("cachee-masque")));
  check("jsdom : en-tête avec logo, bouton Partager, bouton de langue, lien Opportunités", d.querySelector("#entete .logo") && d.querySelector("#entete .partager") && d.querySelector("#entete .langue") && d.querySelector('#entete a[href$="opportunites/"]'));
  check("jsdom : pied de page avec les rubriques et « Tous nos services »", d.querySelectorAll("#pied nav a").length >= 7 && d.querySelector('#pied a[href="https://clicvia.com/"]'));
  check("jsdom : liste Aujourd'hui limitée à 10 + bouton « Voir les N autres »", d.querySelectorAll("#aujourdhui > li:not(.cachee-limite)").length <= 10 && (d.querySelector("#aujourdhui + .voir-plus") || d.querySelectorAll("#aujourdhui > li").length <= 10));
  check("jsdom : les boutons de langue ne portent pas data-l (sinon le style les CACHE : défaut du 03/11/2026, vu en mode téléphone)", [...d.querySelectorAll("#entete .langue")].every(b => !b.hasAttribute("data-l")));
  check("jsdom : deux boutons de langue sur la page française (ع puis En)", [...d.querySelectorAll("#entete .langue")].map(b => b.textContent).join(" ") === "ع En");
  d.querySelector("#entete .langue").click();
  check("jsdom : le bouton « ع » sur la page française OUVRE l'adresse arabe", w.__alle === "/ar/");
  d.querySelector('#entete .langue[data-langue="en"]').click();
  check("jsdom : le bouton « En » sur la page française OUVRE l'adresse anglaise", w.__alle === "/en/");
  const wa = await ouvrir("ar/index.html");
  check("jsdom : page arabe : lang=ar, en-tête en arabe, bouton « Fr » ouvre la page française", wa.document.documentElement.lang === "ar" && wa.document.querySelector("#entete .logo-nom").textContent.includes("اتجاهات")
    && (wa.document.querySelector("#entete .langue").click(), wa.__alle === "/"));
  const we = await ouvrir("en/index.html");
  check("jsdom : page anglaise : lang=en, en-tête et pied en anglais, barre Masquer en anglais, bouton « Fr » ouvre la page française", we.document.documentElement.lang === "en"
    && we.document.querySelector("#entete .logo-nom").textContent.includes("Trends Tunisia") && we.document.querySelector("#pied nav").textContent.includes("Typed words")
    && we.document.querySelector(".masquage").textContent.includes("Hide:") && we.document.querySelector(".masquage").textContent.includes("Weather")
    && (we.document.querySelector("#entete .langue").click(), we.__alle === "/"));
  // Liens « Confidentialité » et « Conditions d'utilisation » (pages communes de clicvia.com, 17/11/2026) dans le pied de CHAQUE sorte
  // de page, dans la langue de la page (règle § 21 : nouvelle version partout)
  const LIENS_PIED = { fr: ["https://clicvia.com/confidentialite/", "Confidentialité", "https://clicvia.com/conditions/", "Conditions d'utilisation"],
    ar: ["https://clicvia.com/ar/confidentialite/", "الخصوصية", "https://clicvia.com/ar/conditions/", "شروط الاستعمال"],
    en: ["https://clicvia.com/en/confidentialite/", "Privacy", "https://clicvia.com/en/conditions/", "Terms of use"] };
  const sortes = [...fixes.filter(p => !p.startsWith("categorie/")), "categorie/immobilier/", mots[0]];
  const sansLiens = [];
  for (const p of sortes) for (const [l, pre] of [["fr", ""], ["ar", "ar/"], ["en", "en/"]]) {
    const wp = await ouvrir(pre + p + "index.html");
    const [u1, t1, u2, t2] = LIENS_PIED[l];
    const a1 = wp.document.querySelector(`#pied nav a[href="${u1}"]`), a2 = wp.document.querySelector(`#pied nav a[href="${u2}"]`);
    if (!(a1 && a1.textContent.trim() === t1 && a2 && a2.textContent.trim() === t2)) sansLiens.push(pre + (p || "accueil"));
  }
  check("jsdom : liens « Confidentialité » et « Conditions d'utilisation » dans le pied de chaque sorte de page, dans sa langue" + (sansLiens.length ? " — manque : " + sansLiens.join(", ") : ""), sansLiens.length === 0);
  const wes = await ouvrir("en/semaine/index.html");
  check("jsdom : page anglaise de la semaine : le filtre de catégories est celui en anglais, compteur en anglais", wes.document.querySelectorAll("[data-filtre-cat]").length === 1
    && wes.document.querySelector('[data-filtre-cat] option[value=""]').textContent === "All categories" && /\d+ results?/.test(wes.document.querySelector("[data-compte]").textContent));
  const ws = await ouvrir("semaine/index.html");
  const sel = ws.document.querySelector("[data-filtre-cat]");
  // 20/12/2026 : le filtre ne propose que les catégories PRÉSENTES (FILTRES.UTILES) ; « sport » absent de la semaine = valeur refusée,
  // toute la liste restait visible et le robot maj échouait. On filtre donc sur une catégorie réellement proposée (la dernière).
  const catTest = [...sel.options].map(o => o.value).filter(Boolean).pop();
  sel.value = catTest; sel.dispatchEvent(new ws.window.Event("change"));
  const vis = [...ws.document.querySelectorAll("#semaine > li:not(.cachee-filtre)")];
  check(`jsdom : le filtre « ${catTest} » (catégorie proposée) ne laisse que ses lignes, au moins une`, sel.value === catTest && vis.length > 0 && vis.every(li => li.getAttribute("data-cat") === catTest));
  const q = ws.document.querySelector("[data-recherche]");
  q.value = "zzzz-introuvable"; q.dispatchEvent(new ws.window.Event("input"));
  check("jsdom : une recherche sans résultat montre le texte « Aucune tendance »", ws.document.querySelectorAll("#semaine > li:not(.cachee-filtre)").length === 0 && !ws.document.querySelector("#semaine ~ .liste-vide").hidden);
  // sabotage du test lui-même (règle : un test doit sonner) : une page sans CSP doit être vue
  check("sabotage : une page sans CSP serait refusée", !(/http-equiv="Content-Security-Policy"/.test(acc.replace('http-equiv="Content-Security-Policy"', ""))));
}


// ---- 25/11/2026 (plan Google B.1 + B.2) : plan du site HONNÊTE.
//      B.1 : page de mot maigre (une seule poussée ET moins de 3 recherches liées) = en ligne, mais noindex (FR, AR, EN) et hors du plan du site.
//      B.2 : <lastmod> = date des données pour les pages vivantes, date de la DERNIÈRE poussée pour un mot (jamais « aujourd'hui » pour tout).
{
  const urlsD = [...plan.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)];
  const jourT = new Date().toISOString().slice(0, 10), datesSm = urlsD.map(m => m[2]);
  check(`plan du site : chaque adresse a sa date ; pas toutes celles du jour ni toutes identiques (${urlsD.length} adresses)`,
    urlsD.length > 10 && urlsD.length === (plan.match(/<url>/g) || []).length && !datesSm.every(d => d === jourT) && new Set(datesSm).size > 1);
  const PM = Object.fromEntries(A.pages_mots.map(pm => [pm.slug, pm]));
  const malDate = urlsD.filter(([, u, d]) => { const m = u.match(/\/mot\/([^/]+)\/$/); return m && PM[m[1]] && PM[m[1]].episodes[0].jour !== d; }).map(m => m[1]);
  check("plan du site : la date d'une page de mot = sa dernière poussée" + (malDate.length ? " — " + malDate.slice(0, 3).join(", ") : ""), !malDate.length);
  const fichierDe = u => u.replace(SITE, "") + "index.html";
  const avecNoindex = urlsD.filter(([, u]) => existsSync(join(root, fichierDe(u))) && noidx(fichierDe(u))).map(m => m[1]);
  check("plan du site : aucune page en noindex" + (avecNoindex.length ? " — " + avecNoindex.slice(0, 3).join(", ") : ""), !avecNoindex.length);
  const jamais = fixes.flatMap(p => ["", "ar/", "en/"].map(l => l + p + "index.html")).filter(f => !existsSync(join(root, f)) || noidx(f));
  check("accueil, semaine, opportunités, mots tapés, historique, à propos, catégories (FR, AR, EN) : jamais en noindex" + (jamais.length ? " — " + jamais.slice(0, 3).join(", ") : ""), !jamais.length);
  const maigre = pm => pm.episodes.length <= 1 && (pm.liees || []).length < 3;
  const mal = A.pages_mots.filter(pm => ["", "ar/", "en/"].some(l => existsSync(join(root, `${l}mot/${pm.slug}/index.html`)) && noidx(`${l}mot/${pm.slug}/index.html`) !== maigre(pm))).map(pm => pm.slug);
  check(`pages de mots : noindex seulement avec une seule poussée ET moins de 3 recherches liées (${A.pages_mots.filter(maigre).length} sur ${A.pages_mots.length})` + (mal.length ? " — " + mal.slice(0, 3).join(", ") : ""), !mal.length);
  // données inventées : la règle du générateur (robot/construire_site.py, mot_maigre) donne les mêmes réponses que ce test
  const { execFileSync } = await import("node:child_process");
  try {
    const cas = [{ episodes: [{}], liees: [] }, { episodes: [{}], liees: ["a", "b", "c"] }, { episodes: [{}, {}], liees: [] }];
    const r = JSON.parse(execFileSync(process.platform === "win32" ? "python" : "python3", ["-c",
      `import sys,json;sys.path.insert(0,${JSON.stringify(join(root, "robot"))});sys.path.insert(0,${JSON.stringify(join(root, "tools"))});import construire_site as S;print(json.dumps([S.mot_maigre(x) for x in json.loads(sys.argv[1])]))`, JSON.stringify(cas)], { encoding: "utf-8", cwd: root }).trim().split("\n").pop());
    check("règle des pages maigres (données inventées) : 1 poussée sans liens = maigre ; 3 liens ou 2 poussées = indexée", JSON.stringify(r) === "[true,false,false]" && JSON.stringify(cas.map(maigre)) === "[true,false,false]");
  } catch (e) { check("règle des pages maigres (données inventées) : " + e.message.slice(0, 200), false); }
}

// DESIGN.1 (§ 77, 05/12/2026) : cibles à toucher d'au moins 24 px, exemples des catégories jamais coupés par « … »
{ const st = lire("assets/style.css");
  check("DESIGN.1 : liens du pied de page à 44 px à toucher", /footer nav a\{min-height:44px/.test(st));
  check("DESIGN.1 : mot d'une tendance et étiquette de catégorie à 24 px au moins", /\.tendance \.mot a\{padding-block:3px\}/.test(st) && /\.tendance \.cat\{padding-block:4px\}/.test(st));
  check("DESIGN.1 : exemples d'une carte de catégorie sur 2 lignes, jamais coupés par « … »", /\.cat-carte small\{white-space:normal;text-overflow:clip[^}]*-webkit-line-clamp:2/.test(st));
}

// LANGUES.LIENS (10/12/2026) : Bing montrait une page d'une autre langue (vu sur Documents) ; chaque page servie (FR, ar/, en/) doit avoir,
// SANS script : content-language = <html lang>, un vrai lien <a hreflang rel="alternate"> vers chaque autre version listée dans le <head>,
// titre <= 60 (70 en arabe) sans « … », description 40-155 ; le plan du site a les xhtml:link des 3 langues + x-default (mêmes adresses).
{ const ent = t => t.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const fautes = [];
  for (const p of pages) for (const l of ["fr", "ar", "en"]) {
    const f = (l === "fr" ? "" : l + "/") + p + "index.html"; if (!existsSync(join(root, f))) continue;
    const h = lire(f), lang = (h.match(/<html[^>]*\slang="([^"]+)"/) || [])[1];
    if (!h.includes(`<meta http-equiv="content-language" content="${lang}">`)) fautes.push(f + " : content-language");
    const alt = [...h.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)">/g)].filter(m => m[1] !== "x-default" && m[1] !== lang);
    if (!noidx(f) && alt.length !== 2) fautes.push(f + " : hreflang du <head> incomplet");
    const corps = h.slice(h.indexOf("<body"));
    for (const [, x, u] of alt) if (!corps.includes(`<a href="${u}" hreflang="${x}" rel="alternate">`)) fautes.push(`${f} : pas de lien <a> vers ${x}`);
    if (!noidx(f) && !/<p class="autre-langue wrap">(<a [^>]+>[^<]+<\/a>( · )?){2}<\/p>\n<footer id="pied"[ >]/.test(h)) fautes.push(f + " : liens vers les autres langues absents avant le pied");
    const t = ent((h.match(/<title>([^<]*)<\/title>/) || [, ""])[1]), d = ent((h.match(/<meta name="description" content="([^"]*)"/) || [, ""])[1]);
    if (t.length > (lang === "ar" ? 70 : 60) || /…|\.\.\./.test(t)) fautes.push(`${f} : titre ${t.length} car. « ${t} »`);
    if (d.length > 155 || d.length < 40 || /…/.test(d)) fautes.push(`${f} : description ${d.length} car.`);
  }
  check(`LANGUES.LIENS : ${pages.length * 3} pages FR/AR/EN avec content-language, liens <a hreflang> vers les autres langues, titre <= 60 (70 ar) sans « … », description 40-155`
    + (fautes.length ? ` — ${fautes.length} faute(s) : ${fautes.slice(0, 5).join(" ; ")}` : ""), fautes.length === 0);
  const urls = [...plan.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(m => m[1]);
  check("LANGUES.LIENS : plan du site avec xmlns:xhtml et, dans chaque <url>, xhtml:link fr/ar/en/x-default", plan.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"') && urls.length > 0
    && urls.every(u => ["fr", "ar", "en", "x-default"].every(x => u.includes(`<xhtml:link rel="alternate" hreflang="${x}" href="`))));
  check("LANGUES.LIENS : style du lien vers les autres langues (cible >= 44 px)", /\.autre-langue a\{[^}]*min-height:44px/.test(lire("assets/style.css")));
}

// FILTRES.UTILES (17/12/2026, défaut vu par le contrôle complet sur ar/opportunites/ : la liste « الفئة » ne faisait rien, la liste était
// vide) : sur toutes les pages FR/AR/EN, un filtre n'apparaît qu'au-dessus d'une liste pleine, et chaque catégorie proposée y a au moins une ligne.
{ const fautes = [];
  for (const p of pages) for (const l of ["", "ar/", "en/"]) {
    const f = l + p + "index.html"; if (!existsSync(join(root, f))) continue;
    for (const z of lire(f).split("<div data-zone-filtre>").slice(1)) {
      const zone = z.slice(0, z.indexOf("</section>"));
      const lis = [...zone.matchAll(/<li[^>]*data-cat="([a-z]+)"/g)].map(m => m[1]);
      if (zone.includes('class="filtres"') && !lis.length) fautes.push(f + " : filtre sur une liste vide");
      const sel = zone.match(/<select[^>]*data-filtre-cat[^>]*>([\s\S]*?)<\/select>/);
      if (sel) for (const [, v] of sel[1].matchAll(/<option value="([a-z]+)">/g)) if (!lis.includes(v)) fautes.push(`${f} : catégorie « ${v} » sans ligne`);
    }
  }
  check("FILTRES.UTILES : filtres seulement sur une liste pleine, chaque catégorie proposée a au moins une ligne"
    + (fautes.length ? ` — ${fautes.length} faute(s) : ${fautes.slice(0, 5).join(" ; ")}` : ""), fautes.length === 0);
}


// ---- clicvia-ds (§ 91, lot 2 du 17/12/2026) : design system COMMUN de tous les sites Clicvia, chargé AVANT style.css (même ?v=),
// <html class="ds">, police hébergée dans le site (aucun Google Fonts sur AUCUNE page du disque, CSP font-src 'self'), page arabe qui
// précharge Noto Kufi Arabic, couleur d'identité --p du site, neutres / ombre / arrondis = jetons, pied signé Clicvia, langue « Fr | ع »
{ const { readFileSync: rf, existsSync: ex, readdirSync: rd, statSync: st } = await import("fs"), { join: jn } = await import("path");
  const acc = rf(jn(root, "index.html"), "utf8"), arP = jn(root, "ar/index.html"), ar = ex(arP) ? rf(arP, "utf8") : "";
  const css = rf(jn(root, "assets/style.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""), pjs = rf(jn(root, "assets/page.js"), "utf8");
  const avecGoogle = [];
  (function parcourir(d) { for (const f of rd(d)) { if (["node_modules", ".git", "donnees", "tools", "robot"].includes(f)) continue; const c = jn(d, f);
    if (st(c).isDirectory()) parcourir(c); else if (f.endsWith(".html") && /fonts\.(googleapis|gstatic)\.com/.test(rf(c, "utf8"))) avecGoogle.push(c.slice(root.length + 1)); } })(root);
  check("clicvia-ds (§ 91) : module chargé juste avant style.css (même ?v=), <html class=\"ds\">, CSP font-src 'self', fichiers du module présents",
    /<link rel="stylesheet" href="[^"]*assets\/clicvia-ds\/clicvia-ds\.css\?v=(\w+)">\n<link rel="stylesheet" href="[^"]*assets\/style\.css\?v=\1">/.test(acc)
    && /<html [^>]*class="ds"/.test(acc) && /font-src 'self';/.test(acc) && !/font-src[^;]*gstatic/.test(acc)
    && ["clicvia-ds.css", "fonts/figtree-latin.woff2", "fonts/figtree-latin-ext.woff2", "fonts/noto-kufi-arabic.woff2"].every(f => ex(jn(root, "assets/clicvia-ds", f))));
  check("clicvia-ds (§ 91) : aucune page du disque ne charge Google Fonts (police hébergée dans le site)" + (avecGoogle.length ? " — " + avecGoogle.slice(0, 4).join(" ; ") : ""), avecGoogle.length === 0);
  check("clicvia-ds (§ 91) : la page française précharge Figtree, la page arabe Noto Kufi Arabic",
    /fonts\/figtree-latin\.woff2" as="font"/.test(acc) && (!ar || (/fonts\/noto-kufi-arabic\.woff2" as="font"/.test(ar) && /<html [^>]*class="ds"/.test(ar))));
  check("clicvia-ds (§ 91) : style.css prend les jetons (police, neutres, ombre, arrondis), plus de police écrite en dur",
    !/"Noto Kufi Arabic"|Figtree,/.test(css) && /--bg:var\(--ds-fond\)/.test(css) && /--ombre:var\(--ds-ombre-1\)/.test(css) && /var\(--ds-r\)/.test(css)
    && /\{min-height:var\(--ds-cible\)\}/.test(css));
  check("clicvia-ds (§ 91) : pied signé Clicvia (.ds-pied / .ds-signature) et sélecteur de langue commun (.ds-langues)",
    /class="ds-signature"/.test(pjs) && /class="ds-langues"/.test(pjs) && /<footer id="pied" class="ds-pied">/.test(acc));
  const mod = jn(root, "..", "..", "outils communs", "design-system", "clicvia-ds.css");
  if (ex(mod)) check("clicvia-ds (§ 91) : copie identique au module de projets-ahmed (sinon : python \"outils communs/design-system/synchroniser.py\")",
    rf(mod).equals(rf(jn(root, "assets/clicvia-ds/clicvia-ds.css")))); }
// § 86.5 (20/12/2026, règle générale d'Ahmed) : « Votre avis » -> service d'e-mails Clicvia (tendances@clicvia.com), Formspree en secours
check("§ 86.5 : « Votre avis » envoyé d'abord au service d'e-mails Clicvia (CSP connect-src api-email), Formspree en secours",
  /var API_EMAIL = "https:\/\/api-email\.clicvia\.com\/message"/.test(lire("assets/avis.js")) && /envoyerAvis\(donnees, texte, mail\)/.test(lire("assets/avis.js"))
  && /connect-src[^;"]*https:\/\/api-email\.clicvia\.com/.test(lire("index.html")) && /connect-src 'self' \{COMPTEUR\} \{FORMSPREE\} https:\/\/api-email\.clicvia\.com/.test(lire("robot/construire_site.py")));
console.log(`${ok} vérifications réussies, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
