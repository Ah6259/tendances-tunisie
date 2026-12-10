# -*- coding: utf-8 -*-
"""Copié de mosquees Tunisie/site/tools/pages_langues.py (version à 2 langues : fr, ar). Une VRAIE page par langue, avec sa propre adresse (visibilité Google, 12/10/2026).

Avant : une seule adresse par page, écrite en français ; les 7 autres langues n'apparaissaient qu'après coup, dans le
navigateur (bouton de langue, « ?lang=ar »). Google ne voyait donc que le français.
Maintenant : tools/construire.py fabrique la page française (adresse d'origine, inchangée), puis ce module en tire
  ar/<page>, en/<page>, tr/<page>, id/<page>, ur/<page>, de/<page>, es/<page>, it/, pt/, nl/, zh/, ja/, ko/, hi/, ru/, vi/, th/, tl/, sv/, ro/ (20 dossiers)
où tout est DÉJÀ dans la langue : <html lang>, sens d'écriture, titre, description, texte de la page (les éléments
data-l des autres langues sont retirés ; pour tr, id, ur, de, es la traduction — assets/langues.js et assets/trad/*.js,
clé = texte français — est écrite dans la page), adresse officielle (canonical) et liens hreflang entre les 8 versions.
Les liens vers les autres pages restent dans le dossier de la langue ; les fichiers communs (assets/, donnees/…)
sont pris à la racine du site. Aucune dépendance : seulement la bibliothèque standard de Python."""
import html, json, os, posixpath, re
from html.parser import HTMLParser


def titre_seo(t, maxi=60):
    """SEO (08/11/2026, plan d'Ahmed pour tous les sites) ; LANGUES.LIENS (10/12/2026) : titre <= 60 caractères (70 en arabe), JAMAIS de « … ».
    1) trop long avec le suffixe « | nom du site » : le suffixe est retiré ; 2) encore trop long : coupe à un séparateur (« : », « — »…),
    sinon au dernier mot entier, sans « … ». Un mot cherché coupé garde son guillemet fermant (§ 73, 28/11/2026)."""
    t = re.sub(r"\s+", " ", t).strip()
    if len(t) <= maxi:
        return t
    base, _, suffixe = t.rpartition(" | ")
    if not suffixe or len(suffixe) > 45:
        base = t
    if len(base) <= maxi:
        return base
    coupe = None
    for sep in (" : ", ": ", " — ", " (", " – ", " ? "):
        i = base.rfind(sep, 0, maxi)
        if i >= 25:
            coupe = base[:i + (2 if sep == " ? " else 0)].rstrip(" ,;:—-")
            break
    base = coupe if coupe else base[:maxi].rsplit(" ", 1)[0].rstrip(" ,;:—-(")
    for o, f in (("“", "”"), ("«", "»")):
        if base.count(o) > base.count(f):
            if len(base) + 2 > maxi:
                base = base[:maxi - 2].rsplit(" ", 1)[0].rstrip(" ,;:—-(")
            base = base + (" " if o == "«" else "") + f
    return base


def desc_seo(d, maxi=155):
    """Description <= 155 caractères (LANGUES.LIENS, 10/12/2026 ; 165 avant) : fin de la dernière phrase entière si possible,
    sinon dernier mot entier, sans « … »."""
    d = re.sub(r"\s+", " ", d).strip()
    if len(d) <= maxi:
        return d
    coupe = d[:maxi + 1]
    i = max(coupe.rfind(". "), coupe.rfind("۔ "), coupe.rfind(".\u00a0"))
    if i >= 60:
        return coupe[:i + 1]
    j = max(coupe.rfind(", "), coupe.rfind("، "), coupe.rfind(" ; "), coupe.rfind("; "))
    if j >= 60:
        return coupe[:j].rstrip(" ,;:—-(،") + "."           # morceau de phrase entier
    return d[:maxi].rsplit(" ", 1)[0].rstrip(" ,;:—-(،") + "."


