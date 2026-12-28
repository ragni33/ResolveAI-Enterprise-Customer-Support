/**
 * Simulated response generation. Drafts are assembled from bilingual building blocks chosen by category,
 * tone and language, plus passages retrieved from the knowledge base. No language model is called.
 */
export const TONES = [['professional', 'Professional'], ['warm', 'Warm'], ['concise', 'Concise'], ['formal', 'Formal']];
const pick = (xs, v) => xs[v % xs.length];

const OPEN = {
  professional: { en: ['Hello {name},', 'Hello {name},'], de: ['Guten Tag {name},', 'Guten Tag {name},'] },
  warm: { en: ['Hi {name},'], de: ['Hallo {name},'] }, concise: { en: ['Hi {name},'], de: ['Guten Tag {name},'] }, formal: { en: ['Dear {name},'], de: ['Guten Tag {name},'] },
};
const ACK = {
  outage: [{ en: 'I understand that this interruption is stopping your work, and restoring service has our highest priority.', de: 'ich verstehe, dass diese Störung Ihre Arbeit blockiert. Die Wiederherstellung hat für uns höchste Priorität.' }, { en: 'I am sorry that your operation is affected. Our incident team is working on this right now.', de: 'es tut mir leid, dass Ihr Betrieb betroffen ist. Unser Störungsteam arbeitet in diesem Moment daran.' }],
  technical: [{ en: 'Thank you for the precise description. It let us narrow the problem down quickly.', de: 'vielen Dank für die genaue Beschreibung. Damit konnten wir das Problem schnell eingrenzen.' }, { en: 'Thank you for your patience while we looked into this.', de: 'vielen Dank für Ihre Geduld während unserer Prüfung.' }],
  howto: [{ en: 'Thank you for your question. This can be set up in a few steps.', de: 'vielen Dank für Ihre Frage. Das lässt sich in wenigen Schritten einrichten.' }, { en: 'Good question. Here is how it works.', de: 'gerne erkläre ich Ihnen, wie das funktioniert.' }],
  billing: [{ en: 'You are right to question this invoice, and I am sorry for the extra work it has caused.', de: 'Ihre Rückfrage zur Rechnung ist berechtigt, und der zusätzliche Aufwand tut mir leid.' }, { en: 'Thank you for pointing out the billing error. I have taken over the correction.', de: 'vielen Dank für den Hinweis auf den Abrechnungsfehler. Ich habe die Korrektur übernommen.' }],
  refund: [{ en: 'Thank you for your refund request. I have checked it against our refund policy.', de: 'vielen Dank für Ihre Erstattungsanfrage. Ich habe sie anhand unserer Richtlinie geprüft.' }, { en: 'I have reviewed your request and can tell you how we will proceed.', de: 'ich habe Ihre Anfrage geprüft und kann Ihnen das weitere Vorgehen nennen.' }],
  access: [{ en: 'I understand how disruptive it is to be without access. Let us get this working again.', de: 'ich verstehe, wie störend der fehlende Zugang ist. Wir stellen ihn wieder her.' }, { en: 'Thank you for the details. I can see what is blocking the access.', de: 'vielen Dank für die Angaben. Ich sehe, was den Zugang blockiert.' }],
  privacy: [{ en: 'Thank you for your request. We have logged it as a formal privacy request.', de: 'vielen Dank für Ihre Anfrage. Wir haben sie als offizielle Datenschutzanfrage erfasst.' }],
  cancellation: [{ en: 'Thank you for telling us openly where you stand. I will make sure you get clear information.', de: 'vielen Dank für Ihre offene Mitteilung. Ich sorge dafür, dass Sie klare Informationen erhalten.' }, { en: 'We have received your message about your contract.', de: 'wir haben Ihre Mitteilung zu Ihrem Vertrag erhalten.' }],
  complaint: [{ en: 'Your complaint is justified, and I am sorry for the disruption your team has experienced.', de: 'Ihre Beschwerde ist berechtigt, und ich bedaure die Störungen für Ihr Team.' }, { en: 'I am sorry that we have not met your expectations. I am taking this seriously.', de: 'es tut mir leid, dass wir Ihre Erwartungen nicht erfüllt haben. Ich nehme das sehr ernst.' }],
  praise: [{ en: 'Thank you for the kind words. I have passed them on to the whole team.', de: 'herzlichen Dank für Ihre freundlichen Worte. Ich habe sie an das ganze Team weitergegeben.' }],
};
/** kb = [article, section] that supports the sentence */
const BODY = {
  outage: [{ kb: ['KB-101', 2], en: 'Your failed jobs are stored for 72 hours and will be replayed automatically, so nothing is lost and you do not need to restart anything.', de: 'Ihre fehlgeschlagenen Aufträge werden 72 Stunden gespeichert und automatisch erneut ausgeführt. Es geht nichts verloren und Sie müssen nichts neu starten.' }, { kb: ['KB-101', 3], en: 'I cannot give you a confirmed recovery time yet. You will receive an update from us every 30 minutes until service is restored.', de: 'Eine bestätigte Wiederherstellungszeit kann ich Ihnen noch nicht nennen. Bis zur Behebung erhalten Sie alle 30 Minuten ein Update von uns.' }],
  webhook: [{ kb: ['KB-111', 0], en: 'Connector 4.8 waits 5 seconds for your endpoint to answer. When the answer takes longer, the same event is sent again with the same ID.', de: 'Connector 4.8 wartet 5 Sekunden auf die Antwort Ihres Endpunkts. Dauert sie länger, wird dasselbe Ereignis mit derselben ID erneut gesendet.' }, { kb: ['KB-111', 2], en: 'We can raise the timeout for your workspace to 15 seconds. Please confirm and we will apply it.', de: 'Wir können das Zeitlimit für Ihren Arbeitsbereich auf 15 Sekunden erhöhen. Bitte bestätigen Sie das kurz, dann stellen wir es um.' }, { kb: ['KB-111', 1], en: 'Until then, ignoring event IDs you have already processed will prevent duplicate orders.', de: 'Bis dahin verhindern Sie doppelte Aufträge, indem Sie bereits verarbeitete Ereignis-IDs ignorieren.' }],
  api: [{ kb: ['KB-110', 1], en: 'Besides the limit per minute, a burst limit of 20 requests per second applies. Batches above it receive HTTP 429.', de: 'Neben dem Limit pro Minute gilt ein Limit von 20 Anfragen pro Sekunde. Grössere Pakete erhalten HTTP 429.' }, { kb: ['KB-110', 2], en: 'Please wait for the seconds given in the Retry-After header and spread each batch over several seconds.', de: 'Bitte warten Sie die im Retry-After-Header genannten Sekunden ab und verteilen Sie jedes Paket auf mehrere Sekunden.' }],
  import: [{ kb: ['KB-112', 0], en: 'Imports through the browser are limited to 50 MB and 300,000 rows, which is why your larger file stops.', de: 'Der Import über den Browser ist auf 50 MB und 300 000 Zeilen begrenzt, deshalb bricht Ihre grössere Datei ab.' }, { kb: ['KB-112', 1], en: 'Please use the batch import under Flow › Import › Batch. It handles files of up to 2 GB.', de: 'Bitte verwenden Sie den Stapelimport unter Flow › Import › Stapel. Er verarbeitet Dateien bis 2 GB.' }],
  search: [{ kb: ['KB-113', 0], en: 'The search index of your workspace is behind and is being rebuilt. Your documents are safe.', de: 'Der Suchindex Ihres Arbeitsbereichs ist im Rückstand und wird neu aufgebaut. Ihre Dokumente sind sicher.' }, { kb: ['KB-113', 1], en: 'Until then you can open documents through folders and direct links.', de: 'Bis dahin können Sie Dokumente über Ordner und direkte Links öffnen.' }],
  technical: [{ en: 'We are examining the error and will report back with a confirmed cause.', de: 'Wir untersuchen den Fehler und melden uns mit einer bestätigten Ursache.' }],
  dates: [{ kb: ['KB-401', 1], en: 'Sync expects dates in the format YYYY-MM-DD. Rows with slashes are skipped, so a small conversion before the import solves the problem.', de: 'Sync erwartet Datumswerte im Format JJJJ-MM-TT. Zeilen mit Schrägstrichen werden übersprungen, eine kleine Umwandlung vor dem Import löst das Problem.' }],
  schedule: [{ kb: ['KB-401', 0], en: 'Set the hours under Sync › Connector › Schedule. The window follows the time zone of your workspace.', de: 'Legen Sie die Zeiten unter Sync › Connector › Zeitplan fest. Das Fenster richtet sich nach der Zeitzone Ihres Arbeitsbereichs.' }],
  mapping: [{ kb: ['KB-401', 1], en: 'You can map text, number, date and list fields. Nested objects are supported up to three levels.', de: 'Sie können Text-, Zahlen-, Datums- und Listenfelder zuordnen. Verschachtelte Objekte werden bis zu drei Ebenen unterstützt.' }],
  directory: [{ kb: ['KB-402', 0], en: 'Connect your directory under Identity › Directories, choose the groups and confirm the preview. Up to 5,000 accounts can be added at once.', de: 'Verbinden Sie Ihr Verzeichnis unter Identity › Verzeichnisse, wählen Sie die Gruppen und bestätigen Sie die Vorschau. Bis zu 5.000 Konten sind auf einmal möglich.' }, { kb: ['KB-402', 1], en: 'Without a directory you can upload a CSV file with name, email and role.', de: 'Ohne Verzeichnis können Sie eine CSV-Datei mit Name, E-Mail und Rolle hochladen.' }],
  approval: [{ kb: ['KB-403', 0], en: 'Add an approval step in Halden Flow, choose "Several people" under Approval and enter two or more people.', de: 'Fügen Sie in Halden Flow einen Freigabeschritt ein, wählen Sie unter „Zustimmung“ die Option „Mehrere Personen“ und tragen Sie zwei oder mehr Personen ein.' }, { kb: ['KB-403', 1], en: 'We recommend adding a deputy so the workflow does not stop during absences.', de: 'Wir empfehlen, eine Vertretung zu hinterlegen, damit der Ablauf bei Abwesenheit nicht stehen bleibt.' }],
  howto: [{ en: 'I will send you the matching guide and am happy to go through it with you.', de: 'Ich sende Ihnen die passende Anleitung und gehe sie gerne mit Ihnen durch.' }],
  billing: [{ kb: ['KB-201', 0], en: 'I am comparing the invoice with your latest contract amendment, which takes precedence.', de: 'Ich vergleiche die Rechnung mit Ihrem letzten Vertragsnachtrag, der Vorrang hat.' }, { kb: ['KB-201', 1], en: 'If the overcharge is confirmed, you will receive a credit note for every affected month and a corrected invoice within 2 business days. Payment reminders are paused until then.', de: 'Bestätigt sich der Fehler, erhalten Sie innerhalb von 2 Werktagen eine Gutschrift für jeden betroffenen Monat und eine korrigierte Rechnung. Zahlungserinnerungen sind bis dahin ausgesetzt.' }],
  duplicatePay: [{ kb: ['KB-203', 0], en: 'We are checking both debits with our payment provider.', de: 'Wir prüfen beide Abbuchungen mit unserem Zahlungsdienst.' }, { kb: ['KB-203', 1], en: 'Once the duplicate is confirmed, the amount will be returned to the original account within 5 to 10 business days.', de: 'Sobald die doppelte Zahlung bestätigt ist, wird der Betrag innerhalb von 5 bis 10 Werktagen auf das ursprüngliche Konto erstattet.' }],
  refund: [{ kb: ['KB-202', 0], en: 'Add-ons that were never activated can be refunded in full within 30 days of purchase.', de: 'Nie aktivierte Zusatzprodukte werden innerhalb von 30 Tagen nach dem Kauf vollständig erstattet.' }, { kb: ['KB-202', 2], en: 'Once approved, the refund reaches the original payment method within 5 to 10 business days.', de: 'Nach der Freigabe erreicht die Erstattung das ursprüngliche Zahlungsmittel innerhalb von 5 bis 10 Werktagen.' }],
  training: [{ kb: ['KB-202', 1], en: 'Because the session was cancelled on our side, you can choose a full refund.', de: 'Da der Termin von unserer Seite abgesagt wurde, können Sie eine vollständige Erstattung wählen.' }, { kb: ['KB-202', 2], en: 'It reaches the original payment method within 5 to 10 business days.', de: 'Sie erreicht das ursprüngliche Zahlungsmittel innerhalb von 5 bis 10 Werktagen.' }],
  credits: [{ kb: ['KB-204', 0], en: 'Your contract provides service credits for months with less than 99.9% availability.', de: 'Ihr Vertrag sieht Gutschriften für Monate mit weniger als 99,9 % Verfügbarkeit vor.' }, { kb: ['KB-204', 1], en: 'Our reliability team is confirming the official figure. I will send you the calculation as soon as it is confirmed, and the credit will appear on your next invoice.', de: 'Unser Reliability-Team bestätigt gerade den offiziellen Wert. Danach sende ich Ihnen die Berechnung, und die Gutschrift erscheint auf Ihrer nächsten Rechnung.' }],
  sso: [{ kb: ['KB-120', 1], en: 'We are importing your new certificate from the metadata URL and will test it with one user before enabling it for everyone.', de: 'Wir importieren Ihr neues Zertifikat über die Metadaten-URL und testen es mit einer Person, bevor wir es für alle aktivieren.' }, { kb: ['KB-120', 2], en: 'If the fix takes longer, a lead can approve emergency sign-in by email link for 4 hours.', de: 'Falls es länger dauert, kann eine Teamleitung für 4 Stunden eine Notfallanmeldung per E-Mail-Link freigeben.' }],
  twofa: [{ kb: ['KB-121', 0], en: 'Your workspace administrator can reset two-factor authentication under Identity › People. You then set it up again at your next login.', de: 'Ihre Administration kann die Zwei-Faktor-Anmeldung unter Identity › Personen zurücksetzen. Beim nächsten Login richten Sie sie neu ein.' }, { kb: ['KB-121', 1], en: 'If no administrator is available, we can reset it after a short identity check by phone.', de: 'Ist niemand aus der Administration erreichbar, setzen wir sie nach einer kurzen Identitätsprüfung per Telefon zurück.' }],
  roles: [{ kb: ['KB-122', 0], en: 'The new accounts have no role yet, which is why Vault shows "permission denied".', de: 'Die neuen Konten haben noch keine Rolle, deshalb zeigt Vault „Zugriff verweigert“ an.' }, { kb: ['KB-122', 1], en: 'We are assigning the confirmed role to all listed people. The change takes effect within 5 minutes of being saved.', de: 'Wir weisen allen aufgeführten Personen die bestätigte Rolle zu. Die Änderung gilt spätestens 5 Minuten nach dem Speichern.' }],
  access: [{ kb: ['KB-123', 0], en: 'After three wrong passwords an account is locked for 30 minutes. After that you can sign in again.', de: 'Nach drei falschen Passwörtern ist ein Konto für 30 Minuten gesperrt. Danach ist die Anmeldung wieder möglich.' }, { kb: ['KB-123', 1], en: 'A second administrator can unlock it immediately. Otherwise we will call you back to check your identity.', de: 'Ein zweiter Administrator kann den Zugang sofort entsperren. Andernfalls prüfen wir Ihre Identität per Rückruf.' }],
  sar: [{ kb: ['KB-301', 1], en: 'After approval by your data protection officer, we will provide the export through the secure portal.', de: 'Nach der Freigabe durch Ihren Datenschutzbeauftragten stellen wir den Export über das gesicherte Portal bereit.' }, { kb: ['KB-301', 0], en: 'We will answer within the statutory period of one month.', de: 'Wir antworten innerhalb der gesetzlichen Frist von einem Monat.' }],
  deletion: [{ kb: ['KB-301', 2], en: 'We will delete the data for the user IDs you confirmed and send you a written confirmation. Backups are overwritten after 35 days.', de: 'Wir löschen die Daten zu den bestätigten Benutzer-IDs und senden Ihnen eine schriftliche Bestätigung. Sicherungskopien werden nach 35 Tagen überschrieben.' }],
  cancellation: [{ kb: ['KB-302', 0], en: 'We will check the notice period in your contract and confirm the end date in writing within 1 business day.', de: 'Wir prüfen die Kündigungsfrist in Ihrem Vertrag und bestätigen das Vertragsende innerhalb eines Werktags schriftlich.' }, { kb: ['KB-302', 1], en: 'If it helps, we can also review your actual usage and show you what a smaller plan would look like. The decision stays with you.', de: 'Auf Wunsch prüfen wir auch Ihre tatsächliche Nutzung und zeigen Ihnen einen kleineren Tarif. Die Entscheidung liegt ganz bei Ihnen.' }],
  complaint: [{ kb: ['KB-303', 0], en: 'I am your named contact until this is closed.', de: 'Bis zum Abschluss bin ich Ihre feste Ansprechperson.' }, { kb: ['KB-303', 1], en: 'You will receive a call with a senior colleague within 2 business days, and a written root cause report within 5 business days after the incident is resolved.', de: 'Sie erhalten innerhalb von 2 Werktagen ein Gespräch mit einer verantwortlichen Person und innerhalb von 5 Werktagen nach Behebung einen schriftlichen Bericht zur Ursache.' }],
  praise: [{ en: 'If there is anything that would make your daily work even easier, please tell me.', de: 'Falls etwas Ihre tägliche Arbeit noch einfacher machen würde, sagen Sie mir gerne Bescheid.' }],
};
const CLOSE = {
  professional: [{ en: 'Please reply here if anything is unclear.', de: 'Bei Rückfragen antworten Sie einfach auf diese Nachricht.' }, { en: 'I will stay with this ticket until it is resolved.', de: 'Ich begleite dieses Ticket bis zur Lösung.' }],
  warm: [{ en: 'I am here if you need anything else at all.', de: 'Melden Sie sich jederzeit, ich bin gerne für Sie da.' }], concise: [], formal: [{ en: 'We remain at your disposal should you have any further questions.', de: 'Für weitere Fragen stehen wir Ihnen gerne zur Verfügung.' }],
};
const SIGN = { professional: { en: 'Best regards', de: 'Freundliche Grüße' }, warm: { en: 'Warm regards', de: 'Herzliche Grüße' }, concise: { en: 'Regards', de: 'Viele Grüße' }, formal: { en: 'Yours sincerely', de: 'Mit freundlichen Grüßen' } };

