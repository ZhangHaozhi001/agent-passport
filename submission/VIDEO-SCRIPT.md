# Agent Trust Passport — Demo Video Script (record-ready)

Terminal 3 Build+Scale Agent Micro Grant (DoraHacks) · Target runtime **2:50**
(hard cap 3:00) · Screen recording + English voice-over, English subtitles.
All demo footage is the live page https://zhanghaozhi001.github.io/agent-passport/
running the real `PassportService` logic in the browser — nothing is faked at
the UI layer; the gate can be pressed at any moment and answers honestly.

Narration 371 words, about 2:28 at 150 wpm inside the 2:50 shot plan.

> **Honesty note for recording day:** the hosted demo runs the service on
> the in-memory backend (a line-by-line browser port of `src/passport.ts`).
> The T3N testnet backend recorded the same asserted story end to end on
> 2026-12-14 (allow -> deny delegation_revoked -> deny
> attestation_revoked; evidence `live-e2e-evidence.json`). Shot 7 shows
> that terminal run. Scope stays stated: derived agent/auditor DIDs,
> single tenant, map ACLs still "all". Never present the in-memory demo
> as testnet footage.

---

## Shot 1 — The problem (0:00–0:25, 25s)

- **画面 / On screen:** A montage of agent UIs: an agent reading a database,
  an agent initiating a payment, an agent calling an API. Each time, a big
  question mark stamps over the resource owner's screen.
- **旁白 / Narration:**
  > "AI agents are starting to act on our behalf — reading data, calling
  > tools, spending money. But before a resource owner grants access, there
  > is no standard way to ask three simple questions. Who is this agent? Who
  > vouches for what it can do? And did I actually delegate this to it?"

## Shot 2 — The passport (0:25–0:50, 25s)

- **画面:** The demo page. Three layer cards highlight in turn — Identity
  (did:t3n), Attestations, Delegation — with the Audit trail along the side.
- **旁白:**
  > "The Agent Trust Passport bundles the three facts a gate needs.
  > Identity: a T3N decentralised identifier the agent authenticated with.
  > Attestations: capability claims issued by trusted third parties —
  > revocable, and expirable. Delegation: a scoped grant from the resource
  > owner — one resource, named functions only. And every step lands in an
  > audit trail."

## Shot 3 — Set up the story (0:50–1:15, 25s)

- **画面:** Click through the real flow: Register the agent
  (`did:t3n:agent-research-01`) → the auditor attests `data.read` → the owner
  delegates `records.read` on `vault:customer-records`. The guided checklist
  ticks each beat; the audit trail grows to match.
- **旁白:**
  > "Watch it happen. An organisation registers its research agent. A
  > trusted auditor attests: this agent can read data. The data owner
  > delegates exactly one thing — read access to the customer-records
  > vault. Three separate parties, three separate facts, one passport."

## Shot 4 — The gate opens (1:15–1:35, 20s)

- **画面:** Press **Verify**. The verdict banner flips green: ALLOWED.
  Zoom on the three checks passing in order: identity → attestation →
  delegation.
- **旁白:**
  > "Now the agent knocks. Verify checks all three layers together,
  > fail-closed, in a fixed order. Identity valid. Attestation trusted,
  > not revoked, not expired. Delegation covers this resource and this
  > function. All three green — access allowed, and the decision itself is
  > written to the audit trail."

## Shot 5 — Revoke the delegation (1:35–2:00, 25s)

- **画面:** Click **Revoke delegation**. Press Verify again. The banner
  flips red: DENIED — `delegation_revoked`. The audit trail shows the
  revocation and the denial, in sequence.
- **旁白:**
  > "The owner changes their mind. One click revokes the delegation — and
  > the very next check fails, with a precise reason code:
  > delegation_revoked. No stale tokens, no grace period. Revoking any
  > layer closes the gate immediately."

## Shot 6 — Revoke the attestation (2:00–2:20, 20s)

- **画面:** Re-grant the delegation, then click **Revoke attestation** →
  Verify → DENIED — `attestation_revoked`. Pan over the reason-code table
  (all seven codes) on the page.
- **旁白:**
  > "Same story from the other side: re-grant the delegation, revoke the
  > attestation, and the gate closes again — attestation_revoked. Every
  > denial carries exactly one of seven reason codes, checked
  > revoked-before-expired, so an admin always knows which fact broke."

## Shot 7 — On Terminal 3 (2:20–2:40, 20s)

