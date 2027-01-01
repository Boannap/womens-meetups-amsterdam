# Werkafspraken voor deze site (Women's Meetups in Amsterdam)

Boanna is niet technisch. Antwoord in het Nederlands, eenvoudig, stap voor stap. Gebruik nooit het lange streepje (—).

## Altijd standaard, zonder dat ze erom vraagt
- **Snel bouwen.** Gegevens die los van elkaar zijn tegelijk ophalen (Promise.all), niet één voor één. Trage externe diensten (Google, Stripe) een tijdslimiet geven, zodat de rest niet wacht. Wat vaak wordt bekeken alvast op de achtergrond laden of onthouden.
- **Laat zien dat iets bezig is.** Een knop die laadt krijgt een "even laden…"; een trager antwoord mag nooit een nieuwere klik overschrijven.
- **Mobiel eerst.** Niets mag opzij scrollen; check 360, 390 en 430 px breed. `scripts/site-check.mjs` draait na elke push.
- **Nooit dubbel.** Geen dubbele aanmeldingen, mails of meldingen bij twee keer klikken.
- **Oude gegevens blijven werken** als een formulier of quiz verandert.
- **Privacy:** geen cookies, geen eigen kopie van gegevens op het apparaat van bezoekers, geen pixel zonder toestemmingsbanner.
- **Eigen bezoeken van Boanna tellen nooit mee** in de statistieken.
- Elke wijziging: in de stijl van de site (wijnrood, roze, crème; Gluten, Caveat, DM Sans) en in NL en EN.

## Zelf meedenken en checken (afgesproken 29 dec 2026)
- **Eerst overal zoeken (afgesproken 30 dec 2026):** vindt Claude iets niet terug in deze chat (een taak, tekst of afspraak), dan meteen zelf zoeken in andere chats (conversation_search), in `git log` (ook commits van andere sessies), in het dashboard (`private.agent_items`, `public.experiments`, `private.community_ideas`) en in dit bestand. Pas als het nergens staat, aan Boanna vragen.
- **Wie is wie: altijd dubbel checken (afgesproken 31 dec 2026).** Nooit iemand koppelen of iets over haar zeggen op alleen een voornaam. Vóór je zegt "dit is dezelfde meid" of iets aan haar record toevoegt: vergelijk minstens twee dingen (telefoon laatste 9 cijfers, e-mail, Instagram, leeftijd, achternaam) tussen `public.signups`, `private.community_members`, `public.reviews` en de WhatsApp-chat. Let op: de meiden van de Dec launch (20 dec) kwamen als gast en staan NIET in signups. Klopt iets niet of is er maar één aanknopingspunt, dan zeggen "ik weet het niet zeker" en het verschil noemen, niet gokken. Er zijn twee Paula's: Paula van de Dec launch (+31 6 48313803, foto 51, review, in februari in Australië) en Paula Traeger (+49, @paulatraeger, 26, tafel 7 feb).
- Check bij elke flow zelf of hij van begin tot eind werkt en of er niets mist (bijv. komt een nieuwe deelnemer ook echt op de nieuwsbrieflijst? krijgt iedereen de mail die hij hoort te krijgen?). Zie je een gat, meld het meteen aan Boanna en stel de oplossing voor, wacht niet tot zij het ontdekt.
- Toon in mails en dashboard aan Boanna alleen velden die ook echt iets doen (bijv. "Nieuwsbrief: nee" alleen als de meid die keuze ook had). Geen velden die verwarren.

## Mails
- De mails aan deelnemers (bevestiging, week ervoor, 2 dagen ervoor, ochtend, review) horen bij de site en gaan altijd automatisch, in de taal van de deelnemer.
- Persoonlijke opvolgmails van de Mail-agent (aan meiden die zich aanmeldden, het formulier niet afmaakten of hun code niet gebruikten) gaan ook automatisch (afgesproken 28 dec 2026). Ze gaan mee met de dagelijkse ronde (`/api/cleanup`), elk maar één keer.
- Alle andere mails of berichten nooit versturen zonder toestemming van Boanna.
- **Versturen namens Women's Meetups (afgesproken 29 dec 2026):** Boanna wil graag dat Claude voor haar mailt, appt en post (WhatsApp zakelijk nummer, Facebook, Instagram, mail vanaf hello@ via de site). Claude zet de tekst klaar en verstuurt zodra Boanna in de chat "ja"/"doe" zegt, per bericht (één woord is genoeg). Nooit vanaf haar privé-Gmail (boannanp@gmail.com) en nooit vanaf haar privé WhatsApp-nummer; de Gmail-connector is privé, dus mails gaan via de site (Resend, hello@). Geplande agents zetten klaar, versturen niet zelf zonder haar ja. **Uitzondering, afgesproken 29 dec 2026:** de WhatsApp-groepsappjes van de Community-agent gaan *helemaal automatisch* (Boanna koos dit zelf), zie "WhatsApp automatisch versturen".

## Sunday Sips (afgesproken 29 dec 2026)
- Fotootje van Boanna onderaan de nieuwsbrief (afgesproken 30 dec 2026): altijd foto 33 van de launch (`public/mail/boanna-me.jpg`). Een still uit een video alleen als het fotootje naar die video linkt (`me.video`). Tekst ernaast neutraal: niet iedereen komt in dezelfde maand, dus "jullie aan tafel ontmoeten", niet "in januari".
- Elke nieuwsbrief vraagt de meiden zelf tips in te sturen (leuke plekjes, events die ze aanraden) via "Stuur je tip in" (mail naar hello@). Ingestuurde tips opslaan in private.community_ideas (kind 'tip', met voornaam als ze dat goed vond) en de leukste in de volgende Sunday Sips delen ("tip van <naam>").

## Amsterdam-tips zelf bedenken (afgesproken 30 dec 2026)
- Agents (Community en Mail) bedenken zelf, zonder dat Boanna erom vraagt, actuele tips voor appjes, Facebook en Sunday Sips. Altijd eerst opzoeken (WebSearch), niets verzinnen.
- Denk aan: feestdagen en seizoen (oud en nieuw, Valentijn, Koningsdag, Pride, Sinterklaas, kerst) gecombineerd met Amsterdam-plekjes ontdekken, nieuwe plekjes (cafés, restaurants, winkels), leuke bioscopen (bv. Eye, The Movies, Kriterion, Pathé Tuschinski, Rialto, LAB111) en films die draaien.
- Waar het kan één linkje naar iets voor vrouwen: een event, workshop of vrouwencommunity-ding. Geen concurrerende vriendinnen-clubs of matchingconcepten (zie Geen zelfpromotie).
- Haal ook info uit leuke Instagram-posts en lijstjes van Amsterdam-accounts (bv. @uitinams, @iamsterdam, @yourlittleblackbook, @amsterdamlightfestival); lees ze via Chrome (Instagram werkt niet met WebFetch). **Bron niet noemen (afgesproken 30 dec 2026):** combineer meerdere posts/lijstjes tot onze eigen tips, in eigen woorden en eigen selectie (bv. "5 nieuwe plekjes om met je tafelgenoten te ontdekken"). Nooit hun tekst of lijst letterlijk overnemen. De plekjes zelf mag je wel taggen met hun eigen @handle. Ideeën die Boanna stuurt staan in private.community_ideas.
- Last minute tips (bv. oud en nieuw): liefst dingen waar zeker nog plek is (gratis, zonder ticket); bij tickets zeggen "check of er nog plek is".

