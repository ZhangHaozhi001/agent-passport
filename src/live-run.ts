/**
 * Live testnet end-to-end run: the shared story in src/e2e.ts against the
 * real T3N testnet backend.
 *
 *   T3N_API_KEY="$(cat ../secrets/T3N_API_KEY)" npm run e2e:live
 *   (key via environment only; never printed, never in argv)
 *
 * Env knobs: SESSION_ATTEMPTS (default 3), EVIDENCE_PATH (sanitised JSON
 * evidence file), AGENT_DID (default: fresh 40-hex DID per run, so stale
 * records from earlier partial runs cannot pass verify #1 vacuously).
 *
 * Honest scope: agent/auditor DIDs are format-valid derived identifiers,
 * not node-minted org agents (createAgent needs an organisation with
 * policy meta; the bare session DID has none — live-run-3.log). Identity
 * + attestation records live in tenant KV maps; delegation goes through
 * the real member-delegation document. Issuer separation is modelled,
 * not enforced: one tenant writes every record in this demo. Node-audit
 * and checkDelegation probes are non-gating observations.
 * Exit 0 only if allow -> deny(delegation_revoked) ->
 * deny(attestation_revoked) all asserted true on the live backend.
 */
import { writeFileSync } from "node:fs";
import { freshDid, runPassportE2e } from "./e2e.js";
import { createT3nSession, loadT3nConfig } from "./t3n/adapter.js";

const startedAt = new Date().toISOString();
const attempts = Math.max(1, Number(process.env.SESSION_ATTEMPTS ?? 3) || 3);

try {
  const config = loadT3nConfig();
  console.log(`[live] step 0: config loaded (environment=${config.environment}, key present, not printed)`);

  let backend!: Awaited<ReturnType<typeof createT3nSession>>["backend"];
  let sessionDid!: string;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      ({ backend, sessionDid } = await createT3nSession(config));
      break;
    } catch (e) {
      console.log(`[live] session attempt ${attempt}/${attempts} failed: ${e instanceof Error ? e.message : e}`);
      if (attempt === attempts) throw e;
      await new Promise((r) => setTimeout(r, 5_000));
    }
  }
  console.log(`[live] step 1: session authenticated, sessionDid=${sessionDid}`);

  const agentDid = process.env.AGENT_DID?.trim() || freshDid();
  const auditorDid = freshDid();
  // Member-delegation contract_id must be a canonical contract name:
  // z:<tenant-tid>:<tail> for a tenant contract (docs: Member Delegation /
  // Register your TEE contract). A free-form resource string such as
  // "vault:customer-records" is rejected by the node (live-run-7.log).
  const resource = `z:${sessionDid.replace("did:t3n:", "")}:passport-vault`;
  console.log(`[live] step 1b: agent=${agentDid} auditor=${auditorDid} resource=${resource}`);

  // Incremental evidence: slow egress can stretch this run past any
  // wrapper timeout; checkpoint every step so a killed run still leaves
  // a truthful partial record (complete:false) instead of nothing.
  const checkpointLines: string[] = [];
  const checkpoint = (complete: boolean, extra: Record<string, unknown> = {}) => {
    if (!process.env.EVIDENCE_PATH) return;
    writeFileSync(process.env.EVIDENCE_PATH, JSON.stringify({
      kind: "terminal3-agent-passport-live-e2e", complete, startedAt,
      updatedAt: new Date().toISOString(), environment: config.environment,
      sessionDid, agentDid, auditorDid, resource, action: "records-read",
      steps: checkpointLines, ...extra,
      note: "Sanitised: no API key or secret material. Agent/auditor DIDs are format-valid derived ids, not node-minted org agents; single-tenant demo.",
    }, null, 2) + "\n");
  };
  checkpoint(false);
  const report = await runPassportE2e(backend, "live-testnet", {
    ownerDid: sessionDid,
    auditorDid,
    agentDid,
    resource,
    action: "records-read",
  }, (m) => {
    const line = m.replace("[e2e:live-testnet] ", "");
    checkpointLines.push(line);
    console.log(`[live] ${line}`);
    checkpoint(false);
  });

  const probes: Record<string, unknown> = {};
  if (process.env.PROBES === "1") {
  try {
    const page = await backend.fetchNodeAuditEvents({ limit: 20 });
    probes.nodeAudit = { events: page.events.length, nextCursor: page.nextCursor, sample: page.events.slice(0, 5) };
    console.log(`[live] probe node-audit: ${page.events.length} projected events`);
  } catch (e) {
    probes.nodeAudit = { error: e instanceof Error ? e.message : String(e) };
    console.log(`[live] probe node-audit FAILED (non-gating): ${(probes.nodeAudit as {error:string}).error}`);
  }
  try {
    const check = await backend.checkNodeDelegation({
      contract: resource,
      pii_did: sessionDid,
      functions: ["records-read"],
      scopes: [],
    });
    probes.checkDelegation = check;
    console.log(`[live] probe checkDelegation: ${JSON.stringify(check)}`);
  } catch (e) {
    probes.checkDelegation = { error: e instanceof Error ? e.message : String(e) };
    console.log(`[live] probe checkDelegation FAILED (non-gating): ${(probes.checkDelegation as {error:string}).error}`);
  }

  } else {
    console.log("[live] probes skipped (set PROBES=1 for node-audit + checkDelegation)");
  }
  console.log("\naudit trail (service-side):");
  for (const e of report.auditTrail as Array<{ seq: number; at: string; kind: string; detail: string }>) {
    console.log(`  #${e.seq} ${e.at} ${e.kind} — ${e.detail}`);
  }

  checkpoint(true, { finishedAt: new Date().toISOString(), report, probes });
  if (process.env.EVIDENCE_PATH) console.log(`[live] evidence written: ${process.env.EVIDENCE_PATH}`);
  console.log("\n[live] OK: full flow completed on testnet (allow -> revoke delegation -> deny -> re-grant -> revoke attestation -> deny).");
} catch (err) {
  console.error("[live] FAILED:", err instanceof Error ? `${err.name}: ${err.message}` : err);
  process.exit(1);
}
