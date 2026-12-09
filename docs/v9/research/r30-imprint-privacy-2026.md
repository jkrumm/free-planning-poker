# r30: Impressum and a privacy page without a banner (German law, 2026)

Research run 01a25c19-722e-7034-860d-81ac833478a2, 2026-12-09 (agw research, deep). Question: German law, December 2026: what exactly must the Impressum (§5 DDG, formerly §5 TMG; §18 MStV) of a free, non-commercial, open-source web tool run by a private individual in Germany contain, given it has a voluntary PayPal donation link? Is it "geschäftsmäßig"? Is a ladungsfähige Anschrift required, is a c/o address or a paid Impressum service address (e.g. Impressum-Service providers) legally sufficient, is a P.O. box sufficient, is a contact form instead of an email enough (EuGH C-298/07, newer case law)? Is a phone number needed? Second: GDPR + TDDDG §25: can such a site run without any cookie/consent banner if it uses no cookies, uses Umami's cookieless analytics script, stores UI preferences and an anonymous random device id in localStorage, has server logs on a VPS and Cloudflare hosting? What must the privacy policy (Art. 13 GDPR) contain; what wording to avoid (e.g. claiming "fully GDPR compliant"); the strict reading by BfDI/DSK on §25 TDDDG for localStorage and fingerprinting-free analytics; Abmahnung risk. Give a minimal, sufficient Impressum template and a checklist for the privacy page, citing statutes, court decisions and authority guidance.

