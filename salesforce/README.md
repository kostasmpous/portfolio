# Salesforce metadata for the portfolio site

The org side of the website's backend (`my-portfolio/api/`):

- **Portfolio Project** (`Portfolio_Project__c`): one record per project card. Records with
  **Show on Website** ticked are served by `GET /api/projects` and shown in "Selected work",
  ordered by **Sort Order** (blank last, then newest first). Changes appear within ~5 minutes
  (the API response is cached by Vercel's CDN).
- **Portfolio Website API** permission set: for the integration user that the Connected App's
  client credentials flow runs as. Reads projects, creates Leads from the contact form.
- **Portfolio Content Manager** permission set: for you, to create and edit projects and see the tab.

## Deploy

```bash
cd salesforce
sf org login web --alias portfolio --instance-url https://YOUR-DOMAIN.my.salesforce.com
sf project deploy start --target-org portfolio
sf org assign permset --name Portfolio_Content_Manager --target-org portfolio
sf org assign permset --name Portfolio_Website_API --on-behalf-of INTEGRATION_USER_USERNAME --target-org portfolio
```

## Field to card mapping

| Field | Card |
|---|---|
| Title (Name) | heading |
| Area | label and colour: Salesforce, AI engineering, Data & search |
| Year | shown as written, e.g. `2023 – 2026` |
| Context | caption in the image area |
| Description | body text |
| Tags | comma-separated, e.g. `Apex, LWC, Flow` |
| Icon | cloud, plug, shield, gauge, layers, search, sparkles (blank = sparkles) |
| Link | optional; makes the title clickable |
