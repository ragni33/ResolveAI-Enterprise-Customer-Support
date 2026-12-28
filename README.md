# ResolveAI

An interactive front-end prototype of an AI-assisted customer support operations platform for mid-sized and large companies. It covers the whole path of a support ticket: classification, routing, drafting with human approval, service levels, incidents, knowledge, analytics and AI governance.

> **This is a prototype.** Haldenworks (the vendor in the demo), its customers, staff and conversations are fictional. No language model is called, no integration is connected and no data leaves the browser. See [What is simulated](docs/SIMULATED_CAPABILITIES.md).

## Try it without installing anything

Open `resolveai-demo.html` in a browser. It is the complete app in one file.

## Run it from source

Requires Node.js 20.19 or newer. No API keys are needed.

```bash
npm install
npm run dev        # development server, prints a local address
npm test           # unit tests for the logic and AI simulation
npm run build      # production build in dist/
npm run preview    # serve the production build
```

`npm run build:single` creates one self-contained HTML file in `dist-single/`. `npm run build:embed` creates a library in `dist-embed/` for pages that already load React 18.

## Modules

| Module | What you can do |
|---|---|
| Command Center | Read live and historical key figures, filter by period and department, open urgent tickets, simulate incoming tickets |
| Unified Inbox | Search, filter, sort and bulk-edit tickets, read English and German conversations, reply, add internal notes |
| Ticket Intelligence | See category, intent, sentiment, urgency, frustration, topics and duplicates with their evidence, correct them, or analyse your own text |
| Response Copilot | Review drafts, change tone and language, trace each statement to a source, approve before sending |
| Routing and Escalation | Follow tickets from category to department, inspect decisions, override them, edit rules, balance workload |
| SLA and Incidents | See every deadline on one time axis, escalate, manage incidents, owners, severity and timelines |
| Knowledge Hub | Search and edit versioned articles, ask questions and follow the retrieval steps |
| Experience Analytics | Explore sentiment, satisfaction, causes, forecast, agents, channels and AI acceptance with shared filters |
| Quality and Governance | Compare measured and illustrative figures, review uncertain results, set oversight controls, test sensitive data detection, export the audit log |
| Settings and Integrations | Manage team, permissions, SLA targets, thresholds, automations, retention and integration previews |

## A five-minute tour

1. **Command Center:** choose "Simulate incoming ticket". The ticket is classified, linked to the open incident and routed.
2. **Inbox, RA-4181:** draft a reply in German, switch it to English, then open the approval step.
3. **Copy an IBAN into the draft:** sending is blocked until it is hidden.
4. **Routing, RA-4178:** a cancellation landed in Billing. The flow shows why, and one click corrects it.
5. **Governance:** compare the accuracy that is really measured with the illustrative figures beside it. Your actions are in the audit log.
6. **Settings, Demo workspace:** let the next AI request fail to see error handling, or reset everything.

The demo clock starts on Tuesday, 17 November 2026, 10:42 CET and then runs in real time. Changes are kept in the browser's local storage.

## Project structure

```
src/
  screens/      one file per module
  components/   reusable interface parts, charts, composer, brand
  data/         synthetic datasets
  services/     simulated API, demo clock, persistence
  logic/        SLA, routing, metrics, formatting
  ai/           simulation: classification, retrieval, drafting, forecast, evaluation
  store/        application state and all actions
  styles/       design tokens and styles
tests/          unit tests
docs/           architecture, simulated capabilities, roadmap
```

More detail: [Architecture](docs/ARCHITECTURE.md), [Simulated capabilities](docs/SIMULATED_CAPABILITIES.md), [Backend roadmap](docs/ROADMAP.md).

## Built with

React 18, Vite, lucide-react icons and the Instrument Sans typeface (SIL Open Font License). Charts are drawn with plain SVG and need no chart library.
