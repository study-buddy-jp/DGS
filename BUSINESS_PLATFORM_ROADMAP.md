# DGS Business-First Platform Roadmap

## Product direction
DGS serves both individuals and businesses, with businesses as the primary recurring-revenue segment. The platform should reduce the need to buy and manage several disconnected tools by bringing useful business workflows together.

## Primary navigation
- Home: discovery and personalized shortcuts.
- Marketplace: products and professional services.
- AI Studio: owner-configured chatbots and future AI productivity tools.
- Business Hub: business operations, customer acquisition and opportunities.
- Me: profile, wallet, transactions, orders, subscriptions and bots.

Learning remains available under Business Hub resources; it is no longer a primary navigation destination.

## Revenue model
1. Business subscriptions for recurring workspace capabilities.
2. AI automation subscriptions with transparent usage allowances.
3. Marketplace commissions on completed transactions.
4. Pay-per-use document and professional services.
5. Optional promoted listings and marketing services.
6. DGS Coins for eligible metered services, with clear conversion, expiry and refund terms.

Do not introduce hidden recurring charges, guaranteed-earnings claims, or paid features that are only static mockups. Clearly disclose renewals, fees, usage limits and refund rules.

## Delivery phases
### Phase 1 — Navigation and workspace foundation
- Reframe homepage and primary navigation around business productivity.
- Add Business Hub as the entry point to existing business-related DGS services.
- Preserve learning content inside Business Hub resources.
- Clearly label planned tools as coming next until their workflows are implemented and tested.

### Phase 2 — Business operations MVP
- Business profile and workspace ownership.
- Product/service catalogue and inventory.
- Customer directory.
- Orders, quotations, invoices and receipts.
- Transaction history and basic sales summaries.

### Phase 3 — AI automation
- Owner-isolated chatbot configuration and knowledge.
- Customer enquiry and order workflows.
- Usage metering, subscription status and renewal handling.
- Human handoff and owner notifications.

### Phase 4 — Marketing and documents
- Campaign planning and approved content generation.
- Product catalogue and promotional assets.
- CVs, proposals, business plans and business documents.
- Pay-per-use checkout and fulfilment tracking.

### Phase 5 — Booking and services marketplace
- Appointment and reservation management.
- Provider profiles, service listings and order fulfilment.
- Commission accounting and dispute/refund workflows.

### Phase 6 — Analytics and scale
- Sales, customer and product analytics.
- Multi-user business roles and permissions.
- Exportable reports and integrations.

## Engineering and release safeguards
- Additive Supabase migrations only; do not alter or drop existing tables without explicit review.
- Enforce owner-level access on every business record and API endpoint.
- Use idempotent payment fulfilment and transaction-safe wallet operations.
- Test mobile layouts, empty states, loading states, access control and payment failure paths.
- Do not advertise planned capabilities as available.
- Keep changes on feature branches until builds and integration tests pass; production deployment is a separate release step.
