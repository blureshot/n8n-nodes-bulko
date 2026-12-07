# Bulko n8n workflow templates

Importable workflows built only with core n8n nodes (Send Email/SMTP, HTTP Request, Google Sheets, Webhook, Schedule, Slack). No credentials are included; create them in n8n and select them in the nodes.

| File | What it does |
| --- | --- |
| `1-google-sheets-bulko-smtp.json` | Send personalized emails from Google Sheets through Bulko SMTP with a daily limit, pauses and status write-back |
| `2-webhook-leads-bulko-campaign.json` | Import webhook leads into a Bulko subscriber list and launch a campaign via the Bulko API |
| `3-bulko-replies-slack-sheets.json` | Poll classified replies from Bulko and post new ones to Slack and Google Sheets |

Bulko SMTP: `smtp.bulko.io`, port 587 (STARTTLS) or 465 (SSL/TLS). API: https://bulko.io/api/v1/ . Use only for B2B outreach under the [Acceptable Use Policy](https://bulko.io/en/acceptable-use/).
