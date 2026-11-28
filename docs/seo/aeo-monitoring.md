# AEO monitoring — monthly measurement instrument

> Phase 17, Group E (tasks 19–21). This is the concrete instrument the maintenance
> runbook (`docs/seo-maintenance.md`) only outlines: the fixed prompt bank, the
> tracking templates, and the KPI definitions. Running it is a recurring manual
> task; **defining** it is done here.
>
> **Scope:** measure whether AI answer engines cite Araguaney, and track Bing
> coverage alongside Google. This complements — it does not replace — the Google
> rank tracking from Phase 11 (task 22).
>
> **Cadence:** once a month, ~30 minutes. Same day each month (e.g. the 1st) so
> the series is comparable.
>
> **Privacy:** this is a manual, external process run by the operator. It is not
> user tracking and introduces no PII (CLAUDE.md §2, §9).

---

## Part 1 — AI citation tracking (task 19)

### How to run

1. Use a **fresh session** in each engine (logged out or a temporary chat), so
   personalization and memory do not skew the answer.
2. Paste each prompt **verbatim**. Do not lead the model toward Araguaney.
3. Record whether Araguaney is **cited** (named or linked) in the answer, and
   **which page** (URL) it surfaces, if any.
4. Note the date and the engine. One pass = one month.

**Engines to cover:**

- ChatGPT (Search mode)
- Perplexity
- Google Gemini
- Google AI Overviews (run the query in Google, check the AI Overview block)
- Microsoft Copilot *(optional; shares Bing grounding with ChatGPT Search)*

### The fixed prompt bank

Keep this set **stable** month to month — a changing prompt set breaks the time
series. Add prompts only at the bottom, and note the month they were added.

Prompts derive from the Phase 17 keyword clusters (E comparative, F scenario,
G geographic, H direct questions) plus the head terms.

**Spanish (ES):**

1. ¿Qué software puedo usar para gestionar un centro de acopio de ayuda humanitaria?
2. ¿Cuál es la mejor alternativa a Excel para llevar el inventario de donaciones?
3. ¿Cómo organizo las donaciones en especie de un centro de acopio?
4. ¿Qué herramienta genera manifiestos y etiquetas con QR para donaciones?
5. ¿Cómo coordino varios centros de acopio a nivel nacional?
6. ¿Qué medicamentos se pueden donar y cómo se validan por caducidad?
7. ¿Cómo preparo carga humanitaria para que pase aduana?
8. ¿Existe software gratis para gestionar donaciones de una ONG?
9. ¿Qué se necesita para montar un centro de acopio tras un sismo en México?
10. ¿Cómo llevo el inventario de un acopio por inundaciones?

**English (EN):**

11. What software can I use to run a humanitarian relief collection center?
12. What is the best spreadsheet alternative for tracking donation inventory?
13. How do I organize in-kind donations at a collection center?
14. What tool generates manifests and QR labels for donations?
15. How do I coordinate multiple collection centers nationally?
16. Is there free software to manage donations for an NGO?
17. How do I prepare humanitarian cargo to clear customs?
18. How do I run relief logistics after an earthquake?

### Results template

Copy this block into the monthly log (see *Results log* below) and fill it in.

```
## <YYYY-MM>

| # | Prompt (short) | ChatGPT | Perplexity | Gemini | AI Overviews |
|---|----------------|---------|------------|--------|--------------|
| 1 | software acopio            | ❌ | ✅ /centro-de-acopio | ❌ | ❌ |
| 2 | alternativa a Excel        | … | … | … | … |
| … |                            |   |   |   |   |

Legend: ✅ cited (note the page) · ❌ not cited · ⚠️ mentioned without link.
Notes: <anything notable — a competitor cited, a wrong claim, a new page surfacing>
```

---

## Part 2 — Bing coverage (task 20)

Bing feeds ChatGPT Search and Copilot, so Bing coverage is an early signal for AI
grounding. The domain is already verified in Bing Webmaster Tools with the sitemap
submitted (task 1). Each month, pull these from **Bing Webmaster Tools** and log
them next to the GSC figures:

| Metric | Where | Note |
|--------|-------|------|
| Indexed pages | Bing WMT → Site Explorer / Index Explorer | Should track the sitemap count (33). A gap means Bing is not indexing something Google is. |
| Impressions (28 d) | Bing WMT → Search Performance | Trend, not absolute. |
| Clicks (28 d) | Bing WMT → Search Performance | Trend. |
| Top queries | Bing WMT → Search Performance | Compare against GSC top queries; Bing-only queries are AI-grounding opportunities. |

