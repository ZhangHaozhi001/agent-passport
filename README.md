# Agent Trust Passport — on Terminal 3 Network (T3N)

**Built for the Terminal 3 Build+Scale Agent Micro Grant (DoraHacks).**
Theme: agent governance · trust · security · privacy.

> **Status (2026-12-14):** the browser demo runs on an in-memory backend;
> the same asserted story has now been recorded end to end on the T3N
> testnet (allow → deny `delegation_revoked` → deny
> `attestation_revoked`; sanitised evidence in `live-e2e-evidence.json`).
> Scope: derived format-valid agent/auditor DIDs (not node-minted org
> agents), single tenant writing every record, map writer/reader ACLs
> still `"all"` (TODO(M2-live)) — issuer separation is modelled, not
> enforced. Traction and visibility evidence are currently zero; no win
> probability is claimed.

## The problem

AI agents are starting to act on our behalf — reading data, calling tools,
spending money — but a resource owner has no standard way to ask, *before*
granting access:

> Who is this agent? Who vouches for what it can do? Did I actually
> delegate this to it — and can I take that back?

## The passport

An **Agent Trust Passport** bundles the three facts a gate needs, and
checks them together, fail-closed, at access time:

| Layer | What it is | On T3N |
|---|---|---|
| **Identity** | A DID the agent authenticated with | `did:t3n:…` from `T3nClient.authenticate()`; org agents via `createAgent` |
| **Attestations** | Capability claims ("can read data", "can initiate payments ≤ $X") issued by trusted third parties, revocable and expirable | Tenant KV maps (`tenant.maps`); issuer-only writer ACLs are the design intent — **not yet enforced on a live network** (adapter currently creates maps with writers/readers `all`, TODO(M2-live), see Status below) |
| **Delegation** | A scoped grant from the resource owner to the agent: one resource, named functions only, revocable at any time | Member delegation — `updateMemberDelegation` / `getMemberDelegation` / `revokeMemberDelegationForOrg` |
| **Audit** | Every registration, grant, revocation and gate decision, in order | Service-side trail in the demo; node events projected via `client.getAuditEvents()` in the adapter (not yet live-verified) |

**Verify flow:** `register → attest → delegate → verify → (revoke → verify fails)`.
Revoking *either* the attestation *or* the delegation immediately closes
the gate — that revocation demo is the heart of the pitch video.

## Architecture

```
web/index.html          interactive demo UI (live on GitHub Pages): passport state,
                        revoke buttons, gate verdict with reason codes, audit trail;
                        runs a browser port of PassportService — same logic as src/
docs/index.html         GitHub Pages copy of web/index.html (keep in sync)
src/types.ts            identity / attestation / delegation / verify / audit types
src/passport.ts         PassportService — the core logic (framework-free)
src/backend.ts          PassportBackend interface + InMemoryBackend (demo/tests)
src/t3n/adapter.ts      T3N SDK mapping (mock-tested + recorded live e2e): the @terminal3/t3n-sdk call per operation
src/e2e.ts              asserted end-to-end story (e2e:memory / e2e:live)
src/live-run.ts         live testnet runner + sanitised evidence checkpoints
src/demo.ts             runnable end-to-end story (no network, no key needed)
test/                   node:test suites — every verify branch, expiry edges, audit
                        integrity (passport.test.ts) + the T3N adapter mapping
                        against a mock SDK (t3n-adapter.test.ts)
```

```
                 register        attest            delegate
  owner / org ───────────►┌─────────────────┐◄─────────── data owner
  auditor ───────────────►│ PassportService │◄─────────── (scoped grant)
                          └────────┬────────┘
                                   │ verifyAccess (fail-closed)
              ┌────────────────────┼────────────────────┐
              ▼                    ▼                    ▼
         identity            attestation           delegation
         did:t3n:…        trusted issuer?      right resource +
                          not revoked/expired  right function?
                                               not revoked/expired
                                   │
                    all three valid ──► ALLOW + audit event
                    any check fails ──► DENY (reason code) + audit event

  PassportService talks only to the PassportBackend interface:
  InMemoryBackend (demo/tests) · T3nBackend (testnet, milestone M2)
```

### Verify failure reasons

`verifyAccess` denies with exactly one of these codes (`VerifyFailure` in
`src/types.ts`), checked fail-closed in this order — identity, then
attestation, then delegation; within a layer, *revoked* is reported
before *expired*. An `expiresAt` in the past — or exactly equal to now —
counts as expired; no `expiresAt` means valid until revoked.

