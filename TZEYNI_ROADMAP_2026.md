# Tzeyni — Consolidated Roadmap & Strategy 2026

> **Last updated:** May 2026
> **Supersedes:** `Full report For Tzeyni`, `Tzeyni Roadmap`, `Tzeyni_2025_Updated_Report`, `Tzeyni_Implementation_Roadmap` (now deleted).
> **Purpose:** One source of truth — what's built, what's next, why it matters, market context, and execution plan.

---

## Table of Contents
1. [Executive Summary](#1-executive-summary)
2. [Current Build Status (as of May 2026)](#2-current-build-status-as-of-may-2026)
3. [Market Context — 2026 Update](#3-market-context--2026-update)
4. [Competitive Landscape — 2026 Update](#4-competitive-landscape--2026-update)
5. [Strategic Positioning](#5-strategic-positioning)
6. [Product Roadmap — Phased Execution](#6-product-roadmap--phased-execution)
7. [Tech Architecture (Current + Planned)](#7-tech-architecture-current--planned)
8. [Monetization Strategy](#8-monetization-strategy)
9. [Success Metrics & KPIs](#9-success-metrics--kpis)
10. [Risks & Mitigation](#10-risks--mitigation)
11. [Immediate Next Actions](#11-immediate-next-actions-next-30-days)

---

## 1. Executive Summary

**Tzeyni** is the first beauty-exclusive, women-centric, at-home services marketplace in Morocco. The 2025 plan was built when the codebase was a landing page; in May 2026 the auth, role system, professional onboarding, and backend (Rails + Devise JWT) are working end-to-end. The remaining work is the **transactional core** — services, bookings, payment, reviews — followed by growth features (search, messaging, analytics) and scale (multi-city, MENA, mobile apps).

**One-line strategic bet:** Win Casablanca first by being the only platform that is *exclusively beauty + exclusively at-home + exclusively for independent women professionals*, then expand. Avoid trying to out-compete Fresha/Booksy on features; out-compete them on focus and locality.

**Three things that must be true by end of 2026 for this to work:**
1. ≥ 200 active professionals in Casablanca with real recurring bookings
2. ≥ 1,500 clients using the platform monthly
3. Unit economics positive on the commission model (12–15%)

---

## 2. Current Build Status (as of May 2026)

### ✅ Done & Verified

| Area | Status |
|------|--------|
| Next.js 15 frontend with route groups `(client)` / `(professional)` / `(admin)` | ✓ |
| NextAuth v4 with Devise JWT credentials provider | ✓ |
| Cross-role login protection (client tab vs. pro tab) | ✓ |
| Registration (no OTP — backend does not implement it) | ✓ |
| Role system: backend enum `{ super_manager, manager, client, admin }`, frontend label `{ client, professional, admin }` with `FRONTEND_ROLE_MAP` | ✓ |
| Middleware path protection per role | ✓ |
| `/pro/onboarding` — 3-step wizard creating `ProAccount` via `POST /api/v1/pro_accounts` | ✓ |
| Session `update()` so new `proAccountId` lands in JWT without re-login | ✓ |
| Pro dashboard empty state when `proAccountId == null` | ✓ |
| Landing page, FAQ, About, Contact, Pricing, Products pages | ✓ (static) |
| Backend: Devise auth, Role model, ProAccount CRUD | ✓ |

### 🟡 Partial / Mock-Backed (functional UI, no real API yet)

| Page | Current Source | Needs |
|------|---------------|-------|
| `/pro/dashboard` | `mockBookings`, `mockReviews`, `mockServices` | Real bookings/reviews/services APIs |
| `/pro/bookings`, `/pro/calendar`, `/pro/earnings`, `/pro/profile`, `/pro/reviews`, `/pro/services` | Mock | Real APIs |
| `/dashboard`, `/bookings`, `/bookings/[id]`, `/browse`, `/favorites`, `/professional/[id]`, `/profile` (client) | Mock | Real APIs |
| `/checkout` | UI only | Payment provider integration |

### ❌ Not Started

- Services CRUD (backend + frontend)
- Bookings model + workflow (pending → confirmed → completed → cancelled)
- Reviews & ratings
- Payment integration (CMI Morocco + Stripe fallback)
- Notifications (SMS via Twilio/Infobip + email)
- Multi-language (Arabic Darija, French, English)
- Search & filtering (location, service, price, rating)
- In-app messaging
- Admin panel
- Mobile apps (iOS/Android)
- Loyalty / referral program
- Community features

---

## 3. Market Context — 2026 Update

### Morocco Beauty Market
- Beauty & personal care market: USD 2.2B+ (2024) → trending toward USD 3.9B by 2033 (~7.5% CAGR)
- Online share growing faster than offline (~18% online, increasing 20%+ YoY)
- Mobile-first: 80%+ of all beauty bookings globally on mobile by 2025
- Casablanca-Rabat-Marrakech triangle = ~70% of urban disposable income for beauty
- Tourism rebound post-2024 driving demand in Marrakech and coastal cities

### Demand Trends Accelerating in 2026

| Trend | Implication for Tzeyni |
|-------|------------------------|
| **At-home as default, not premium** | Convenience expectations from COVID never reverted. Build at-home as the primary flow, not a filter. |
| **AI-assisted booking & no-show prediction** | Now table-stakes — competitors use ML for slot recommendations and reminders. Plan for Phase 3. |
| **WhatsApp Business as a channel** | In MENA, WhatsApp is still where 60%+ of informal beauty bookings happen. WhatsApp Business API integration is a competitive must, not nice-to-have. |
| **Social commerce (TikTok/Instagram Shopping)** | Beauty discovery happens on social. Need shoppable links from IG/TikTok to Tzeyni profiles. |
| **Embedded fintech / BNPL** | Buy-Now-Pay-Later (Cashplus, ATIJARI BNPL) growing. Consider for bridal/event bookings. |
| **Mobile wallets in Morocco** | Inwi Money, Orange Money, CIH Pay — all gaining adoption. Day 1 integration mandatory. |
| **Worker classification scrutiny** | EU/global gig-worker regulation reaching MENA discussion stage. Position professionals as *independent contractors* with clear ToS. |

---

## 4. Competitive Landscape — 2026 Update

### Local — Morocco

| Competitor | 2026 Status | Threat | Tzeyni Edge |
|-----------|-------------|--------|-------------|
| **Randivoo.ma** | Still salon-focused; minimal at-home growth; ageing UX | Low | Modern UX + at-home exclusive |
| **Hany.ma** | Growing across at-home services (cleaning, plumbing, beauty); generalist | **Medium** | Beauty-only focus, women empowerment narrative |
| **Beauzy.ma** | Mobile-first, mixed salon/freelance; modest growth | Medium | At-home primary, not secondary; community |
| **Saloon.ma** | Minor player; primarily web; not a real threat | Low | — |
| **Informal IG/WhatsApp** | Still dominates 50%+ of freelance bookings | **High** | Provide tools that beat WhatsApp DMs: reviews, payments, calendar, trust |

### Global — Active in or near MENA

| Competitor | 2025–2026 Movement | Threat to Morocco |
|-----------|---------------------|-------------------|
| **Fresha** | Listed publicly (late 2024); aggressive marketplace expansion; strong in Gulf/UAE | Medium — could enter Morocco if it gets to ~10K+ MAU latent demand |
| **Booksy** | Apollo-backed since 2024; consolidating US/Europe; SMB subscription model | Low for now; subscription price hard to justify in Morocco |
| **Treatwell** | Europe-led; partnerships with regional players in MENA | Medium long-term |
| **Glamsquad / Priv / MOBILESTYLES** | US-only at-home; not expanding to MENA | Low |
| **StyleSeat** | US-focused freelance empowerment model; closest brand analog to Tzeyni | Reference model, not direct threat |

### New Entrants / Watch List (2026)
- **Vertical AI booking apps** — startups using LLM concierges for "book me X near Y at Z time." Worth tracking; could leapfrog UX.
- **WhatsApp-native booking bots** — Meta-built Business platform tools enabling chat-only booking. Could keep the informal market off Tzeyni unless we match the UX.
- **Embedded marketplaces in super-apps** (Cashplus, S2M wallets exploring service marketplaces) — moderate risk if they bundle beauty.

### What Tzeyni Still Wins On

1. **At-home as default flow** — no competitor in Morocco is exclusive
2. **Women empowerment narrative** — defensible brand; no MENA competitor owns it
3. **Beauty-only** — no diluted plumber/cleaner generalist
4. **Local everything** — Darija + French, CMI + Inwi/Orange Money, traditional services (henna, rhassoul, hammam)
5. **Independent professional first** — toolset > salon-first

---

## 5. Strategic Positioning

**Positioning statement:**
> Tzeyni is the only platform in Morocco built exclusively for independent women beauty professionals to deliver premium at-home services, with the tools, trust, and community that informal channels and salon-focused platforms can't match.

**For professionals:** keep more of what you earn (12–15% vs 20% Fresha), get real tools, join a community.

**For clients:** safe, vetted, verified beauty at home — book in 60 seconds, pay in-app, review honestly.

**Three brand anchors:**
1. Empowerment (women-led, independent)
2. At-home (the default, not a feature)
3. Local (Moroccan beauty traditions + local payments + Darija)

---

## 6. Product Roadmap — Phased Execution

> Phases below assume the auth + onboarding foundation (already built). Each phase ends with a measurable validation milestone — do not start the next phase until the prior phase ships and metrics are reviewed.

### Phase A — Transactional Core (June–August 2026, ~12 weeks)

**Goal:** End-to-end booking flow with real backend. By the end, a client should be able to discover a professional, book a service, pay a deposit, and leave a review — all via real APIs.

#### A.1 Services (3 weeks)
- Backend: `Service` model under ProAccount (name, description, duration, price, category, at_home_flag, surcharge)
- API: `GET/POST/PATCH/DELETE /api/v1/pro_accounts/:id/services`
- Frontend: `/pro/services` page wired to real API (replace mock)
- Categories seed (Hair, Makeup, Nails, Hammam, Henna, Waxing, Massage, Skincare)

#### A.2 Bookings (4 weeks)
- Backend: `Booking` model (client, pro_account, service, datetime, status, address, total, deposit, location_type)
- State machine: pending → confirmed → completed | cancelled
- API: `GET/POST/PATCH /api/v1/bookings`
- Conflict detection (no double-booking)
- Frontend: client booking flow (`/professional/[id]` → time picker → confirm), pro accept/decline on `/pro/bookings`, `/pro/calendar` real view
- Email notification stubs (deferred to Phase B for SMS)

#### A.3 Payments (3 weeks)
- Backend: payment intent flow (charge deposit on confirm, balance at completion)
- Integration: **CMI** (Morocco) as primary, **Stripe** as fallback for non-MA cards
- Mobile wallet: at least one of Inwi Money or Orange Money via local gateway
- Frontend: `/checkout` real flow with 3DS support

#### A.4 Reviews (1 week)
- Backend: `Review` model (rating 1–5, comment, booking_id unique, professional response field)
- Trigger only after `completed` status
- Frontend: review prompt 24h after completion, display on professional profile
- Auto-update professional `rating` cache field

#### A.5 Polish & QA (1 week)
- Replace remaining mock data in `dashboard`, `bookings`, `browse`, `favorites`, `professional/[id]`
- Loading/empty/error states
- Mobile responsive QA on golden path

**Validation Gate A:**
- ≥ 50 completed bookings on staging by beta professionals
- ≥ 95% payment success rate
- ≥ 4.3 average rating from beta reviews
- No P0/P1 bugs in booking flow

---

### Phase B — Trust, Discovery, Growth (September–November 2026, ~12 weeks)

**Goal:** Get the platform discoverable, trusted, and sticky. This is what makes it possible to spend on user acquisition.

#### B.1 Search & Filters (3 weeks)
- Backend: PostgreSQL full-text + Elasticsearch (or Postgres `pg_trgm` to start) for professional search
- Geospatial: PostGIS for "professionals within X km"
- Filters: category, price range, rating, language, distance, at-home availability, availability today/this week
- Frontend: `/browse` real filtering UI with map view option

#### B.2 Professional Verification (2 weeks)
- ID document upload + manual review queue (admin panel stub)
- Verification badge on profile
- Trust score = (verification + completed bookings + rating + response rate)

#### B.3 Multi-Language (2 weeks)
- `next-intl` integration
- French (default), Arabic Darija (priority), English (fallback)
- RTL layout for Arabic
- Backend localized error messages

#### B.4 Notifications (2 weeks)
- SMS via **Twilio** or local provider (Infobip/SMSGateway.ma)
- Email via SendGrid/Postmark
- Templates: booking confirmation, reminder (24h, 1h), cancellation, review request, weekly pro summary
- In-app notification center

#### B.5 Messaging (2 weeks)
- ActionCable WebSocket channel between client and professional after booking confirmed
- Image upload in chat (S3)
- Read receipts + typing indicators
- Push notification fallback to email if offline

#### B.6 Favorites & Referrals (1 week)
- Real favorites API (already has frontend stub)
- Referral codes with reward tracking (client → 50 MAD credit, pro → 150 MAD)

**Validation Gate B:**
- 100+ verified professionals live
- 500+ registered clients
- 200+ monthly bookings
- < 5% no-show rate
- 30%+ of clients book a 2nd time within 60 days

---

### Phase C — Scale & Differentiation (December 2026–March 2027, ~16 weeks)

**Goal:** Lock in Casablanca as #1, open Rabat + Marrakech, ship the things competitors don't have.

#### C.1 Analytics for Professionals (3 weeks)
- Dashboard with revenue trends, top services, client retention, busy hours
- Monthly automated email report
- Comparison to category average (anonymized)

#### C.2 Community & Education (4 weeks)
- Private professional forum (basic Discourse-style)
- Tzeyni Academy v1: 3–5 video courses on pricing, marketing yourself, client retention
- Monthly live webinar with a featured professional

#### C.3 Loyalty Program (3 weeks)
- Client tiering: 1 point per MAD, points → discounts
- Professional tiering: Bronze → Silver → Gold → Platinum based on completed bookings + rating
- Higher tiers get featured placement + lower commission (Platinum: 10%)

#### C.4 WhatsApp Business Integration (2 weeks)
- Booking confirmations + reminders via WhatsApp (using Meta Business API)
- Optional "Book via WhatsApp" flow that converts informal chats into Tzeyni bookings

#### C.5 Admin Panel (3 weeks)
- Verification queue
- Dispute resolution workflow
- User management (suspend, refund, review removal)
- Platform analytics (GMV, MAU, conversion funnels)

#### C.6 City Expansion: Rabat + Marrakech (parallel — 8 weeks)
- 30+ professionals recruited per city
- Local influencer partnerships (3–5 per city)
- City-specific landing pages

**Validation Gate C:**
- 500+ professionals across 3 cities
- 3,000+ active clients
- 1,000+ monthly bookings
- ≥ 25% of active pros on a paid premium tier
- Monthly revenue > USD 8K

---

### Phase D — Mobile + Regional (April 2027 onwards)

#### D.1 Native Mobile Apps (12 weeks)
- React Native (one codebase, both stores) — faster than separate Swift/Kotlin given team size
- Biometric login, push notifications, offline browse cache

#### D.2 AI Features
- Recommendation engine ("clients who booked X also booked Y")
- Dynamic pricing suggestions for pros
- No-show probability scoring (require deposit if high risk)
- LLM-based concierge: "Find me a Saturday afternoon makeup artist in Anfa"

#### D.3 Group / Event Bookings
- Bridal packages (3–5 services, multiple clients, one professional or coordinator)
- Recurring bookings (monthly subscriptions for regulars)
- Corporate wellness B2B contracts

#### D.4 MENA Expansion
- **Year 2027:** Egypt (Cairo), UAE (Dubai) soft launches
- **Year 2028+:** Saudi, Tunisia, Jordan

---

## 7. Tech Architecture (Current + Planned)

### Current Stack (verified)
- **Frontend:** Next.js 15 (App Router), React 18, Tailwind CSS, shadcn/ui, framer-motion, react-hook-form
- **Auth:** NextAuth 4 + Devise JWT
- **Backend:** Ruby on Rails 7 (API mode)
- **Database:** PostgreSQL
- **Hosting:** Local Docker (dev); to be deployed

### Add by Phase A
- **Payment:** CMI (primary), Stripe (fallback)
- **File storage:** AWS S3 / Cloudinary for portfolio images

### Add by Phase B
- **Background jobs:** Sidekiq + Redis (for SMS, email, scheduled reminders)
- **SMS:** Twilio + Moroccan provider
- **Email:** Postmark or SendGrid
- **Realtime:** Rails ActionCable
- **Search:** Postgres FTS → Elasticsearch when needed
- **i18n:** next-intl frontend + Rails I18n backend

### Add by Phase C
- **Analytics:** Posthog or Mixpanel
- **Monitoring:** Sentry + Datadog (or NewRelic free tier)
- **CI/CD:** GitHub Actions
- **CDN:** Cloudflare
- **Hosting:** Vercel (frontend) + AWS/Hetzner (backend)

### Code Hygiene Debts to Pay
- Remove `src/lib/mockApi.js` and `mockData.js` page-by-page as real APIs land (track in `/CLAUDE.md` cleanup notes)
- TypeScript migration — defer to Phase C unless team grows
- Test coverage — add Playwright E2E for golden booking path during Phase A

---

## 8. Monetization Strategy

### Revenue Mix (Target by End of Phase C)

| Stream | % of revenue | Mechanism |
|--------|-------------|-----------|
| **Commission** | 60% | 12–15% on booking value (lower than Fresha's 20%) |
| **Premium subscriptions** | 25% | Pro tier 200 MAD/mo (analytics, marketing, priority listing); Premium 400 MAD/mo (Academy, lower commission, featured) |
| **Payment processing** | 10% | 2.9% + 3 MAD per transaction |
| **Featured listings & ads** | 5% | Seasonal promoted placement (weddings, summer) |

### Commission Tiering
- Bronze pro: 15%
- Silver: 13%
- Gold: 12%
- Platinum: 10%

This rewards loyalty *and* makes pros more expensive for competitors to poach.

---

## 9. Success Metrics & KPIs

### North-Star Metric
**Completed bookings per month** — captures pro supply, client demand, and trust simultaneously.

### Phase A targets (by end Aug 2026)
- 50+ verified professionals onboarded
- 200+ registered clients
- 50+ completed bookings in beta
- 4.3+ average rating
- 95%+ payment success rate

### Phase B targets (by end Nov 2026)
- 200+ professionals
- 1,500+ clients
- 300+ monthly bookings
- 30%+ client repeat rate within 60 days
- < 5% no-show rate
- < 3% dispute/refund rate

### Phase C targets (by end Mar 2027)
- 500+ professionals (3 cities)
- 5,000+ clients
- 1,500+ monthly bookings
- 25%+ pros on paid tier
- USD 100K+ annual revenue run-rate
- 4.5+ rating, < 2% dispute rate

### End-of-2027 targets
- 2,000+ professionals
- 20,000+ clients
- 8,000+ monthly bookings
- USD 500K+ ARR
- Break-even on unit economics

---

## 10. Risks & Mitigation

| # | Risk | Likelihood | Impact | Mitigation |
|---|------|------------|--------|-----------|
| 1 | **WhatsApp/Instagram informal channels stay dominant** | High | High | Ship WhatsApp Business integration in Phase C; make booking faster than a DM; pro tools (analytics, payments) WhatsApp can't match |
| 2 | **Fresha or Booksy enters Morocco** | Medium | High | Lock pros with loyalty tiers (lower commission for veterans); build community moat; speed > everything |
| 3 | **Hany.ma launches focused beauty vertical** | Medium | Medium | Out-execute on beauty specialization, women narrative, premium UX |
| 4 | **Bad at-home incident (safety)** | Medium | Very High | Verification mandatory before going live; insurance partnership in Phase B; in-app SOS button; vet all pros manually until ~500 |
| 5 | **Payment integration delays / CMI issues** | Medium | High | Stripe as fallback from Day 1; Phase A includes 1-week buffer for payment gotchas |
| 6 | **Slow professional acquisition** | High | High | Founder + dedicated person on Instagram DMs for first 100 pros; referral bounty 150 MAD; beauty school partnerships |
| 7 | **Cash-flow before break-even** | High | High | Bootstrap to Phase A; raise angel/seed only after Validation Gate A (real metrics > deck); revenue-based financing as alternative |
| 8 | **Worker classification regulation tightens** | Low | High | Clear ToS positioning pros as independent contractors; consult lawyer at Phase B; insurance offering helps |
| 9 | **Team scaling friction** | Medium | Medium | Hire customer success + ops in Phase B before scaling marketing; product/eng stays small until Phase C |
| 10 | **Currency / macro slowdown in Morocco** | Medium | Medium | Stay cost-disciplined; price in MAD; focus on Casablanca high-income segment first |

---

## 11. Immediate Next Actions (next 30 days)

> Concrete, in order. Each item should have a single owner.

### Week 1
- [ ] Lock Phase A scope (Services + Bookings + Payment + Reviews). No additions until Validation Gate A.
- [ ] Backend: design `Service` and `Booking` schemas; share migration draft for review
- [ ] Frontend: identify every component currently using `mockData.js` and tag for replacement (audit in repo)
- [ ] Open CMI merchant account application (longest lead time — start now)

### Week 2
- [ ] Backend: ship `Service` CRUD endpoints + tests
- [ ] Frontend: wire `/pro/services` to real API
- [ ] Begin Stripe sandbox integration in parallel with CMI
- [ ] Recruit 10 beta professionals (Instagram DM outreach using your network)

### Week 3
- [ ] Backend: `Booking` model + state machine + conflict detection
- [ ] Frontend: client booking flow on `/professional/[id]`
- [ ] Pro side: accept/decline UI on `/pro/bookings`

### Week 4
- [ ] CMI integration end-to-end (deposit charge on booking confirm)
- [ ] Email notification stubs (Postmark sandbox)
- [ ] First 5 real bookings on staging with beta professionals
- [ ] Retrospective + plan Phase A weeks 5–12

### Ongoing (every week)
- 5+ hours founder/lead conversations with beauty professionals (insight gathering)
- Weekly metric review (signups, bookings, completion rate, rating)
- Update this roadmap when reality diverges — it's a living doc

---

## Appendix — Decisions Already Made (Don't Re-Litigate)

These were settled during 2025–early 2026 exploration; revisit only with strong evidence:

- **No OTP at registration** — backend doesn't support it, and email/phone uniqueness + post-booking verification is sufficient.
- **Frontend label is `professional`, backend role is `super_manager`** — translated via `FRONTEND_ROLE_MAP` initializer.
- **`pro_account_id` is the onboarding gate**, not a separate flag.
- **`service_location` enum is `home` / `boutique` / `both`** (not `at_home` / `at_salon`).
- **Rails + Next.js + Postgres + Redis** — no rewrite considerations until Phase D.
- **NextAuth v4** stays — v5/Auth.js migration only if forced.
- **Commission model** with optional premium subscription, not subscription-primary.

---

*This document replaces all prior roadmaps. Review quarterly. When reality diverges, edit this file directly — don't fork a new doc.*
