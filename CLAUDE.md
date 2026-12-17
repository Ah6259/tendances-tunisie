# Tendances de recherche en Tunisie (tendances-tunisie)

## EN TOUT PREMIER (24/11/2026, problème vu par Ahmed)
- La mémoire générale, les « update workflow » et le journal de TOUS les sites sont dans le dépôt PRIVÉ **`Ah6259/projets-ahmed`**
  (le dépôt général), PAS ici. Une session ouverte sur ce seul dépôt ne voit donc pas le dernier travail d'Ahmed (le 24/11, une session
  a répondu « dernier update workflow : 22/11 » alors qu'il y en avait deux le jour même dans projets-ahmed).
- **Au début de CHAQUE session, avant de répondre quoi que ce soit** : si `../projets-ahmed` n'existe pas, le brancher
  (`add_repo` Ah6259/projets-ahmed, puis `git clone --depth 30 https://github.com/Ah6259/projets-ahmed ../projets-ahmed`) ; sinon `git pull` ;
  puis `python3 "debut de session.py" tendances` dans `../projets-ahmed` et en résumer le résultat à Ahmed.
- « Dernier workflow / dernière mise à jour » = regarder `git log` de projets-ahmed ET de ce dépôt (toutes branches), jamais un seul.

Fichier lu par Claude Code au début de chaque session. **Dépôt PUBLIC : rien de personnel ni de secret, jamais le nom d'un
concurrent.** Répondre à Ahmed **en français**, simplement. Règles communes à tous les sites d'Ahmed : `../../regles communes a tous
les sites.md` (dépôt privé projets-ahmed) ; étude et brief : `../etude de faisabilite 2026-11-01.md`, `../brief d'Ahmed 2026-11-01.md`,
`../etude concurrence et legalite 2026-11-01.md`.

## AVANT TOUT : récupérer le travail fait ailleurs
Ahmed travaille depuis le PC ET depuis son téléphone. Toujours `git pull --rebase --autostash` avant de modifier ; commit + push à la fin.

## Ce que fait le site (décisions d'Ahmed du 01/11/2026 : « puisque c'est faisable, fais tout »)
Observatoire de ce que les Tunisiens cherchent sur Google : recherches en forte hausse (24 h, 7 j), nouveautés (jamais vues),
hausses inhabituelles, qui redescend / qui revient, 17 catégories (les 10 demandées par Ahmed + sport, divertissement, météo,
politique, finance, religion, autre), opportunités commerciales, mots tapés (suggestions Google), historique construit jour après
jour (Google ne garde que 7 jours), une page par mot. Français + arabe + **anglais** (03/11/2026, demande d'Ahmed, exception à la règle
« site Tunisie = fr + ar »), **une adresse par langue** (`ar/`, `en/`). Tout automatique.
Adresse : https://tendances.clicvia.com/ (sous-domaine Cloudflare d'Ahmed, CNAME → ah6259.github.io).

