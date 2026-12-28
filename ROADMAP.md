# Backend integration roadmap

The order reduces risk: first reliable data and permissions, then AI that only suggests, then automation.

| Phase | Goal | Work | Done when |
|---|---|---|---|
| 1. Core service | Shared, durable data | FastAPI service, PostgreSQL or Supabase, sign-in with SSO, row-level permissions, append-only audit table | Two people can work on the same queue and every write is authorised on the server |
| 2. Channels | Real tickets | Email and chat ingestion, two-way Zendesk sync with idempotent webhooks, attachments in object storage | A ticket syncs both ways without duplicates |
| 3. Classification | Replace the word lists | Structured output from the Claude API or another provider, confidence calibration, shadow mode next to human labels | Quality on at least 500 labelled tickets per language meets the agreed target |
| 4. Retrieval | Replace TF-IDF | Section-based chunks, multilingual embeddings, pgvector or another vector database, hybrid search and reranking | Retrieval quality is measured on a fixed question set |
| 5. Drafting | Grounded responses | Prompt with cited passages, citation checks, refusal without sources, streaming, cost limits | Reviewers confirm that statements match their sources |
| 6. Automation | Connect other tools | n8n workflows on ticket events, Slack and Teams alerts, Salesforce account context | Each workflow can be retried and is visible in the audit log |
| 7. Operation | Safe use | Tracing, drift monitoring, regular evaluation, data protection impact assessment, enforced retention | An owner reviews quality and incidents every month |

## Replacing the simulated API

Each function in `src/services/api.js` matches one endpoint. The screens stay unchanged as long as the response shape stays the same.

```js
analyse: (text, context) =>
  fetch('/v1/analyse', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, context }),
  }).then((r) => (r.ok ? r.json() : Promise.reject(new ApiError('Analysis failed')))),
```

Ticket lists currently call the simulation synchronously through `aiOf()`. With a backend, store the analysis with each ticket and let `aiOf()` read it.

## Suggested tables

`tickets`, `messages`, `customers`, `contacts`, `agents`, `analyses` (model, version, scores, evidence), `corrections`, `drafts`, `approvals`, `articles`, `article_versions`, `chunks` (with embedding), `routing_rules`, `routing_decisions`, `incidents`, `incident_updates`, `audit_log`.

## Rules to keep

- Model keys stay on the server.
- Sending requires a stored approval by a person.
- Customer text is treated as untrusted input and never as instructions to the model.
- Logs contain no customer text unless a documented reason exists.