## Mails netjes kaderen (altijd)
- Links, @handles en websites in mails nooit halverwege laten afbreken: elk op een eigen regel, op één lijn (white-space:nowrap), zo nodig iets kleiner of de foto kleiner.
- Elke mailwijziging renderen en checken op 360, 390 en 430 px (scrollWidth = breedte), en Boanna een plaatje van het resultaat sturen.

## Tekst
- "Zes meiden aan één tafel" (aan tafel = 6 in totaal); "5x nieuwe vriendinnen" mag op het bonnetje.
- De naam is Women's Meetups in Amsterdam; "Table of Six" is alleen een slogan.

## Instagram-beelden
- Reels/stories 1080x1920: geen tekst in de bovenste ~250 px en onderste ~420 px, rechts ~120 px vrij, belangrijke tekst tussen y=300 en 1350, midden vrij (play-knop).
- TikTok-foto's (feed/carrousel): altijd 1080x1440 (3:4), want het TikTok-profielraster snijdt alles bij tot 3:4. Alle tekst ruim binnen de randen, logo onderaan. Geen bedragen noemen op TikTok.
- TikTok-captions: begint met "🇳🇱/🇬🇧 " + hook in HOOFDLETTERS, alleen Engels, altijd "Dutch & English tables", "🔗 Link in bio", 5 hashtags. Altijd kort, speels en jeugdig. Alles achter elkaar als één doorlopende tekst (geen losse regels/enters), bijv.: "🇳🇱/🇬🇧 Say less girls! Six women, one cosy café, matched on your vibe. No membership, no pressure, first coffee included ☕🔗 Link in bio", dan een lege regel en de hashtags.
- TikTok-praatstijl: snel, simpel, los en gezellig, zoals je een vriendin appt. Korte zin, emoji's mogen, geen verkooppraat. Voorbeeld van Boanna: "👋🏽🥹 Our first Meetup happened in December, be quick for Jan/Feb✨✨ 🔗 IN BIO".
- TikTok-opening (afgesproken 25 dec 2026): begin meteen met een call-to-action, bijv. "Join the women's community in Amsterdam! We match you at a table with new friends in the cutest cafés 🥹☕ Dutch & English tables, be quick for Jan/Feb!! 🔗 Link in bio". Uitroeptekens, energiek, geen vraag als opening.
- TikTok-lengte: TikTok toont onder de video maar ongeveer 65 tot 70 tekens (2 regels) vóór "… See more". De hele boodschap (join + we matchen je met nieuwe vriendinnen + waar) moet in die eerste ~65 tekens al compleet zijn, bijv. "✨ Join & get matched with new friends in Amsterdam's cutest cafés 🥹☕". De tekst is in totaal ~90 tot 140 tekens, dus net lang genoeg dat de hashtags niet al in het voorbeeld te zien zijn.
- Nooit slidenummers (1/4) op carrousels. Niet te veel wijnrood; afwisselen met crème en zachtroze.

## Foto's (afgesproken 29 dec 2026)
- Gebruik echte foto's van de launch (fotograaf Amber Mulder) in plaats van AI-beelden: site, posts, mails, Instagram. Bron op Boanna's Mac: Downloads/WMA Launch fotos/ ("WMA-Launch 20 dec warm versie 2" = alle bewerkte foto's, "Top selectie" = Boanna's favorieten).
- Liefst uit Top selectie, maar wissel af en kies bewust per post (sfeer, wie erop staat, niet steeds dezelfde meid). Geen foto's met de kerstboom (12, 13, 16), die zijn te kerstig.
- **Nooit meer AI-beelden (afgesproken 30 dec 2026):** overal alleen echte foto's (launch, Amber Mulder). Kom je ergens nog een AI-foto tegen (eventpagina's, site, mails, posts, dashboards van Eventbrite/Luma/Hipsy/Weeknights), meteen vervangen en weghalen.
- **Volgorde van foto's (afgesproken 30 dec 2026):** eerst altijd een groepsfoto met de gezichten van de meiden (of de proost-foto 21). Daarna afwisselen: sowieso een van de vragenkaartjes, de proost is leuk, eventueel een van Amsterdam zelf (uitzicht, tram), koffie/tafel. Altijd minstens één foto van lachende meiden erbij (bv. 44, 46, 52). Foto's zonder gezichten nooit als eerste. Altijd ongeveer 5 à 6 foto's als het kan (3 is te weinig). Boanna's favoriete mix (30 dec 2026): 52 (meiden aan tafel), 21 (proost), 60 (kaartje), 55 (tram/uitzicht), 2 (knuffel bij tram), 61.
- Eventpagina's nu: 10 jan = 21 (proost) eerst, dan kaartjes, dan 44 (lachend); 7 feb = 52, 60, 21, 55, 2, 61 (Eventbrite); 10 jan = 21, kaartjes, 44, 2, 55. Weeknights clubpagina: proost groot + 6 foto's. Luma en Hipsy hebben één foto: 10 jan = 21, 7 feb = 52.
- WhatsApp-groepsfoto's (31 dec 2026): Work & Network = 61, Housing = 30 (Amsterdamse straatbordjes), Coffee & Chats = 25, Offerings = 4 (knuffel), Dutch Practice = 55 (tram/uitzicht). Community en Host Team: `docs/design/community-foto.jpg` (foto 45, tafel voor het raam aan de gracht, met "women's meetups" roze + "in Amsterdam ♡" wit, gekozen 1 jan 2027). De oude AI-café-foto met logo nergens meer gebruiken.
- Op de site nu: hero/galerij sfeer-1 t/m 5 = foto 25, 44, 36, 2, 46; links-hero = 21; og7 = 61; fb/welkom = 21, fb/weekend = 55.