const VARIANTS = [
  ['technical', 'webhook', /webhook/i], ['technical', 'api', /429|rate limit/i], ['technical', 'import', /csv/i], ['technical', 'search', /such|search/i], ['technical', 'dates', /date/i],
  ['howto', 'schedule', /schedule|between .* and/i], ['howto', 'mapping', /mapp/i], ['howto', 'directory', /directory|accounts at once/i], ['howto', 'approval', /freigab|approval/i],
  ['billing', 'duplicatePay', /doppelt|twice from|duplicate payment/i], ['refund', 'training', /training/i], ['refund', 'credits', /credit|availability/i],
  ['access', 'sso', /sso|saml/i], ['access', 'twofa', /two-factor/i], ['access', 'roles', /permission denied/i], ['privacy', 'deletion', /lösch|delete/i],
];
const bodyKey = (cat, text) => VARIANTS.find(([c, , re]) => c === cat && re.test(text))?.[1] ?? (cat === 'privacy' ? 'sar' : cat);

/** @returns {{sentences:{en,de,cite?}[], sources, confidence, intentKey}} */
export function compose({ category, text, tone = 'professional', variant = 0, contact, agentName, sources: hits = [], classification }) {
  const key = bodyKey(category, text);
  const body = BODY[key] ?? BODY.howto;
  const refs = [];
  const cite = (kb) => { if (!kb) return null; const id = `${kb[0]}#${kb[1]}`; let i = refs.findIndex((r) => r.id === id); if (i < 0) { refs.push({ id, articleId: kb[0], section: kb[1] }); i = refs.length - 1; } return i + 1; };
  const parts = [];
  if (tone !== 'concise') parts.push({ ...pick(ACK[category], variant), p: 0 });
  body.forEach((b) => parts.push({ en: b.en, de: b.de, cite: cite(b.kb), p: 1 }));
  if (CLOSE[tone].length) parts.push({ ...pick(CLOSE[tone], variant), p: 2 });
  const support = refs.length ? refs.map((r) => hits.find((h) => h.articleId === r.articleId && h.section === r.section)?.score ?? hits.find((h) => h.articleId === r.articleId)?.score ?? 0.12) : [0.05];
  const grounding = Math.min(1, support.reduce((a, b) => a + b, 0) / support.length * 2.6);
  return { key, tone, variant, contact, agentName, parts, sources: refs.map((r, i) => ({ ...r, n: i + 1, score: support[i] })), confidence: Math.max(0.28, Math.min(0.95, 0.25 + grounding * 0.4 + (classification?.confidence ?? 0.6) * 0.32)) };
}
/** Render a composed draft as plain text in either language. */
export function render(d, lang, withCites = false) {
  const last = d.contact.replace(/^Dr /, 'Dr. '), open = pick(OPEN[d.tone][lang], d.variant).replace('{name}', d.tone === 'warm' || d.tone === 'concise' && lang === 'en' ? d.contact.replace(/^Dr /, '').split(' ')[0] : last);
  const soften = (s) => (lang === 'de' && /^(Wir|Nach|Neben|Bitte|Der|Die|Das|Nie|Da|Legen|Verbinden|Fügen|Falls)\b/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
  const groups = [0, 1, 2].map((p) => d.parts.filter((x) => x.p === p)).filter((g) => g.length);
  const paras = groups.map((g, gi) => g.map((x, i) => (gi === 0 && i === 0 ? soften(x[lang]) : x[lang]) + (withCites && x.cite ? ` [${x.cite}]` : '')).join(' '));
  return `${open}\n\n${paras.join('\n\n')}\n\n${SIGN[d.tone][lang]}\n${d.agentName}\nHaldenworks Support`;
}

/** Extractive summary: opening request, last customer message, current state. */
export function summarise(ticket, ai, names) {
  const pub = ticket.messages.filter((m) => m.by === 'c' || m.by === 'a'), cust = pub.filter((m) => m.by === 'c');
  const en = (m) => m.en || m.text;
  const sentence = (m) => { const body = en(m).replace(/^(hello|dear|hi|good morning|guten tag|to whom)[^\n,]*[,\n]?\s*/i, '').replace(/\s*\n+\s*/g, ' ').trim(); const s = body.match(/[^.!?]+(?:\.(?=\d)[^.!?]*)*[.!?]+/g) || [body]; return s; };
  const upper = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const first = sentence(cust[0]); const last = sentence(cust[cust.length - 1]);
  const out = [{ label: 'Request', text: upper(first.slice(0, 2).join(' ').trim()) }];
  if (cust.length > 1) out.push({ label: 'Latest message', text: upper(last.slice(0, 2).join(' ').trim()) });
  const lastPub = pub[pub.length - 1];
  out.push({ label: 'Now', text: lastPub.by === 'c' ? `${ticket.contact} is waiting for a reply from ${ticket.agent ? names.agent : 'the team'}.` : `${names.agent} replied last. The customer has not answered yet.` });
  return out;
}
const NEXT = {
  outage: ['Send the 30-minute status update', 'Link the ticket to the open incident'], technical: ['Reply with the documented fix', 'Ask the customer to confirm the result'], howto: ['Send the guide', 'Set to waiting on customer'],
  billing: ['Compare the invoice with the contract amendment', 'Prepare a credit note for approval'], refund: ['Check the refund against policy', 'Get lead approval if above €5,000'], access: ['Verify the requester', 'Restore access and test with one user'],
  privacy: ['Confirm the approval of the data protection officer', 'Use the secure portal for the export'], cancellation: ['Confirm receipt in writing within 1 business day', 'Offer a usage review'], complaint: ['Assign one named owner', 'Offer a call within 2 business days'], praise: ['Thank the customer', 'Close the ticket'],
};
export const nextSteps = (category) => NEXT[category];

/** Answers a free question only with retrieved passages, or declines when nothing scores high enough. */
export function answerFromPassages(passages, min = 0.13) {
  const good = passages.filter((p) => p.score >= min).slice(0, 3);
  const used = good.filter((p, i) => i === 0 || p.score > good[0].score * 0.55);
  return used.map((p, i) => ({ n: i + 1, text: p.body, passage: p }));
}
