import { createCanvas, loadImage } from "@napi-rs/canvas";
import { readFileSync, writeFileSync } from "node:fs";
import { once } from "node:events";
import { logo } from "./brand.mjs";

const W = 1920,
  H = 1080,
  canvas = createCanvas(W, H),
  c = canvas.getContext("2d");
const hero = await loadImage("hero.webp");
const proof = JSON.parse(readFileSync("proof.json", "utf8"));
const ink = "#090909",
  white = "#fff",
  gray = "#dedede";
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 4;
function box(x, y, w, h, col = ink) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}
function text(str, x, y, size, col = ink, align = "left") {
  c.font = size + 'px "Departure Mono"';
  c.fillStyle = col;
  c.textAlign = align;
  c.fillText(String(str), x, y);
}
function tag(str, x, y, size = 40) {
  c.font = size + 'px "Departure Mono"';
  box(x, y, c.measureText(str).width + 42, size + 32);
  text(str, x + 21, y + size + 8, size, white);
}
function title(t, end) {
  // Reveal the website's print in alternating bands.
  for (let i = 0; i < 54; i++) {
    const x = 1920 * (1 - ease((t - 0.12 * (i % 3) - 0.003 * i) / 0.7));
    c.save();
    c.beginPath();
    c.rect(x, 20 * i, 1920, 20);
    c.clip();
    c.drawImage(hero, 0, 0, W, H);
    c.restore();
  }
  const grad = c.createLinearGradient(920, 0, 1250, 0);
  grad.addColorStop(0, white);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  box(0, 0, 1250, H, grad);
  const y = 439 + 92 * (1 - ease(t / 0.57));
  if (end) logo(c, 112, y - 111, 118);
  else tag("KUJO  /  EVIDENCE LEDGER", 111, 180, 33);
  text("Dossier", end ? 261 : 103, y, end ? 138 : 169);
  if (t > 0.26) {
    if (end) {
      tag("github.com/kujolang/dossier", 112, 551, 39);
      text("BUILT WITH KUJO", 113, 759, 37);
    } else {
      text("A number needs", 111, 600, 73);
      tag("a source.", 110, 661, 59);
      text("CLAIM   +   EVIDENCE", 111, 884, 40);
    }
  }
}
function heading(a, b) {
  text(a, 107, 114, 37);
  text(b, 1813, 114, 34, ink, "right");
  box(110, 151, 1700, 4);
}
const { calls, reduction } = proof;
const evidence = calls[4].result.data.record.payload;
const fail = calls[3].result,
  check = calls[5].result.data;
