# Agent Trust Passport — DoraHacks BUIDL paste-ready fields

Event: Terminal 3 Build+Scale Agent Micro Grant · Deadline 2026-12-24 23:59 CST
(15:59 UTC) · Internal deadline 2026-12-22.

How to use: paste each field block verbatim. Exactly two fills remain
before this is submittable, both marked FILL: (1) demo video URL,
(2) traction/visibility numbers as of submission day. Status variant A
is selected: the live end-to-end run landed 2026-12-14 with evidence
in the repo (live-e2e-evidence.json). Variant B is kept only as a
fallback record — do not paste it, do not mix them.
Form fields below follow the standard DoraHacks BUIDL template
(name / tagline / short + full description / repo / demo / video /
tags); the event's own form was not directly pre-opened (login-gated),
so confirm any extra custom questions on the day and answer them from
the full description — do not invent new claims there.

---

## Field 1 — Project name

```
Agent Trust Passport
```

## Field 2 — Tagline

```
A trust passport for AI agents on Terminal 3: identity + attestations + scoped delegation, verified together, fail-closed — revoke any layer and the gate closes instantly.
```

## Field 3 — Short description (under 200 characters)

```
Identity, capability attestations and scoped delegation for AI agents on T3N, checked together fail-closed before access. Revoke any layer and the gate closes with a precise reason code.
```

## Field 4 — Full description

```
The problem. AI agents are starting to act on our behalf — reading data, calling tools, spending money — but a resource owner has no standard way to ask, before granting access: Who is this agent? Who vouches for what it can do? Did I actually delegate this to it — and can I take that back?

The passport. The Agent Trust Passport bundles the three facts a gate needs and checks them together, at access time, fail-closed:

- Identity — a did:t3n identifier for the agent (session DID from T3nClient.authenticate(); org-minted agents via createAgent where an organisation exists).
- Attestations — capability claims ("can read data", "can initiate payments up to $X") issued by trusted third parties, revocable and expirable, stored in tenant KV maps. Issuer-only writer ACLs are the design intent and are not yet enforced on a live network: the adapter currently creates maps with writers/readers "all" (TODO(M2-live), unverified "private" visibility).
- Delegation — a scoped grant from the resource owner to the agent: one contract, named functions only, revocable at any time, written through the real member-delegation document (updateMemberDelegation / getMemberDelegation / removeMemberDelegationGrants, one BoundGrant row per function).
- Audit — in the demo, an in-memory audit log maintained by PassportService itself; projecting the node's own audit events (client.getAuditEvents()) is implemented in the adapter. The demo log is not node-audited evidence.

The flow is register -> attest -> delegate -> verify -> (revoke -> verify fails). Revoking either the attestation or the delegation immediately closes the gate. Every denial carries exactly one of seven reason codes (unknown_agent, missing_attestation, attestation_revoked, attestation_expired, missing_delegation, delegation_revoked, delegation_expired), checked fail-closed in layer order, revoked before expired — an expiresAt exactly equal to now counts as expired. Matching is any-valid: one revoked record never blocks a second valid record from another trusted issuer, in either storage order.

Architecture. All gate logic lives in a framework-free PassportService that talks only to a PassportBackend interface. The identical logic runs on an in-memory backend (interactive demo and tests; a same-input parity suite pins the browser port to the source, verdict and detail string alike) and on a T3N testnet backend (T3nBackend, implemented against @terminal3/t3n-sdk 5.31.0: identity and attestations in tenant maps, delegations mapped to the member-delegation document with a KV tombstone so revocation still reports delegation_revoked). Only the backend swaps; the gate logic never changes. Reproduce locally: npm test (69 tests), npm run demo, npm run e2e:memory (asserted allow -> deny -> deny story), npm run e2e:live (same story on testnet with a claimed key).

STATUS PARAGRAPH — paste variant A or B from below, delete the other.

Traction and visibility (as of submission). FILL with evidenced numbers only: unique consenting testers who ran the demo, demo page views / repository analytics if available, social posts and engagement, developer Telegram participation. Test traffic and our own runs are counted separately and never as users. If a number is zero, it is stated as zero.

What's next. Per-agent quotas and spend caps as first-class passport fields; multi-issuer trust policies (e.g. "any 2 of 3 auditors"); org-minted agent identities with enforced issuer ACLs; passport checks as a reusable gate other T3N builders can embed in front of their own contracts.
```

### Status variant A — SELECTED (live end-to-end landed 2026-12-14, evidence in repo)

```
Status, honestly. 69/69 tests pass locally (every verify branch, expiry edges, multi-record order swaps, web/source same-input parity, adapter mapping against a mock SDK). The interactive demo is live on GitHub Pages and runs the service logic in the browser on an in-memory backend. On the T3N testnet, the same asserted story has been recorded end to end — register -> attest -> delegate -> verify ALLOW -> revoke delegation -> verify DENY delegation_revoked -> re-grant -> revoke attestation -> verify DENY attestation_revoked — with a sanitised evidence file (DIDs, ids, verdicts, timestamps) in the repository. Scope of that run, stated plainly: agent/auditor DIDs were format-valid derived identifiers, not node-minted org agents (createAgent needs an organisation with policy meta); one tenant wrote every record, so issuer separation is modelled, not enforced; map writer/reader ACLs are still "all" pending live confirmation. The delegation itself went through the real member-delegation document on the node, including its canonical contract-id (z:<tid>:<tail>) and kebab-case function validation.
```

### Status variant B — fallback only, DO NOT PASTE (superseded 2026-12-14)

```
Status, honestly. 69/69 tests pass locally (every verify branch, expiry edges, multi-record order swaps, web/source same-input parity, adapter mapping against a mock SDK). The interactive demo is live on GitHub Pages and runs the service logic in the browser on an in-memory backend. The T3N backend is implemented and mock-tested; partial testnet operations are on record (session auth, agent KV registration, attestation write and a member-delegation grant succeeded on the node; earlier rounds were rejected on DID format, contract-id format and function format, each fixed against the node's own validation messages) — but there is no verified end-to-end allow -> revoke -> deny run yet, and we do not claim one. The API key has been claimed and used; the remaining gap is completing the recorded live pass, not claiming a key.
```

## Field 5 — Repository

```
https://github.com/ZhangHaozhi001/agent-passport
```

## Field 6 — Live demo

```
https://zhanghaozhi001.github.io/agent-passport/
```

## Field 7 — Demo video (FILL after recording; script: VIDEO-SCRIPT.md)

```
<FILL: video URL>
```

## Field 8 — Built with / tags

```
TypeScript, Terminal 3 Network (T3N), @terminal3/t3n-sdk 5.31.0, DID (did:t3n), tenant KV maps, member delegation, GitHub Pages, MIT
```

## Field 9 — License

```
MIT
```

---

## 中文要点（给号主看，不粘贴）

- 逐字段可粘贴：名称/标语/短描述（200 字内）/长描述/仓库/演示/视频/标签/许可证。
- 只剩两个 FILL：视频链接、提交当天的 traction/visibility 实数（零就写零，测试流量分列）。
- 状态段选 A：实跑端到端已于 2026-12-14 落地、证据文件 live-e2e-evidence.json 已入仓；B 仅留档不粘贴。
- 表单按 DoraHacks 标准 BUIDL 模板备；本届表单未直开预检（登录墙），提交当天如有自定义问题，用长描述里的现成说法答，不新编宣称。
- 提交前必做：本地改动推 GitHub（公开仓当前落后于本地：any-valid 修复、parity 测试、e2e 脚本、submission 均未推）、视频上传回填、traction 数字对证据、奖金拆分与发放方式在详情页确认。
