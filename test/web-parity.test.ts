/**
 * Same-input parity: web demo core vs src/passport.ts.
 *
 * Extracts the DOM-free core port from web/index.html (and asserts
 * docs/index.html is byte-identical), seeds BOTH implementations with
 * identical records (fixed IDs, so detail strings are comparable), and
 * asserts identical allowed/reason/detail for the allow case, all seven
 * deny reason codes, and multi-record order swaps. This is an in-memory
 * (mock) comparison only — it is not a live T3N end-to-end run.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { InMemoryBackend } from "../src/backend.js";
import { PassportService } from "../src/passport.js";

const root = new URL("../", import.meta.url);
const webHtml = readFileSync(new URL("web/index.html", root), "utf8");
const docsHtml = readFileSync(new URL("docs/index.html", root), "utf8");

function loadWebCore(html: string): any {
  const start = html.indexOf('"use strict";');
  const end = html.indexOf("/* Demo story constants");
  assert.ok(start >= 0 && end > start, "web core markers present");
  const core = html.slice(start, end);
  // eslint-disable-next-line no-new-func
  return new Function(`${core}\nreturn { InMemoryBackend, PassportService };`)();
}

const OWNER = "did:t3n:org-acme";
const AUDITOR = "did:t3n:auditor-trustco";
const AUDITOR2 = "did:t3n:auditor-second";
const AGENT = "did:t3n:agent-research-01";
const RESOURCE = "vault:customer-records";
const PAST = "2000-01-01T00:00:00.000Z";
const FUTURE = "2999-01-01T00:00:00.000Z";
const REQ = {
  agentDid: AGENT,
  capability: "data.read",
  resource: RESOURCE,
  action: "records.read",
  trustedIssuers: [AUDITOR, AUDITOR2],
};

type Seed = {
  agent?: boolean;
  attestations?: Array<Record<string, unknown>>;
  delegations?: Array<Record<string, unknown>>;
};
const att = (id: string, extra: Record<string, unknown> = {}) => ({
  id, capability: "data.read", issuerDid: AUDITOR, subjectDid: AGENT,
  issuedAt: PAST, ...extra,
});
const del = (id: string, extra: Record<string, unknown> = {}) => ({
  id, grantorDid: OWNER, granteeDid: AGENT, resource: RESOURCE,
  functions: ["records.read"], grantedAt: PAST, ...extra,
});

const CASES: Array<{ name: string; seed: Seed; allowed: boolean; reason?: string }> = [
  { name: "allow", allowed: true,
    seed: { agent: true, attestations: [att("att-1")], delegations: [del("del-1")] } },
  { name: "unknown_agent", allowed: false, reason: "unknown_agent", seed: {} },
  { name: "missing_attestation", allowed: false, reason: "missing_attestation",
    seed: { agent: true } },
  { name: "attestation_revoked", allowed: false, reason: "attestation_revoked",
    seed: { agent: true, attestations: [att("att-1", { revokedAt: PAST })], delegations: [del("del-1")] } },
  { name: "attestation_expired", allowed: false, reason: "attestation_expired",
    seed: { agent: true, attestations: [att("att-1", { expiresAt: PAST })], delegations: [del("del-1")] } },
  { name: "missing_delegation", allowed: false, reason: "missing_delegation",
    seed: { agent: true, attestations: [att("att-1")] } },
  { name: "delegation_revoked", allowed: false, reason: "delegation_revoked",
    seed: { agent: true, attestations: [att("att-1")], delegations: [del("del-1", { revokedAt: PAST })] } },
  { name: "delegation_expired", allowed: false, reason: "delegation_expired",
    seed: { agent: true, attestations: [att("att-1")], delegations: [del("del-1", { expiresAt: PAST })] } },
  // Multi-record order swaps: any valid record satisfies the layer.
  { name: "att revoked-first + valid", allowed: true,
    seed: { agent: true, delegations: [del("del-1")],
      attestations: [att("att-revoked", { revokedAt: PAST }), att("att-valid", { issuerDid: AUDITOR2 })] } },
  { name: "att valid-first + revoked", allowed: true,
    seed: { agent: true, delegations: [del("del-1")],
      attestations: [att("att-valid", { issuerDid: AUDITOR2 }), att("att-revoked", { revokedAt: PAST })] } },
  { name: "att expired-first + valid", allowed: true,
    seed: { agent: true, delegations: [del("del-1")],
      attestations: [att("att-expired", { expiresAt: PAST }), att("att-valid", { issuerDid: AUDITOR2, expiresAt: FUTURE })] } },
  { name: "att revoked + expired, no valid", allowed: false, reason: "attestation_revoked",
    seed: { agent: true, delegations: [del("del-1")],
      attestations: [att("att-expired", { expiresAt: PAST }), att("att-revoked", { revokedAt: PAST })] } },
  { name: "del revoked-first + valid", allowed: true,
    seed: { agent: true, attestations: [att("att-1")],
      delegations: [del("del-revoked", { revokedAt: PAST }), del("del-valid")] } },
  { name: "del valid-first + revoked", allowed: true,
    seed: { agent: true, attestations: [att("att-1")],
      delegations: [del("del-valid"), del("del-revoked", { revokedAt: PAST })] } },
  { name: "del expired-first + valid", allowed: true,
    seed: { agent: true, attestations: [att("att-1")],
      delegations: [del("del-expired", { expiresAt: PAST }), del("del-valid", { expiresAt: FUTURE })] } },
  { name: "del revoked + expired, no valid", allowed: false, reason: "delegation_revoked",
    seed: { agent: true, attestations: [att("att-1")],
      delegations: [del("del-expired", { expiresAt: PAST }), del("del-revoked", { revokedAt: PAST })] } },
];

function seedBackend(backend: any, seed: Seed): void {
  if (seed.agent)
    backend.putAgent({ did: AGENT, name: "Research Agent 01", ownerDid: OWNER, createdAt: PAST });
  for (const a of seed.attestations ?? []) backend.putAttestation({ ...a });
  for (const d of seed.delegations ?? []) backend.putDelegation({ ...d });
}

describe("web demo vs source — same-input parity (in-memory)", () => {
  test("docs/index.html is byte-identical to web/index.html", () => {
    assert.equal(docsHtml, webHtml);
  });

  for (const c of CASES) {
    test(`identical verdict: ${c.name}`, async () => {
      const web = loadWebCore(webHtml);
      const webBackend = new web.InMemoryBackend();
      seedBackend(webBackend, c.seed);
      const webRes = new web.PassportService(webBackend).verifyAccess(REQ);

      const srcBackend = new InMemoryBackend();
      seedBackend(srcBackend, c.seed);
      const srcRes = await new PassportService(srcBackend).verifyAccess(REQ);

      assert.equal(webRes.allowed, c.allowed, `web allowed (${c.name})`);
      assert.equal(webRes.reason, c.reason, `web reason (${c.name})`);
      assert.equal(srcRes.allowed, webRes.allowed, `source vs web allowed (${c.name})`);
      assert.equal(srcRes.reason, webRes.reason, `source vs web reason (${c.name})`);
      assert.equal(srcRes.detail, webRes.detail, `source vs web detail (${c.name})`);
    });
  }
});