- **画面:** Terminal footage of `npm run e2e:live` (live-run-10.log):
  verify-allow, verify-deny-delegation, verify-deny-attestation lines and
  the closing "[live] OK" line; evidence filename visible.
- **旁白:**
  > "The service talks only to one backend interface. What you just saw is
  > that logic running in the browser. The same gate logic was recorded
  > live on the Terminal 3 testnet: allow, revoke, deny, with every
  > verdict asserted. Only the backend swaps. The gate logic never
  > changes."

## Shot 8 — Close (2:40–2:50, 10s)

- **画面:** The passport state page with the full audit trail; repo URL and
  "MIT · Open Source" fade in.
- **旁白:**
  > "Identity, attestation, delegation — checked together, revoked
  > instantly, audited always. The Agent Trust Passport, on Terminal 3."

---

## Production notes

- Record after the Dec 20 freeze (PLAN.md M4), against the live Pages URL;
  rehearse the full click path once before recording — every button is a
  real service call, so the story cannot desync from the logic.
- Subtitles: burn in the narration verbatim.
- M2 live run landed 2026-12-14; Shot 7 narration is past tense and shows
  the terminal run. Never present the in-memory demo as testnet footage.
- 中文要点：八镜头 = 问题（三问）→ 护照三层+审计 → 真实流程走一遍
  （注册/背书/授权）→ Verify 放行 → 撤授权立刻 DENIED delegation_revoked →
  撤背书立刻 DENIED attestation_revoked + 七个原因码 → T3N 后端接法
  （只换 backend、闸逻辑不变；演示页跑内存后端、同一故事已于 2026-12-14
  在测试网实录 allow→deny→deny，证据文件在仓）→ 收尾。全长 2:50，旁白 371 词。

---

## Recording runbook (added 2026-12-14, exact click path)

Pre-flight (5 min, do not skip):
1. Open https://zhanghaozhi001.github.io/agent-passport/ in a clean
   browser window, 1280x720 or larger, zoom 100%. Confirm the pill
   "Backend today: InMemoryBackend" is visible — it must stay in frame
   or be named in narration; never crop it out to imply testnet footage.
2. Click **Reset** (top), rehearse the full path once off-camera:
   **1 · Register agent** → **2 · Issue attestation** →
   **3 · Grant delegation** → **Verify access** (ALLOWED) →
   **Revoke delegation** → **Verify access** (DENIED delegation_revoked) →
   **3 · Grant delegation** again → **Revoke attestation** →
   **Verify access** (DENIED attestation_revoked). Every button is one
   real PassportService call; if a verdict differs, stop and fix the
   page, do not record around it.
3. Alternative one-take path: **▶ Play the full story** runs the same
   beats automatically — rehearse it once to learn its pacing, then
   record the manual path (manual clicks read as a real demo; autoplay
   reads as a slideshow).
4. Narration: 371 words, about 2:28 at 150 wpm inside a 2:50 shot plan.
   Record voice separately per shot, or record silent and dub.
   Subtitles: `submission/VIDEO-SUBTITLES.srt` carries the narration
   verbatim on the shot time windows — burn in or upload as a track.
   If the live run has landed, regenerate Shot 7's subtitle line to the
   past-tense variant before burning in.
5. Shot 7 visual, two variants:
   - Live run NOT landed: repo view of `src/t3n/adapter.ts` + the M2
     table on the demo page; narration as scripted (mock-tested,
     in-memory demo, run in progress).
   - Live run landed: terminal footage of `npm run e2e:live` ending in
     "[live] OK: full flow completed on testnet", with the evidence
     JSON filename visible; narration second sentence becomes "the same
     gate logic was recorded live on the Terminal 3 testnet - allow,
     revoke, deny - and the demo you saw runs the identical logic
     in-memory."
6. Export 1080p MP4, check the first 3 seconds (title + problem) and
   every verdict banner is legible at 720p, upload unlisted/public,
   paste the URL into PASTE-READY.md field 7 and the submission copy.
   Keep the raw recording + project file; a re-cut after traction
   numbers land should only need Shot 8 re-done.

## Fallback video (produced 2026-12-14, safety net only)
`submission/demo-video-fallback.mp4` — 2:50, 1280x720, silent, burned-in
subtitle cards for the 8 shots including the live-run terminal lines.
It is NOT a screen recording and has no voice-over; use it only if the
real recording fails. Preferred path remains the runbook above.
