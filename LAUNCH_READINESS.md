# LAUNCH CTRL — Release readiness

Status recorded 2026-12-17. This is an internal engineering checklist, not a launch authorization or legal notice.

## Verified in isolated commercial preview
- [x] Latest audited code before QA gate hardening: `072510df4e3827c8d4ddc4a9a6f41e02a51d8798`.
- [x] Responsive QA and unit tests: [GitHub Actions](https://github.com/ghergabrieli-cyber/launch-ctrl/actions/runs/50080248561).
- [x] Lighthouse and automated accessibility QA: [GitHub Actions](https://github.com/ghergabrieli-cyber/launch-ctrl/actions/runs/50080248574).
- [x] Automated mobile flow: first-visit ignition, skip, auto-finish, no replay button, reduced motion; DYNO and REBUILD handoff; language navigation.
- [x] Contact: actual synthetic request on protected preview accepted by Resend and reported Delivered; mailbox arrival confirmed by owner. API key and temporary recipient configured as branch-scoped Vercel secrets; no production variables created.
- [x] Stripe sandbox has a separate test branch and webhook deployment. Owner previously verified cancellation return; test receipt and invoice received. Do not mix live and sandbox credentials.

## Language audit — commercial preview only
- Reviewed the 165 HTML source files for locale/route consistency, including 162 matching public language variants, plus isolated legacy/sandbox/legal pages. Reviewed shared dynamic UI copy and corrected selected phrasing, count grammar, privacy navigation and localized home structured data.
- Preliminary privacy notice remains explicitly unapproved and noindex; its existing body statements are unchanged. Final language review by humans and final legal review remain required.
- [x] 2026-12-26 — Builds now directs standalone localization requests to Cross-Border (existing copy, from €390). For new builds, DYNO separates setup with supplied translations, optional localization (from €190 per extra language), and market adaptation (from €650). Rates and calculation rules are unchanged.

## QA regression gates
- Lighthouse minimums: performance 95, accessibility 100, best practices 95, SEO 95, on the six representative checks. These are engineering thresholds, not a guarantee of accessibility compliance or every user's device speed.
- Responsive browser QA exercises the candidate CSP from vercel.json in enforcement mode on localhost only. Deployment headers are unchanged; verify real Preview behavior before promoting the candidate header to enforcement.
- Browser QA blocks live APIs and external requests. No test creates a real order or charge.

## Before production — blocking
- [ ] Review final contact and privacy copy with the owner and qualified adviser. Final controller/PFA identity, professional contact, legal bases, retention and deletion workflow, data processors/transfers, and rights/complaint information require final decisions; do not publish placeholders as completed notices.
- [ ] Prepare final B2B/B2C service terms and contract (scope, explicit acceptance, pricing/tax, changes, delivery, cancellation/withdrawal as applicable, refund/dispute handling, subscriptions/renewals). Have qualified legal/fiscal review before going live. Do not invent fiscal or commercial rules.
- [ ] Decide hosting that permits commercial use. Vercel Hobby is restricted to personal/noncommercial use. Do not upgrade or purchase without owner's approval.
- [ ] Register selected domain only after approval; configure DNS and TLS. Update canonical URLs, hreflang, Open Graph, sitemap and robots to the final host; test redirects and indexing.
- [ ] Establish professional mailbox and verify Resend sending domain. Configure separate production sending credentials and recipient; verify end-to-end from the final domain.
- [x] Preview code (2026-12-26). Keep the 10 requests/minute per-instance IP cap and reject requests without a valid client address. Identical outgoing messages within one environment share a Resend idempotency key across instances. Resend keeps the key for 24 hours, including intentional identical resubmissions. Changed messages are distinct. Mock tests only.
- [ ] Verify the actual client address header on a normal Preview contact submission before production. Missing or invalid addresses yield 503. Confirm provider acceptance and inbox delivery with an approved test recipient.
- [ ] Distributed rate limiting remains unverified. In the intended Vercel project, review existing Firewall rules and cost first. Proposed rule for review only — request method POST AND path /api/lead (include the trailing slash variant if routed), fixed window 10 requests per 60 seconds per IP. Start in Log mode, review legitimate shared-network traffic, then approve enforcement (429) separately. Counters are regional. Verify unrelated routes remain unaffected. Revert to Log mode if genuine submissions are blocked. No firewall configuration is applied by this commit.
- [ ] Keep sandbox test-only checkout routes and fixtures unindexed and disabled for public production. Reconcile already tested sandbox changes with commercial code; preserve credentials in their isolated scopes.
- [ ] Confirm B2B/B2C invoice/tax configuration with owner and qualified adviser; implement separate production Checkout Sessions, restricted keys, signed webhooks, idempotent fulfillment/event storage, order/customer binding, subscription renewal and cancellation handling. Verify sandbox paths without live charges, then repeat go-live checklist.
- [ ] Final six-language human review, keyboard/screen-reader manual checks, representative browsers and mobile devices, final domain links and SEO, real production contact test; verify launch approval before deploying public commercial changes.

References: [Resend idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys), [Vercel Hobby plan](https://vercel.com/docs/plans/hobby), [Vercel domains](https://vercel.com/docs/domains/set-up-custom-domain), [Vercel WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting), [OWASP CSP](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html), [Stripe go-live checklist](https://docs.stripe.com/get-started/checklist/go-live).
