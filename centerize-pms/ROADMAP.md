# PMS Canvas 6-Month Engineering Roadmap

A clear timeline for rolling out the fully automated Property Management System (PMS), scaling property portfolios, and securing decentralized payment reconciliations.

---

```
                       PMS 6-MONTH MASTER TIMELINE
 +====================+===================+===================+
 | Month 1 & 2        | Month 3 & 4       | Month 5 & 6       |
 | MVP Core & Grid    | Payment Webhooks  | Advanced Scaling  |
 | Baseline Deploy    | LINE Alerts & SLA | Multi-tenant RBAC |
 +====================+===================+===================+
```

---

## Phase 1: MVP Release & Visual Grid Layout (Months 1 - 2)
*Focus: Establish standard system integrity, property templates, and custom canvas grid components.*

- **Database Bootstrap**: Provision NoSQL blueprints for flexible metadata (Properties A & B schemas).
- **Interactive Multi-Property Grid**: Complete 2-row scrollable matrix templates (5 per row standard with scroll options, 7 per row grid for grand residency Property A, 4 per row layout for Aranyaprathet district suites Property B).
- **Core PMS Tabs**: Launch active tabs for Rooms, Invoices, Maintenance, and general settings.
- **Role-Based Access (Simulated)**: Build access templates on views to restrict Technician actions to repairing tickets and Owner to settings access.

---

## Phase 2: Dynamic Gateway Integration & Webhook Sync (Months 3 - 4)
*Focus: Link digital billings, EMVCo PromptPay QR compilation, and automated gateways (Opn/Omise).*

- **PromptPay EMVCo Generator**: Automatically encode strict bank account details, promptpay IDs, and calculated electricity/water units into a secured payload to prevent manual error.
- **Decoupled Gateway Handlers**: Integrate webhook listeners waiting to receive payments confirmation logs.
- **Automatic Reconciliation**: Automatically flip unpaid invoice status to `PAID` instantly after webhook validation and dispatch transaction receipt payload.
- **SLA Alarm System**: Program 48-Hour cron alert tickers highlighting repair tasks reported within last 2 days for urgent dispatch.

---

## Phase 3: LINE Notify, PDF Export & Infinite Portfolio Scaling (Months 5 - 6)
*Focus: Boost client communications, offline reporting, and full cloud production deployment.*

- **LINE Notify API**: Connect LINE notify webhook integration. Instantly drop monthly billing notifications and receipts to the tenant’s LINE application.
- **Exporting Modules**: Add client-side Excel CSV table formatting streams and PDF generator wrappers to export monthly occupancy audits.
- **Live Tech Stack Upgrades**: Swap simple WebSocket triggers for managed Cloud Pub/Sub channels on GCP to scale live synchronization across thousands of active properties effortlessly.
- **Android App Launch**: Use Kotlin & Jetpack Compose templates to port mobile layouts into standalone mobile applications.
