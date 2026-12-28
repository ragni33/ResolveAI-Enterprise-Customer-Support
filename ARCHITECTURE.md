# Architecture

## Layers

```mermaid
flowchart LR
  S[screens] --> C[components]
  S --> ST[store: state and actions]
  C --> ST
  S --> API[services/api]
  C --> API
  ST --> L[logic: SLA, routing, metrics]
  API --> AI[ai: simulation]
  ST --> AI
  D[data: synthetic datasets] --> ST
  D --> L
```

| Layer | Responsibility | Replace with |
|---|---|---|
| `services/api.js` | Async boundary for analysis, drafts, retrieval and sending. Adds latency and optional failures | `fetch` calls to a backend. Suggested endpoints are noted at each function |
| `ai/` | Pure functions without browser access | Model and retrieval services |
| `logic/` | Pure functions for deadlines, rules, scores and metrics | Can move to the backend, or stay for instant previews |
| `store/` | One immutable state object. `actions.js` is the only place that writes it | Server state plus optimistic updates |
| `data/` | Demo content | PostgreSQL tables |

## State and consistency

- Screens subscribe through `useStore`, built on React's `useSyncExternalStore`. There is no state library.
- A classification is never copied into the ticket. `aiOf(ticket)` derives it and applies human corrections on top, so a correction reaches every screen at once.
- Deadlines are derived from creation time, priority and the current policy. Changing a target in Settings immediately changes the inbox, horizon and counters.
- Every write action checks the role permission, changes the state and writes an audit entry.
- Local storage holds the state. If it is unavailable, the app runs without saving.

## A ticket's path

1. `ingest()` adds the ticket.
2. `ai/classify.js` returns category, confidence, evidence, sentiment, urgency, frustration, topics and language.
3. At or above the confidence threshold, `logic/routing.js` applies the rules in order and scores every agent in the department by language, skill, workload, seniority and availability. Below it, the ticket waits for manual triage.
4. `api.draft()` retrieves passages and assembles a draft. Each factual sentence carries the article section that supports it.
5. The approval dialog checks for sensitive data, language mismatch and low confidence. `api.send()` rejects a message without `approvedBy`.
6. The reply, feedback and audit entries are stored, and the resolution clock pauses.

## Design system

`styles/tokens.css` holds all colors, radii and the typeface for light and dark appearance.

- **Teal** marks human action and healthy states.
- **Lavender** always marks AI output, so its origin is visible without reading a label.
- The **thread glyph** draws a conversation as bars below (customer) and above (support) a line. Its end shows who has the next move.
- The chart palette was checked for contrast and color vision deficiencies in both appearances. Every chart has a table view.

## Current limits

- Permissions are only enforced in the browser. A backend must enforce them.
- One user and one tab. There is no real-time collaboration.
- The interface is in English. Customer content and drafts are in English and German.