## Bottom line
- **Impressum: yes.** At minimum the short Impressum of § 18 Abs. 1 MStV (name and address, no Postfach) applies to any public site that is not purely private. The full § 5 DDG set (name, address, e-mail, one further channel) most likely applies too, because the Medienanstalt reads 'geschäftsmäßig' as a sustained offer, with or without profit. I found no decision on whether a voluntary donation link makes the offer 'gegen Entgelt'. Plan on the full set.
- **Address:** a real street address at which documents can be served. Postfach: not sufficient. 'Adresse auf Anfrage': not sufficient. A c/o address through a paid Impressum service: no court has decided it. It is defensible only with a written power to accept service and real handling of post. A forwarding-only address is the weak case.
- **E-mail:** required. A contact form cannot replace the e-mail address; it can be a second channel. A phone number is not required (EuGH C-298/07).
- **Banner:** under the strict reading, 'cookieless' does not mean 'consent-free'. A random device ID in localStorage needs consent (§ 25(1) TDDDG). The BfDI names analysis tools as outside the § 25(2) Nr. 2 exemption, and the DSK declines to give a general exemption for reach measurement. Running without a banner is defensible only if device-side analytics is removed (counting from server logs instead) and only user-requested preferences are stored.
- **Privacy policy:** follow Art. 13 GDPR. Avoid 'fully GDPR compliant', 'no personal data', 'anonymous' and 'no cookies' (Cloudflare's __cf_bm is set when bot products are active).
- **Abmahnung risk:** low for a non-commercial site without competitors. Consumer associations and the state media authority are the other routes. The risk rises with ads, affiliate links, sponsorship or paid features.

## 1. Who must publish: § 5 DDG, § 18 MStV, 'geschäftsmäßig'
- § 5(1) DDG covers 'geschäftsmäßige, in der Regel gegen Entgelt angebotene digitale Dienste'. Required: name and the address 'unter der sie niedergelassen sind' (Nr. 1) and 'Angaben, die eine schnelle elektronische Kontaktaufnahme und eine unmittelbare Kommunikation ... ermöglichen, einschließlich der Adresse für die elektronische Post' (Nr. 2). The register, VAT ID, chamber and supervisory-authority items do not apply unless the tool is a licensed activity.
- The Medienanstalt MV (Leitfaden of October 2026, summarised on its page) says 'geschäftsmäßig' must not be equated with 'gewerbsmäßig'. What counts is a sustained offer to third parties, with or without profit intent, which most online offers meet. It also says the wording 'in der Regel gegen Entgelt' leads to the misreading that an Impressum is needed only where economic interests stand behind a site. Applied here, a public, long-term tool is covered.
- § 18(1) MStV, as the Medienanstalt summarises it (I did not read the statute itself): a public online offer that is not purely private needs name and address, no Postfach. Purely private or family use is exempt. § 18(2) MStV (a responsible person) applies only to journalistic-editorial offers, so a tool without editorial content falls outside it.
- Donation link: the regulator's test does not turn on profit, and I found no decision that exempts a donation-funded site or treats donations as Entgelt. The PayPal link is therefore one more reason to comply, not an exit. Compliance costs almost nothing, so publish the full § 5 DDG set.
- Sanctions: the Medienanstalt MV cites fines of up to 50,000 EUR (§ 115 MStV; § 33 DDG), after a chance to correct.

## 2. Address: ladungsfähig, Postfach, c/o, Impressum service
- The Medienanstalt requires name and address 'keine Postfachadresse'. LG Traunstein (1 HK O 168/16) treated a Postfach as insufficient (secondary report).
- BGH I ZR 306/99 (11 April 2002) is a caveat, not a defence. Its Leitsatz says 'Anschrift' in § 355(2) BGB can be a Postfachanschrift. That is a Widerrufsbelehrung case. Reports of the same judgment say a Postfach is not a 'ladungs- bzw. zustellungsfähige Anschrift im prozessualen Sinne'. Do not rely on the 2002 case to defend a Postfach in an Impressum.
- Briefkasten: OLG Frankfurt 6 U 150/19 (18 February 2021) accepted a mailbox address at which service was possible in the Impressum of a US company (secondary report). A mailbox at a real address where service is possible is different from a Postfach.
- c/o through an Impressum service: no court has explicitly decided this for an Impressum. The operator blog that says so is itself a service provider. Related: BGH V ZR 210/22 (7 July 2023) rejected a forwarding address as a ladungsfähige Anschrift for filing a complaint under § 253(2) ZPO (secondary report). OLG Hamm 27 W 51/15 accepted a c/o addition in a GmbH's business address for the commercial register if a receiving person can be found (secondary report; not an Impressum case).
- Assessment for a private person in Munich:
  - (a) home address: no legal doubt; it appears only in the Impressum.
  - (b) real business address with a written Empfangsvollmacht covering court and authority documents, plus regular handling of post: arguable, with residual risk.
  - (c) forwarding or scan-and-forward service without a power to accept service: weak. The logic of BGH V ZR 210/22 points here.
  - (d) Postfach: not sufficient.

## 3. E-mail, contact form, phone
- E-mail: mandatory. DDG § 5(1) Nr. 2 names 'die Adresse für die elektronische Post' expressly. The EuGH (C-298/07, Tenor) requires the e-mail address plus further information enabling quick and direct communication.
- Contact form instead of e-mail: not enough. The EuGH held that an electronic request form can serve as the second channel where the provider answers by e-mail within 30 to 60 minutes (para. 35). It does not replace the e-mail address. List the e-mail address and, optionally, the form.
- Phone: not required. The Tenor says: 'Diese Informationen müssen nicht zwingend eine Telefonnummer umfassen.' The Medienanstalt's list of further channels includes Telefon, Fax or Kontaktformular.
- Paragraphs 36 to 39 of the EuGH judgment: where a user has no network access, the provider must offer a non-electronic channel on request. For a one-person tool, e-mail plus a form is enough.

## 4. Minimal Impressum template
```
Impressum

Angaben gemäß § 5 DDG und § 18 Abs. 1 MStV

Vorname Nachname
Straße Hausnummer
PLZ Ort
Deutschland

E-Mail: kontakt@example.de
Kontaktformular: https://example.de/kontakt

Verantwortlich für den Inhalt gemäß § 18 Abs. 1 MStV: Vorname Nachname (Anschrift wie oben)
```
- No Postfach, no phone number needed. Label the link 'Impressum' and keep it reachable from every page in two clicks (Medienanstalt).
- For a c/o line ('Vorname Nachname c/o Firma, Straße Hausnummer, PLZ Ort'), use it only under the conditions in section 2.

## 5. Cookies, localStorage, Umami, Cloudflare, logs under TDDDG
**5.1 Rule.** § 25(1) TDDDG: storing information in the end device, or accessing information already stored there, requires consent under GDPR standards. § 25(2) gives two exemptions: transmission of a message alone, or access strictly necessary for a service the user has expressly requested. The DSK guidance OH Digitale Dienste v1.2 (dated November 2024 on its title page) says the exemption in § 25(2) Nr. 2 applies only where access is strictly necessary to deliver the expressly requested service (para. 66).

**5.2 Reach measurement.** The DSK guidance expressly declines to say that reach measurement under § 25(2) Nr. 2 may run without consent, giving several reasons (para. 23 excerpt). The BfDI is more specific. Transmissions are outside consent only where they serve solely the requested service, and 'Dies ist beispielsweise der Fall beim Einsatz von Analysetools oder Zählpixeln' (analysis tools and counting pixels are the example of the case where they do not). Under the strict reading, analytics needs consent unless it involves no device-side access at all, e.g. plain counting from server logs.

**5.3 localStorage.** Covered by § 25 regardless of cookie. The Baden-Württemberg data protection authority's FAQ names LocalStorage and Web Storage as examples.

**5.4 Your items.**
- Anonymous random device ID in localStorage: a write on first visit and a read on each visit, used to recognise the device over time. It is not strictly necessary for the requested function, so consent is required. Drop it, or gate it behind consent. The randomness does not help, because § 25(1) does not depend on personal data.
- UI preferences: stored only after the user chooses them (theme, language) and read back to deliver that choice. These are usually argued under § 25(2) Nr. 2. Write nothing on first visit and set no defaults.
- Umami: the tracker source (index.ts, master branch, about 20k of 24k characters read) reads the localStorage key 'umami.disabled' as an opt-out. It does not write storage: the server's cache token is held in a JavaScript variable and sent back in the x-umami-cache header. The payload contains url, referrer, title, screen size, language and hostname, and a distinct ID only if the site sets one. Umami's FAQ says the tracker uses no cookies, and that whether a notice is needed 'depends on the other services you use and applicable requirements'. So the stock tracker writes no cookie and no storage. But the localStorage read and the JavaScript reading of screen size and language are device-side access, which the BfDI treats as analytics outside the exemption. Cookieless is not consent-free under the strict reading.
- Fingerprinting: the DSK guidance treats active JavaScript reading of device attributes to build a fingerprint as § 25(1) access (paragraph numbers not verified). Umami does not build a fingerprint and salts its hashes on the server. Still, sending screen size and language adds device attributes, and dropping them reduces the argument.
- Cloudflare: Cloudflare calls __cf_bm (bot products) and cf_clearance (challenges) strictly necessary and asks customers to disclose them. By default, cookie data may be processed in the US. __cf_bm can be disabled through the bm_cookie_enabled API field. If Bot Fight Mode or challenges are on, 'we use no cookies' is untrue. Disclose the cookies or switch them off.
- Server logs on the VPS: the BfDI says logfiles contain personal data (citing Breyer, C-582/14), and recommends minimisation and hashed IPs. Its example retention is five weeks, then aggregation (stated for federal bodies, used here as a benchmark). Server-side processing that only delivers the requested page is outside § 25 access (BfDI). The legal basis for a private operator would be Art. 6(1)(f) GDPR (my analysis, not checked against a source).

**5.5 Result.**
- Under the strict reading, both the stock Umami tracker and the device ID need consent.
- Running without a banner is defensible only if: there is no device ID; there is no JavaScript analytics (or Umami is removed and counts come from logs or Cloudflare analytics with short retention); the only stored items are user-set preferences; and Cloudflare bot cookies are disclosed or disabled.
- Options: (1) keep Umami behind a banner, with reject as easy as accept and the default off; (2) drop the JavaScript tracker and count from logs; (3) keep Umami without a banner and accept residual risk. I did not check the BayLDA's own position.

## 6. Privacy policy (Art. 13 GDPR) checklist
- **Art. 13(1):** identity and contact details of the controller; DPO contact if applicable; purposes and legal basis for each purpose; the legitimate interest where Art. 6(1)(f) is used; recipients or categories (Cloudflare, VPS host, PayPal when the link is clicked); any transfer to a third country and its safeguards.
- **Art. 13(2):** retention period or criteria; rights of access, rectification, erasure, restriction, objection and portability; withdrawal of consent; right to complain to a supervisory authority (the BayLDA for Bavaria); whether provision is required and the consequences of not providing data; automated decision-making (state that there is none).
- Site-specific items:
  - Controller: name, address, e-mail (same as the Impressum).
  - Hosting: Cloudflare Workers as processor (order-processing agreement; transfer mechanism to be checked); VPS provider name and country (EU).
  - Server logs: data (IP, time, URL, user agent, referrer), purpose (operation, security), legal basis, retention in days.
  - Umami: self-hosted on your VPS; what is sent; no cookies; purposes; retention; legal basis (consent if there is a banner).
  - Each localStorage key: name, purpose, lifetime, and that it stays on the device.
  - Cloudflare cookies, if active.
  - Contact form: name (optional), message, optional e-mail; purpose; basis Art. 6(1)(b) or (f); deletion period.
  - Rooms, votes and names: state when they are deleted (end of room or after N hours).
  - PayPal: no data is processed until the link is clicked; after that PayPal processes under its own responsibility; link to its policy.
  - Rights, complaint to the BayLDA, withdrawal of consent where it applies.
- **Wording to avoid:**
  - 'fully GDPR compliant' / '100 % DSGVO-konform': a legal guarantee the operator cannot give. Umami's own FAQ says compliance depends on configuration. A non-compliant privacy policy has been treated as a competition breach (LG Würzburg, 2018).
  - 'no personal data is collected' or 'anonymous': logs contain IP addresses and user agents, which the BfDI treats as personal data.
  - 'no cookies' without checking Cloudflare's bot settings.
  - 'Umami is GDPR compliant': Umami says compliance depends on configuration.
  - a blanket 'no consent needed'.
- **Preferred wording:** 'We set no advertising or tracking cookies. Our analytics runs on our own server [describe exactly what is sent and stored]. Cloudflare sets [name] for bot protection; Cloudflare describes it as strictly necessary.'

## 7. Abmahnung risk
- Competitors under UWG: LG Würzburg (2018) treated a non-compliant privacy policy as a competition breach. A competitor needs a commercial relationship, which a non-commercial, ad-free tool rarely has. I did not source the competitor-standing rule.
- Consumer associations: LG München I (33 O 14776/19, 29 November 2022) treated § 25 TTDSG (now TDDDG) as a data-protection rule that consumer associations can enforce under UKlaG (secondary report). OLG Köln (6 U 80/23, 19 January 2024) treated cookie-banner consent requests as commercial acts under UWG. Both show that claims target commercial conduct.
- Regulators: the Medienanstalt first gives a chance to correct, then acts.
- Assessment: low for a private, non-commercial, ad-free site. It rises with ads, affiliate links, sponsorship, paid features or a shop. I found no decision on donation links.


## Sources

- https://www.gesetze-im-internet.de/ddg/__5.html
- https://www.gesetze-im-internet.de/ttdsg/__25.html
- https://medienanstalt-mv.de/medienaufsicht/impressumspflicht
- https://eur-lex.europa.eu/legal-content/DE/TXT/HTML/?uri=CELEX:62007CJ0298
- https://gdpr-info.eu/art-13-gdpr/
- https://docs.umami.is/docs/faq
- https://github.com/umami-software/umami/blob/master/src/tracker/index.ts
- https://github.com/umami-software/umami/blob/c0ea3aef/src/tracker/index.js
- https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/
- https://www.bfdi.bund.de/DE/Buerger/Inhalte/Telemedien/LogFile_Analyse.html
- https://datenschutzkonferenz-online.de/media/oh/OH_Digitale_Dienste.pdf
- https://www.baden-wuerttemberg.datenschutz.de/faq-zu-cookies-und-tracking-2/
- https://www.bundesgerichtshof.de/SharedDocs/Entscheidungen/DE/Zivilsenate/I_ZS/1999/I_ZR_306-99.pdf?__blob=publicationFile&v=1
- https://ra.de/urteil/bgh/urteil-i-zr-30699-2002-04-11
- https://alro-recht.de/2022/01/11/impressum-anschrift-briefkasten-urteil-olg-frankfurt/
- https://geschaeftsadresse-online.de/ratgeber/impressum-ohne-privatadresse
- https://www.gesetze-bayern.de/Content/Document/Y-300-Z-GRURRS-B-2022-N-39300
- https://nrwe.justiz.nrw.de/olgs/koeln/j2024/6_U_80_23_Urteil_20240119.html
- https://b2.legal/lg-wuerzburg-nicht-dsgvo-konforme-datenschutzerklaerung-stellt-abmahnung-wegen-wettbewerbsverstoss-dar/
- https://datalighthouse.dev/guides/cookieless-analytics-gdpr-cookie-banner
