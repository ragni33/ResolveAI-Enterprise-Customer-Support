/**
 * Hand-written active tickets. Times are minutes before the demo clock's start.
 * `gold` is the label a human assigned when the data was written; the evaluation in AI Governance
 * measures the heuristic classifier against it. The classifier never reads it.
 * Message authors: c = customer, a = agent, n = internal note, s = system.
 */
const c = (ago, text, en) => ({ by: 'c', ago, text, en });
const a = (ago, text, agent, en) => ({ by: 'a', ago, text, agent, en });
const n = (ago, text, agent) => ({ by: 'n', ago, text, agent });
const s = (ago, text) => ({ by: 's', ago, text });
const t = (id, customer, contact, channel, priority, status, agent, gold, subject, msgs, extra = {}) =>
  ({ id: `RA-${id}`, customer, contact, channel, priority, status, agent, gold, subject, msgs, ...extra });

export const TICKET_SEEDS = [
  t(4182, 'osprey', 'Dana Whitlock', 'phone', 'critical', 'escalated', 'sunniva', 'outage', 'Claims workflows down across all regions', [
    c(196, 'Our claims intake is completely down. Every workflow in Halden Flow has been failing since 07:20 and we get "503 service unavailable" on each run. We have 400 adjusters who cannot work. This is urgent, please call me back immediately.'),
    s(194, 'Linked to incident INC-218'),
    a(188, 'Dana, this is Sunniva, incident commander at Haldenworks. We see elevated 503 errors on the EU and US workflow runners and have opened a severity 1 incident. I will update you every 30 minutes until service is restored.', 'sunniva'),
    n(150, 'Osprey renewal is 31 December. Account health already red. Mara is informed.', 'sunniva'),
    c(64, 'It is still down. That is over two hours now. My COO is asking for a written explanation and I have nothing to give him. This is unacceptable for a platform we pay enterprise rates for.'),
  ], { files: [{ name: 'flow-run-errors.csv', size: '48 KB', at: 0 }] }),
  t(4181, 'bruckner', 'Matthias Kern', 'email', 'critical', 'open', 'emre', 'outage', 'Produktionsausfall: Halden Sync überträgt keine Aufträge', [
    c(171, 'Guten Tag,\n\nseit heute Morgen 07:30 Uhr überträgt Halden Sync keine Aufträge mehr an unser ERP-System. Alle Verbindungen brechen mit Fehler 503 ab. Zwei Fertigungslinien stehen still. Das ist ein Produktionsausfall, wir brauchen dringend eine Lösung.\n\nMatthias Kern\nLeiter IT-Betrieb', 'Hello,\n\nsince 07:30 this morning Halden Sync has not transferred any orders to our ERP system. All connections drop with error 503. Two production lines are at a standstill. This is a production outage and we urgently need a solution.\n\nMatthias Kern\nHead of IT Operations'),
    a(158, 'Guten Tag Herr Kern,\n\nvielen Dank für Ihre Meldung. Wir haben eine Störung der Workflow-Infrastruktur bestätigt und arbeiten mit höchster Priorität an der Wiederherstellung. Ihre Aufträge werden zwischengespeichert und gehen nicht verloren.\n\nEmre Kaplan', 'emre', 'Hello Mr Kern,\n\nthank you for your report. We have confirmed a disruption of the workflow infrastructure and are working on recovery with the highest priority. Your orders are queued and will not be lost.\n\nEmre Kaplan'),
    c(41, 'Wann können wir mit der Wiederherstellung rechnen? Unsere Kunden warten auf Lieferungen und wir verlieren pro Stunde sehr viel Geld. Bitte geben Sie mir eine konkrete Zeit.', 'When can we expect recovery? Our customers are waiting for deliveries and we are losing a lot of money every hour. Please give me a concrete time.'),
  ], { files: [{ name: 'sync-protokoll.log', size: '212 KB', at: 0 }] }),
  t(4180, 'norrvik', 'Elin Sandström', 'portal', 'high', 'new', null, 'outage', 'Scheduled syncs failing with 503', [
    c(96, 'All scheduled syncs from Halden Sync to our warehouse system have been failing since about 07:30. The connector log shows 503 service unavailable. Is there an outage? Nothing on the status page yet.'),
  ]),
  t(4179, 'talvera', 'Ignacio Robledo', 'email', 'high', 'open', 'celia', 'billing', 'Invoice HW-2026-1184 is wrong for the second month', [
    c(1610, 'Hello,\n\nInvoice HW-2026-1184 charges us for 1,500 seats. Our contract covers 1,320 seats. The same mistake was on the October invoice and I was told it would be corrected. The overcharge is €7,560.00.\n\nPlease correct the invoice and confirm in writing.\n\nIgnacio Robledo\nFinance Director'),
    a(1480, 'Hello Ignacio,\n\nthank you for flagging this. I am checking the seat count against your contract and will come back to you by tomorrow morning.\n\nCelia', 'celia'),
    n(1475, 'Contract amendment from September reduced seats to 1,320, but the billing profile was never updated. Needs a credit note for October and November.', 'celia'),
    c(130, 'Celia, it is tomorrow and I have heard nothing. I will not approve payment of an incorrect invoice, and our payment run closes today. I am very disappointed that we have to chase the same billing error twice.'),
  ], { files: [{ name: 'HW-2026-1184.pdf', size: '96 KB', at: 0 }, { name: 'contract-amendment-3.pdf', size: '184 KB', at: 0 }] }),
  t(4178, 'solarys', 'Annika Thiel', 'email', 'high', 'open', 'benedikt', 'cancellation', 'Kündigung unseres Vertrags zum 15.12.', [
    c(1320, 'Sehr geehrte Damen und Herren,\n\nhiermit kündigen wir unseren Vertrag für Halden Flow und Halden Vault fristgerecht zum 15. Dezember 2026. Die Preiserhöhung um 18 % ist für uns nicht tragbar, und die Reaktionszeiten Ihres Supports waren zuletzt enttäuschend.\n\nBitte bestätigen Sie die Kündigung schriftlich.\n\nAnnika Thiel', 'Dear Sir or Madam,\n\nwe hereby cancel our contract for Halden Flow and Halden Vault with due notice as of 15 December 2026. The 18% price increase is not sustainable for us, and your support response times have been disappointing lately.\n\nPlease confirm the cancellation in writing.\n\nAnnika Thiel'),
    n(1290, 'Landed in billing because of the price mention. Should be with Customer Success for a retention conversation.', 'benedikt'),
  ]),
  t(4177, 'harrow', 'Dr Simon Achebe', 'phone', 'critical', 'open', 'tomasz', 'access', 'Clinicians locked out after SSO certificate change', [
    c(88, 'Since we rotated our SSO certificate this morning nobody can log in. Around 600 clinicians are locked out of Halden Vault and see "invalid SAML signature". Patient documents are not reachable. We need access restored urgently.'),
    a(76, 'Dr Achebe, I am Tomasz from the identity team. I can see the signature mismatch. Please send me the new certificate metadata URL, not the private key, and I will update the trust on our side.', 'tomasz'),
    c(58, 'Metadata URL is https://sso.harrowlane.example/metadata.xml. Please hurry, the wards are on paper forms.'),
  ]),
  t(4176, 'castellane', 'Margaux Delorme', 'chat', 'medium', 'open', 'priyanka', 'technical', 'Webhook deliveries arriving twice', [
    c(210, 'Hi, our webhook endpoint receives every order event twice since the connector update on Friday. It creates duplicate orders on our side.'),
    a(203, 'Hi Margaux, thanks for the detail. Could you share one event ID that arrived twice?', 'priyanka'),
    c(199, 'Sure: evt_88213 at 09:14:02 and again at 09:14:07. Same payload, same ID.'),
    a(190, 'Got it. The second delivery is a retry: your endpoint answers after 6 seconds, and the new connector times out at 5. I am checking whether the timeout can be raised for your workspace.', 'priyanka'),
    c(28, 'Any news on the timeout? We are cleaning up the duplicates by hand.'),
  ]),
  t(4175, 'feldmann', 'Regula Feldmann', 'email', 'low', 'open', 'henrike', 'praise', 'Danke für die schnelle Hilfe beim Audit', [
    c(260, 'Guten Tag Frau Voss,\n\nich möchte mich herzlich bedanken. Ihr Team hat uns vor dem Audit hervorragend unterstützt, und der Export aus Halden Vault hat perfekt funktioniert. Die Prüfer waren sehr zufrieden.\n\nFreundliche Grüsse\nRegula Feldmann', 'Hello Ms Voss,\n\nI would like to thank you warmly. Your team supported us excellently before the audit, and the export from Halden Vault worked perfectly. The auditors were very satisfied.\n\nKind regards\nRegula Feldmann'),
  ]),
  t(4174, 'osprey', 'Curtis Beaumont', 'email', 'high', 'escalated', 'mara', 'complaint', 'Formal complaint: third major disruption this quarter', [
    c(420, 'To whom it may concern,\n\nThis is a formal complaint. We have now had three major disruptions in one quarter, and each time the explanation arrived days later. Our management has lost confidence in the service. I expect a call with someone senior, a written root cause report, and a proposal for compensation under our service agreement.\n\nCurtis Beaumont\nVP Operations'),
    a(330, 'Dear Curtis,\n\nyou are right to raise this. I am taking ownership personally and have asked our reliability team for a consolidated report on all three disruptions. Would Thursday at 15:00 CET suit you for a call?\n\nMara Lindqvist', 'mara'),
    n(328, 'Do not discuss credits before legal has confirmed the SLA calculation.', 'mara'),
    c(52, 'Thursday works. But please understand that with today\u2019s outage this is getting worse, not better. I want the report before the call.'),
  ], { files: [{ name: 'disruption-timeline.xlsx', size: '31 KB', at: 0 }] }),
  t(4173, 'veldkamp', 'Joost Veldkamp', 'portal', 'medium', 'new', null, 'refund', 'Refund for unused Sync add-on', [
    c(145, 'We bought the Halden Sync premium add-on on 3 November by mistake and never activated it. Please refund the €1,140.00 to our original payment method.'),
  ]),
  t(4172, 'rheintal', 'Urs Zollinger', 'portal', 'medium', 'open', 'lukas', 'technical', 'Import bricht bei grossen CSV-Dateien ab', [
    c(980, 'Beim Import von CSV-Dateien über 50 MB bricht Halden Flow mit der Fehlermeldung "Timeout beim Verarbeiten" ab. Kleinere Dateien funktionieren. Wir müssen die Stammdaten bis Freitag einspielen.', 'When importing CSV files over 50 MB, Halden Flow aborts with the error "Timeout while processing". Smaller files work. We have to load the master data by Friday.'),
    a(860, 'Grüezi Herr Zollinger, danke für die genaue Beschreibung. Können Sie mir eine Beispieldatei ohne echte Daten schicken?', 'lukas', 'Hello Mr Zollinger, thanks for the precise description. Could you send me a sample file without real data?'),
    c(790, 'Die Testdatei liegt im Anhang. 62 MB, 410 000 Zeilen.', 'The test file is attached. 62 MB, 410,000 rows.'),
  ], { files: [{ name: 'testdaten-import.csv', size: '62 MB', at: 2 }] }),
  t(4171, 'kitano', 'Haruka Mori', 'email', 'low', 'waiting', 'priyanka', 'howto', 'How to schedule syncs outside business hours', [
    c(1980, 'Hello, how can we configure Halden Sync so that it only runs between 22:00 and 05:00 Japan time? We could not find the setting in the documentation.'),
    a(1900, 'Hello Haruka, you can set a sync window under Sync › Connector › Schedule. Please choose the workspace time zone first, because the window follows it. Did that solve it?', 'priyanka'),
  ]),
  t(4170, 'talvera', 'Lucía Benavente', 'portal', 'high', 'open', 'tomasz', 'privacy', 'Data subject access request, former employee', [
    c(2900, 'We have received a GDPR access request from a former employee. Please provide an export of all personal data stored in Halden Vault for user ID TC-20931 and tell us the retention period that applies.'),
    a(2760, 'Hello Lucía, we have logged the request. The export needs approval from your data protection officer. Could you confirm their contact address?', 'tomasz'),
    c(300, 'Our DPO is at dpo@talvera.example. The statutory deadline is next week, so please treat this as a priority.'),
  ]),
  t(4169, 'quayside', 'Niamh Corrigan', 'chat', 'medium', 'open', 'diego', 'cancellation', 'Want to downgrade or cancel before renewal', [
    c(240, 'Hi there, our renewal is on 30 November and honestly we only use a third of the seats. Can I downgrade, or should I just cancel the subscription?'),
    a(232, 'Hi Niamh, both are possible. If you tell me how many seats you use, I can work out what a smaller plan would look like.', 'diego'),
    c(70, 'About 40 active people out of 120. If the price does not come down I will have to cancel.'),
  ]),
  t(4168, 'alderfinch', 'Rosalind Finch', 'email', 'medium', 'new', null, 'access', 'Cannot reset two-factor authentication', [
    c(68, 'Hello, I have a new phone and cannot log in any more because my two-factor codes are on the old one. The password reset email arrives, but then it asks for the code again. Could you reset the two-factor setup for my account?'),
  ]),
  t(4167, 'pinecrest', 'Walt Jessup', 'portal', 'low', 'new', null, 'howto', 'Question about bulk adding student accounts', [
    c(320, 'Good morning. Is there a way to add 200 student accounts at once from our directory? A short guide would be great. Thanks for the help so far, the onboarding has been excellent.'),
  ]),
  t(4166, 'bruckner', 'Sabine Althaus', 'email', 'medium', 'open', 'benedikt', 'billing', 'Doppelte Abbuchung im Oktober', [
    c(1130, 'Guten Tag,\n\nim Oktober wurde der Betrag von 4.280,00 € zweimal von unserem Konto DE89 3704 0044 0532 0130 00 abgebucht. Bitte prüfen Sie die Rechnung HW-2026-1069 und erstatten Sie die doppelte Zahlung.\n\nSabine Althaus\nBuchhaltung', 'Hello,\n\nin October the amount of €4,280.00 was debited twice from our account DE89 3704 0044 0532 0130 00. Please check invoice HW-2026-1069 and refund the duplicate payment.\n\nSabine Althaus\nAccounting'),
    a(1010, 'Guten Tag Frau Althaus,\n\nich sehe beide Abbuchungen und habe die Prüfung bei unserem Zahlungsdienst gestartet. Bitte senden Sie Kontodaten künftig nur über das Kundenportal.\n\nBenedikt Hauer', 'benedikt', 'Hello Ms Althaus,\n\nI can see both debits and have started the check with our payment provider. Please send account details only through the customer portal in future.\n\nBenedikt Hauer'),
  ]),
  t(4165, 'norrvik', 'Oskar Lund', 'chat', 'medium', 'open', 'jonas', 'technical', 'API returns 429 although we are below the limit', [
    c(175, 'We get HTTP 429 rate limit errors from the API at roughly 300 requests per minute. According to the documentation our limit is 600. The integration stops every few minutes.'),
    a(166, 'Hi Oskar, the 600 limit is per workspace, but there is a separate burst limit of 20 requests per second. Do your calls arrive in batches?', 'jonas'),
    c(160, 'Yes, we send batches of 50 at once. That could be it.'),
    a(151, 'That explains it. If you spread each batch over three seconds, the errors should stop. I can also send you a retry example.', 'jonas'),
    c(140, 'The retry example would be great, thank you!'),
  ]),
  t(4164, 'harrow', 'Beatrix Coombe', 'email', 'high', 'open', 'amara', 'access', 'New starters have no access to Vault', [
    c(620, 'Our 34 new nurses started today and none of them can access Halden Vault. Their accounts were created on Friday but they see "permission denied". Please fix this as soon as possible, their training starts tomorrow.'),
    a(540, 'Hello Beatrix, the accounts exist but the clinical role is missing. Could your administrator confirm that these 34 people should have the role "Ward staff"?', 'amara'),
    c(35, 'Confirmed by our administrator. Please go ahead.'),
  ]),
  t(4163, 'castellane', 'Bastien Roche', 'portal', 'medium', 'waiting', 'celia', 'refund', 'Credit for cancelled training session', [
    c(2400, 'The training session on 6 November was cancelled by your side. We would like a refund of the €900.00 training fee rather than a new date.'),
    a(2210, 'Hello Bastien, that is fair. I have prepared a refund of €900.00. Please confirm that it should go to the card used for the original payment.', 'celia'),
  ]),
  t(4162, 'solarys', 'Felix Ohlsen', 'chat', 'high', 'open', 'lukas', 'technical', 'Vault-Suche findet Dokumente nicht mehr', [
    c(330, 'Hallo, die Suche in Halden Vault liefert seit gestern keine Ergebnisse mehr für Dokumente, die definitiv vorhanden sind. Das ist sehr ärgerlich, wir stecken mitten in einer Prüfung.', 'Hello, since yesterday the search in Halden Vault no longer returns results for documents that definitely exist. This is very annoying, we are in the middle of an audit.'),
    a(318, 'Hallo Herr Ohlsen, ich prüfe den Suchindex Ihres Arbeitsbereichs und melde mich gleich wieder.', 'lukas', 'Hello Mr Ohlsen, I am checking the search index of your workspace and will get back to you shortly.'),
    c(85, 'Es sind jetzt vier Stunden vergangen und ich habe nichts mehr gehört. So kann ich nicht arbeiten.', 'Four hours have passed and I have heard nothing. I cannot work like this.'),
  ]),
  t(4161, 'veldkamp', 'Sanne de Wit', 'email', 'low', 'open', 'jonas', 'howto', 'Which fields can we map in Sync?', [
    c(1500, 'Hello, we are planning a new integration and would like to know which custom fields can be mapped in Halden Sync, and whether nested objects are supported.'),
    a(1395, 'Hello Sanne, all custom fields of type text, number, date and list can be mapped. Nested objects are supported up to three levels. I am happy to look at your draft mapping.', 'jonas'),
    c(1100, 'Perfect, thank you. I will send the draft this week.'),
  ]),
  t(4160, 'kitano', 'Kenta Aoki', 'portal', 'low', 'new', null, 'praise', 'Great experience with the new connector', [
    c(190, 'Just a short note: the new Sync connector is fantastic. Setup was easy and the transfer is much faster. Many thanks to the team.'),
  ]),
  t(4159, 'talvera', 'Ignacio Robledo', 'portal', 'medium', 'new', null, 'billing', 'Seat count on November invoice incorrect', [
    c(122, 'Invoice HW-2026-1184 shows 1,500 seats instead of the 1,320 seats in our contract. The overcharge must be corrected before our payment run closes. I also wrote an email about this.'),
  ]),
  t(4158, 'rheintal', 'Vreni Caduff', 'email', 'medium', 'new', null, 'howto', 'Wie richte ich eine Freigabe mit zwei Personen ein?', [
    c(205, 'Guten Tag\n\nwie kann ich in Halden Flow einen Freigabeschritt einrichten, bei dem zwei Personen zustimmen müssen? Gibt es dazu eine Anleitung?\n\nFreundliche Grüsse\nVreni Caduff', 'Hello\n\nhow can I set up an approval step in Halden Flow where two people have to agree? Is there a guide for this?\n\nKind regards\nVreni Caduff'),
  ]),
  t(4157, 'harrow', 'Beatrix Coombe', 'chat', 'medium', 'new', null, 'access', 'Nurses still see permission denied in Vault', [
    c(44, 'Hello, our new nurses still cannot access Halden Vault, they see "permission denied". Training starts tomorrow. I already have a ticket open for this.'),
  ]),
  t(4156, 'osprey', 'Priscilla Vane', 'email', 'high', 'open', 'celia', 'refund', 'Service credits for October downtime', [
    c(1700, 'Our service agreement guarantees 99.9% availability. In October we measured 99.2%. Please confirm the service credits we are owed and when they will be refunded.'),
    a(1590, 'Hello Priscilla, thank you. I have asked our reliability team for the official availability figure and will come back to you with the calculation.', 'celia'),
    c(480, 'It has been more than a day. Please send me at least an estimate. We need the credit before year end.'),
  ]),
  t(4155, 'feldmann', 'Reto Imhof', 'portal', 'medium', 'open', 'tomasz', 'privacy', 'Löschung personenbezogener Daten nach Austritt', [
    c(1240, 'Bitte löschen Sie die personenbezogenen Daten von drei ausgetretenen Mitarbeitenden gemäss DSGVO und bestätigen Sie uns die Löschung schriftlich.', 'Please delete the personal data of three former employees in accordance with the GDPR and confirm the deletion to us in writing.'),
    a(1150, 'Guten Tag Herr Imhof, wir haben die Anfrage aufgenommen. Bitte teilen Sie uns die Benutzer-IDs über das gesicherte Formular im Portal mit.', 'tomasz', 'Hello Mr Imhof, we have logged the request. Please share the user IDs through the secure form in the portal.'),
    c(250, 'Die IDs sind im Formular hinterlegt. Vielen Dank für die Unterstützung.', 'The IDs are in the form. Thank you for your support.'),
  ]),
  t(4154, 'bruckner', 'Matthias Kern', 'portal', 'high', 'open', 'henrike', 'complaint', 'Beschwerde über wiederholte Störungen', [
    c(560, 'Ich möchte mich offiziell beschweren. Das ist die zweite Störung in vier Wochen, und unsere Geschäftsführung verliert das Vertrauen in Ihre Plattform. Ich erwarte ein Gespräch mit einem Verantwortlichen und einen schriftlichen Bericht zur Ursache.', 'I would like to complain officially. This is the second disruption in four weeks, and our management is losing trust in your platform. I expect a conversation with someone responsible and a written report on the cause.'),
    a(440, 'Guten Tag Herr Kern, Ihre Beschwerde ist berechtigt. Ich habe einen Termin mit unserer Leiterin Mara Lindqvist angefragt und melde mich heute mit einem Vorschlag.', 'henrike', 'Hello Mr Kern, your complaint is justified. I have requested a meeting with our lead Mara Lindqvist and will get back to you today with a proposal.'),
  ]),
  t(4153, 'castellane', 'Margaux Delorme', 'email', 'low', 'resolved', 'priyanka', 'howto', 'Where to find the connector changelog', [
    c(3000, 'Hello, where can I find the changelog for connector updates?'),
    a(2890, 'Hello Margaux, you will find it under Sync › Connector › Release notes. You can also subscribe there by email.', 'priyanka'),
    c(2800, 'Found it, thank you!'),
  ], { resolvedAgo: 2790, csat: 5 }),
  t(4152, 'quayside', 'Niamh Corrigan', 'email', 'medium', 'resolved', 'amara', 'access', 'Login link expired', [
    c(2600, 'The login link for a new colleague has expired. Could you send a new invitation?'),
    a(2540, 'Hello Niamh, the new invitation is on its way and stays valid for 72 hours.', 'amara'),
    c(2500, 'It worked. Thanks for the quick help.'),
  ], { resolvedAgo: 2490, csat: 5 }),
  t(4151, 'pinecrest', 'Walt Jessup', 'email', 'medium', 'open', 'benedikt', 'billing', 'Tax exemption missing on invoice', [
    c(900, 'Our invoice HW-2026-1171 includes sales tax. As a public school district we are tax exempt. Please correct the invoice. The certificate is attached.'),
    a(820, 'Hello Walt, thank you for the certificate. I am updating your billing profile and will issue a corrected invoice.', 'benedikt'),
  ], { files: [{ name: 'exemption-certificate.pdf', size: '72 KB', at: 0 }] }),
];