function center(s, y, size = 54, col = ink) {
  text(s, 960, y, size, col, "center");
}
function cmd(s, u, y = 223) {
  box(110, y, 1700, 153);
  text("$ " + s.slice(0, Math.floor(u * 48)), 152, y + 100, 48, white);
}
function row(y, key, value, u) {
  const x = 110 + 1770 * (1 - ease(u / 0.48));
  box(x, y, 1700, 145, gray);
  text(key, x + 38, y + 94, 46);
  text(value, x + 1651, y + 94, 47, ink, "right");
}
function bars(u) {
  [50, 30].forEach((n, i) => {
    let y = 369 + i * 229,
      k = ease((u - i * 0.2) / 1.05);
    text(i ? "revision" : "baseline", 110, y + 90, 51);
    box(450, y, (1110 * k * n) / 50, 133);
    text(Math.round(k * n) + " s", 485 + (1110 * k * n) / 50, y + 91, 58);
  });
}
async function draw(t) {
  box(0, 0, W, H, white);
  if (t < 4 || t >= 45) return title(t < 4 ? t : t - 45, t >= 45);
  const u = t % 4;
  if (t < 8) {
    heading("SAMPLE CLAIM", "BUILD TIME");
    center("Build time fell", 361, 83);
    center(Math.round(reduction * ease(u / 0.83)) + "%", 760, 373);
    center("Where did that number come from?", 942, 55);
  } else if (t < 12) {
    heading("SAMPLE DATA", "benchmark.csv");
    bars(u);
    if (u > 1.15) tag("(50 − 30) / 50 = 40%", 450, 858, 60);
  } else if (t < 16) {
    heading("AGENT   /   RECORD INPUTS", "CLI EXCERPTS");
    cmd("dossier claim add --input claim-build.json", u);
    text(calls[1].result.data.record.payload.claim_text, 140, 502, 66);
    if (u > 1.32) {
      cmd("dossier source add --input source-times.json", u - 1.32, 635);
      text(evidence.source_location.split(":")[0], 140, 922, 68);
    }
  } else if (t < 20) {
    heading("evidence-build.json", "AGENT   /   PREPARE");
    row(245, "source_location", evidence.source_location, u);
    row(422, "line 2", evidence.captured_support.split("\n")[0], u - 0.2);
    row(599, "line 3", evidence.captured_support.split("\n")[1], u - 0.4);
    row(776, "checksum", evidence.checksum.slice(0, 18) + "…", u - 0.6);
  } else if (t < 24) {
    heading("AGENT   /   ATTACH EVIDENCE", "CLI EXCERPT");
    cmd("dossier evidence attach", u);
    text("--input evidence-build.json", 151, 512, 64);
    text("reviewed_by", 118, 815, 92);
    box(880, 831, 885, 5);
    if (Math.floor(u * 2) % 2 === 0) box(890, 718, 12, 100);
  } else if (t < 28) {
    heading("DOSSIER   /   JSON RESPONSE", "EXIT " + calls[3].status);
    row(239, "ok", String(fail.ok), u);
    row(417, "error_code", fail.error_code, u - 0.25);
    box(110, 688, 1700 * ease((u - 0.7) / 0.56), 202);
    if (u > 1.11) center(fail.error, 812, 60, white);
  } else if (t < 29) {
    heading("DEMO   /   AFTER REVIEW", "evidence-build.json");
    row(460, "reviewed_by", evidence.reviewed_by, u);
  } else if (t < 36) {
    const v = t - 29;
    c.drawImage(await loadImage("frames/" + Math.floor(v * 24) + ".png"), 0, 0);
    text("EVIDENCE RECORD", 300, 179, 54);
    text("SAMPLE", 1612, 179, 39, ink, "right");
    [
      ["reviewed_by", evidence.reviewed_by],
      ["claim_id", evidence.claim_id],
      ["source_id", evidence.source_id],
      ["classification", evidence.classification],
    ].forEach(([k, val], i) => {
      if (v < 0.79) return;
      text(k, 440, 321 + 140 * i, 46);
      if (v > [0.79, 1.92, 3.5, 5.37][i])
        text(val, 1393, 318 + 140 * i, 43, white, "center");
    });
    if (v > 0.87) text("dossier evidence attach   /   ok", 300, 925, 48);
  } else if (t < 40) {
    heading("AGENT   /   VALIDATE", "LOCAL LEDGER");
    cmd("dossier validate --state ledger --json", u);
    row(453, "checked", check.checked, u - 0.77);
    row(631, "invalid", JSON.stringify(check.invalid), u - 1);
    row(809, "valid", String(check.valid), u - 1.25);
  } else {
    heading("SAMPLE CLAIM", "REVIEW");
    center("3 valid records", 433, 146);
    center("1 judgment call", 645, 130);
    if (t > 41.35) tag("Does the evidence support the claim?", 195, 810, 62);
  }
}
if (process.argv.includes("preview")) {
  for (const t of [3, 7, 11, 15, 19, 23, 27, 30, 35, 39, 44, 47]) {
    await draw(t);
    writeFileSync(
      "preview" + String(t).padStart(2, "0") + ".png",
      canvas.toBuffer("image/png"),
    );
  }
} else
  for (let frame = 0; frame < 1152; frame++) {
    await draw(frame / 24);
    if (!process.stdout.write(canvas.data()))
      await once(process.stdout, "drain");
  }
