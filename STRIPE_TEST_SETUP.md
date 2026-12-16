# LAUNCH CTRL — sandbox checkout

This is a private integration test surface, not the live shop. It is not linked from the public marketing pages, and is excluded from indexing. API requests are disabled unless all test configuration is present; live keys are always rejected. Use synthetic customer details and Stripe test cards only.

## Stripe sandbox catalog

Create four active, EUR, per-unit, licensed Prices in the same Stripe sandbox. The server verifies their amount, mode, currency and monthly interval before creating a Checkout Session.

| Product | Amount | Mode | Environment variable |
| --- | ---: | --- | --- |
| LAUNCH CTRL Quickstart | 890 EUR | One-time | STRIPE_TEST_PRICE_QUICKSTART |
| PIT CREW Essential | 99 EUR | Monthly | STRIPE_TEST_PRICE_ESSENTIAL |
| PIT CREW Growth | 249 EUR | Monthly | STRIPE_TEST_PRICE_GROWTH |
| PIT CREW Performance | 499 EUR | Monthly | STRIPE_TEST_PRICE_PERFORMANCE |

Scope is the previously displayed indicative package; no real service order or provision is created by a test payment. Full Build, Rebuild, Cross-Border, Shop Build and Full Spec remain quote-based until individually agreed.

## Vercel environment configuration

Configure only the authorized Preview branch. The API refuses requests on Vercel Production and Development. Do not place secret values in Git, chat, source code, public environment variables or URLs.

- `STRIPE_TEST_ENABLED=true` only when ready to test (otherwise omit or false).
- `STRIPE_TEST_SECRET_KEY`: restricted sandbox key beginning `rk_test_` with only Prices read, Checkout Sessions write/read and Customer Portal sessions write permissions; check the sandbox request logs for any missing permissions. All live keys and unrestricted test keys are rejected.
- `STRIPE_TEST_ACCESS_TOKEN`: strong random secret, at least 32 characters, shared privately with the authorized tester; generate privately and enter directly into Vercel.
- `STRIPE_TEST_ORIGIN`: exact HTTPS origin of the authorized deployment, without trailing slash.
- All four `STRIPE_TEST_PRICE_*`: sandbox `price_...` IDs, not product IDs.
- Configure the Customer Portal in the same sandbox to support test subscription self-service.

After deployment, visit `/checkout-test?lang=ro` and enter the private access code. No API credentials are stored in the browser; the tester code is re-entered after returning from Stripe. Stripe hosts all card entry. Review success, decline, 3DS, cancel, expiry, renewal and portal cancellation in the sandbox dashboard.

Run `npm test` for mock server tests. These do not contact Stripe and are not a replacement for end-to-end sandbox testing.

## Before real checkout

Do not change the test endpoint to accept live keys. Implement a separate production checkout with approved final pricing, contract and consumer disclosures, tax/invoicing review, verified provider identity, authenticated or securely bound order/customer ownership, durable order/payment and subscription event storage, signed Stripe webhooks with deduplication and idempotent fulfillment, distributed abuse protection, and authenticated customer portal access. No fulfillment is performed by this test implementation. Returning from checkout does not in itself establish payment. This test page verifies the Checkout Session with Stripe before showing a paid test state.

References: https://docs.stripe.com/api/checkout/sessions/create ; https://docs.stripe.com/checkout/fulfillment ; https://docs.stripe.com/testing ; https://docs.stripe.com/api/customer_portal/sessions/create

## Invoice and webhook sandbox QA

New Checkout sessions require a billing address, offer optional business tax-ID collection and generate a post-payment invoice for Quickstart. Subscriptions continue to use Stripe Billing invoices. Existing test sessions are unchanged. Stripe Tax remains off pending confirmed legal entity and tax configuration; these documents are test invoices, not Romanian fiscal-compliance approval.

Set `STRIPE_TEST_WEBHOOK_SECRET` privately on the authorized deployment from the sandbox event destination for `/api/stripe-test-webhook`. Choose only the event types listed in the handler's EVENTS set. Verify delivery using the Stripe event destination delivery log and Vercel diagnostic logs (event ID and type only). The handler accepts only signed test events with fresh timestamps and performs no fulfillment or outbound email. It is not a production webhook: durable event storage, event-to-order ownership, idempotent fulfillment, retries, and operational handling must be implemented separately before live use.

Review sandbox Billing email settings and authorized tester inbox; an email address on an invoice is not proof of email delivery. Test renewal with a Stripe Billing simulation/test clock and verify an invoice with billing_reason subscription_cycle and status paid; check the corresponding delivery log.