/** Tickets released one at a time by "Simulate incoming ticket". They pass through the same analysis and routing. */
export const INCOMING_SEEDS = [
  t(4183, 'castellane', 'Bastien Roche', 'chat', null, 'new', null, 'outage', 'Flow is not running', [
    c(0, 'Hi, none of our workflows in Halden Flow are running. We see 503 service unavailable everywhere. Is the platform down? This is urgent for our stores.'),
  ]),
  t(4184, 'veldkamp', 'Sanne de Wit', 'email', null, 'new', null, 'billing', 'Charged for seats we removed', [
    c(0, 'Hello, we removed 60 seats in September, but the November invoice HW-2026-1190 still charges us for them. Please correct the invoice.'),
  ]),
  t(4185, 'solarys', 'Annika Thiel', 'portal', null, 'new', null, 'complaint', 'Keine Antwort auf unsere Kündigung', [
    c(0, 'Ich habe gestern unsere Kündigung geschickt und bis jetzt keine Antwort erhalten. Das ist inakzeptabel. Ich möchte mich über Ihren Support beschweren und erwarte heute eine Rückmeldung.', 'I sent our cancellation yesterday and have received no answer so far. This is unacceptable. I want to complain about your support and expect a reply today.'),
  ]),
  t(4186, 'kitano', 'Haruka Mori', 'portal', null, 'new', null, 'technical', 'Date format error in mapping', [
    c(0, 'The field mapping in Halden Sync shows an error for dates in the format YYYY/MM/DD. The import skips these rows. Is this a bug?'),
  ]),
  t(4187, 'rheintal', 'Urs Zollinger', 'phone', null, 'new', null, 'access', 'Administrator ausgesperrt', [
    c(0, 'Unser Administrator ist nach drei falschen Passwörtern gesperrt und kann sich nicht mehr anmelden. Bitte entsperren Sie den Zugang möglichst schnell.', 'Our administrator is locked out after three wrong passwords and can no longer log in. Please unlock the access as quickly as possible.'),
  ]),
  t(4188, 'talvera', 'Ignacio Robledo', 'email', null, 'new', null, 'cancellation', 'Considering termination of contract', [
    c(0, 'Given the repeated billing errors we are considering whether to terminate our contract at renewal on 15 January. Please tell me the notice period and who I can speak to.'),
  ]),
];
