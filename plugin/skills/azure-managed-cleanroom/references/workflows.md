# Clean Room Workflow Playbooks

Detailed step-by-step playbooks for the `managedcleanroom` command groups. Collect required inputs before each command; never infer or hardcode sample names (e.g. woodgrove, northwind).

> **Backup scripts**: If the user can't prepare resources or a request body for a step, offer the matching helper in [helper-scripts.md](helper-scripts.md).

## Readiness Checklist

Run before the first operation in a session.

1. Confirm endpoint and collaboration context are known.
2. Confirm required IDs are available (collaboration ID, document ID, or job ID).
3. Confirm tenant/subscription context for ARM commands.
4. For frontend/data-plane calls, set `allow-untrusted-cert=true`.
5. For external / personal Microsoft accounts, use the MSAL device-code frontend token flow before frontend commands.

## Collaboration ARM Resource Management

Use when the user creates or manages the collaboration ARM resource.

1. Use an existing resource group, or ask the user to create one first.
2. **Region check** — confirm the chosen region supports VN2 on C-ACI (see SKILL.md region list). Suggest the nearest supported region if not.
3. **Quota check** — AKS 8 vCPUs (Standard_D4ds_v5) + Confidential ACI 6 vCPUs in the region. Do not proceed if quota is insufficient.
4. Create: `managedcleanroom collaborationarm create` (~25 min). Collaborators can be added at create time via `--collaborators` or later.
5. Inspect: `managedcleanroom collaborationarm get`.
6. Enable workload: `managedcleanroom collaborationarm enable-workload` (~7 min; wait for `healthState: Ok`).
7. Add collaborator: `managedcleanroom collaborationarm add-collaborator`.
   - **Users**: `--user-identifier <email>`. Share the collaboration name so they can `invitations list`/`accept`.
   - **SPNs** (automation/CI): `--user-identifier <appId>`, `--object-id <enterpriseAppObjectId>`, `--tenant-id <tenantId>`. SPNs auto-activate.
8. Delete only after explicit confirmation: `managedcleanroom collaborationarm delete`.

### Autonomous Creation

When the user says to make all assumptions:

1. Derive a collaboration name from the stated purpose (default `analytics-cleanroom`).
2. Default region `westus`; resource group `<collabName>-rg`.
3. State all assumptions before executing.
4. `create` -> `enable-workload` -> share collaboration name, resource group, region, and workload endpoint.

## Invitation Flow

1. `managedcleanroom invitations list` to show pending invitations.
2. `managedcleanroom invitations accept` for the selected collaboration.

## Data Readiness

Use when the user asks how to prepare data.

1. Supported storage: Azure Blob Storage dataset documents. Formats: `csv`, `parquet`, `json`. Encryption: `SSE` or `CPK`.
2. Ask whether data is already uploaded or sample/test data is needed.
3. For `CPK`, explain the added requirements: managed identity access, Key Vault key material, OIDC setup, federation, and secure key release (SKR).

## Dataset Onboarding

1. Confirm identity/token path (work/school = Azure token; personal MSA = MSAL frontend token).
2. `managedcleanroom collaborationarm list` and ask the user to select the target collaboration.
3. If the invitation is unaccepted, run the invitation flow first.
4. Resolve/confirm the frontend endpoint for the collaboration region.
5. Collect dataset inputs: name/document ID, encryption mode, storage account URL + container, storage account type, managed identity (if applicable), Key Vault/key (for CPK).
6. Help gather resources from the user's Azure context if requested.
7. Tell the user to share the final dataset name with query providers.

## Dataset Validation & Publication

1. Collect schema inputs (field names + types, or existing CSV/JSON schema).
2. Check field types are compatible with ACCR Spark analytics; warn on unsupported types.
3. Choose the `allowedFields` set — only those fields are exposed to query processing.
4. For CPK, confirm managed identity, Key Vault, OIDC, federation, and SKR prerequisites.
5. `managedcleanroom datasets build-body` first.
6. If valid, `managedcleanroom datasets publish` using the returned `body` only (not the full wrapper).
7. Verify with `managedcleanroom datasets get` or `datasets list`.
8. Note: datasets are immutable — withdraw consent to prevent reuse.

## OIDC, Access & Federation

Use to make encrypted (CPK) datasets accessible to the runtime.

1. `managedcleanroom oidc issuer-info`, `oidc keys`, and `oidc set-issuer-url` as needed.
2. Confirm the managed identity that will access the dataset.
3. Confirm the identity has access on the storage account and (CPK) the Key Vault.
4. For CPK, complete secure key release prerequisites before publishing.

## Query Authoring & Publish

1. Guide the correct token flow before frontend commands.
2. `managedcleanroom collaborationarm list` -> select collaboration.
3. Accept invitation if needed.
4. Resolve/confirm the frontend endpoint.
5. `managedcleanroom datasets list` so the user can pick input datasets and confirm names.
6. Collect or help compose the SQL query; review and refine.
7. Pre-publish review: compare query text against selected dataset names, schema, and `allowedFields`. Warn about missing/disallowed fields. There is no standalone validation command — final validation happens at publish/run time; surface service errors exactly.
8. Choose the output dataset (route through dataset publication if none exists).
9. Explain preconditions/postfilters and help decide whether to set them.
10. Confirm the final query name.
11. `managedcleanroom queries build-body` with the query directory, input datasets, and output dataset.
12. `managedcleanroom queries publish` using the returned `body`.
13. Tell the user to share the query name with dataset owners for approval.

## Query Approval

1. `managedcleanroom queries list` -> select query.
2. `managedcleanroom queries get` to display details.
3. Warn explicitly if preconditions or postfilters appear missing/empty.
4. Confirm approval with the user.
5. `managedcleanroom queries vote`.
6. Verify with `managedcleanroom queries get`.

## Query Execution

1. Confirm collaboration context (`collaborationarm list` if unknown).
2. Confirm frontend endpoint and token path.
3. `managedcleanroom queries list` -> select query (or confirm the named query exists via `queries get`).
4. Ensure the query is in an accepted state.
5. Warn that inbound network / tenant networking restrictions can block execution.
6. Optionally collect a date range.
7. `managedcleanroom queries run` -> highlight the returned job ID.
8. Inspect history: `managedcleanroom queries runs`.
9. Poll status by job ID: `managedcleanroom runs get`.

## Run Monitoring

1. `managedcleanroom runs get` with the job ID.
2. Surface terminal status or latest progress; include error context on failure.
3. Default polling cadence 30s for active runs unless the user requests otherwise.

## Query Output Retrieval

1. Results are written to the user-owned output dataset location, not stored in the clean room.
2. Identify the configured output dataset via `queries get` / `datasets get`.
3. For SSE, guide the user to the output storage location using normal storage tooling. `managedcleanroom queries download-output` can retrieve results where supported.
4. For CPK, use the customer-controlled decryption/download path.

## Consent Withdrawal

Use to prevent reuse of an approved dataset or query.

1. Identify the target document (`datasets list` / `queries list`).
2. `managedcleanroom consent put` with the withdraw/disable action for that document type.
3. Verify the updated consent state and explain the effect.

## Audit & Compliance

1. `managedcleanroom auditevents list`.
2. Apply scope / fromSeqno / toSeqno filters when provided.
3. Summarize event type, actor, and sequence range.
