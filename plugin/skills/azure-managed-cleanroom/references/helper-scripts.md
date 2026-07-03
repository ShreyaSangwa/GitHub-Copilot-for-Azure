# Helper Scripts (Backup Guidance)

Several workflow steps require the user to prepare Azure resources or build request
bodies before an MCP command can run. If the user already knows how to do a step,
let them. **If they don't, offer the matching backup script below** — read it, explain
what it does, collect its parameters, then run it (PowerShell 7+, `az login` first).

Scripts live in the skill's `scripts/` folder (see the individual links below). The
numbered scripts depend on the shared `scripts/common/` helpers, so keep the folder
intact. Paths and sample
data (`generated/`, `demos/`) are relative to the user's working directory — confirm
before running.

## Step → Script Map

| Workflow step | When the user is stuck on... | Script | Purpose |
|---------------|------------------------------|--------|---------|
| Provision resources (Step 04) | creating storage / Key Vault / managed identity + RBAC | [`scripts/04-prepare-resources.ps1`](../scripts/04-prepare-resources.ps1) | Provisions storage account, premium Key Vault, managed identity; assigns Storage Blob Data Contributor + Key Vault Crypto/Secrets Officer roles |
| Upload data (Step 04) | encrypting and uploading CSV/Parquet/JSON | [`scripts/05-prepare-data.ps1`](../scripts/05-prepare-data.ps1) | Uploads a dataset to blob storage in SSE or CPK (`-variant`) mode |
| OIDC setup (Step 05) | hosting the OIDC issuer + JWKS documents | [`scripts/06-setup-oidc-storage.ps1`](../scripts/06-setup-oidc-storage.ps1) | Creates/uses OIDC storage, uploads issuer + JWKS, writes `issuer-url.txt` |
| Grant access (Step 05) | RBAC + federated credentials for the runtime | [`scripts/07-grant-access.ps1`](../scripts/07-grant-access.ps1) | Grants dataset access and creates federated credentials (`contractId=Analytics`, `-userId` = JWT `oid`) |
| Build dataset body (Step 06) | composing the dataset publish JSON | [`scripts/08-build-dataset-body.ps1`](../scripts/08-build-dataset-body.ps1) | Generates input/output dataset body files under `generated/publish/` |
| CPK keys (Step 06) | creating KEK/DEK for CPK datasets | [`scripts/08-prepare-dataset-keys.ps1`](../scripts/08-prepare-dataset-keys.ps1) | Fetches SKR policy from the published dataset and prepares CPK keys (run **after** publish) |
| Build query body (Step 07) | composing the query publish JSON | [`scripts/09-build-query-body.ps1`](../scripts/09-build-query-body.ps1) | Builds the query body from a query dir + input/output dataset names |
| Download output (Step 11) | retrieving encrypted results | [`scripts/11-download-output.ps1`](../scripts/11-download-output.ps1) | Auto-detects SSE/CPK and downloads results to `generated/output/` (optional `-JobId`) |
| Grafana dashboard (Step 12) | monitoring Spark runs | [`scripts/12-open-grafana-dashboard.ps1`](../scripts/12-open-grafana-dashboard.ps1) | Fetches admin creds, port-forwards, and opens the Grafana dashboard |

## Usage Pattern

1. Confirm which manual step the user cannot complete on their own.
2. Read the matching script and summarize its parameters and side effects.
3. Ask for required parameter values (resource group, persona, encryption mode, IDs).
4. Run the script, then continue with the corresponding MCP command from
   [workflows.md](workflows.md).

> These scripts are **backup guidance**, not required. Prefer the user's own
> resources and the MCP commands when the user can perform the step directly.