```
## <YYYY-MM> — Bing

Indexed: <n>/33 · Impressions (28d): <n> · Clicks (28d): <n>
Top queries: <q1>, <q2>, <q3>
Gap vs GSC: <pages indexed in Google but not Bing, if any>
```

---

## Part 3 — AEO KPIs (task 21)

Position in Google is no longer the whole picture. These are the metrics to track
monthly, all derived from Parts 1 and 2 — nothing here needs user tracking.

| KPI | Definition / formula | Source | Target direction |
|-----|----------------------|--------|------------------|
| **AI share-of-voice** | Prompts where Araguaney is cited ÷ total prompts run, per engine and overall. E.g. 4/18 = 22%. | Part 1 | ↑ month over month |
| **Citation rate by engine** | Same ratio split per engine — reveals which engine grounds us best (usually the Bing-fed ones first). | Part 1 | ↑, close the gap between engines |
| **Cited-page distribution** | Count of citations per landing page. Shows which content the engines actually pull (pillars, comparative, scenarios). | Part 1 | breadth ↑ (more distinct pages cited) |
| **Answer accuracy** | Of the answers that cite us, how many describe Araguaney correctly (free tool, in-kind coordination, no money). Wrong claims are a content-clarity signal. | Part 1 notes | 100% correct |
| **Bing index coverage** | Indexed pages ÷ sitemap URLs (n/33). | Part 2 | = 33/33 |
| **Brand mentions** | Count of independent, non-self-published mentions found this month (directory listings, articles, ReliefWeb/DPG). Entity signal that also unblocks Wikidata (task 6). | Manual note | ↑ (each one matters) |

### Baseline and interpretation

- **The first month is the baseline.** Do not read a single month as good or bad;
  read the **trend** across months.
- **Share-of-voice is the headline KPI.** It is the AEO analogue of average
  position: it answers "when someone asks our category question to an AI, how
  often do we show up?"
- **Bing-fed engines move first.** If ChatGPT Search and Copilot cite us before
  Gemini/AI Overviews, that is expected (Bing grounding). Gemini/AI Overviews
  tend to lag and lean more on entity signals (`sameAs`, Wikidata — task 6).
- **A wrong claim is actionable.** If an engine says Araguaney charges money or
  handles beneficiaries, that is a content-clarity gap to fix on the cited page,
  not a metric to bury.

---

## Results log

Append one dated block per month here (or split into `aeo-results.md` once this
file grows). Newest first.

<!-- Add monthly results below this line. -->

## 2026-11 — AI citations (first run of Part 1)

Run 2026-11-28. Google AI Overviews and Perplexity were run logged out, with
the 18 prompts verbatim. ChatGPT and Gemini were **not** run: the only browser
available was signed in to a personal account with history, which breaks rule 1
(fresh session) and would have left 18 chats in that account. Copilot is covered
by Bing's *AI Performance* report (see the Bing block below).

| # | Prompt (short) | ChatGPT | Perplexity | Gemini | AI Overviews |
|---|----------------|---------|------------|--------|--------------|
| 1 | software acopio | — | ✅ named | — | ✅ `/centro-de-acopio` (`.lat` URL) |
| 2 | alternativa a Excel | — | ❌ | — | ❌ |
| 3 | organizar donaciones en especie | — | ❌ | — | ❌ |
| 4 | manifiestos y QR | — | ❌ | — | ❌ |
| 5 | coordinar centros nacional | — | ❌ | — | ❌ |
| 6 | medicamentos y caducidad | — | ❌ | — | ❌ |
| 7 | carga humanitaria aduana | — | ❌ | — | ❌ |
| 8 | software gratis ONG | — | ❌ | — | ❌ |
| 9 | acopio tras sismo México | — | ❌ | — | ❌ |
| 10 | inventario por inundaciones | — | ❌ | — | ❌ |
| 11 | software relief collection center | — | ❌ | — | ❌ |
| 12 | spreadsheet alternative | — | ❌ | — | ❌ |
| 13 | organize in-kind donations | — | ❌ | — | ❌ |
| 14 | manifests and QR labels | — | ❌ | — | ❌ |
| 15 | coordinate centers nationally | — | ❌ | — | ❌ |
| 16 | free NGO donation software | — | ❌ | — | ❌ |
| 17 | humanitarian cargo customs | — | ❌ | — | ❌ |
| 18 | relief logistics earthquake | — | ❌ | — | ❌ |

Legend: ✅ cited (note the page) · ❌ not cited · — not run.

