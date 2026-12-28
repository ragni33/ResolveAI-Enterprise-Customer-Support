# What is simulated and what is real

| Capability | In this prototype | Label in the app |
|---|---|---|
| Classification, intent, urgency, frustration, sentiment | Weighted word lists in English and German. Confidence is derived from scores and is not calibrated | Simulated AI |
| Language detection | Counts typical function words and characters. Knows English and German only | Simulated AI |
| Duplicate detection | Shared terms, customer and invoice number | Simulated AI |
| Response drafts | Prepared sentences chosen by category, tone and retrieved source | Simulated AI |
| Translation | Prepared sentence pairs and demo translations. Edited text cannot be translated | Explained when switching |
| Conversation summary | Picks sentences from the first and latest message | Simulated AI |
| Knowledge retrieval | Working TF-IDF search with cosine similarity. No embeddings | Simulated RAG |
| Answers from knowledge | Quotes the best passages, and declines below a minimum score | Simulated RAG |
| Forecast | Weekday averages with a linear trend and a range from past deviations | Demonstration |
| Sensitive data detection | Text patterns for IBAN, card, email, phone, password and user ID | Pattern-based |
| Accuracy on held-out examples | **Really measured** in the browser on 42 labelled examples | Measured here |
| SLA targets, routing, permissions, audit log | Working logic, in the browser only | Not labelled |
| Historical figures, acceptance and correction rates | Calculated from generated tickets with a fixed random seed | Illustrative data |
| Hours saved | Your own minutes per task multiplied by synthetic volumes | Estimate |
| Zendesk, Salesforce, Teams, Slack, n8n | Configuration previews only | Planned or simulated |
| Sending, retention schedules, data region | Nothing is sent, deleted on a schedule or hosted | Explained in place |

## About the accuracy figure

The classifier reaches about 71% on the held-out set and 100% on the demo tickets. The demo tickets are not a fair test, because the word lists were written alongside them. The held-out examples were written afterwards and were not used for tuning. With 42 examples the figure is only a rough indication. If you change the lexicon, write new test examples before you quote a number.

## Not claimed

ResolveAI has no production deployment, customers, certified GDPR compliance or measured business savings.