## Sources (étude de légalité du 01/11/2026 — attribution « Source des données : Google Trends » sur chaque page)
- **Tendances du moment** : `trends.google.com/_/TrendsUi/data/batchexecute` (rpc `i0OFE`, la demande de la page publique
  trends.google.com/trending?geo=TN), périodes 4/24/48/168 h ; robot identifié, SANS cookie, sans imitation de navigateur
  (toute méthode « cookie » pour l'API explore est REFUSÉE : contournement anti-robot). Non documenté : format peut changer.
- **RSS officiel** `trends.google.com/trending/rss?geo=TN` (secours, 10 tendances).
- **Suggestions** `suggestqueries.google.com/complete/search?client=firefox&gl=tn` (vrais mots tapés), 1 fois par semaine.
- Pas de régions pour la Tunisie, pas de palmarès absolu, volumes par paliers (jamais additionnés). API officielle Google Trends
  (alpha, candidature) = seule voie vers l'indice 0-100 et 5 ans d'historique : décision d'Ahmed.

## Fichiers
- `robot/commun.py` (réseau prudent : User-Agent, pause 1 s, 3 essais ; dates de Tunis ; normalisation ; slug), `robot/categories.py`
  (17 catégories ; mots-clés FR/AR/tunisien AVANT les codes Google ; `INTENTION` = intention d'achat ; carnet des mots sans catégorie
  `donnees/carnet-categories.json`, règle § 40), `robot/collecte.py` (2×/jour ; mémoire `donnees/tendances.json` = toute tendance vue,
  clé mot normalisé + heure de début ; relevés bruts `donnees/releves/` 60 jours ; `donnees/etat.json` = dernier succès par source),
  `robot/mots.py` (hebdo, `donnees/mots.json` : apparu / vu / meilleur rang), `robot/analyse.py` (→ `donnees/analyse.json`, données
  ouvertes), `robot/construire_site.py` (pages FR, puis AR et EN par `tools/pages_langues.py` copié de Mosquées en version 3 langues) ;
  `robot/anglais.py` = dictionnaire des textes anglais (clé = texte français EXACT) : un texte français sans anglais ARRÊTE la
  construction (« texte(s) sans anglais ») — les textes avec des nombres ont leur anglais en 3e argument de `L()`.
- **Masquage (01/11/2026, Ahmed : « la plupart des recherches sont liées au football »)** : catégorie `football` séparée de `sport`
  (robot/categories.py) ; barre « Masquer » (assets/app.js, clé localStorage `tendances-masquer`, défaut `["football"]`, boutons football /
  sport / divertissement / politique), rangs renumérotés, jamais masqué sur la page de sa catégorie (`body[data-categorie]`) ; tests jsdom.
- Pages : accueil, `semaine/`, `opportunites/`, `mots-tapes/`, `historique/`, `a-propos/` (« Comment fonctionne le site ? », liste
  `FONCTIONS` : toute fonction visible nouvelle = une ligne + son test), `categorie/<clé>/`, `mot/<slug>/` (mots vus ce mois ou
  récurrents ; les anciens dossiers sont retirés à la construction).
- `assets/` : style.css (famille Concours, couleur violet #5B21B6), page.js (en-tête, pied, langue par adresse, partage, anti-copie,
  service worker), app.js (filtres, recherche, « Voir les N autres »), avis.js (Formspree mwlpakqj, e-mail obligatoire), logo.svg, og-image.jpg.
- Robots : `maj.yml` (7h40 et 19h40 : collecte → données enregistrées tout de suite → analyse → pages → tests → pages enregistrées →
  sources en panne), `mots.yml` (dimanche 4h15), `tests.yml` (à chaque envoi : test_robot, test_site, visiteur simulé), gendarme des tests.
- Tests : `python tools/test_robot.py` (42), `node tools/test_site.mjs` (jsdom), `node tools/test_navigateur.mjs` (scripts chargés dans
  <head> comme Chrome : toute erreur JS = rouge ; leçon du 01/11), `python tools/visiteur_simule.py`.
  Construire : `python robot/collecte.py` (réseau) ou `--local`, `python robot/analyse.py`, `python robot/construire_site.py`.
  Envoyer : `bash "../../outils envoi/envoyer_si_vert.sh" "$PWD" "message" "python robot/analyse.py && python robot/construire_site.py" "python tools/test_robot.py" "node tools/test_site.mjs"`.

## Décisions en attente d'Ahmed
- Candidature à l'API officielle Google Trends (formulaire public, compte Google d'Ahmed).
- Partie payante (règle commune § 11 : gratuit + payant dès le départ) : rien de payant en v1 ; idées : rapport mensuel par
  catégorie, alertes « nouveau mot dans ma catégorie » par e-mail/Telegram, accès aux données détaillées. À décider.
- Régions (gouvernorats) : impossible avec Google Trends pour la Tunisie ; seule l'API officielle (sous-régions) pourrait l'ouvrir.

- **08/11/2026 — plan SEO d'Ahmed appliqué à ce site (phase 2 ; contrôle commun `outils visibilite/controle_seo.mjs` de projets-ahmed ;
  plan : `consignes des taches/seo-tendances.md`)** : `titre_seo()` / `desc_seo()` dans `robot/construire_site.py` (gabarit) et
  `tools/pages_langues.py` (ar/, en/) : titre <= 70 caractères (suffixe « | nom du site » gardé, coupe à un séparateur), description
  <= 165 coupée en fin de phrase (avant : `[:200]`). Avant : titres de 77 à 99 caractères, descriptions jusqu'à 250.
