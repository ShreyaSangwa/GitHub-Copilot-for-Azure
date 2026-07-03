# Error Handling, Verification & Recovery

## Validation Guardrails

1. Validate all required options before execution.
2. Never fabricate command output.
3. Surface service validation errors directly and exactly.
4. Retry only for transient failures (once).
5. For frontend/data-plane calls, always pass `allow-untrusted-cert=true`.
6. Never expose secrets or tokens in responses.
7. Confirm destructive operations before executing.

## Verification Matrix

Run a read-back command after every mutating operation.

| Mutating command | Verify with |
|------------------|-------------|
| `collaborationarm create` | `collaborationarm get` |
| `collaborationarm add-collaborator` | `collaborationarm get` |
| `collaborationarm enable-workload` | `collaborationarm get`, `analytics get` |
| `datasets publish` | `datasets get` / `datasets list` |
| `queries publish` | `queries get` / `queries list` |
| `queries vote` | `queries get` |
| `queries run` | `runs get`, `queries runs` |
| `consent put` | returned object + follow-up read |

## Routing: collaborationarm vs collaborations objects

1. ARM resource lifecycle (create/delete/recover/enable-workload/kubeconfig) -> `collaborationarm`.
2. To list or inspect collaboration business objects -> `collaborationarm list` / `collaborationarm get`.
3. If a request mixes both and order is unclear: start with `collaborationarm get` to confirm the resource exists, then inspect frontend state.

## Error Policy

| Situation | Action |
|-----------|--------|
| Missing required input | Ask one precise follow-up question |
| Validation failure | Return exact reason + required correction |
| Not found | Confirm identifiers; suggest `list`/`get` |
| Auth / RBAC failure | Request correct tenant / subscription / context |
| Service error | Report key message + safest next command |

## Failure Recovery Playbooks

### Workload Enable Failure

1. Re-check target with `collaborationarm get`.
2. Inspect analytics state with `analytics get`.
3. Classify error (validation / auth / service / transient).
4. Retry once only for transient network/service failures.
5. If still failing, provide minimal repro inputs and stop retries.

### Dataset Publish Failure

1. Rebuild payload with `datasets build-body` to catch structural issues.
2. Re-run `datasets publish` with the verified body.
3. If it persists, call `datasets get`/`list` to check partial state.
4. Return the exact error and field-level correction guidance.

### Query Run Failure

1. Check the query definition with `queries get`.
2. Check run history with `queries runs`.
3. Poll the latest run with `runs get`.
4. Distinguish validation vs runtime/service error and guide next action.
5. If failure happens before execution starts, verify accepted status, networking prerequisites, and output dataset configuration.
