# Agent Trust Passport — DoraHacks BUIDL Submission Copy (DRAFT)

Event: Terminal 3 Build+Scale Agent Micro Grant · Deadline 2026-12-24 23:59 CST
Status: superseded by submission/PASTE-READY.md (2026-12-14) — field-by-field
copy with exactly two FILLs (video URL, submission-day traction numbers) and
status variant A (live end-to-end landed) / B (partial only). This file is
kept as the long-form source; paste from PASTE-READY.md, not from here.
Still open before submission: video upload (fallback video is in the repo),
traction/visibility evidence (currently zero), confirming the $1,800 USD
split + prize payment method on the DoraHacks detail page.

---

## Project name

**Agent Trust Passport**

## Tagline

> A trust passport for AI agents on Terminal 3: identity + attestations +
> scoped delegation, verified together, fail-closed — revoke any layer and
> the gate closes instantly.

## Description

**The problem.** AI agents are starting to act on our behalf — reading data,
calling tools, spending money — but a resource owner has no standard way to
ask, *before* granting access: Who is this agent? Who vouches for what it
can do? Did I actually delegate this to it — and can I take that back?

**The passport.** The Agent Trust Passport bundles the three facts a gate
needs and checks them together, at access time, fail-closed:

- **Identity** — a `did:t3n:…` the agent authenticated with
  (`T3nClient.authenticate()`; org agents via `createAgent`).
- **Attestations** — capability claims ("can read data", "can initiate
  payments ≤ $X") issued by trusted third parties, revocable and expirable,
  stored in tenant KV maps. Issuer-only writer ACLs are the design intent
  and are NOT yet enforced on a live network: the adapter currently creates
  maps with writers/readers `all` (TODO(M2-live), unverified `private`
  visibility).
- **Delegation** — a scoped grant from the resource owner to the agent: one
  resource, named functions only, revocable at any time (member delegation:
  `updateMemberDelegation` / `getMemberDelegation` /
  `revokeMemberDelegationForOrg`).
- **Audit** — in the demo, an in-memory audit log maintained by
  `PassportService` itself (src/passport.ts); projecting the node's own
  audit events (`client.getAuditEvents()`) is implemented in the adapter
  but not yet live-verified. The demo log is not node-audited evidence.

**The flow** is `register → attest → delegate → verify → (revoke → verify
fails)`. Revoking *either* the attestation *or* the delegation immediately
closes the gate. Every denial carries exactly one of seven reason codes
(`unknown_agent`, `missing_attestation`, `attestation_revoked`,
`attestation_expired`, `missing_delegation`, `delegation_revoked`,
`delegation_expired`), checked fail-closed in layer order, revoked before
expired — an `expiresAt` exactly equal to now counts as expired.

**Architecture.** All gate logic lives in a framework-free `PassportService`
that talks only to a `PassportBackend` interface. The identical logic runs
on an in-memory backend (demo/tests); a T3N testnet backend (`T3nBackend`,
implemented against `@terminal3/t3n-sdk` 5.31.0, mock-tested, and
recorded in a live testnet end-to-end run on 2026-12-14
(`live-e2e-evidence.json`, complete:true; scope limits in README): identity and attestations in tenant maps, delegations mapped
to the member-delegation document with a KV tombstone so revocation still
reports `delegation_revoked`, audit projection from node events implemented
in the adapter) sits behind the same interface.

**Status, honestly.** 69/69 tests pass (re-run 2026-12-14): every verify
branch, expiry edges, multi-record order swaps, web/source same-input
parity, audit integrity, and the adapter mapping against a mock SDK. The interactive demo
is live on GitHub Pages and runs the service logic in the browser on an
in-memory backend. A live testnet end-to-end run was recorded on
2026-12-14 (`live-e2e-evidence.json`, complete:true):
allow → revoke delegation → deny `delegation_revoked` → re-grant →
revoke attestation → deny `attestation_revoked`. Scope limits, honestly:
derived (not node-minted org) DIDs, single tenant, map ACLs still
writers/readers `all` (TODO(M2-live)), node audit projection not yet
live-probed. Earlier partial runs (live-run-2..9.log) are the path on
record in the README. The API key has been claimed and used; the live run
does not merely wait on claiming a key.

**What's next.** Per-agent quotas and spend caps as first-class passport
fields; multi-issuer trust policies (e.g. "any 2 of 3 auditors"); passport
checks as a reusable gate other T3N builders can embed in front of their
own resources.

## Links

- Repository: https://github.com/ZhangHaozhi001/agent-passport
- Live demo: https://zhanghaozhi001.github.io/agent-passport/
- Demo video: `<YOUTUBE_OR_HOST_URL — filled after recording (script: submission/VIDEO-SCRIPT.md)>`

## Built with / tags

TypeScript · Terminal 3 Network (T3N) · `@terminal3/t3n-sdk` 5.31.0 ·
DID (`did:t3n`) · tenant KV maps · member delegation · GitHub Pages

## License

MIT

---

## 中文要点

- 项目名 Agent Trust Passport，一句话 = 身份 + 背书 + 限定授权三件事实
  打包成「护照」，访问时三查合一、fail-closed，撤任何一层闸立刻关。
- 正文结构：问题（资源方无从核 agent）→ 护照三层各自对应的 T3N 原语
  （did:t3n / 租户 KV 背书 / member delegation）+ 审计 → 流程
  register→attest→delegate→verify→撤后必拒 + 七个原因码 → 架构
  （PassportService 只认 PassportBackend 接口，内存后端与 T3N 后端可换）→
  实况如实写（69 项测试 2026-12-14 本机实跑全绿，含网页/源同输入对照；演示页已上线、T3N 后端
  已实现+mock 测+2026-12-14 测试网端到端实跑 complete:true
  （live-e2e-evidence.json；派生 DID/单租户/ACL all/审计投影未探
  如实披露））→ 后续路线（额度/消费
  上限、多签发方信任策略、可嵌入闸）。
- 文案未就绪：视频链接（真录屏未录、兜底片已备）、traction/
  visibility 证据、奖金拆分与发放方式均待闭合，不许按「仅缺视频」提交。
