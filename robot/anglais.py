# -*- coding: utf-8 -*-
"""Textes anglais du site (03/11/2026, demande d'Ahmed : « tendance tunisie met le aussi en anglais »).
Clé = texte français EXACT de robot/construire_site.py (HTML compris, apostrophe ’, espace simple avant ? ! : ;).
Un texte français sans entrée ici arrête la construction du site (construire_site.main() : « texte(s) sans anglais »).
Les textes qui contiennent des nombres sont traduits directement dans construire_site.py (3e argument de L())."""
import categories as K

EN = {
    # catégories (mêmes noms que categories.EN, clé = nom français)
    **{fr: K.EN[c] for c, fr, _ in K.CATEGORIES},
    # ---- commun
    "Accueil": "Home",
    "Données lues le": "Data read on",
    "Cette semaine": "This week",
    "cette semaine": "this week",
    "tendances": "trends",
    "Rien pour le moment.": "Nothing yet.",
    "Aucune tendance ne correspond.": "No trend matches.",
    "intention d’achat": "buying intent",
    "Source des données : <a href=https://www.google.com/trends rel=noopener target=_blank>Google Trends</a> (Tunisie) — volumes par paliers, ordre de grandeur donné par Google.":
        "Data source: <a href=https://www.google.com/trends rel=noopener target=_blank>Google Trends</a> (Tunisia) — volumes in tiers, orders of magnitude given by Google.",
    # ---- accueil
    "Ce que les Tunisiens cherchent sur Google, aujourd’hui": "What Tunisians are searching on Google, today",
    "Les recherches en forte hausse en Tunisie, mises à jour deux fois par jour.": "The fastest-rising searches in Tunisia, updated twice a day.",   # 16/12/2026 TITRES.COURTS (§ 93)
    "tendances aujourd’hui": "trends today",
    "nouveautés (jamais vues)": "new (never seen before)",
    "mots suivis depuis le début": "words tracked since the start",
    "Aujourd’hui : les recherches qui montent": "Today: the searches that are rising",
    "Commencées dans les dernières 24 heures, les plus fortes d’abord.": "Started in the last 24 hours, strongest first.",
    "Voir toute la semaine →": "See the whole week →",
    "Nouveautés : jamais vues avant": "New: never seen before",
    "Aucune nouveauté depuis la dernière lecture.": "Nothing new since the last reading.",
    "Des mots que personne ne cherchait avant hier : un nouveau sujet qui commence à attirer l’attention.": "Words nobody was searching before yesterday: a new topic starting to draw attention.",
    "Hausses inhabituelles": "Unusual rises",
    "Opportunités pour les entrepreneurs": "Opportunities for entrepreneurs",
    "Pas d’opportunité repérée cette semaine.": "No opportunity spotted this week.",
    "Toutes les opportunités et la méthode →": "All opportunities and the method →",
    "Des recherches qui montent dans un secteur utile, souvent avec une intention d’achat (prix, acheter, كراء…).": "Rising searches in a useful sector, often with a buying intent (price, buy, rent…).",
    "Par catégorie": "By category",
    "Chaque catégorie a sa page : les tendances de la semaine et les mots que les gens tapent.": "Every category has its page: this week's trends and the words people type.",
    "Rien ne redescend encore : il faut au moins deux semaines de lectures.": "Nothing is fading yet: at least two weeks of readings are needed.",
    "Rien de récurrent encore (au moins 3 jours différents).": "Nothing recurring yet (at least 3 different days).",
    "Qui redescend, qui revient": "Fading, coming back",
    "À gauche : présents la semaine passée, absents cette semaine. À droite : vus sur au moins 3 jours différents ce mois-ci.": "Left: present last week, absent this week. Right: seen on at least 3 different days this month.",
    "Comment ça marche ?": "How does it work?",
    "1. Nos robots lisent Google Trends deux fois par jour": "1. Our robots read Google Trends twice a day",
    "Les recherches en forte hausse en Tunisie (sur 24 h, 48 h et 7 jours), telles que Google les montre : mot tapé, volume approximatif, progression, recherches liées.": "The fastest-rising searches in Tunisia (over 24 h, 48 h and 7 days), as Google shows them: typed word, approximate volume, growth, related searches.",
    "2. Nous gardons tout, jour après jour": "2. We keep everything, day after day",
    "Google ne garde que 7 jours. Nous, nous gardons chaque tendance avec sa date : c’est ainsi que naissent les nouveautés, les retours et l’historique.": "Google keeps only 7 days. We keep every trend with its date: that is how the new topics, the comebacks and the history are born.",
    "3. Le football est masqué par défaut": "3. Football is hidden by default",
    "Le sport écrase tout le reste dans les recherches : la barre « Masquer » en haut cache le football (et, si vous voulez, les autres sports, le divertissement, la politique, la météo). Touchez un bouton pour changer ; votre choix est gardé.": "Sport crushes everything else in searches: the “Hide” bar at the top hides football (and, if you wish, other sports, entertainment, politics, weather). Tap a button to change; your choice is kept.",
    "4. Nous classons par catégorie et repérons les opportunités": "4. We sort by category and spot opportunities",
    "Mots-clés en français, en arabe et en tunisien, puis les catégories de Google ; une opportunité = un secteur utile + une intention d’achat ou un gros volume.": "Keywords in French, Arabic and Tunisian, then Google's categories; an opportunity = a useful sector + a buying intent or a large volume.",
    "Toute la méthode, les limites et les sources →": "The whole method, limits and sources →",
    # ---- semaine
    "Toutes les tendances de la semaine": "All of this week's trends",
    "Les 7 derniers jours": "The last 7 days",
    "Triées par volume puis par progression. Un mot peut apparaître plusieurs fois s’il est reparti à la hausse un autre jour.": "Sorted by volume then by growth. A word may appear several times if it rose again on another day.",
    # ---- catégorie
    "Aucune tendance dans cette catégorie cette semaine.": "No trend in this category this week.",
    "Ce que les gens tapent dans cette catégorie": "What people type in this category",
    "Tous les mots tapés →": "All typed words →",
    "D’après les suggestions de recherche Google en Tunisie (relevé hebdomadaire).": "From Google search suggestions in Tunisia (weekly reading).",
    "Autres catégories": "Other categories",
    # ---- opportunités
    "Opportunités": "Opportunities",
    "Opportunités commerciales repérées dans les recherches": "Business opportunities spotted in searches",
    "Ce que les Tunisiens commencent à chercher, et qui peut devenir un produit, un service ou un site.": "What Tunisians are starting to search for, and what could become a product, a service or a website.",
    "<b>Comment on les repère :</b> une recherche en hausse dans un secteur utile (immobilier, automobile, emploi, éducation, tourisme, santé, commerce, technologie, énergie, argent) <b>et</b> une intention (prix, acheter, louer, كراء, شراء, formation…) ou un gros volume. Ce sont des signaux, pas des certitudes : vérifiez toujours sur le terrain.":
        "<b>How we spot them:</b> a rising search in a useful sector (real estate, cars, jobs, education, tourism, health, shopping, technology, energy, money) <b>and</b> an intent (price, buy, rent, كراء, شراء, training…) or a large volume. These are signals, not certainties: always check on the ground.",
    "Pas d’opportunité repérée cette semaine : les listes se remplissent avec le temps.": "No opportunity spotted this week: the lists fill up over time.",
    "Idées de sites et de services": "Ideas for websites and services",
    "Un mot qui revient plusieurs semaines de suite dans « Opportunités » mérite une page dédiée sur un site, une offre ou une formation. Les mots tapés par catégorie (page « Mots tapés ») donnent les expressions exactes à employer.": "A word that comes back several weeks in a row in “Opportunities” deserves a dedicated page on a website, an offer or a training course. The typed words by category (“Typed words” page) give the exact phrases to use.",
    "Voir les mots tapés →": "See the typed words →",
    # ---- mots tapés
    "Mots tapés": "Typed words",
    "Les mots que les Tunisiens tapent vraiment": "The words Tunisians really type",
    "Quand on commence à taper un mot, Google propose les expressions que les gens de Tunisie tapent le plus. Nous relevons ces propositions chaque semaine pour des centaines de débuts de mots, en français et en arabe, et nous gardons la date d’apparition et de disparition de chaque expression.": "When you start typing a word, Google suggests the phrases people in Tunisia type the most. We collect these suggestions every week for hundreds of word beginnings, in French and Arabic, and we keep the date each phrase appeared and disappeared.",
    "Nouvelles expressions cette semaine": "New phrases this week",
    "Jamais proposées par Google avant cette semaine (ou première semaine du site).": "Never suggested by Google before this week (or first week of the site).",
    "Premier relevé en cours.": "First reading in progress.",
    "Expressions qui ont disparu": "Phrases that disappeared",
    "Proposées avant, plus proposées au dernier relevé : l’intérêt est retombé.": "Suggested before, no longer suggested at the last reading: interest has faded.",
    # ---- historique
    "Historique": "History",
    "L’historique des tendances, semaine après semaine": "The history of trends, week after week",
    "Google ne garde que 7 jours ; ici, tout est gardé depuis la première lecture.": "Google keeps only 7 days; here, everything is kept since the first reading.",
    "Tendances par jour": "Trends by day",
    "Nombre de recherches entrées en forte hausse chaque jour (30 derniers jours).": "Number of searches that started rising sharply each day (last 30 days).",
    "Par semaine": "By week",
    "Par mois": "By month",
    # ---- mot
    "Mot": "Word",
    "dans les recherches en Tunisie": "in searches in Tunisia",
    "Les fois où ce mot est monté": "The times this word rose",
    "Chaque ligne = une poussée de recherches repérée par Google, avec le volume approximatif et la hausse.": "Each row = a surge of searches spotted by Google, with the approximate volume and the rise.",
    "début": "start",
    "Recherches liées": "Related searches",
    "Ce que les mêmes personnes ont aussi cherché, d’après Google.": "What the same people also searched for, according to Google.",
    "Catégorie et suite": "Category and next steps",
    "Catégorie :": "Category:",
    "Voir la courbe de ce mot sur Google Trends →": "See this word's curve on Google Trends →",
    # ---- à propos
    "Comment fonctionne le site ?": "How does the site work?",
    "Ce que le site fait, d’où viennent les chiffres, ce qu’ils veulent dire et ce qu’ils ne disent pas.": "What the site does, where the figures come from, what they mean and what they do not say.",
    "Ce que fait le site": "What the site does",
    "D’où viennent les chiffres": "Where the figures come from",
    "<b>Google Trends, Tunisie</b> : la liste des recherches en forte hausse (4 h, 24 h, 48 h et 7 jours), lue deux fois par jour, exactement comme la page publique <a href=https://trends.google.com/trending?geo=TN rel=noopener target=_blank>trends.google.com/trending?geo=TN</a>, et son flux RSS officiel en secours. <b>Suggestions de recherche Google</b> (Tunisie) : les expressions proposées quand on commence à taper, relevées chaque semaine.":
        "<b>Google Trends, Tunisia</b>: the list of fastest-rising searches (4 h, 24 h, 48 h and 7 days), read twice a day, exactly like the public page <a href=https://trends.google.com/trending?geo=TN rel=noopener target=_blank>trends.google.com/trending?geo=TN</a>, with its official RSS feed as a backup. <b>Google search suggestions</b> (Tunisia): the phrases suggested when you start typing, collected every week.",
    "Nous lisons ces pages avec un robot identifié, sans contourner aucune protection, et nous citons la source sur chaque page comme Google le demande : <b>Source des données : Google Trends</b>.": "We read these pages with an identified robot, without bypassing any protection, and we cite the source on every page as Google asks: <b>Data source: Google Trends</b>.",
    "Ce que les chiffres veulent dire (et ne disent pas)": "What the figures mean (and do not say)",
    "<b>Volume</b> : un ordre de grandeur donné par Google par paliers (200+, 1 000+, 5 000+…), jamais un nombre exact. On ne l’additionne pas entre mots.": "<b>Volume</b>: an order of magnitude given by Google in tiers (200+, 1,000+, 5,000+…), never an exact number. We do not add it up between words.",
    "<b>Progression</b> : la hausse en % calculée par Google sur la période (plafonnée à 1 000 %).": "<b>Growth</b>: the rise in % computed by Google over the period (capped at 1,000%).",
    "<b>Seulement les hausses</b> : Google Trends montre ce qui monte, pas le palmarès absolu (« facebook » ou « youtube » n’apparaissent jamais : trop stables).": "<b>Rises only</b>: Google Trends shows what is rising, not the absolute ranking (“facebook” or “youtube” never appear: too stable).",
    "<b>Pas de régions</b> : Google ne donne pas de tendances par gouvernorat pour la Tunisie.": "<b>No regions</b>: Google does not give trends by governorate for Tunisia.",
    "<b>Deux tendances se comparent</b> seulement sur la même période et la même date de lecture.": "<b>Two trends can be compared</b> only over the same period and the same reading date.",
    "<b>Catégories</b> : décidées par nos mots-clés (français, arabe, tunisien) puis par les catégories de Google ; un mot mal rangé peut nous être signalé (« Votre avis »).": "<b>Categories</b>: decided by our keywords (French, Arabic, Tunisian) then by Google's categories; a misfiled word can be reported to us (“Your feedback”).",
    "Données ouvertes": "Open data",
    "Nos relevés sont réutilisables librement avec la mention « Tendances de recherche en Tunisie (tendances.clicvia.com), d’après Google Trends » : <a href=../donnees/analyse.json>donnees/analyse.json</a> (l’analyse du jour) et <a href=../donnees/tendances.json>donnees/tendances.json</a> (toutes les tendances vues, datées et catégorisées). Ce sont nos relevés, pas une copie des services de Google.":
        "Our readings can be reused freely with the credit “Search trends in Tunisia (tendances.clicvia.com), based on Google Trends”: <a href=../donnees/analyse.json>donnees/analyse.json</a> (today's analysis) and <a href=../donnees/tendances.json>donnees/tendances.json</a> (every trend seen, dated and categorised). These are our readings, not a copy of Google's services.",
    "Qui est derrière ce site": "Who is behind this site",
    "Un site indépendant de la famille <a href=https://clicvia.com/ rel=noopener target=_blank>Clicvia</a> (services gratuits pour la Tunisie), sans lien avec Google. Il est entièrement automatique. Les marques citées dans les tendances appartiennent à leurs propriétaires.": "An independent site from the <a href=https://clicvia.com/ rel=noopener target=_blank>Clicvia</a> family (free services for Tunisia), unrelated to Google. It is fully automatic. Brands mentioned in the trends belong to their owners.",
    "Nous écrire (« Votre avis ») →": "Write to us (“Your feedback”) →",
}
