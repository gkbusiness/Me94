# BusinessOS AI Orchestration

**Current status: Foundation files added; live n8n instance and model credentials are not configured.**

## Architecture

- BusinessOS API and PostgreSQL remain the system of record.
- n8n is the workflow runtime and orchestrator.
- Provider credentials belong in n8n Credentials or a managed secret store, never in frontend code or the BusinessOS database.
- The n8n database is isolated from the BusinessOS application database.
- The Master AI delegates bounded tasks to specialist agents using the registry in `agents/registry.json`.
- BusinessOS task, approval and execution records are stored by migration `006_ai_orchestration.sql`.

## Local n8n setup

1. Install Docker Desktop on Windows.
2. Copy `automation/n8n/.env.example` to `automation/n8n/.env`.
3. Replace both placeholder values with unique random secrets. Do not commit the resulting `.env`.
4. From the repository root run:

   ```bash
   docker compose --env-file automation/n8n/.env -f automation/n8n/docker-compose.yml up -d
   ```

5. Open `http://localhost:5678` and complete n8n's initial owner setup.
6. Add model credentials through n8n's Credentials screen. Never paste API keys into workflow JSON, prompts, source code or the browser.
7. Keep the editor bound to localhost for local development. Before any remote deployment, configure HTTPS, a strong encryption key, access controls, backups and a protected webhook URL.

## Environment variables

See `automation/n8n/.env.example`. The encryption key must remain stable across restarts and must be backed up securely. Losing it can make saved credentials unreadable.

## Autonomy policy

Autonomous: internal research from permitted sources, deduplication, classification, drafting and internal reporting.

Owner approval required: promotional external messages, bulk campaigns, public publishing, price exceptions, financial actions, account permission changes and irreversible data changes.

An opt-out or suppression record always blocks promotional contact. Publicly visible contact details alone are not proof of marketing consent. Respect official APIs, platform terms, rate limits and privacy requirements.

## Current limitations

- No n8n server has been deployed by this repository change.
- No AI provider credentials or paid services have been added.
- No workflow is marked active until imported, credentials are configured and end-to-end tests pass.
- GitHub Pages can host the static BusinessOS UI, but cannot host n8n or the API. n8n needs a separate always-on host for production operation.
- Do not expose the n8n editor or webhooks publicly until HTTPS, authentication and webhook authorization are configured.

## Next implementation stage

1. Add authenticated BusinessOS API routes for agent registry, task creation, approval decisions and execution events.
2. Add n8n webhook authentication and a narrowly scoped service identity.
3. Import and test the Master Orchestrator and specialist workflows.
4. Connect the Owner dashboard to real API records.
5. Verify tenant isolation, idempotency, opt-out handling, approval expiry, retry limits and audit logs before enabling external actions.
