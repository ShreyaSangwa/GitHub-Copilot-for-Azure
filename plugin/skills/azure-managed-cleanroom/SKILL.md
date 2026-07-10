---
name: azure-managed-cleanroom
description: "Azure Confidential Clean Room (ACCR) managed tooling for multi-party data collaboration. Guides end-to-end workflows: create/manage collaboration ARM resources, accept invitations, onboard and publish datasets, author/approve/run Spark SQL queries, monitor runs, retrieve output, and inspect audit events. USE FOR: managed cleanroom, confidential clean room, ACCR, cleanroom collaboration, publish dataset to cleanroom, run cleanroom query, approve query, enable analytics workload, overlap analysis, clean room data sharing, managedcleanroom commands. DO NOT USE FOR: general Azure storage (use azure-storage), non-confidential data pipelines, unrelated Azure services."
license: MIT
metadata:
  author: Microsoft
  version: "0.0.0-placeholder"
---

# Azure Confidential Clean Room (Managed Tooling)

Operate Azure Confidential Clean Rooms (ACCR) end-to-end using the `managedcleanroom` MCP command groups. A clean room lets multiple parties run an approved Spark SQL query over sensitive datasets without exposing raw data to each other.

## Quick Reference

| Property | Value |
|----------|-------|
| MCP area | `managedcleanroom` |
| ARM auth | `az login` / DefaultAzureCredential |
| Frontend auth | `az login` or MSAL device-code (external / MSA accounts) |
| Data formats | CSV, Parquet, JSON |
| Encryption | SSE (Microsoft-managed) or CPK (customer-provided keys) |
| Query engine | Confidential Spark SQL |
| Best for | Privacy-preserving multi-party analytics (e.g. audience overlap) |

## When to Use This Skill

Use when the user wants to:

1. Create or manage a collaboration ARM resource and enable the analytics workload.
2. Accept a collaboration invitation.
3. Onboard, validate, and publish datasets (including CPK / OIDC setup).
4. Author, approve, run, and monitor analytics queries.
5. Retrieve query output or analyze results.
6. Inspect audit events for traceability.

## MCP Command Groups

Route each request to the correct group under the `managedcleanroom` area:

| Group | Purpose | Key commands |
|-------|---------|--------------|
| `collaborationarm` | ARM resource lifecycle | `create`, `get`, `list`, `add-collaborator`, `enable-workload`, `delete`, `recover`, `get-readonly-kubeconfig` |
| `invitations` | Invitation flow | `list`, `accept` |
| `datasets` | Dataset publish/inspect | `build-body`, `publish`, `get`, `list` |
| `queries` | Query lifecycle | `build-body`, `publish`, `vote`, `run`, `runs`, `get`, `list`, `download-output` |
| `runs` | Run polling | `get` |
| `oidc` | OIDC issuer config | `issuer-info`, `keys`, `set-issuer-url` |
| `analytics` | Workload inspection | `get`, `skr-policy` |
| `consent` | Consent documents | `put` |
| `auditevents` | Audit trail | `list` |
| `dashboard` | Monitoring | `open-grafana` |

> ⚠️ For frontend/data-plane calls, pass `allow-untrusted-cert=true`. Use `https://prod.workload-frontendwestus.cleanroom.cloudapp.azure.net` endpoint for making all the frontend /data-plane calls; otherwise derive `https://prod.workload-frontend<region>.cleanroom.cloudapp.azure.net` and confirm.

## Operating Loop

1. Classify intent into one command group.
2. Collect all required inputs; ask for missing values, never infer or hardcode sample names.
3. Run the matching playbook in [references/workflows.md](references/workflows.md).
4. Verify mutating operations with a follow-up read command.
5. Report the result and the next actionable step.
6. On error, apply the recovery playbook in [references/error-handling.md](references/error-handling.md).

## Create a Clean Room (High Level)

1. **Create ARM resource** — `collaborationarm create` (AKS-backed confidential room, ~25 min).
2. **Enable workload** — `collaborationarm enable-workload` (Spark endpoint, ~7 min; wait for `healthState: Ok`).
3. **Add collaborators** — `collaborationarm add-collaborator` (by email, or SPN for automation).

> ⚠️ **Region check**: only VN2-on-C-ACI regions are supported: `centralindia`, `eastasia`, `eastus`, `eastus2`, `germanywestcentral`, `italynorth`, `japaneast`, `northeurope`, `southcentralus`, `southeastasia`, `switzerlandnorth`, `uaenorth`, `westeurope`, `westus`, `westus2`.
>
> ⚠️ **Quota check**: needs AKS 8 vCPUs (Standard_D4ds_v5) + Confidential ACI 6 vCPUs in the target region before creating.

Detailed step-by-step playbooks: [references/workflows.md](references/workflows.md).
Full SDK CLI walkthrough (generic, role-based): [references/end-to-end-sdk.md](references/end-to-end-sdk.md).

> If a step needs resource setup or a request body the user can't prepare, offer the matching backup script in [references/helper-scripts.md](references/helper-scripts.md).

## Error Handling

| Situation | Action |
|-----------|--------|
| Missing required input | Ask one precise follow-up question |
| Validation failure | Surface the exact service error and required correction |
| Not found | Confirm identifiers; suggest `list`/`get` verification |
| Auth / RBAC failure | Request correct tenant / subscription / token path |
| Transient service error | Retry once; if it persists, stop and report |
| Query stuck before start | Check accepted state, networking, and output dataset config |

Verification matrix and failure-recovery playbooks: [references/error-handling.md](references/error-handling.md).

## Not Yet Supported

- Disabling a workload — coming soon.
- Removing collaborators — coming soon.
- Deleting datasets — use consent withdrawal to prevent reuse (`consent put`).
