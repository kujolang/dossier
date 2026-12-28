import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const cwd = mkdtempSync(tmpdir() + "/dossier-film-");
const timestamp = "2026-10-01T10:30:00Z";
try {
  const calls = [];
  function run(command, id, payload, expect = 0) {
    const args = [...command.split(" "), "--state", "ledger", "--json"];
    if (payload) {
      writeFileSync(
        cwd + "/" + id + ".json",
        JSON.stringify({ schema_version: "1.0.0", ...payload }),
      );
      args.push(
        "--input",
        id + ".json",
        "--id",
        id,
        "--actor",
        "demo-agent",
        "--timestamp",
        timestamp,
      );
    }
    const { stdout, stderr, status } = spawnSync(
      process.cwd() + "/../../bin/dossier",
      args,
      { cwd, encoding: "utf8" },
    );
    const result = JSON.parse(stdout || stderr);
    assert.equal(status, expect, JSON.stringify(result));
    calls.push({ args, status, result });
    return result;
  }
  const csv = readFileSync("benchmark.csv", "utf8");
  writeFileSync(cwd + "/benchmark.csv", csv);
  const [before, after] = csv
    .trim()
    .split("\n")
    .slice(1)
    .map((l) => Number(l.split(",")[1]));
  const reduction = (100 * (before - after)) / before;
  assert.equal(reduction, 40);
  run("init");
  run("claim add", "claim-build", {
    claim_text: "Build time fell by " + reduction + "%.",
    claim_kind: "observation",
    material: true,
    provenance: [{ kind: "fixture", source: "benchmark.csv" }],
  });
  run("source add", "source-times", {
    locator: "benchmark.csv",
    source_type: "file",
    retrieved_at: timestamp,
  });
  const evidence = {
    claim_id: "claim-build",
    source_id: "source-times",
    source_location: "benchmark.csv:2-3",
    captured_support: csv.trim().split("\n").slice(1).join("\n"),
    checksum: createHash("sha256").update(csv).digest("hex"),
    classification: "verified",
    retrieved_at: timestamp,
  };
  const rejected = run("evidence attach", "evidence-build", evidence, 1);
  assert.match(rejected.error, /reviewed_by/);
  run("evidence attach", "evidence-build", {
    ...evidence,
    reviewed_by: "demo-editor",
  });
  run("validate");
  run("report");
  assert.equal(calls[4].result.data.record.payload.reviewed_by, "demo-editor");
  assert.equal(calls[5].result.data.checked, 3);
  assert.equal(calls[5].result.data.valid, true);
  assert.deepEqual(calls[6].result.data.records.map((r) => r.id).sort(), [
    "claim-build",
    "evidence-build",
    "source-times",
  ]);
  console.log(JSON.stringify({ csv, reduction, calls }, null, 2));
} finally {
  rmSync(cwd, { force: true, recursive: true });
}
