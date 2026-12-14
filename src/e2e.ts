/**
 * Shared end-to-end story, backend-agnostic, with hard assertions.
 *
 *   register -> attest -> delegate -> verify ALLOW
 *            -> revoke delegation -> verify DENY delegation_revoked
 *            -> re-grant -> revoke attestation -> verify DENY attestation_revoked
 *
 * Run it two ways (see package.json):
 *   npm run e2e:memory   in-memory backend; proves the script + gate logic.
 *                        Label: mock/in-memory. NOT live evidence.
 *   npm run e2e:live     T3N testnet backend (src/live-run.ts); the only
 *                        run that counts as live end-to-end evidence.
 *
 * Every verify outcome is asserted (allowed flag AND exact reason code);
 * a mismatch throws, so a green exit means the whole story held.
 */
import { randomBytes } from "node:crypto";
import { InMemoryBackend, type PassportBackend } from "./backend.js";
import { PassportService } from "./passport.js";
import type { VerifyResult } from "./types.js";

export interface E2eIds {
  ownerDid: string;
  auditorDid: string;
  agentDid: string;
  resource: string;
  /** Delegated function name. Live T3N requires WIT-style kebab-case
   *  ("records-read"); the in-memory story uses "records.read". */
  action?: string;
}

export interface E2eStep {
  step: string;
  ok: boolean;
  detail: string;
  at: string;
}

export interface E2eReport {
  mode: "memory" | "live-testnet";
  ids: E2eIds;
  steps: E2eStep[];
  verdicts: { allow: VerifyResult; denyDelegation: VerifyResult; denyAttestation: VerifyResult };
  auditTrail: readonly unknown[];
}

/** Format-valid did:t3n suffix: 40 hex chars (node rejects label DIDs in
 *  the member-delegation document — live-run-2.log, 2026-12-05). */
export const freshDid = () => `did:t3n:${randomBytes(20).toString("hex")}`;

function expect(cond: boolean, label: string, got: unknown): void {
  if (!cond) throw new Error(`E2E assertion failed: ${label} — got ${JSON.stringify(got)}`);
}

export async function runPassportE2e(
  backend: PassportBackend,
  mode: E2eReport["mode"],
  ids: E2eIds,
  log: (msg: string) => void = console.log,
): Promise<E2eReport> {
  const steps: E2eStep[] = [];
  const record = (step: string, detail: string) => {
    steps.push({ step, ok: true, detail, at: new Date().toISOString() });
    log(`[e2e:${mode}] ${step}: ${detail}`);
  };
  const passport = new PassportService(backend);
  const request = {
    agentDid: ids.agentDid,
    capability: "data.read",
    resource: ids.resource,
    action: ids.action ?? "records.read",
    trustedIssuers: [ids.auditorDid],
  };

  await passport.registerAgent({ did: ids.agentDid, name: "Research Agent 01", ownerDid: ids.ownerDid });
  record("register", `agent ${ids.agentDid} (owner ${ids.ownerDid})`);

  const attestation = await passport.issueAttestation({
    capability: "data.read",
    issuerDid: ids.auditorDid,
    subjectDid: ids.agentDid,
  });
  record("attest", `attestation ${attestation.id} by ${ids.auditorDid}`);

  const grant = await passport.grantDelegation({
    grantorDid: ids.ownerDid,
    granteeDid: ids.agentDid,
    resource: ids.resource,
    functions: [request.action],
  });
  record("delegate", `grant ${grant.id} ${request.action} on ${ids.resource}`);

  const allow = await passport.verifyAccess(request);
  expect(allow.allowed === true, "verify #1 allowed", allow);
  record("verify-allow", allow.detail);

  await passport.revokeDelegation(grant.id, ids.ownerDid);
  record("revoke-delegation", `grant ${grant.id}`);
  const denyDelegation = await passport.verifyAccess(request);
  expect(
    denyDelegation.allowed === false && denyDelegation.reason === "delegation_revoked",
    "verify #2 denied/delegation_revoked",
    denyDelegation,
  );
  record("verify-deny-delegation", `${denyDelegation.reason}: ${denyDelegation.detail}`);

  const grant2 = await passport.grantDelegation({
    grantorDid: ids.ownerDid,
    granteeDid: ids.agentDid,
    resource: ids.resource,
    functions: [request.action],
  });
  record("re-delegate", `grant ${grant2.id}`);
  await passport.revokeAttestation(attestation.id, ids.auditorDid);
  record("revoke-attestation", `attestation ${attestation.id}`);
  const denyAttestation = await passport.verifyAccess(request);
  expect(
    denyAttestation.allowed === false && denyAttestation.reason === "attestation_revoked",
    "verify #3 denied/attestation_revoked",
    denyAttestation,
  );
  record("verify-deny-attestation", `${denyAttestation.reason}: ${denyAttestation.detail}`);

  return {
    mode,
    ids,
    steps,
    verdicts: { allow, denyDelegation, denyAttestation },
    auditTrail: passport.getAuditTrail(),
  };
}

// Direct run = in-memory mode only. Live mode lives in src/live-run.ts so
// importing this module never touches the network or a key.
if (import.meta.url === `file://${process.argv[1]}`) {
  const report = await runPassportE2e(new InMemoryBackend(), "memory", {
    ownerDid: "did:t3n:org-acme",
    auditorDid: "did:t3n:auditor-trustco",
    agentDid: "did:t3n:agent-research-01",
    resource: "vault:customer-records",
  });
  console.log(`\n[e2e:memory] OK: ${report.steps.length} steps, allow -> deny(delegation_revoked) -> deny(attestation_revoked).`);
  console.log("[e2e:memory] Label: in-memory/mock — this is NOT a live T3N run.");
}