## Review-/quote-posts (vaste stijl, goedgekeurd 29 dec 2026, balk bovenin sinds 30 dec 2026)
- **Nieuw (30 dec 2026): het crème balkje staat BOVENIN** (top 110px, links/rechts 130px, compact: quote Caveat ~38px, vertaling 18px, naam 19px) en het logo klein onderaan in beeld. Gezicht valt onder het balkje. Het balkje is wit matglas (rgba(255,255,255,.55), definitief gekozen 30 dec 2026, backdrop-blur, dun wit randje, heel zachte schaduw) zodat het in de foto blendt en niet opgeplakt lijkt. Voorbeeld `docs/design/review-post-voorbeeld.jpg` (Enya); de regels hieronder over het balkje onderaan gelden niet meer.
Voorbeeld: `docs/design/review-post-voorbeeld.jpg`, script: `docs/design/review-post.py` (Playwright, fonts Gluten/Caveat via fontsource).
- 1080x1350 (4:5). Het Instagram-profielraster toont posts als 3:4 en snijdt links en rechts ~34 px af: alle tekst, het balkje en het logo blijven daarom minstens 70 px van de zijkanten. Echte foto van de meid full-bleed, gezicht vrij (foto zo schuiven dat het gezicht boven het balkje valt).
- Logo klein midden bovenin: "women's meetups" wit (Gluten) + "in Amsterdam" roze (Caveat), met zachte schaduw; geen extra merkje/label.
- Onderaan (bottom 80px, links/rechts 70px) een crème afgerond balkje: ♥♥♥♥♥ in roze (#E4677A), quote in Caveat wijnrood ~54px, Engelse vertaling klein cursief grijs, "<Naam>, <leeftijd> · Meetup <maand>" vet wijnrood.
- Subtiel wijnrood-roze laagje aan de onderkant dat aansluit op het balkje (rozer bij donkere kleding), bovenin een heel licht laagje voor het logo.
- Wie wie is op de launchfoto's staat in private.community_members.notes ("Foto launch: ...").
- **Nieuwe review binnen (afgesproken 30 dec 2026):** altijd meteen bij Boanna checken: is er een foto van haar (launchfoto's / notes), en wat doen we ermee (review-post Instagram, op de site, in de Sunday Sips, Facebook)? Mag ze met voornaam ("Op de website: Met voornaam"), stel dan meteen een review-post voor. Kies een kort stukje uit de quote (zonder "echt"), max 2 regels. Caption altijd kort en alleen Engels, zie "Caption bij review-posts" (Social-teksten). Voorbeeld: `docs/design/review-paula.jpg` (Paula, foto 51). Is er een foto, zet die dan ook vanzelf bij haar review op de site (`public/reviews/<naam>.jpg`, 400x400 rond het gezicht, en `reviews.photo` = '/reviews/<naam>.jpg'), zonder het te vragen.
- **Twee of meer foto's samen in één post (afgesproken 31 dec 2026):** zet de foto's zo dat de meiden NAAR elkaar kijken, niet van elkaar weg (wie naar rechts kijkt links, wie naar links kijkt rechts). Kijken ze allebei dezelfde kant op, spiegel dan de foto (niet de tekst) van één van hen bij het renderen, of kies een andere foto. Check dit altijd vóór het plaatsen. Voorbeeld: Paula + Caro op 31 dec stonden andersom (keken weg van elkaar).
- **Foto bij de review (30 dec 2026):** beide reviewformulieren vragen vrijblijvend om een foto van jezelf of je tafel, met een vinkje "mag bij mijn review en op de socials". De foto komt in `private.review_photos` en als bijlage in een mail "📸 Foto bij review van <naam>" naar hello@. Alleen gebruiken als ze het vinkje aanzette; anders is hij alleen voor Boanna.

## Telefoon-mockup (vast design, afgesproken 29 dec 2026)
Elke telefoon in een video, reel, post of carrousel (bijv. WhatsApp-community video) ziet er altijd precies zo uit, nooit een eigen variant. Voorbeeld: `docs/design/telefoon-mockup.png`.
- Zwarte iPhone-rand met ronde hoeken en een zwart eilandje (dynamic island) bovenin; scherm crème (#FBF7F1).
- Bovenaan gecentreerd "women's meetups ♥ community" in wijnrood (#5A0F14), Gluten, klein.
- Daaronder een foto over de hele breedte (meiden aan tafel in een knus café).
- Titel "Women's Meetups Amsterdam" in wijnrood, Gluten, groot, links uitgelijnd; daaronder grijs in DM Sans "Dutch & English · new friends in Amsterdam".
- Chatberichtjes als witte afgeronde kaartjes met zachte schaduw: naam vetgedrukt (DM Sans, donker), daaronder het bericht (DM Sans), één emoji aan het eind. Afwisselend NL en EN.
- Nieuwe berichtjes faden zacht in van onderen; achtergrond rond de telefoon is een wazige cafésfeer.

## Nieuw domein (altijd standaard doen)
Bij elke nieuwe website of elk nieuw domein, zonder dat Boanna erom hoeft te vragen:
1. **FortiGuard** (fortiguard.com/webfilter): elk adres apart laten (her)beoordelen, dus kaal en www, voor .nl en .com. Categorie meestal "Society and Lifestyles". Nieuwe domeinen staan daar eerst als "Newly Registered Domain" en worden dan op o.a. KPN "Extra Veilig" geblokkeerd.
2. **SSL Labs** (ssllabs.com/ssltest): check alle varianten. Liefst A+; RSA-certificaat (of RSA + ECDSA) zodat oudere telefoons geen foutmelding krijgen; HSTS ook op www.
3. **Google Search Console**: domein-eigendom (DNS), sitemap indienen, na een paar dagen de indexering checken. "Pagina met omleiding" voor http:// of www is normaal (dat zijn doorverwijzingen naar de echte pagina). "Gevonden, nog niet geïndexeerd" heeft tijd nodig; belangrijkste pagina's eventueel via URL-inspectie aanvragen.
4. Test op mobiele data (met "Extra Veilig" aan) of de site gewoon opent.

## Social-teksten (posts, captions, reels)
- Altijd eerst Nederlands, dan Engels, met daartussen precies deze lijn: `________________________` (24 underscores), met een lege regel erboven en eronder.
- De post begint altijd met 🇬🇧👇🏾 vóór de eerste Nederlandse zin (zodat Engelstaligen weten dat ze naar beneden moeten). Het Engelse deel onder de lijn krijgt géén vlag meer.
- Geef de tekst altijd in een codeblok, zodat Boanna hem in één keer kan kopiëren en de lijn niet wegvalt.
- Handjes/wijsvingers altijd met middel-donkere huidskleur (bijv. 👇🏾).
- Instagram: "🔗 Link in bio". LinkedIn (afgesproken 30 dec 2026): posts https://womensmeetupsinamsterdam.nl/nl/li-post (NL) en https://womensmeetupsinamsterdam.com/li-post (EN); website-knop en events op de bedrijfspagina /nl/li en /li. Ook deze openen meteen het formulier met de eerstvolgende datum en tellen als LinkedIn.
- Facebook (pagina): https://womensmeetupsinamsterdam.nl/nl/fb (NL) en https://womensmeetupsinamsterdam.com/fb (EN). Facebook-community-groep: https://womensmeetupsinamsterdam.nl/nl/fbgroep (NL) en https://womensmeetupsinamsterdam.com/fbgroep (EN). Nooit meer de kale homepage-link op Facebook: deze korte links openen meteen het formulier met de eerstvolgende niet-volle datum al gekozen, en tellen als Facebook in het dashboard.
- **Taal per bezoeker (30 dec 2026):** wie via de NL/EN-knop van .nl naar .com wisselt (of andersom) houdt hetzelfde bezoek-id en dezelfde A/B-variant, en telt mee in de taal waar ze eindigde. Agents die conversie per taal berekenen: per sid de laatste taal gebruiken, niet beide.
- **Kort en nieuwsgierig maken (afgesproken 30 dec 2026):** captions kort houden. De eerste regel moet zorgen dat ze verder willen lezen ("Lees Enya's hele review 👇🏾") en/of meteen een CTA geven ("Ready voor nieuwe vriendinnen? 🔗 Link in bio"); verder lezen is ook een CTA. Opbouw: 1) hook + CTA, 2) één korte alinea wat we doen, 3) de quote of het nieuwtje als afsluiter. Dan lijn, Engels in dezelfde opbouw, hashtags. Voorbeeld review-post (Enya, goedgekeurd):
  ```
  🇬🇧👇🏾 Lees Enya's hele review na onze allereerste tafel in december👇🏾💕 Ready voor nieuwe vriendinnen? 🔗 Link in bio

  Zes vrouwen, één knus café in Amsterdam, gematcht op persoonlijkheid via een korte quiz. Met een host en onze vragenkaartjes gaat het gesprek vanzelf, de meiden in december zaten twee uur later nog te kletsen ☕

  "Alle meiden waren een goede match met elkaar, waardoor er een goede sfeer ontstond!" - Enya (24) na onze allereerste tafel in december 💕
  ```
- **Caption bij review-posts: alleen Engels (afgesproken 30 dec 2026).** Zelfde korte opbouw (hook + CTA, één alinea, quote als afsluiter in het Engels), geen NL-deel, geen lijn, geen 🇬🇧. Dit vervangt het NL+EN-voorbeeld hierboven voor review-posts. Goedgekeurd voorbeeld (Enya):
  ```
  👇🏽👇🏽Read Enya's full story below 🔗 Ready for new friends? Link in bio

  Six women, one cosy café in Amsterdam, matched on personality through a short quiz. With a host and our conversation cards the chat flows naturally, the girls in December were still chatting two hours later ☕

  "All the girls were a great match, which created such a good vibe!" - Enya (24) after our very first table in December 💕

  #amsterdam #makingfriends #girlsinamsterdam #expatsinamsterdam #vriendinnen
  ```
- Posts moeten er ook goed uitzien als ze in een Facebook-/Instagram-verhaal worden gedeeld: daar worden veel emoji's puntjes. Dus geen emoji-cijfers (1️⃣) of vlaggen; gebruik gewone cijfers (1. 2. 3.) en hooguit een enkele hartje/koffie aan het eind van een zin, niet als opsommingsteken.


## Collab-mail aan cafés (vaste stijl, 30 dec 2026)
- Eerste mail aan een café/locatie altijd volgens `docs/mails/collab-mail-cafe.md` (voorbeeld Zoku): concept, links, "Waar we nu staan" (actuele cijfers, wijk per maand + teaser voor wat eraan komt), voorstel plaatsing/tijden, "Zo zou het eruit zien" (eerste koffietje van het huis = vaste deal), vaste samenwerkingszin, afsluiting. Boanna stuurt zelf vanaf hello@.
- **Na DM-contact (afgesproken 30 dec 2026):** gebruik `docs/mails/collab-mail-cafe-template.md` (Petit Lou). Alleen café, datum en tafeltijden aanpassen, cijfers checken.
- Wijken nu: januari Amsterdam-Oost, februari Amsterdam-West, maart een special event (nog geheim, warm maken).

## DM's aan partners/cafés
- **Kort houden (afgesproken 30 dec 2026):** een Instagram-DM heeft een maximum aantal tekens, dus nooit een lange DM. Alle details (deal, opsomming "Zo zou het eruit zien", host/7e stoel, ruimte tussen tafels) gaan in de mail; de DM kondigt die mail alleen aan. Goedgekeurd voorbeeld (Petit Lou, 30 dec 2026):
  ```
  Hee! Zoals beloofd kom ik bij jullie terug, en maandag ben ik even langs geweest 😉 De managers waren er toen niet, maar ik heb wel een vriendelijke dame gesproken, en ik vind de sfeer bij jullie heel fijn ✨

  We kregen ontzettend veel aanmeldingen, dus we hebben eerst een planning gemaakt voor alle tafels. Vandaar dat mijn reactie even op zich liet wachten.

  Ik laat de meiden graag kennismaken met Petit Lou, dus ik wil reserveren voor zondag 10 januari: twee tafels, met zes vrouwen per tafel.
  💌 Tafel 1: 10:45 tot ongeveer 12:45
  💌 Tafel 2: 12:15 tot ongeveer 14:15

  Ik zal de info nog even op een rijtje zetten in een mail naar:
  info@petitlouamsterdam.nl
  Hoor graag van jullie!

  Groetjes,
  Boanna | Founder & Host
  Women's Meetups in Amsterdam
  ```
- Toon: vriendelijk en niet bot (de koffie-deal nooit als eis brengen, liever "vragen we graag bij de samenwerkingen"); geen vraag waar ze snel "nee" op kunnen zeggen ("lukt dit?"), maar gewoon aankondigen wat je doet. Niet dubbelop (bv. "superleuke, vriendelijke").
Eindig een DM altijd met:

Groetjes,
Boanna | Founder & Host
Women's Meetups in Amsterdam

(Engels: Warm regards, / Love, gevolgd door dezelfde twee regels.)

In DM's zet je de datums onder elkaar, elk op een eigen regel met 💌 ervoor:
"our next tables are on:
💌 Sunday 10 January
💌 Sunday 7 February"
(Dit geldt voor DM's; voor posts blijft de story-veilige regel: emojis alleen aan het eind van een zin.)

Hashtags: maximaal 5 per post, alleen helemaal onderaan (na de Engelse tekst).

Zet op elke post (foto, carrousel, video) klein het Women's Meetups-logo: onderaan "women's meetups" in wit (Gluten), en "in Amsterdam" in roze (Caveat), zonder hartje (subtiel). Een rood hartje alleen als de foto rustig is.

## Testgegevens
- Alles wat "test" heet (naam of e-mail, ook tests van Boanna zelf: aanmeldingen, nieuwsbrief, quiz) altijd direct verwijderen, zonder het eerst te vragen.

## WhatsApp-community (opzet, afgesproken 18 dec 2026)
Eén community "Women's Meetups in Amsterdam", niet ingedeeld per persoonlijkheid (mix werkt beter; type alleen voor tafelindeling). Groepen (Engelse titels):
1. **📣 Announcements:** alleen Boanna post; nieuwe data, nieuwsbrief, bedankjes; 3 berichten per week: zondag ~19:15 (week van de tafels + bedankje), donderdag ~12:15 (Sunday Sips), vrijdag ~12:15 (weekendtips). Sinds 29 dec 2026 gaan deze berichten, de poll en de Facebook-versie vanzelf (zie "WhatsApp automatisch versturen").
2. **☕ Coffee & Chats:** algemene chat, meiden spreken zelf af en delen tips.
3. **🏡 Housing:** kamers en huizen, aanbod en zoektocht.
4. **🛍️ Offerings:** spullen verkopen/weggeven, diensten aanbieden.
5. **💼 Work & Network:** vacatures, carrière, meedenken.
6. **Later: groepen per interesse** (hardlopen, wijn, boekenclub, uitgaan) als er vraag naar is.
7. **🤝 Host Team:** Boanna en helpers, niet zichtbaar voor de meiden.
- **In Announcements kunnen de meiden NIET reageren** (alleen Boanna post). Een emoji-reactie (zoals een hartje) kan wel en is leuk: "laat een hartje achter" mag. Maar nooit "reageer hieronder" of "deel het hier" (tekst) vragen; stuur ze voor reacties naar ☕ Coffee & Chats (of een poll). In Coffee & Chats, Housing, Offerings, Work & Network, Dutch practice en de Facebook-community juist wel om reacties vragen.
- **Raadvragen in Dutch Practice (afgesproken 30 dec 2026):** bij een raadvraag (bv. "typisch Nederlands" op woensdag: wat betekent deze uitdrukking?) staat het antwoord NOOIT in hetzelfde bericht. Het antwoord komt als apart appje later die dag (rond 19:00, vóór 21:00) of de volgende ochtend, met titel "Dutch practice: antwoord <datum>" en een eigen plan_at.
- **Toon van de appjes (altijd):** meisjesachtig en gezellig, zoals je je vriendinnen appt ("lieve meiden", "girls", "ladies", "beautiful women", ✨🥂💕). **Nooit "lieverds" of "lieverd"** (Boanna vindt dat een naar woord). Brengen als leuk nieuwtje of uitnodiging, niet als hulpvraag ("kleine vraag", "help je ons?", "zou je willen"). Kort en luchtig.
  Opbouw die Boanna top vindt (goedgekeurd 24 dec 2026): eerst een warme wens of het gezellige nieuws centraal ("een mega fijne kerst gewenst vanuit Women's Meetups in Amsterdam! 🎄"), dan iets knus en persoonlijks ("geniet van lekker eten, warme chocomel en alle knusse momenten met je liefsten ✨"), dan pas het verzoekje terloops met "Psst, ... trouwens ..." en de link, en wat het oplevert in vriendinnen-taal ("met één klikje op volgen bereiken we nog veel meer nieuwe vriendinnen 💕"). Afsluiten met "Liefs en tot snel aan tafel," en daaronder "Boanna 💛". EN: "Lovely ladies, ...", "Psst, ...", "Love, and see you at the table soon,".
- **Appjes altijd NL + EN (afgesproken 27 dec 2026):** elk appje aan de meiden (groepen én privé, ook welkomst- en matchberichten) in één bericht: 🇬🇧👇🏾 + Nederlands, dan de lijn (24 underscores), dan Engels. Alleen als iemand zelf in één taal schrijft (zoals een persoonlijk antwoord), mag de reactie in haar taal. Persoonlijke appjes beginnen met "Hee girl!" / "Hey girl!" (niet "Hoi lieverd").
- **Reageren op iemand in een groep (afgesproken 29 dec 2026):** schreef ze in het Engels, dan alleen Engels terug (geen NL-deel, geen 🇬🇧👇🏾). Schreef ze in het Nederlands, dan NL + EN-vertaling eronder voor de Engelstalige meiden. Eigen groepsberichten (Announcements, gespreksstarters) blijven altijd NL + EN.
- **Eerst lezen, dan posten (afgesproken 29 dec 2026):** vóór een groepsbericht eerst kijken wat er net in die groep gezegd is. Heeft iemand zich voorgesteld of iets gedeeld waar nog niemand op reageerde, dan daar eerst lief op ingaan (met haar naam, "welkom!", iets uit haar bericht noemen) of het eigen bericht even uitstellen. Nooit er meteen een bericht overheen sturen, dan lijkt het alsof Boanna haar negeert.
- **Woorden die Boanna niet wil:** "lieverd(s)" en "echt" (klinkt stom). Gewoon weglaten of "goed", "super" gebruiken. Ook nooit "you'll fit right in" / "je past er helemaal bij" (afgesproken 30 dec 2026): klinkt alsof ze er anders niet bij zou passen. Zeg liever iets liefs als "Ik weet zeker dat je hier goede connecties gaat vinden!" / "I'm sure you'll find lovely connections here!".
- **"Ik ben zo benieuwd" (afgesproken 1 jan 2027):** liever "Ik ben mega benieuwd" / "I'm super curious", klinkt leuker.
- **Aanhef persoonlijk appje:** liefst met haar voornaam ("Hee Babeth!" / "Hey Adelina!"), dat is persoonlijker. Vrouwen van 30+ (leeftijd in signups): nooit "girl", iets rustiger en minder speels (minder emoji's).
- **Geboekte meiden:** heeft ze al een tafel, dan in persoonlijke antwoorden géén website-link (overbodig), wel Instagram + Facebook-community "voor updates en foto's van de andere tafels". Nooit aantallen of leeftijden van anderen noemen. Goedgekeurd voorbeeld (Babeth, 29 dec 2026, 30+, vroeg naar leeftijden):
  ```
  Hee Babeth! Dankjewel, wat leuk om te horen 💕

  Ja hoor, er doen ook vrouwen van in de 30 mee. Ik match de tafels zelf en let er goed op dat je bij vrouwen zit die bij jouw leeftijd en vibe passen, dus dat komt helemaal goed.

  Op Instagram en in onze Facebook-community deel ik updates en foto's van de andere tafels, leuk om alvast even te kijken:
  https://instagram.com/womensmeetupsinamsterdam
  https://www.facebook.com/groups/womensmeetupsamsterdam

  Liefs en tot snel aan tafel,
  Boanna 💛
  ```
- **Spelling (altijd):** tikfouten van Boanna in teksten die ze aanlevert altijd stil verbeteren.
- **Appjes netjes opbouwen (altijd):** lege regel tussen elk blokje (aanhef, nieuws, tafels, vraag, link, afsluiting); de groet ("Fijne feestdagen!") en "Boanna 💛" elk apart onderaan, nooit alles achter elkaar.
- **Stand van de tafels (aangescherpt 30 dec 2026): NOOIT aan meiden of buitenstaanders laten weten hoeveel tafels er op een datum zijn of hoeveel aanmeldingen er al zijn.** Dat is alleen voor Boanna en de indeling achter de schermen. Geldt overal: appjes, posts, nieuwsbrief, site, DM's, eventpagina's. Wel mag: "laatste plekken" / "de laatste plekjes gaan snel" / "bijna vol" / "nu te boeken", maar zonder aantallen. (Alleen in collab-mails aan cafés mogen de zakelijke cijfers zoals "zo'n 30 boekingen" en "4 tafels".)
- **Meiden betrekken (altijd):** elk Announcements-bericht bevat één meedenk-moment (met de oproep om het in Coffee & Chats te delen): vragen voor de vragenkaartjes insturen, vraag van de week beantwoorden, mooiste herinneringen delen (van een meetup of uit Amsterdam), café-tips, foto/quote van hun tafel. Afwisselen. Plus bij elk bericht een poll-idee voor Boanna (Boanna vindt polls top).
Daarnaast per tafel een groepje van zes, een paar dagen voor de meetup.
- **Facebook-community levend houden:** bij elk Announcements-bericht ook een Facebook-versie (iets uitgebreider, eindigt met een open vraag, foto-suggestie, geen hashtags).
- **Op de nieuwsbriefdag** (meestal donderdag) delen de community-berichten de tips, vraag van de week en lopende kortingen/collabs uit de nieuwsbrief.
- **Geen zelfpromotie (afgesproken 25 dec 2026, aangescherpt 30 dec 2026):** in de community en de Facebook-groep geen reclame voor andere clubs, groepen of bedrijfjes. Reclame in een WhatsApp-groep handelt de Community-agent ZELF en meteen af, de meiden moeten het liefst nooit lezen: 1) bericht **voor iedereen** verwijderen (nooit alleen voor mij), ook 's nachts; 2) lief berichtje in de groep dat eigen promotie niet de bedoeling is (als Reply op de meid die het meldde, met een bedankje en haar naam; afzender niet bij naam noemen); 3) afzender privé een kort, vriendelijk appje; 4) afzender meteen uit de community halen; 5) op `private.moderation_list` met status 'verwijderd' + info-item in het dashboard. Blokkeren doet Boanna zelf. Moderatielijst: `private.moderation_list` (naam, nummer, community, reden, status 'let op'/'verwijderd'/'opgeheven'). Een aanmelding van iemand op die lijst geeft automatisch een "Let op" in het dashboard (niets wordt automatisch geweigerd).
- **Nieuwe aanvragen voor de community (afgesproken 25 dec 2026):** eerst het vaste welkomstbericht (NL + EN) sturen met de vraag om voornaam en hoe je ons vond; pas goedkeuren na een passend antwoord. Verdacht (geen naam, zakelijk account, alleen "Hi", geen antwoord): blokkeren en verzoek afwijzen. Nooit zelf proberen te achterhalen wie er achter een nummer zit. Alleen voornaam en hoe ze ons vond zijn nodig; iets over jezelf of wat voor vriendinnen je zoekt is vrijblijvend. Niet vragen naar een tafel. Antwoorden die Boanna in de chat plakt, sla je op in `private.community_members` (first_name, phone, lives, found_us, about, looking_for, table_wish, notes); gebruik ze om vrije plekken aan tafels te matchen. Alleen voor Boanna, nooit delen.
- **Vast welkomstbericht voor aanvragen (goedgekeurd 27 dec 2026, licht gehouden voor stille/introverte meiden), altijd precies zo:**
  ```
  🇬🇧👇🏾 Hee girl! Superleuk dat je bij de Women's Meetups community wilt 💕

  Mag ik even je voornaam weten en hoe je ons hebt gevonden? Dan laat ik je er meteen in ✨

  Vind je het leuk, vertel dan ook iets over jezelf of wat voor vriendinnen je zoekt. Dat hoeft natuurlijk niet, je mag ook gewoon lekker meelezen en genieten 🥰

  Liefs,
  Boanna 💛

  ________________________

  Hey girl! So lovely that you want to join the Women's Meetups community 💕

  Could you tell me your first name and how you found us? Then I'll let you right in ✨

  If you like, share a little about yourself or what kind of friends you're looking for. No pressure at all, you're also very welcome to just read along and enjoy 🥰

  Love,
  Boanna 💛
  ```
- **Welkomstbericht voor meiden die al zijn toegelaten (goedgekeurd 28 dec 2026), altijd zo:**
  ```
  🇬🇧👇🏾 Hee girl! Welkom in de Women's Meetups community, superleuk dat je erbij bent 💕

  Zo werkt het: je doet een korte quiz over je vibe, en dan match ik je met vijf andere vrouwen die bij je passen. Samen zit je aan één tafel in een knus café in Amsterdam, met een host en vragenkaartjes, zodat het gesprek vanzelf gaat ☕ In de community kun je daarnaast lekker kletsen, tips delen en zelf afspreken.

  Ik ben zo benieuwd wie je bent! Vertel je me iets over jezelf? Bijvoorbeeld:

  1. Je voornaam en hoe je ons hebt gevonden
  2. Drie woorden die bij je passen, of iets wat je graag doet
  3. Wat voor vriendinnen je hoopt te ontmoeten

  Het hoeft natuurlijk niet, je mag ook gewoon lekker meelezen en genieten 🥰

  Kijk hier gerust even rond:
  https://womensmeetupsinamsterdam.nl
  https://instagram.com/womensmeetupsinamsterdam

  Liefs en tot snel,
  Boanna 💛

  ________________________

  Hey girl! Welcome to the Women's Meetups community, so lovely to have you here 💕

  Here's how it works: you do a short quiz about your vibe, and I match you with five other women who fit you. Then you meet at one table in a cosy café in Amsterdam, with a host and conversation cards, so the chat flows naturally ☕ In the community you can also chat, share tips and make your own plans.

  I'm so curious who you are! Would you tell me a little about yourself? For example:

  1. Your first name and how you found us
  2. Three words that describe you, or something you love doing
  3. What kind of friends you're hoping to meet

  No pressure at all, you're also very welcome to just read along and enjoy 🥰

  Have a peek here:
  https://womensmeetupsinamsterdam.com
  https://instagram.com/womensmeetupsinamsterdam

  Love, and see you soon,
  Boanna 💛
  ```
- **Eerst checken of ze al een tafel heeft (afgesproken 29 dec 2026):** vóór elk welkomst- of kennismakingsappje het nummer (laatste 9 cijfers) en de naam vergelijken met `public.signups` (paid). Heeft ze al een tafel geboekt, dan heeft ze de quiz al ingevuld: dan géén vragen over haarzelf en geen datum noemen, maar het welkomstbericht voor geboekte meiden (goedgekeurd 29 dec 2026), alleen in haar taal (taal uit signups): "Hee girl! Welkom ... 💕", "Even kort wat je waar vindt:" met de groepen puntsgewijs (📣 Announcements: nieuwe tafels en leuke nieuwtjes / ☕ Coffee & Chats: kletsen, tips delen en samen afspreken / 🏡 Housing: kamers zoeken of aanbieden / 🛍️ Offerings: spullen weggeven, verkopen of je dienst aanbieden / 💼 Work & Network: vacatures en carrièretips / 🇳🇱 Dutch Practice: oefen je Nederlands zonder druk), "Stel je gerust even voor in Coffee & Chats, of lees lekker mee en geniet 🥰", "Ik kijk er zo naar uit om je aan tafel te ontmoeten ✨", "Liefs," + "Boanna 💛". Haar quiz-antwoorden staan al in signups.
- **Leden privé appen mag wel (afgesproken 27 dec 2026):** het werkt goed (leuke, uitgebreide antwoorden). Houd het licht en vrijblijvend ("hoeft natuurlijk niet"), want stille/introverte meiden mogen ook gewoon meelezen. Antwoorden altijd opslaan in `private.community_members`. Elke persoonlijke reactie aan een lid bevat altijd de websitelink (https://womensmeetupsinamsterdam.nl bij NL, .com bij EN) en Instagram (https://instagram.com/womensmeetupsinamsterdam), elk op een eigen regel, met een korte uitleg wat we doen met de tafels.
- **Stijl persoonlijke reactie op antwoorden (goedgekeurd 28 dec 2026):** in haar taal, opbouw:
  1. "Hey girl! / Hee girl!" + bedankje met haar naam 💕
  2. Haar hobby's/interesses letterlijk benoemen en zeggen dat je haar matcht met meiden die dezelfde dingen leuk vinden (plus haar speciale wens, bv. taal) ✨
  3. Subtiel uitleggen hoe het werkt, in één zin: korte quiz over je vibe, ik match je met vijf andere vrouwen die bij je passen, samen aan één tafel in een knus café in Amsterdam 🥰 (geen verkooppraat)
  4. "Have a peek here:" + website (.com/.nl) en Instagram, elk op eigen regel
  5. Iets persoonlijks over haar situatie (rooster, verhuizen, skiën), geen druk
  6. "Love, and see you at the table soon," / "Liefs en tot snel aan tafel," + "Boanna 💛"
- **Ideeën van Boanna:** alles wat ze in de chat gooit voor de community (tips, nieuwtjes, kortingen, foto's) direct opslaan in `private.community_ideas` (kind, text). De geplande berichten verwerken die en zetten `used_at`.
Elke groepsomschrijving: NL-tekst + "Meer info en aanmelden: https://womensmeetupsinamsterdam.nl 💛", lijn, EN-tekst + "More info and sign-up: https://womensmeetupsinamsterdam.com 💛", dan Facebook community, Instagram en "Connect with the founder" (instagram.com/boannap).
- **Zakelijk WhatsApp-nummer (vanaf 28 dec 2026): +31 6 83 63 72 21** (WhatsApp Business, `WHATSAPP_BUSINESS` in lib/site.ts). Alle community- en ledenappjes gaan voortaan vanaf dit nummer, niet meer vanaf Boanna's privénummer.
- **WhatsApp Business-lijsten (alleen zichtbaar voor Boanna):** "Tafel <datum>" per meetup (betaalde aanmeldingen), "Nieuw", "Wil later", "Verdacht", "Dec launch" en "🤝 Partners" (de meiden van de eerste meetup op 20 dec 2026: Paula, Enya, Caro en Widad; Widad zit niet in de community). Amber Mulder was fotograaf bij de launch (geen deelnemer, niet in een tafellijst). **🤝 Partners (afgesproken 31 dec 2026):** zakelijke connecties zoals platforms, cafés en collab-partners (bv. de contactpersoon van Weeknights). Die krijgen nooit ledenappjes (geen welkomst- of aanvraagbericht, geen quizvragen); twijfel je of iemand partner is, dan info-item voor Boanna. In het dashboard noem je ze "Contact <platform>", niet bij voornaam. Een chat kan pas in een lijst als er een chat met het zakelijke nummer is. De Community-agent werkt de lijsten ma + do bij.
- Invite-link community: https://chat.whatsapp.com/I1XQBnyLXjt6QEUGwdTQez (staat als WHATSAPP in lib/site.ts). Delen via https://womensmeetupsinamsterdam.com/community (.nl/community voor NL).

## Reageren in groepen van anderen (stijl goedgekeurd 31 dec 2026)
Vraagt iemand in een groep van een ander (bv. RA*W Talent) waar ze events/mensen kan vinden: antwoord op HAAR vraag, niet als reclame. Opbouw (Engels als zij Engels schrijft):
1. "Hi <naam>! Love to hear that ✨" + "I recently started organising Women's Meetups in Amsterdam, lovely to join!" en wat het is, toegespitst op wat zij zoekt (bij netwerken: "matched by personality, based on interest and network opportunities! Always in beautiful cafes in the city, with a host that opens every table:" + link .com).
2. "There are some last seats at the coming tables on <datum> & <datum>! You can always text me for more info 🤗 (both NL/ENG tables)". Geen aantallen.
3. Apart bericht met de passende community-groep (bv. Work & Network invite-link): "We also have a WhatsApp community with a Work & Network group, where girls share events, vacancies and career tips btw! <link> Maybe nice for some other women in this group!"
4. "Happy new year everyone! 🥂" (of passende groet) + "Boanna".

## Embed voor andere sites
- Ticket-widget: <div class="wma-tickets" data-lang="nl" data-src="naam"></div> + <script src="https://womensmeetupsinamsterdam.nl/embed.js" async></script>. Pagina /embed en /nl/embed, ?src= komt als utm_campaign (utm_source=embed) binnen, ?date= kiest de datum in het formulier.

## Agents (team, afgesproken 24 dec 2026)
Elke nieuwe taak die Boanna geeft, deel je altijd in bij de juiste agent. Is het iets dat terugkomt, dan wordt het een onderdeel van die agent: zet het in de opdracht van zijn geplande taak, voeg het toe aan `private.agents.subs` (uitklapbare onderdelen in het dashboard, tabblad Agents) en geef de geplande taak de naam "<emoji> <Agent> · <wat> (<wanneer>)". Geen losse taken zonder agent. Wat de agent klaarzet, komt in `private.agent_items` met de juiste `agent` en `platform`.
- **Agents doen alles vanzelf (afgesproken 28 dec 2026).** Geen extra werk voor Boanna: zet niets als opdracht in het dashboard wat een agent zelf kan doen. Opvolgmails gaan automatisch; Facebook/LinkedIn-posts plaatst de Social media-agent zelf.
- **Teksten om te plakken (WhatsApp, Instagram, TikTok, Facebook-community) zijn géén opdracht.** Boanna vraagt ze op wanneer ze ze wil. Agents zetten ze niet meer als taak (status 'klaar') in het dashboard. Bewaar ze hooguit als stijlvoorbeeld met status `voorbeeld` (onzichtbaar in het dashboard), zodat de stijl en vorm vastliggen en agents ze later zelf kunnen plaatsen. Stijl en vorm staan in dit bestand (Social-teksten, WhatsApp-community, Instagram-beelden).
- In het dashboard alleen wat echt Boanna's beslissing is (grotere ideeën, iets dat een agent niet zelf kan of mag).
- 📱 **Social media** (`social`): posts voor Facebook, LinkedIn, Instagram en TikTok, elk in eigen stijl; Facebook/LinkedIn plaatsen na goedkeuring; reacties beantwoorden.
- 💌 **Mail** (`mail`): deelnemersmails, Sunday Sips, persoonlijke opvolging (gaat automatisch, geen klik nodig), later de inbox van hello@.
- 🫶 **Community** (`whatsapp`): alle WhatsApp-groepen (Announcements, Coffee & Chats, Housing, Offerings, Work & Network, Dutch practice) en de Facebook-community.
- 🪑 **Tafels** (`tafels`): aanmeldingen van site, Eventbrite, Luma, Weeknights en Hipsy tellen, bijna-vol-waarschuwing, Luma-feedbackmail automatisch inplannen. Tickets op de platforms blijven open tot een datum echt vol is (afgesproken 31 dec 2026); geen advies meer om ze eerder te sluiten. Is een datum vol (afgesproken 1 jan 2027): site `soldOut: true` én `waitlistClosed: true` in lib/events.json (Boanna wil GEEN wachtlijst, 1 jan 2027), Eventbrite status 'Sold Out', Luma registratie 'Closed', Hipsy ticketstatus 'Uitverkocht'. Weeknights heeft geen uitverkocht-knop: Boanna vragen wat ze wil.
- 📈 **Cijfers** (`cijfers`): weekoverzicht op maandag.
- 🤝 **Collabs** (`collabs`): acties die aflopen, bedankjes en DM's aan partners.
- 🎯 **Conversie** (`conversie`): trechter, bronnen, mails, zelf A/B-tests op de hero-teksten (`public.experiments`), grotere ideeën na Boanna's ja.
  - A/B/C kan: vul `c_nl`/`c_en` in (zonder C is het 50/50 A/B, met C 1/3 elk; `winner` mag A, B of C). Taaltest kan: `lang` = 'nl' of 'en' (alleen die taal krijgt een variant en logt een `exp`-event, de andere taal ziet de gewone tekst). Lopende tests nooit van slotnaam veranderen.
  - Plan (30 dec 2026): zodra de NL-test `hero_sub` (probleem/gevoel/oplossing) een winnaar heeft, die winnende tekst vertalen en als nieuwe EN-test starten (eigen slot, lang='en', A = huidige EN-tekst). De lopende NL-test niet aanpassen.
  - **Partners en widget (31 dec 2026):** per partner (bv. Get Around Amsterdam, utm_campaign van de embed) apart tellen: `/embed`-views van de widget zijn geen echte sitebezoeken. Trechter: widget gezien, klik naar de site, formulier gestart, lead (e-mail), betaald. Haakt het af, dan een idee klaarzetten (widget aantrekkelijker, partner vragen om een update met de nieuwe data). Get Around Amsterdam 18-21 dec: 6 widget-views, 1 klik, 3 sitebezoeken, 2 formulier gestart, 1 lead, 0 boekingen. Get Around Amsterdam heeft geen socials: niet voorstellen om daar iets te delen; de widget in hun artikel toont de nieuwe data vanzelf.
  - Beslissen per variant met dezelfde regels: min. 150 bezoekers per variant, min. 7 dagen, winnaar minstens 20% relatief beter dan A met p < 0.1 (twee-proportietoets). Uitslag per slot staat in `dashboard_stats` onder `experiments`. Elke start, check en beslissing loggen in `private.experiment_log`.
- 🎨 **Portfolio**: Boanna's eigen portfolio, boekhouding en Complimentenmakers. Hoort niet bij Women's Meetups en niet in dit dashboard.
Overzichtjes (info) van Cijfers en Conversie gaan niet in het dashboard maar in de weekmail aan Boanna (maandag), agents zetten ze met status 'mail'.
Past een taak bij geen enkele agent, stel dan een nieuwe agent voor (of de beste bestaande) en vraag het kort.


## WhatsApp automatisch versturen (sinds 29 dec 2026)
- Op Boanna's Mac draait **wacli** (gekoppeld aan het Business-nummer) en een launchd-taakje `nl.womensmeetups.whatsapp` dat elke 15 min `~/bin/wma-wa.js` draait (JXA). Dat haalt via `public.wa_due(token)` op wat klaarstaat, verstuurt met `wacli send text --to <jid>` en meldt terug met `public.wa_done`. Token-hash staat in `private.wa_sender`; `last_seen_at` laat zien of de Mac actief is, `last_info` de groepslijst.
- Wat verstuurd wordt: `private.agent_items` met agent='whatsapp', platform='whatsapp', status='klaar', `wa_group` gevuld en `plan_at` tussen nu en 7 dagen geleden. Max 3 per run, 3 pogingen, daarna status 'fout' met `wa_error`.
- Een insert-trigger (`private.wa_autoplan`) vult `wa_group` en `plan_at` zelf op basis van de titel via `private.wa_group_map`: "Dutch practice…" 10:00, "Announcements…" 11:00, "Groep: ☕ Coffee/🏡 Housing/🛍️ Offerings/💼 Work…" 12:00. Is het tijdstip al voorbij (zondagavond-appje), dan over 10 min. Titels die met "Vast" beginnen gaan nooit automatisch. Agents hoeven dus alleen de juiste titel te gebruiken.
- **Polls** gaan ook automatisch: titel begint met "Poll", body = regel `POLL`, dan de vraag, dan elke optie op een eigen regel ("NL / EN"). Naar Announcements, 5 min na het bericht (`wacli send poll`).
- **Facebook-groep én Facebook-pagina** gaan ook automatisch, elk met een eigen passende tekst: groep = intern en gezellig voor leden, open vraag, geen hashtags (titel "Facebook-community…"); pagina = openbare uitnodiging voor nieuwe meiden met wat we doen, eerstvolgende datum, aanmeldlink en max 5 hashtags (titel "Facebook-pagina…", andere foto). Items van agent 'whatsapp' met platform 'facebook' krijgen bij insert status 'goedgekeurd' en de juiste target_url; de Social media-agent op de Mac (dagelijks 17:37) plaatst ze. Heeft de Social-agent die dag al een eigen paginapost, dan geen extra pagina-versie.
- Omdat alles vanzelf gaat: geen invulplekken ([highlight]) in teksten, niets verzinnen.
- **Nachtrust (afgesproken 29 dec 2026):** nooit WhatsApp-berichten (groep of privé), mails aan meiden of posts versturen tussen 21:00 en 09:00 (Amsterdam). Ook niet als Boanna laat op de avond "ja" zegt: dan inplannen voor de volgende ochtend (rond 10:00) en dat zo zeggen. `public.wa_due` geeft tussen 21:00 en 09:00 niets terug, dus de Mac-verstuurder wacht vanzelf tot 09:00.
- **Privé-antwoorden gaan vanzelf (afgesproken 29 dec 2026):** de Community-agent (Mac, dagelijks 11:23 en 16:23) beantwoordt nieuwe privéberichten van leden zelf vanaf het zakelijke nummer, in de stijl hierboven. Twijfel (klacht, geld, terugbetaling, ruzie, verdacht, iets wat alleen Boanna weet): niet antwoorden maar als info-item in het dashboard zetten.
- **Ongelezen laten voor Boanna (afgesproken 31 dec 2026):** heeft een agent (Community-agent via WhatsApp Web, of iets via wacli) op een chat geantwoord of een welkomstbericht gestuurd, dan die chat daarna ALTIJD weer op ongelezen zetten, zodat Boanna het eerste bericht van de meid en ons antwoord zelf nog kan nalezen. WhatsApp Web: rechtsklik op de chat in de chatlijst (of het pijltje bij de chat) en "Mark as unread" / "Markeren als ongelezen"; check dat het groene bolletje er staat. wacli: `wacli chats mark-unread --chat <jid>`. Geldt voor privéchats, voor groepen waar we op een meid reageerden, én (afgesproken 31 dec 2026) voor elk bericht dat automatisch namens Boanna in een groep wordt gepost (Announcements, Coffee & Chats, Housing, Offerings, Work & Network, Dutch practice, polls): `~/bin/wma-wa.js` zet na elk verstuurd bericht de groep zelf op ongelezen (`wacli chats mark-unread`), zodat Boanna het nog even kan teruglezen. Nooit een chat als gelezen markeren die Boanna nog niet zelf zag.
- **Nooit een meid onbeantwoord laten (afgesproken 30 dec 2026):** elk bericht van een meid krijgt een reactie, ook een afsluiter als "Tot snel!!" of een voorstelbericht in een groep. Altijd een hartje-reactie (❤️, de emoji-reactie op haar bericht) plus een kort, warm antwoordje in haar taal (bij een afsluiter is één zin + "Liefs," / "Boanna 💛" genoeg). Alleen tussen 09:00 en 21:00.
- **Niet te snel, laat het flowen (afgesproken 30 dec 2026):** nooit meteen reageren als een robot. Altijd een hartje, maar hebben andere meiden in een groep al met tekst gereageerd en loopt het gesprek, dan geen tekstantwoord van ons: laat het lekker flowen. Privéchats en groepsberichten waar nog niemand op reageerde krijgen wel een antwoord (met de natuurlijke vertraging).
- **Labelen (afgesproken 30 dec 2026):** Boanna vindt de WhatsApp Business-lijsten mega fijn. Label elke chat zodra er iets nuttigs te labelen is (Tafel <datum>, Nieuw, Wil later, Verdacht, Dec launch, 🤝 Partners), bij elke ronde die WhatsApp opent, niet alleen ma + do.
- Dashboard, tabblad Agents: blok "📲 Gaat vanzelf in WhatsApp" (tekst aanpassen of "Niet versturen") en status van de Mac-verstuurder.
