/** Synthetic knowledge base. Each section is one retrievable passage. */
const art = (id, type, title, lang, owner, version, updated, tags, sections, history) => ({ id, type, title, lang, owner, version, updated, tags, sections: sections.map(([h, body]) => ({ h, body })), history, status: 'published' });

export const ARTICLE_TYPES = [
  ['product', 'Product documentation'], ['troubleshooting', 'Troubleshooting guides'], ['billing', 'Refund and billing policies'],
  ['policy', 'Company policies'], ['faq', 'Frequently asked questions'], ['procedure', 'Internal procedures'],
];

export const ARTICLES = [
  art('KB-101', 'troubleshooting', 'Workflow runs fail with error 503', 'en', 'sunniva', '3.2', '2026-11-12', ['outage', 'flow', 'sync'], [
    ['Symptoms', 'Workflow runs or scheduled syncs stop with "503 service unavailable". Several workflows or connectors fail at the same time.'],
    ['Check the scope', 'Ask when the failure started and which regions are affected. If more than one customer reports 503 errors, link the ticket to the open incident instead of troubleshooting individually.'],
    ['What happens to queued jobs', 'Jobs that fail with 503 are stored for 72 hours and replayed automatically after recovery. Customers do not need to restart them and no data is lost.'],
    ['Customer updates', 'For severity 1 incidents, send an update every 30 minutes. Never promise a recovery time that the incident commander has not confirmed.'],
  ], [['3.2', '2026-11-12', 'Added replay window of 72 hours'], ['3.1', '2026-08-02', 'Clarified update frequency'], ['3.0', '2026-03-18', 'Rewritten for the new runner infrastructure']]),
  art('KB-102', 'troubleshooting', 'Workflows brechen mit Fehler 503 ab', 'de', 'emre', '1.4', '2026-11-12', ['outage', 'flow', 'sync'], [
    ['Symptome', 'Workflows oder geplante Synchronisationen brechen mit Fehler 503 ab. Oft sind mehrere Verbindungen gleichzeitig betroffen.'],
    ['Zwischengespeicherte Aufträge', 'Fehlgeschlagene Aufträge werden 72 Stunden gespeichert und nach der Wiederherstellung automatisch erneut ausgeführt. Es gehen keine Daten verloren.'],
    ['Kommunikation', 'Bei Störungen der Stufe 1 erhalten Kunden alle 30 Minuten ein Update. Nennen Sie keine Wiederherstellungszeit, die nicht bestätigt ist.'],
  ], [['1.4', '2026-11-12', 'Aufbewahrung auf 72 Stunden angepasst'], ['1.0', '2025-10-06', 'Erste Fassung']]),
  art('KB-110', 'product', 'API rate and burst limits', 'en', 'jonas', '2.1', '2026-09-30', ['technical', 'api'], [
    ['Workspace limit', 'Business and Enterprise workspaces can send 600 API requests per minute. Team workspaces can send 120.'],
    ['Burst limit', 'A separate burst limit of 20 requests per second applies to every workspace. Batches above it receive HTTP 429 even when the minute limit is not reached.'],
    ['Recommended retry', 'Wait for the number of seconds in the Retry-After header, then retry with exponential backoff. Spread batches over several seconds.'],
  ], [['2.1', '2026-09-30', 'Documented burst limit'], ['2.0', '2026-01-15', 'New limits for Business plan']]),
  art('KB-111', 'troubleshooting', 'Webhook events arrive twice', 'en', 'priyanka', '1.1', '2026-11-13', ['technical', 'webhook'], [
    ['Cause', 'Connector 4.8 waits 5 seconds for a webhook endpoint to answer. Slower endpoints receive the same event again as a retry. The event ID stays the same.'],
    ['Immediate fix', 'Answer the webhook with status 200 first and process the payload afterwards. Ignore events whose ID was already processed.'],
    ['Raise the timeout', 'Senior support engineers can raise the webhook timeout to 15 seconds for a workspace under Admin › Connectors › Limits.'],
  ], [['1.1', '2026-11-13', 'Added timeout setting'], ['1.0', '2026-11-10', 'First version']]),
  art('KB-112', 'troubleshooting', 'CSV-Import bricht bei grossen Dateien ab', 'de', 'lukas', '2.0', '2026-10-21', ['technical', 'import'], [
    ['Ursache', 'Der Import über den Browser ist auf 50 MB und 300 000 Zeilen begrenzt. Grössere CSV-Dateien brechen mit einer Timeout-Fehlermeldung ab.'],
    ['Lösung', 'Teilen Sie die Datei in Teile unter 50 MB auf oder verwenden Sie den Stapelimport unter Flow › Import › Stapel. Der Stapelimport verarbeitet Dateien bis 2 GB.'],
  ], [['2.0', '2026-10-21', 'Stapelimport ergänzt'], ['1.0', '2025-06-11', 'Erste Fassung']]),
  art('KB-113', 'troubleshooting', 'Vault search returns no results', 'en', 'emre', '1.3', '2026-11-16', ['technical', 'vault', 'search'], [
    ['Check the index status', 'Open Admin › Vault › Search index. If the status is "lagging", new and changed documents appear in search only after the backlog is processed. The documents themselves are safe.'],
    ['Workaround', 'Documents can still be opened through folders and direct links while the search index catches up. A filter by folder does not use the index.'],
  ], [['1.3', '2026-11-16', 'Linked to INC-217'], ['1.2', '2026-05-04', 'Added workaround']]),
  art('KB-120', 'procedure', 'Restore SSO after a certificate change', 'en', 'tomasz', '2.4', '2026-10-05', ['access', 'sso'], [
    ['Recognise the problem', 'After a customer rotates the SSO certificate, sign-in fails with "invalid SAML signature" for everyone at once.'],
    ['Update the trust', 'Ask for the metadata URL of the identity provider, never for a private key. Import it under Identity › Trust, then test with one user before enabling it for all.'],
    ['Emergency access', 'If more than 100 users are locked out, a lead can activate emergency sign-in by email link for 4 hours. Record the approval in the ticket.'],
  ], [['2.4', '2026-10-05', 'Added emergency access'], ['2.3', '2026-04-22', 'Updated menu names']]),
  art('KB-121', 'faq', 'Reset two-factor authentication', 'en', 'amara', '1.6', '2026-09-08', ['access', '2fa'], [
    ['Who can reset it', 'A workspace administrator can reset two-factor authentication under Identity › People. The person then sets it up again at the next login.'],
    ['No administrator available', 'Support can reset two-factor codes after an identity check: a call back to the number on the account and confirmation from a second contact.'],
  ], [['1.6', '2026-09-08', 'Identity check clarified']]),
  art('KB-122', 'faq', 'Permission denied for new users', 'en', 'amara', '1.2', '2026-08-19', ['access', 'roles'], [
    ['Cause', 'New accounts have no role until an administrator assigns one. Until then Vault shows "permission denied".'],
    ['Assign roles in bulk', 'Select the people under Identity › People, choose Assign role and pick the role. Changes apply within 5 minutes. The customer administrator must confirm the list first.'],
  ], [['1.2', '2026-08-19', 'Bulk assignment added']]),
  art('KB-123', 'faq', 'Gesperrtes Konto entsperren', 'de', 'tomasz', '1.0', '2026-07-14', ['access', 'login'], [
    ['Automatische Sperre', 'Nach drei falschen Passwörtern wird ein Konto für 30 Minuten gesperrt. Danach ist die Anmeldung wieder möglich.'],
    ['Sofort entsperren', 'Ein zweiter Administrator kann den Zugang unter Identity › Personen sofort entsperren. Ohne zweiten Administrator prüft der Support die Identität per Rückruf.'],
  ], [['1.0', '2026-07-14', 'Erste Fassung']]),
  art('KB-201', 'billing', 'Correct a wrong seat count on an invoice', 'en', 'celia', '2.2', '2026-10-28', ['billing', 'invoice'], [
    ['Check the contract', 'Compare the seats on the invoice with the latest contract amendment. The amendment always takes precedence over the billing profile.'],
    ['Issue a credit note', 'If the customer was overcharged, issue a credit note for every affected month and a corrected invoice within 2 business days. Pause payment reminders meanwhile.'],
    ['Prevent a repeat', 'Update the seat count in the billing profile and have a second specialist confirm it before the next billing run.'],
  ], [['2.2', '2026-10-28', 'Two-person check added'], ['2.1', '2026-02-10', 'Credit note deadline set to 2 days']]),
  art('KB-202', 'billing', 'Refund policy', 'en', 'celia', '4.0', '2026-07-01', ['refund'], [
    ['Unused add-ons', 'Add-ons that were never activated are refunded in full within 30 days of purchase, to the original payment method.'],
    ['Cancelled services', 'If Haldenworks cancels a training or consulting session, the customer chooses between a new date and a full refund.'],
    ['Processing time and approval', 'Refunds arrive within 5 to 10 business days. Amounts above €5,000 need approval from a lead.'],
  ], [['4.0', '2026-07-01', 'Refund window extended to 30 days'], ['3.0', '2025-01-01', 'Approval threshold introduced']]),
  art('KB-203', 'billing', 'Doppelte Abbuchung prüfen und erstatten', 'de', 'benedikt', '1.5', '2026-09-17', ['billing', 'refund'], [
    ['Prüfung', 'Vergleichen Sie beide Abbuchungen mit der Rechnung und prüfen Sie den Status beim Zahlungsdienst. Vorgemerkte Zahlungen verschwinden oft nach 3 Werktagen von selbst.'],
    ['Erstattung', 'Bestätigte doppelte Zahlungen werden innerhalb von 5 bis 10 Werktagen auf das ursprüngliche Konto erstattet. Beträge über 5.000 € benötigen eine Freigabe.'],
  ], [['1.5', '2026-09-17', 'Fristen ergänzt']]),
  art('KB-204', 'billing', 'Service credits for missed availability', 'en', 'mara', '1.8', '2026-10-12', ['refund', 'sla'], [
    ['Entitlement', 'Enterprise contracts guarantee 99.9% availability per calendar month. Below that, customers receive 10% of the monthly fee as service credit, below 99.0% they receive 25%.'],
    ['Calculation', 'The reliability team confirms the official availability figure. Credits are applied to the next invoice. Do not quote an amount before that confirmation.'],
  ], [['1.8', '2026-10-12', 'Tiers updated']]),
  art('KB-301', 'policy', 'Personal data requests under GDPR', 'en', 'tomasz', '3.1', '2026-08-25', ['privacy', 'gdpr'], [
    ['Deadline', 'Access and deletion requests must be answered within one month. Log the request on the day it arrives.'],
    ['Access requests', 'The export needs approval from the customer data protection officer. Send it only through the secure portal, never by email.'],
    ['Deletion', 'Delete personal data after the user IDs are confirmed through the secure form. Backups are overwritten after 35 days. Confirm the deletion in writing.'],
  ], [['3.1', '2026-08-25', 'Backup period added'], ['3.0', '2025-11-03', 'Reviewed by data protection']]),
  art('KB-302', 'policy', 'Cancellations, downgrades and notice periods', 'en', 'henrike', '2.7', '2026-10-01', ['cancellation', 'contract'], [
    ['Notice period', 'Business and Team contracts can be cancelled with 14 days notice before renewal, Enterprise contracts with 60 days notice. Confirm every cancellation in writing within 1 business day.'],
    ['Downgrade as an alternative', 'Customers can reduce seats or change plan at renewal. If fewer than half the seats are active, offer a usage review before the contract ends.'],
    ['After cancellation', 'Customers can export their data for 30 days after the contract ends.'],
  ], [['2.7', '2026-10-01', 'Usage review added']]),
  art('KB-303', 'procedure', 'Handle a formal enterprise complaint', 'en', 'mara', '1.9', '2026-11-04', ['complaint', 'escalation'], [
    ['Ownership', 'A formal complaint from an Enterprise customer goes to a lead on the same day. One named person stays responsible until it is closed.'],
    ['What the customer receives', 'Offer a call within 2 business days and a written root cause report within 5 business days after an incident is resolved.'],
    ['Compensation', 'Do not discuss compensation before the service credit calculation is confirmed.'],
  ], [['1.9', '2026-11-04', 'Report deadline added']]),
  art('KB-401', 'product', 'Schedule and map a Sync connector', 'en', 'jonas', '2.0', '2026-10-15', ['howto', 'sync'], [
    ['Sync window', 'Set the hours in which a connector may run under Sync › Connector › Schedule. The window follows the workspace time zone.'],
    ['Field mapping', 'Text, number, date and list fields can be mapped. Dates must use the format YYYY-MM-DD. Nested objects are supported up to three levels.'],
  ], [['2.0', '2026-10-15', 'Mapping section added']]),
  art('KB-402', 'product', 'Add many users from a directory', 'en', 'priyanka', '1.3', '2026-06-20', ['howto', 'identity'], [
    ['Directory import', 'Connect the directory under Identity › Directories, choose the groups and confirm the preview. Up to 5,000 accounts can be added at once.'],
    ['Without a directory', 'Upload a CSV file with name, email and role. Invitations stay valid for 72 hours.'],
  ], [['1.3', '2026-06-20', 'CSV option added']]),
  art('KB-403', 'product', 'Freigaben mit mehreren Personen einrichten', 'de', 'lukas', '1.1', '2026-08-07', ['howto', 'flow'], [
    ['Freigabeschritt anlegen', 'Fügen Sie in Halden Flow einen Freigabeschritt ein und wählen Sie unter "Zustimmung" die Option "Mehrere Personen". Tragen Sie zwei oder mehr Personen ein.'],
    ['Reihenfolge und Vertretung', 'Freigaben können gleichzeitig oder nacheinander erfolgen. Hinterlegen Sie eine Vertretung, damit der Ablauf bei Abwesenheit nicht stehen bleibt.'],
  ], [['1.1', '2026-08-07', 'Vertretung ergänzt']]),
];
