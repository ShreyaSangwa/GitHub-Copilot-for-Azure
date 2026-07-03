# End-to-End Multi-Party Walkthrough (SDK CLI)

Condensed, generic walkthrough of a full ACCR collaboration, based on the `cleanroom-mgmt` (ARM) + `afe` (frontend) SDK flow. Use it to explain the complete journey or to map MCP `managedcleanroom` commands to real operations. Always substitute the user's own collaboration name, party identities, datasets, and query — never assume sample names.

## Roles

A collaboration has one **owner** and one or more **collaborators**. Collect the actual identities (emails or SPNs), datasets, and query from the user.

| Role | Responsibilities |
|------|------------------|
| Owner | Creates the collaboration, enables the workload, invites collaborators, publishes the query, triggers execution, retrieves results. May also contribute input data and the output dataset. |
| Collaborator | Accepts the invitation and contributes input data. Any collaborator can approve queries, monitor runs, and view audit events. |

> Example use case (illustration only): two organizations run an overlap analysis where a confidential Spark SQL query joins their sensitive datasets without either exposing raw data. Replace with the user's real parties and use case.

## Who Runs Each Step

| Step | Owner | Collaborator | Notes |
|------|:-----:|:-----------:|-------|
| 01 Prerequisites | ✅ | ✅ | Authenticate, set variables |
| 02 Create collaboration + enable workload | ✅ | | ARM, owner only |
| 03 Accept invitation | | ✅ | Each invited collaborator |
| 04 Provision resources + upload data | ✅ | ✅ | Independent resource groups |
| 05 OIDC identity & access | ✅ | ✅ | Federated credential per party |
| 06 Publish datasets | ✅ (input+output) | ✅ (input) | Owner also publishes the output dataset |
| 07 Publish query | ✅ | | Owner proposes the query |
| 08 Approve query | ✅ | ✅ | All affected parties vote |
| 09 Execute query | ✅ | | Owner triggers execution |
| 10 Monitor query | ✅ | ✅ | Any party can poll |
| 11 Results & audit | ✅ | ✅ | Owner downloads; all view audit |
| 12 Grafana dashboards | ✅ | | Owner monitors |

## Prerequisites

| Requirement | Details |
|-------------|---------|
| Azure CLI | 2.75.0+ |
| PowerShell | 7.x+ |
| .NET SDK | 10.0+ |
| azcopy | v10+ (CPK mode only) |
| Provider | `az provider register --namespace Microsoft.CleanRoom` (once per subscription) |

**Auth**: ARM uses `az login` / DefaultAzureCredential only. Frontend supports `az login` or MSAL device-code (`--use-msal`) for external / MSA accounts.

**Federated credential subject**: always use the JWT `oid` claim of the calling principal — NOT `az ad signed-in-user show --query id` (these differ for MSA accounts).

## MCP Command Mapping

| Step | `managedcleanroom` command |
|------|----------------------------|
| Create collaboration | `collaborationarm create` |
| Enable analytics workload | `collaborationarm enable-workload` |
| Add collaborator | `collaborationarm add-collaborator` |
| List / accept invitation | `invitations list` / `invitations accept` |
| Configure OIDC | `oidc issuer-info` / `oidc keys` / `oidc set-issuer-url` |
| Build + publish dataset | `datasets build-body` -> `datasets publish` |
| Build + publish query | `queries build-body` -> `queries publish` |
| Approve query | `queries vote` |
| Execute query | `queries run` |
| Monitor run | `queries runs` / `runs get` |
| Retrieve output | `queries download-output` / `datasets get` |
| Audit trail | `auditevents list` |
| Dashboards | `dashboard open-grafana` |

## Key Notes

- `create` takes ~25 min; `enable-workload` ~7 min, then wait for `healthState: Ok`.
- `--location` is the ARM RP location; `--resource-location` controls where AKS + Confidential ACI deploy.
- Encryption mode is per-dataset: `SSE` (Microsoft-managed) or `CPK` (customer keys, requires Key Vault + OIDC federation + SKR).
- Query results are written to the customer-owned output dataset storage, never stored inside the clean room.
