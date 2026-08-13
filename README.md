# CRE CRM — A Product Case Study

**The 5-second version**: A vertical CRM for commercial real estate brokerage teams. People and properties as co-equal entities, built to convert more leads into deals. Designed and delivered solo; handed off as a working MVP.

🖥️ [Live Demo](https://crm-portfolio-demo-delta.vercel.app) · 🎬 [Demo Video](https://youtu.be/5svRt7fXKyM) · [中文版](README.zh.md)

---

## A real typical morning

Alex is a broker at a commercial real estate firm in Los Angeles. He has 6,000+ contacts scattered across Gmail, Excel, and his phone. Every morning, the first question he faces isn't "how do I close" — it's **"who do I call today?"**

Contact-to-property connections live in his memory. Follow-up plans live on sticky notes. The owner he discussed pricing with last month — he can no longer remember where that conversation left off. In a business where relationships are the pipeline, this isn't an efficiency problem. It's a **leakage problem**: every forgotten follow-up is a deal quietly lost.

This system exists to do one thing: **raise lead capture, conversion, and close rates** — by making sure every relationship is remembered, followed up, and moved forward.

## Why off-the-shelf tools don't work

**Salesforce** is built for sales organizations: a one-way hierarchy of Account → Opportunity → Contact, with 100+ fields of which a broker actually uses fewer than 20%. The rest is workflow noise. **Vertical CRE tools** (RealNext and the like) swing the other way — expensive per-seat pricing and over-productization that small teams can't afford and won't adopt.

The deeper problem is a mismatch of mental models:

> **A broker's world isn't a pipeline. It's a relationship graph — people and properties define each other.**

One owner holds three properties and is shopping for two more. A property's value depends on who's watching it. Any architecture that demotes either "people" or "properties" to a child object forces brokers to think in someone else's logic.

## Core design: people and properties as equals

The system has exactly two first-class citizens — **Contact** and **Property** — linked bidirectionally through a relationship engine. Neither belongs to the other.

That principle lands in the data model as a shared Activity Log with **two nullable foreign keys**:

```
ActivityLog
 ├── relatedContactId   → the person (nullable)
 └── relatedPropertyId  → the property (nullable)
```

Log a note from a property page — *"Talked to Ken about the Sample St pricing, owner considering $2.9M"* — link it to Ken, and **the same record** appears on both Ken's timeline and the property's timeline. Not two copies: one row, read from two perspectives. Edit it once, both views update. "Out of sync" is structurally impossible.

In a generic CRM, this takes double data entry or drift-prone automation. Here, the fact that *a conversation about a person and a property is one event* is encoded directly into the schema.

The full design has three layers — business views (queues, boards, funnels), core objects (Contact and Property with the relationship engine), and the data foundation. Seven modules grow out of this structure:

![System architecture](./docs/images/system-architecture.png)

## Three representative product decisions

### 1. The Call Queue's third section: "No Date Set"

The follow-up queue groups contacts by date: **Overdue / Due Today / No Date Set**.

The third section isn't a fallback — it's a **cold-start mechanism**. Picture day one: 6,000 imported contacts, none with a follow-up date. If the queue only showed "due today," the first screen would be empty.

"No Date Set" keeps the entire untriaged list visible. Each contact the broker processes — a call, a note, a follow-up date — moves into the date-driven loop. **Triaging the list *is* the onboarding.** No tutorial popups required.

### 2. Archive and Delete as separate actions

When users say "delete," they mean one of two things: **hide this for now**, or **destroy this forever**. Collapsing both into one button writes data-loss incidents into the product design.

Archive uses an independent `archivedAt` field — recoverable, filterable in lists. Delete is a hard delete behind a confirmation dialog. I discussed the design with the engineer who built the company's Notion system, and rejected the alternative of marking archives with a tag — **archived is a state, not a label**; mixing states into the tag pool pollutes every filter downstream.

### 3. Restraint in AI: only what pays off immediately

The MVP's AI Extract does exactly two things: pull **phone numbers and follow-up dates** out of free-text notes. Auto-summary and smart tagging were rejected — not because they're hard, but because they need real usage data to tune, while phones and dates deliver value on day one.

> **The first version of an AI feature should be the one that pays off immediately — not the one that demos beautifully.**

The full auto-tagging interaction was designed as well (below) — and deliberately kept out of the MVP until real usage data justifies tuning it:

![AI auto-tagging design](./docs/images/ai-auto-tagging-mockup.png)

## Boundaries and the blueprint

Before writing code: draw the boundaries. What gets full design, what gets a stub, what stays out — with a reason attached to every "out": property management is AppFolio's job, investor distributions are InvestNext's, offer-and-negotiation tracking was confirmed unnecessary by the user.

![Scope boundaries](./docs/images/scope-boundaries.png)

On top of the validated relationship foundation, three workflow interfaces were fully designed — and deliberately kept out of the MVP:

**Deal Pipeline** — the deal board. Drag cards across an eight-stage pipeline; the same data flips between Kanban, spreadsheet, and map views.

![Deal Pipeline](./docs/images/deal-pipeline-mockup.png)

**Deal Triage** — batch screening mode. Queue → rich preview → keyboard-shortcut decisions (follow up / pass / watch) → automatic routing downstream, with a full audit trail. Brokers process deal flow the way they process an inbox.

![Deal Triage](./docs/images/deal-triage-mockup.png)

**Outreach Funnel** — conversion diagnostics. A five-stage funnel that doesn't just report numbers: the AI locates the bottleneck (*"reply-to-meeting conversion is 14% — the problem isn't volume, it's the follow-up email copy"*) and suggests what to change.

![Outreach Funnel](./docs/images/outreach-funnel-mockup.png)

None of these shipped in the MVP, because the MVP's job was to validate the foundation itself. Once the foundation holds, every one of these interfaces grows on top of an already-proven data structure. The designs live in the architecture docs as part of the handoff roadmap.

## A production incident, and what it left behind

After launch, a strange bug: pages kept serving deleted records — across redeploys, even across a database swap — while a diagnostic endpoint hitting the same database returned correct data.

Root cause: Next.js 14 patches the global `fetch` and caches the database client's HTTP responses keyed on URL + request body (i.e., the SQL text). **The cache lives at the framework layer, below all route configuration** — so every route-level cache-busting technique was useless. The fix was one line (`cache: "no-store"`). The diagnosis took two hours.

The full post-mortem is in this repo: symptoms, root cause, the diagnostic procedure, and **a list of six fixes that were tried and didn't work** — plus a warning comment at the top of the code that says *do not remove this line*. The goal is simple: **the next developer should not spend those two hours.**

📄 [Read the full post-mortem →](./docs/post-mortems/next-js-data-cache.md)

## How I built it

Solo, in collaboration with an AI coding agent. Before any code, I delivered a complete technical design document (a hybrid of PRD-style business context and SDD-style system design) — the architecture and scope diagrams above come straight from it.

The collaboration isn't "have the AI write code." It's a three-step working loop:

**Recon** (the agent reads the code and reports the current state — no changes) → **Decide** (I make the call based on the report, with rejected alternatives written down) → **Implement** (execute against a self-test checklist, regression item by item).

Combined with Safety Rules written into the repo (e.g., *real data never enters the demo database*), the agent repeatedly caught hazards in my own instructions — including a seed script that would have silently wiped real user data. **The human owns judgment, the agent owns execution and backstopping, and the rules cover the day both fail.**

## Delivery and iteration

The system shipped as an MVP with a complete company handoff: handoff guide, architecture docs, decision log, and incident post-mortem all in the repo. It currently runs as a single-user system; the prerequisites for team-wide rollout (auth, audit logging) are in the prioritized handoff roadmap, alongside CSV bulk import, mobile optimization, and AI activation.

One data point on iteration speed after launch: a partner asked for "group the property list by asset type." From feedback to production deployment: **20 minutes**.

**The definition of done for an MVP isn't "no bugs." It's "the next person can pick it up and keep going."**

## What I'd do differently

- **Add the property-link entry point on the contact side** — today you can link a contact when logging from a property page; the reverse entry point was simplified away during scope convergence
- **Do a systematic mobile pass earlier** — how often brokers work from their phones in the field was underestimated

## Try it yourself

🖥️ **[Live Demo](https://crm-portfolio-demo-delta.vercel.app)** (demo data — fictional people and addresses)

Suggested path: **Call Queue** for the three-section mechanism → open any **Contact** to see bidirectional linking → try Group by Asset Type on **Properties** → add a note on a property page, link it to a contact, then visit that contact and watch it appear.

**Stack**: Next.js 14 · Prisma + Turso (libSQL) · shadcn/ui · Claude API · Vercel

*Implementation code was delivered to the company as part of the handoff and is not public; this repo is the product case study. The live demo above runs the full system.*