LANGUES = ["fr", "ar", "en"]            # 03/11/2026 : + anglais (demande d'Ahmed)
NOUVELLES = []
DROITE = ("ar", "ur")
COMMUNS = ("assets/", "donnees/", "manifest.webmanifest", "sw.js", "favicon.ico")      # fichiers pris à la racine du site
SITE = {"fr": "Tendances de recherche en Tunisie", "ar": "اتجاهات البحث في تونس", "en": "Search trends in Tunisia"}
ACCUEIL = {"ar": ("اتجاهات البحث في تونس: ماذا يبحث التونسيون على غوغل اليوم؟ (مجاني)",
                  "كل يوم: الكلمات والعبارات الأكثر صعودًا في بحث غوغل في تونس، بالعربية والفرنسية، حسب الفئة، مع تاريخها وفرص الأعمال. بيانات Google Trends، تُحيَّن آليًا.",
                  "اتجاهات البحث في تونس اليوم"),
           "en": ("Search trends in Tunisia: what Tunisians search on Google",
                  "Every day: the Google searches rising fastest in Tunisia, in Arabic and French, by category, with history and business opportunities. Google Trends data.",
                  "Search trends in Tunisia today")}
VIDES = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}
ISOLES = re.compile("[⁦-⁩‎‏]")


def adresse(base, chemin, l):
    """Adresse d'une page (chemin = dossier depuis la racine, « » pour l'accueil) dans la langue l."""
    return base + ("" if l == "fr" else l + "/") + chemin


def liens_hreflang(base, chemin, langues, defaut=None):
    """Les mêmes lignes sur les 8 versions d'une page ; x-default = anglais (visiteurs d'une autre langue), sinon français.
    Tendances (03/11/2026) : x-default = français (site pour la Tunisie, adresse d'origine), passé par « defaut »."""
    defaut = defaut or ("en" if "en" in langues else "fr")
    return ("".join(f'<link rel="alternate" hreflang="{l}" href="{adresse(base, chemin, l)}">\n' for l in LANGUES if l in langues)
            + f'<link rel="alternate" hreflang="x-default" href="{adresse(base, chemin, defaut)}">\n')


# ---------- petit arbre HTML (bibliothèque standard), qui réécrit la page à l'identique sauf ce qu'on change ----------
class Noeud:
    def __init__(self, balise=None, attrs=None, brut="", parent=None):
        self.balise, self.attrs, self.brut, self.parent, self.enfants, self.ferme = balise, list(attrs or []), brut, parent, [], False

    def get(self, nom):
        for k, v in self.attrs:
            if k == nom:
                return v if v is not None else ""
        return None

    def poser(self, nom, valeur):
        if self.get(nom) is None:
            self.attrs.append((nom, valeur))
        else:
            self.attrs = [(k, (valeur if k == nom else v)) for k, v in self.attrs]
        self.brut = "<" + self.balise + "".join(f" {k}" if v is None else f' {k}="{html.escape(v, quote=True)}"' for k, v in self.attrs) + ">"

    def ecrire(self):
        if self.balise is None:
            return self.brut
        return self.brut + "".join(e.ecrire() for e in self.enfants) + (f"</{self.balise}>" if self.ferme else "")

    def dedans(self):
        return "".join(e.ecrire() for e in self.enfants)

    def elements(self):
        return [e for e in self.enfants if e.balise]

    def tous(self):
        for e in self.enfants:
            if e.balise:
                yield e
                yield from e.tous()

    def texte(self):
        if self.balise is None:
            return "" if self.brut.startswith("<!") else html.unescape(self.brut)
        return "".join(e.texte() for e in self.enfants)

    def navigateur(self):
        """Contenu tel que le navigateur le rend (innerHTML) : c'est la clé des traductions de assets/langues.js."""
        out = []
        for e in self.enfants:
            if e.balise is None:
                out.append(e.brut if e.brut.startswith("<!") else html.escape(html.unescape(e.brut), quote=False).replace(" ", "&nbsp;"))
            else:
                out.append("<" + e.balise + "".join(f' {k}="{html.escape(v or "", quote=True).replace(chr(160), "&nbsp;").replace("&#x27;", chr(39))}"' for k, v in e.attrs) + ">")
                if e.balise not in VIDES:
                    out.append(e.navigateur() + f"</{e.balise}>")
        return "".join(out)