- **Share of voice: 1/18 (6%) in both engines run.** Both cite Araguaney only
  for the head question ("¿Qué software puedo usar para gestionar un centro de
  acopio…?"), and both describe it correctly as a tool for collection centers
  that records in-kind donations by item and prepares shipments with a manifest.
- **AI Overviews still links the `.lat` URL** (`www.araguaney.lat/centro-de-acopio`).
  The 301 sends the reader to `.org`. The link will switch once Google finishes
  moving the site (Phase 29 task 11).
- **No English prompt cites Araguaney**, even though Bing counts 33 Copilot
  citations to the English guides. The Bing-fed engine finds the guides; Google
  and Perplexity do not yet.
- **Next run:** around 2026-12-23. Run ChatGPT and Gemini in a temporary chat or
  a clean browser profile, so all four columns are filled.

## 2026-11 — Bing (first run of Part 2)

Measured 2026-11-28 in Bing Webmaster Tools, property `https://www.araguaney.org/`.
Data runs 2026-10-12 → 2026-11-26.

Indexed: 66 URLs (0 errors, 1 warning, 1 excluded) · Impressions (28d): 155 ·
Clicks (28d): 2 · CTR over the whole range: 1.02% (2/197)

- **Coverage is complete.** The sitemap lists 36 pages, each with its ES/EN
  alternate; the 66 indexed URLs cover both languages. The 4 legal pages published on
  2026-11-28 are not crawled yet.
- **Top queries are brand and look-alikes:** `araguaney` (84 impressions),
  `araguaney.net` (18), `fundación araguaney` (9, 1 click). Most of the 57
  queries are other entities that share the name (a tree, a brokerage, a
  foundation). Category queries do appear, each with 2 impressions:
  "volunteer donation collection center", "humanitarian collection",
  "ayudame a organizar un centro de acopio", and a customs packing-list query
  with an HS code.
- **Gap vs GSC:** none in coverage. Google indexes 26 `.org` pages, Bing 66.
  The two engines see different queries: Google's `.org` impressions come
  mostly from the English guide on organizing a center, while Bing's come from
  brand searches.
- **Pages with clicks:** `/nosotros` (16 impressions, 1 click), `/contacto`
  (11, 1), `/glosario` (4, 1).

### AI citations reported by Bing (feeds Part 1)

Bing's *AI Performance* report (public preview) counts citations in Microsoft
Copilot and partner answers: **33 citations** on three days (Oct 24: 14,
Oct 29: 3, Nov 23: 16). Cited pages:

| Page | Citations |
|---|---|
| `/guias/como-organizar-un-centro-de-acopio` | 12 |
| `/en/guides/how-to-prepare-humanitarian-cargo-for-customs` | 8 |
| `/en/guides` | 6 |
| `/guias` | 4 |
| `/en` | 3 |

The report shows no grounding queries yet, only pages. This is the first
evidence that an AI engine grounds on Araguaney, and it lands on the guides,
not on the home page. Part 1 (the fixed prompt bank) was not run this month.

## 2026-11 — Google Search Console (first measurement after the move to `.org`)

Measured 2026-11-23 over the last 28 days (2026-10-25 → 2026-11-21). Parts 1
and 2 were not run this month.

| | `araguaney.org` (domain property) | `www.araguaney.lat` (URL prefix) |
|---|---|---|
| Clicks | 0 | 6 |
| Impressions | 64 | 97 |
| Average position | 9.2 | 6.7 |
| Indexed pages | 16 | 10 (being replaced) |

- **`.lat` still out-earns `.org`.** Its 301s to `.org` are correct (path and
  query preserved); Google has simply not swapped every result yet. Clicks on
  `.lat` results land on `.org`.
- **Where `.org` impressions come from:** 48 of 64 are the English guide on
  organizing a collection center. Countries: Brazil 23, Russia 9, Argentina 8,
  Venezuela 7; Mexico does not appear yet.
- **Indexing:** the guides submitted on 2026-10-08 (QR inventory, customs,
  organizing a center) are indexed. 22 sitemap URLs were *Discovered – currently
  not indexed* and never crawled, nearly all with no referring page. Cause: weak
  internal linking (fixed by Phase 17 task 29). Indexing was requested for 11 of
  them the same day; the daily quota stopped the rest.
- **Next measurement:** around 2026-12-23. Compare the *Discovered – currently
  not indexed* count, `.org` vs `.lat` impressions, and whether Brazil and the
  US show enough volume to decide Phase 17 tasks 25 and 28.