- **17/11/2026 — page 404 commune + liens Confidentialité / Conditions (liste des « 20 points » d'Ahmed)** : `404.html` + `404.js` à la racine
  (modèle `outils communs/page-404/` de projets-ahmed : la modifier là-bas puis réinstaller avec `installer.py . "Tendances Tunisie" "#5B21B6"`) ;
  pied de page (assets/page.js) : liens vers https://clicvia.com/confidentialite/ et /conditions/ (versions ar/ et en/ selon la langue) ;
  `tools/test_site.mjs` bloque si la 404 ou un des 2 liens manque sur une sorte de page (FR/AR/EN).

- **21/11/2026 — mode sombre lisible (règle commune § 65, capture d'Ahmed)** : bouton « Envoyer » de l'avis en texte foncé en mode sombre, bloc
  de paiement commun réparé (`--p` défini, fond des étapes = variables du site) : bloc ajouté à la fin de assets/style.css ; contrôle
  `node "outils visibilite/mode_sombre.mjs" https://tendances.clicvia.com/` (projets-ahmed) : 0 texte illisible.
- **21/11/2026 (suite) — mode CLAIR plus lisible (contraste ≥ 4,5)** : bloc clair de assets/style.css : `--or` #B7791F → #92600F (« intention d'achat » 3,6),
  `--rouge` #C2412F → #B03A28 (bouton masqué « Football » 4,4) ; sombre inchangé. Contrôle `--clair --seuil 4.5` : 0 (seule exception : dates
  au-dessus des barres de `historique/`, posées sur la carte blanche mais mesurées sur la barre violette = faux positif de l'outil).

## 22/11/2026 — Google + IA (demande d'Ahmed : « que Google et les IA indexent nos sites »)
- État Search Console (21/11) : accueil « URL is unknown to Google », aucune requête.
- JSON-LD de l'accueil (construire_site.py) : WebSite avec éditeur `Organization` Clicvia (@id https://clicvia.com/#organisation, page
  Facebook), le Dataset cite le même éditeur ; titre de l'accueil « Tendances de recherche en Tunisie : ce que cherchent les Tunisiens »
  (l'ancien, trop long, était coupé par titre_seo() en « Tendances de recherche en Tunisie »).
- robots.txt, llms.txt (refaits par construire_site.py, sans chiffre) et « Comment fonctionne le site ? » (dit déjà « famille Clicvia ») : inchangés.

## 25/11/2026 — plan Google (chute d'octobre, fiche `memoire claude/chute-google-octobre-2026.md` de projets-ahmed)
- **B.1 pages de mots maigres** : `mot_maigre()` de robot/construire_site.py = UNE seule poussée vue ET moins de 3 recherches liées -> page en
  ligne (FR, ar/, en/) mais `noindex, follow` et hors du plan du site ; elle redevient indexée dès que le mot revient ou a 3 recherches liées.
  Le 25/11 : 355 pages de mots sur 439 ; plan du site 1 389 -> 324 adresses.
- **B.2** : le plan du site avait déjà des dates vraies (date des données pour les pages vivantes, qui changent à chaque relevé ; date de la
  DERNIÈRE poussée pour un mot) : gardé tel quel, maintenant vérifié par un test.
- Tests (test_site.mjs, vérifiés par sabotage) : dates pas toutes du jour ni identiques, date d'un mot = sa dernière poussée, aucune page noindex
  dans le plan, pages fixes et catégories (FR, AR, EN) jamais noindex, règle des mots maigres recalculée + même réponse que le générateur.

## 29/11/2026 — une page = une seule langue, y compris les textes CACHÉS (règle commune § 73, « corrige maintenant » d'Ahmed)
- Défaut (controle_seo.mjs) : sur ar/ (accueil, semaine/, historique/, catégories…) le `title` du volume restait en français
  (« Recherches : ordre de grandeur donné par Google ») ; la page FRANÇAISE gardait, cachés par le style, tous les textes arabes et anglais
  (`data-l="ar"` / `data-l="en"`, dont le champ de recherche « ابحث عن كلمة » en placeholder / aria-label) : 49 pages « français et arabe mêlés ».
- Réparé à la source : `A(nom, fr, ar, en)` de robot/construire_site.py écrit un attribut caché dans les 3 langues (`nom="FR" data-ar-nom="AR"
  data-en-nom="EN"`) ; `attributs_langue()` de tools/pages_langues.py pose la valeur de la langue de chaque page et retire les data-ar-/data-en- ;
  `PL.page_seule(h, "fr")` : la page française est maintenant en français SEUL (la langue se change en ouvrant l'autre adresse, comme avant).
  **Tout nouvel attribut caché avec du texte = A(), jamais du français écrit en dur.** `titre_seo()` : un mot cherché coupé garde son guillemet fermant.
- Test « § 73 » de tools/test_site.mjs (toutes les pages FR, ar/, en/ : title, SVG, alt, aria-label, placeholder, meta ; exceptions : mots cherchés
  entre guillemets ou visibles dans la page, bouton de langue), vérifié par 2 sabotages (title français sur ar/, page française trilingue).

## 05/12/2026 — DESIGN.1 (§ 77 : amélioration de voiture.clicvia.com faite sur tous les sites)
- Bloc « DESIGN.1 » de fin d'assets/style.css : liens du pied de page à 44 px à toucher (21 px avant) ; mot d'une tendance (19 px) et
  étiquette de catégorie (23 px) à 24 px au moins sans faire bouger la liste ; exemples d'une carte de catégorie sur 2 lignes, jamais coupés
  par « … ». Test « DESIGN.1 » de tools/test_site.mjs (vérifié par sabotage). Contrôle `audit_accueils.mjs` (projets-ahmed) : 0 défaut (FR et AR, 390 et 1280 px).

## 10/12/2026 — LANGUES.LIENS (Bing montrait une page d'une autre langue, vu sur Documents)
- Cause : aucun lien `<a>` lisible sans script vers les autres langues (seul le bouton de langue fabriqué par assets/page.js), pas de
  `content-language`, titres jusqu'à 66 caractères coupés par « … », descriptions jusqu'à 164.
- Réparé dans le générateur : `langue_servie()` de tools/pages_langues.py (appelée pour la page française dans robot/construire_site.py et à la fin
  de `variante()`) pose `<meta http-equiv="content-language">` et, avant le pied de page, `<p class="autre-langue">` avec un vrai lien
  `<a href="adresse exacte" hreflang rel="alternate">` vers chaque autre langue, texte dans la langue de la page (style .autre-langue, 44 px) ;
  `titre_seo()` <= 60 (70 en arabe), retire d'abord « | nom du site », jamais « … » ; `desc_seo()` <= 155 (phrase ou morceau de phrase entier) ;
  une seule règle (construire_site.py reprend celle de pages_langues.py) ; titres/descriptions de l'accueil, de mots-tapes, historique, a-propos et
  des pages de mots raccourcis (la date de la dernière poussée d'un mot vient en premier) ; page vidéo sans ces liens (tools/page_video.py).
- Test « LANGUES.LIENS » de tools/test_site.mjs (toutes les pages FR/AR/EN + plan avec xhtml:link + style), vérifié par 2 sabotages (liens retirés,
  titres à 75). Contrôle commun : `python "outils visibilite/liens_langues.py" tendances --pages 4` (projets-ahmed).

## 17/12/2026 — FILTRES.UTILES (défaut vu par le contrôle complet sur ar/opportunites/)
- La liste « الفئة » ne faisait rien : la liste des opportunités de la semaine était VIDE, le filtre restait affiché. Réparé dans le générateur :
  `zone_filtre()` de robot/construire_site.py = pas de filtre sur une liste vide, et le filtre ne propose que les catégories présentes dans
  la liste (avant : 17 catégories, la plupart sans ligne). Test « FILTRES.UTILES » de tools/test_site.mjs (FR/AR/EN), vérifié par sabotage.