class Lecteur(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.racine = Noeud("#racine"); self.ici = self.racine

    def _feuille(self, brut):
        self.ici.enfants.append(Noeud(None, brut=brut, parent=self.ici))

    def handle_starttag(self, tag, attrs):
        n = Noeud(tag, attrs, self.get_starttag_text(), self.ici)
        self.ici.enfants.append(n)
        if tag not in VIDES:
            self.ici = n

    def handle_startendtag(self, tag, attrs):
        self.ici.enfants.append(Noeud(tag, attrs, self.get_starttag_text(), self.ici))

    def handle_endtag(self, tag):
        n = self.ici
        while n is not self.racine and n.balise != tag:
            n = n.parent
        if n is self.racine:
            return                                   # balise fermante sans ouvrante : ignorée
        n.ferme = True
        self.ici = n.parent

    def handle_data(self, data): self._feuille(data)
    def handle_entityref(self, name): self._feuille(f"&{name};")
    def handle_charref(self, name): self._feuille(f"&#{name};")
    def handle_comment(self, data): self._feuille(f"<!--{data}-->")
    def handle_decl(self, decl): self._feuille(f"<!{decl}>")


def lire_arbre(texte):
    p = Lecteur(); p.feed(texte); p.close()
    racine = p.racine; racine.brut = ""; racine.balise = "#racine"
    return racine


def cle(s):
    return re.sub(r"\s+", " ", s).strip()


def lire_traductions(chemin_js):
    """assets/langues.js : { langue: { texte français: traduction } } (une ligne « "clé": "valeur", » par texte)."""
    d, l = {}, None
    ligne = re.compile(r'^\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*")\s*,?\s*$')
    for t in open(chemin_js, encoding="utf-8").read().splitlines():
        m = re.match(r"\s*window\.TRADUCTIONS\.(\w+)\s*=", t)
        if m:
            l = m.group(1); d.setdefault(l, {}); continue
        m = ligne.match(t)
        if m and l:
            d[l][json.loads(m.group(1))] = json.loads(m.group(2))
    return d


def filtrer_langue(racine, l, trad):
    """Ne garde que les éléments data-l de la langue (pour tr, id, ur, de, es : l'élément « en », rempli avec la traduction du
    texte français voisin — même règle que traduirePage() de assets/page.js). Renvoie le nombre de textes restés en anglais."""
    garde = l if l in ("fr", "ar", "en") else "en"
    manque = 0
    for parent in [racine] + list(racine.tous()):
        if not any(e.balise and e.get("data-l") is not None for e in parent.enfants):
            continue
        els = parent.elements()
        if l in NOUVELLES:
            for i, en in enumerate(els):
                if en.get("data-l") != "en":
                    continue
                fr = els[i - 2] if i >= 2 else None
                if fr is None or fr.get("data-l") != "fr":
                    continue
                if en.balise == "ul":
                    for li_fr, li_en in zip(fr.elements(), en.elements()):
                        t = trad.get(cle(li_fr.navigateur()))
                        if t:
                            li_en.enfants = [Noeud(None, brut=t, parent=li_en)]
                        else:
                            manque += 1
                else:
                    t = trad.get(cle(fr.navigateur()))
                    if t:
                        en.enfants = [Noeud(None, brut=t, parent=en)]
                    else:
                        manque += 1
        parent.enfants = [e for e in parent.enfants if not (e.balise and e.get("data-l") is not None and e.get("data-l") != garde)]
    return manque


ATTRIBUTS_CACHES = ("title", "alt", "aria-label", "placeholder")


def attributs_langue(racine, l):
    """§ 73 (28/11/2026, Ahmed : « une page = une seule langue, y compris les textes cachés ») : un attribut caché écrit par A() de
    construire_site.py (nom="FR" data-ar-nom="AR" data-en-nom="EN") prend la valeur de la langue l ; les data-ar-… / data-en-… sont retirés."""
    for e in racine.tous():
        if not any(k.startswith(("data-ar-", "data-en-")) for k, _ in e.attrs):
            continue
        for nom in ATTRIBUTS_CACHES:
            v = e.get(f"data-{l}-{nom}")
            if v is not None and l != "fr":
                e.poser(nom, v)
        e.attrs = [(k, v) for k, v in e.attrs if not k.startswith(("data-ar-", "data-en-"))]
        e.brut = "<" + e.balise + "".join(f" {k}" if v is None else f' {k}="{html.escape(v, quote=True)}"' for k, v in e.attrs) + ">"


def page_seule(page, l="fr"):
    """La page française dans SA langue seulement : sans les textes data-l des autres langues, attributs cachés en français."""
    racine = lire_arbre(page)
    filtrer_langue(racine, l, {})
    attributs_langue(racine, l)
    return racine.ecrire()


def premier(racine, test):
    for e in racine.tous():
        if test(e):
            return e
    return None


def texte_propre(n, maxi=None):
    t = cle(ISOLES.sub("", n.texte())) if n is not None else ""
    return t[:maxi] if maxi else t


def variante(page_fr, base, chemin, l, langues, trad, meta=None, indexer=True):
    """Page « chemin » (dossier depuis la racine) dans la langue l, tirée de la page française. Renvoie (html, textes sans traduction)."""
    prof = chemin.count("/")                       # « mosquee/kairouan/ » → 2 ; la version de langue est un dossier plus bas
    racine = lire_arbre(page_fr)
    manque = filtrer_langue(racine, l, trad)
    attributs_langue(racine, l)
    h = premier(racine, lambda e: e.balise == "html")
    h.poser("lang", l); h.poser("dir", "rtl" if l in DROITE else "ltr")
    h.poser("data-racine", "../" * (prof + 1)); h.poser("data-racine-pages", "../" * prof)
    # liens : les fichiers communs à la racine du site, la page vidéo (une seule, avec ?lang=) ; le reste reste dans la langue
    for e in racine.tous():
        for nom in ("href", "src", "poster"):
            u = e.get(nom)
            if not u or re.match(r"^([a-zA-Z][a-zA-Z0-9+.-]*:|//|#|\?)", u) or (e.balise == "link" and e.get("rel") in ("canonical", "alternate")):
                continue
            m = re.match(r"^([^?#]*)(.*)$", u)
            cible = posixpath.normpath(posixpath.join(chemin, m.group(1))) + ("/" if m.group(1).endswith("/") else "")
            cible = "" if cible in (".", "./") else cible
            if cible.startswith(COMMUNS):
                e.poser(nom, "../" * (prof + 1) + cible + m.group(2))
            elif cible.startswith("video/"):
                e.poser(nom, "../" * (prof + 1) + cible + "?lang=" + l + re.sub(r"^\?[^#]*", "", m.group(2)))
    # dictionnaires : une page de langue ne charge que le sien (assets/l/<langue>.js) ; l'arabe et l'anglais sont écrits dans la
    # page (aucun dictionnaire) ; les traductions de la page elle-même (assets/trad/…) sont déjà écrites dans le texte.
    for parent in [racine] + list(racine.tous()):
        garder = []
        for i, e in enumerate(parent.enfants):
            src = (e.get("src") or "") if e.balise == "script" else ""
            if "assets/trad/" in src or ("assets/langues.js" in src and l not in NOUVELLES):
                if garder and garder[-1].balise is None and not garder[-1].brut.strip():
                    garder.pop()                    # le saut de ligne qui précédait la balise retirée
                continue
            if "assets/langues.js" in src:
                e.poser("src", src.replace("assets/langues.js", f"assets/l/{l}.js"))
            garder.append(e)
        parent.enfants = garder
    # titre, description, aperçu de partage
    tete = premier(racine, lambda e: e.balise == "head")
    h1 = premier(racine, lambda e: e.balise == "h1")
    intro = premier(racine, lambda e: e.balise == "p" and "intro" in (e.get("class") or "").split())
    titre, desc, og = (tuple(meta or ()) + (None, None, None))[:3]
    titre = titre_seo(titre or (texte_propre(h1) + " | " + SITE[l]), 70 if l in DROITE else 60)
    desc = desc_seo(cle(desc or texte_propre(intro) or titre))
    og = og or titre
    for e in tete.tous():
        if e.balise == "title":
            e.enfants = [Noeud(None, brut=html.escape(titre, quote=False), parent=e)]
        elif e.balise == "meta" and e.get("name") == "description":
            e.poser("content", desc)
        elif e.balise == "meta" and e.get("property") == "og:title":
            e.poser("content", og)
        elif e.balise == "meta" and e.get("property") == "og:description":
            e.poser("content", desc)
        elif e.balise == "meta" and e.get("property") == "og:url":
            e.poser("content", adresse(base, chemin, l))
        elif e.balise == "link" and e.get("rel") == "canonical":
            e.poser("href", adresse(base, chemin, l))
        elif e.balise == "meta" and e.get("name") == "robots" and not indexer:
            e.poser("content", "noindex, " + (e.get("content") or "").replace("noindex, ", ""))
    sortie = racine.ecrire()
    # mêmes liens hreflang que la page française (déjà au bon format) : rien à changer ; version sans contenu propre : pas de lien
    if not indexer:
        sortie = re.sub(r'<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n', "", sortie)
    return langue_servie(sortie, base, chemin, l, langues), manque


# LANGUES.LIENS (10/12/2026) : Bing montrait une page d'une autre langue (vu sur Documents) ; hreflang n'est pour lui qu'un indice faible.
# Chaque page servie a donc <meta http-equiv="content-language"> = sa langue et, avant le pied de page, un VRAI lien <a hreflang> lisible
# sans script vers la même page dans chaque autre langue (avant : seul le bouton de langue fabriqué par assets/page.js y menait).
AUTRES = {"fr": {"ar": "Cette page en arabe", "en": "Cette page en anglais"},
          "ar": {"fr": "هذه الصفحة بالفرنسية", "en": "هذه الصفحة بالإنجليزية"},
          "en": {"fr": "This page in French", "ar": "This page in Arabic"}}


def langue_servie(page, base, chemin, l, langues):
    """Pose content-language et les liens visibles vers les autres langues (adresses exactes, celles des <link hreflang>)."""
    page = re.sub(r'<meta http-equiv="content-language" content="[^"]*">\n?', "", page)
    if '<meta charset="utf-8">' not in page or '<footer id="pied">' not in page:
        raise SystemExit(f"{chemin or 'accueil'} ({l}) : <meta charset> ou <footer id=\"pied\"> manquant (LANGUES.LIENS)")
    page = page.replace('<meta charset="utf-8">', f'<meta charset="utf-8">\n<meta http-equiv="content-language" content="{l}">', 1)
    liens = " · ".join(f'<a href="{adresse(base, chemin, x)}" hreflang="{x}" rel="alternate">{AUTRES[l][x]}</a>' for x in LANGUES if x in langues and x != l)
    page = re.sub(r'<p class="autre-langue wrap">.*?</p>\n', "", page)
    return page.replace('<footer id="pied">', f'<p class="autre-langue wrap">{liens}</p>\n<footer id="pied">', 1)