| Code | Meaning |
|---|---|
| `unknown_agent` | No passport registered for the agent DID |
| `missing_attestation` | No attestation for the capability from a trusted issuer |
| `attestation_revoked` | The attestation was revoked by its issuer |
| `attestation_expired` | The attestation's `expiresAt` has passed |
| `missing_delegation` | No grant covers this action on this resource |
| `delegation_revoked` | The grant was revoked by the resource owner |
| `delegation_expired` | The grant's `expiresAt` has passed |

The service talks only to the `PassportBackend` interface, so the identical
logic runs in-memory for the demo and on the T3N testnet (TEE nodes,
wallet-SIWE auth, encrypted sessions) for the real thing.

## Run it

**Live demo:** https://zhanghaozhi001.github.io/agent-passport/ — the full
story in the browser (verify ✓ → revoke delegation → verify ✗
`delegation_revoked` → revoke attestation → verify ✗ `attestation_revoked`),
with the audit trail written live. It runs the same gate logic as the code
below, on the in-memory backend; the T3N testnet backend (M2) swaps in
behind the same `PassportBackend` interface.

```bash
npm install
npm run demo        # register → attest → delegate → verify ✓ → revoke delegation → verify ✗ → revoke attestation → verify ✗
npm test            # 69 tests: every verify branch, expiry edges, multi-record order swaps, web/source same-input parity, audit-trail integrity + the T3N adapter mapping (mock SDK)
npm run typecheck
```

Live testnet mode (milestone M2): claim a free API key at
https://www.terminal3.io/claim-page and pass it via the environment only
(never commit it; `.env.example` documents the variable names, nothing
auto-loads a `.env` file):

```bash
T3N_API_KEY="<claimed key>" npm run e2e:live
npm run e2e:memory   # same asserted story on the in-memory backend (not live evidence)
```

Grant participants receive fully subsidised T3 credits. On the live
backend the delegation resource must be a canonical contract name
(`z:<tenant-tid>:<tail>`) and the function WIT-style kebab-case
(`records-read`) — the node rejects free-form strings such as
`vault:customer-records` / `records.read` (live-run-7/8.log).

**M2 status — adapter pre-built (2026-11-19); end-to-end live run recorded
2026-12-14** (`live-e2e-evidence.json`, complete:true): register → attest →
delegate (real member-delegation document) → verify ALLOW → revoke
delegation → verify DENY `delegation_revoked` → re-grant → revoke
attestation → verify DENY `attestation_revoked`, every verdict asserted.
The path there is on record: DID format (live-run-2), org policy meta
(live-run-3), node status fetch failures (live-run-4..6), contract-id
format (live-run-7), function format (live-run-8), a slow-egress run
killed after allow+deny (live-run-9), then the complete run
(live-run-10). Still open: node-minted org agent identity, enforced
issuer ACLs / map visibility confirmation, node-audit projection
live check (probe is opt-in, `PROBES=1`).
`T3nBackend` (`src/t3n/adapter.ts`) is fully implemented against the
installed SDK 5.31.0 types and unit-tested against a mock SDK
(`src/t3n/mock.ts`): identity + attestations live in tenant KV maps,
delegations map to the member-delegation document (one `BoundGrant` row
per function via `fanOutGrant`, revocation via
`removeMemberDelegationGrants` + a KV tombstone so the gate still reports
`delegation_revoked`), and the node audit trail is exposed via
`getAuditEvents`. Core logic and the demo page are untouched — only the
`PassportBackend` implementation is new. The hookup is three steps:

1. Set `T3N_API_KEY` (the key is the registered ETH wallet's private key;
   it is shown once — hand it over via the Secure Vault, never in chat).
2. Call `createT3nSession(loadT3nConfig())` → `{ backend, sessionDid }`
   and pass `backend` to `new PassportService(backend)`.
3. Run one live register→verify→revoke pass on testnet (`npm run e2e:live`,
   asserted allow → deny `delegation_revoked` → deny
   `attestation_revoked`, optional sanitised evidence JSON via
   `EVIDENCE_PATH`); confirm the two items isolated as `TODO(M2-live)` in
   the adapter: the map `visibility` string and tightening the map
   writer/reader ACLs from `"all"`.

## Why Terminal 3

T3N is built for exactly this: verifiable agent identity (Agent Auth),
scoped permissions, TEE-confidential execution, and a native audit layer.
The passport is a thin, legible governance product on top of those
primitives — the thing an enterprise admin actually wants to look at
before an agent touches customer data.

## Status

Phase 1 (this repo state): design + verified core module + runnable demo +
full unit-test suite for the verify gate (milestone M1) + hosted interactive
demo (milestone M3, link above) + the T3N backend implemented and
mock-tested plus a recorded testnet end-to-end run (milestone M2;
`live-e2e-evidence.json`, scope limits in the M2 status above); the pitch video follows the milestones in `PLAN.md`.
Submission deadline: **2026-12-24 23:59 CST**.

## License

MIT
