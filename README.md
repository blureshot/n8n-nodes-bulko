# n8n-nodes-bulko

This package adds [Bulko](https://bulko.io/en/?utm_source=n8n&utm_medium=community_node&utm_campaign=bulko_api) email automation to n8n.

Use it to launch permission-based campaigns, import subscribers, read replies and campaign statistics, inspect account balances, and list SMTP Access packages.

## Installation

Until the npm publisher is connected, install the GitHub release in the custom nodes directory of a self-hosted n8n instance:

```bash
mkdir -p ~/.n8n/nodes
cd ~/.n8n/nodes
npm install https://github.com/blureshot/n8n-nodes-bulko/releases/download/v0.1.1/n8n-nodes-bulko-0.1.1.tgz
```

Restart n8n after installation. Once the npm release is available, **Settings → Community Nodes → Install** will accept the shorter package name:

```text
n8n-nodes-bulko
```

## Credentials

1. Sign in to [Bulko](https://bulko.io/en/accounts/login/?utm_source=n8n&utm_medium=community_node&utm_campaign=bulko_api).
2. Open the API keys section in your dashboard and create a key.
3. In n8n, create a **Bulko API** credential and paste the key beginning with `bulko_live_`.
4. Select **Save**. n8n validates the credential against the account balance endpoint.

Keep the key secret. It grants access to campaign and account operations and should never be stored in workflow JSON, source control, or browser-side code.

## Operations

| Resource | Operation | Description |
| --- | --- | --- |
| Account | Get Balance | Read email credits, AI credits, unlimited status, and total sends. |
| Campaign | Get Statistics | Read delivery and engagement statistics by campaign ID. |
| Campaign | Launch | Create and queue a campaign for inline recipients or an existing subscriber list. |
| Reply | Get Many | Read classified replies and bounces with status and pagination filters. |
| SMTP Access | Get Many | List SMTP Access packages and current usage. |
| Subscriber | Import | Import up to 10,000 addresses into a named or existing list. |

The Launch operation requires an explicit permission confirmation. It is intentionally off by default to prevent an incomplete or test workflow from sending mail.

## Example workflow

1. Add a Bulko node and select **Subscriber → Import**.
2. Map a column of permission-based email addresses into **Email Addresses**.
3. Add a second Bulko node and select **Campaign → Launch**.
4. Choose **Subscriber List**, map the list ID returned by the import step, and provide the subject and HTML body.
5. Confirm permission to email only after reviewing the workflow and recipients.
6. Use **Campaign → Get Statistics** in a later run to monitor results.

## Responsible use

Only send to recipients who may lawfully receive the message. Bulko applies suppression checks, rate limits, content safety controls, and available-credit limits. Usage is governed by the [Acceptable Use Policy](https://bulko.io/en/acceptable-use/?utm_source=n8n&utm_medium=community_node&utm_campaign=bulko_api), [Terms of Service](https://bulko.io/en/terms-of-service/?utm_source=n8n&utm_medium=community_node&utm_campaign=bulko_api), and applicable privacy and anti-spam laws.

## Development

Node.js 22.22 or newer is required.

```bash
npm ci --ignore-scripts
npm run lint
npm run build
```

The package has no runtime dependencies. Releases are published by GitHub Actions with npm provenance.

## Support

- Bulko support: [support@bulko.io](mailto:support@bulko.io)
- Bug reports: [GitHub Issues](https://github.com/blureshot/n8n-nodes-bulko/issues)
- API schema: [OpenAPI 3.1](https://bulko.io/api/v1/openapi.yaml)

## License

[MIT](LICENSE.md)
