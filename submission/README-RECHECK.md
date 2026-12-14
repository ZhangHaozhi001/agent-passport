# README Recheck — Agent Trust Passport (2026-11-20)

> SUPERSEDED snapshot (2026-11-20): test count is now 69/69 and the live
> testnet e2e run landed 2026-12-14 — see README.md Status and
> submission/PASTE-READY.md for current claims. Kept as dated history.

提前活复检：把 `README.md` 的每条可核说法与仓库实况逐项对账（本机实跑）。

## 核查结果

| README 说法 | 实况 | 结论 |
|---|---|---|
| `npm test` = 46 tests | 本机实跑 **46/46 全绿**（passport 核心 + T3N adapter mock 套件） | ✅ 一致 |
| `npm run typecheck` | tsc --noEmit 干净 | ✅ 一致 |
| 演示页 web/ 与 docs/ 保持同步 | 两文件各 591 行、`cmp` 字节一致 | ✅ 一致 |
| Live demo 链接与流程（verify ✓ → 撤 delegation → ✗ `delegation_revoked` → 撤 attestation → ✗ `attestation_revoked`） | 与 M3-REPORT 的保真度验证（页面端口与真实服务逐字节对齐）一致 | ✅ 一致 |
| M2 状态「adapter pre-built, awaiting API key」+ 三步接驳 | 与 M2-REPORT 及 git HEAD `7e9e96a`（M2 pre-build）一致；两个 `TODO(M2-live)` 说法属实 | ✅ 一致 |
| 七个 VerifyFailure 原因码及判定顺序（身份→背书→授权，revoked 先于 expired，expiresAt == now 算过期） | 与 M3 演示页语义节、测试覆盖一致 | ✅ 一致 |
| 提交截止 2026-12-24 23:59 CST | 与 NOTES.md 核实（12-24 15:59 UTC）一致 | ✅ 一致 |
| 架构图文件清单 | **一处不全**：只列了 `test/passport.test.ts`，漏了 M2 新增的 `test/t3n-adapter.test.ts` | ⚠️ 已改 |

## 已做的修改

- `README.md` Architecture 段：`test/passport.test.ts` 一行改为 `test/`
  双套件说明（核心分支/过期/审计 + adapter mock 映射）。仅此一处，
  无其他改动；代码、测试、演示页未动。

## 未改说明

- M3-REPORT 里「npm test still 27/27」是 2026-11-18 当时的历史记录
  （M2 套件加入前），属dated 报告原文，不回改；README 的 46 是现行口径。
- README Status 段「Phase 1 (this repo state)」措辞偏旧但内容与 M1/M2/M3
  状态逐项对得上，不属事实错误，未动。
