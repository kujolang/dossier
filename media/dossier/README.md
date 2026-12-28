# Dossier · A number needs a source

[Watch and inspect the responses](https://kujo-dossier-18f16a3.devio-digital.workers.dev/) · [CLI evidence](proof.json) · [Transcript](transcript.txt) · [Captions](captions.srt)

An agent reports that build time fell by 40%. The fictional [CSV](benchmark.csv) contains two sample timings, 50 and 30 seconds. These numbers illustrate an evidence workflow. They do not measure Kujo performance.

## Replay

From this directory with Kujo and Node on PATH, run `node measure.mjs | diff - proof.json`. The film harness computes the percentage and file checksum, then calls the Kujo launcher in a temporary directory. The CLI records a claim and source. An evidence attachment without reviewed_by fails with exit code 1. A second attempt adds a fictional reviewer. The harness verifies that validation passes and that the report contains the three expected record IDs. The temporary ledger is removed afterward.

The terminal scenes show excerpts. The recorded responses include the arguments, exit codes and JSON. The “verified” classification and reviewer identity are supplied by the demo. An editor must still assess the source and decide whether the observation generalizes.

## Production

The timing bars and CLI cards use the sample run. The evidence receipt adapts the [Eval Bloodshot paper feed](https://github.com/kujolang/eval/tree/main/docs/media/eval). The opening and closing use the [Dossier website artwork](https://kujolang.ai/images/dossier-evidence-ledger-773a88235f2d.webp), Departure Mono and the Kujo mark. The mix includes an original Sound instrumental and ElevenLabs Siren V4 narration.

Use npm ci and `bash render.sh preview` with FFmpeg. Restore the private takes folder for `bash render.sh`. For paid regeneration copy script.json to voice.json and review `node narrate.mjs --plan` before using `node narrate.mjs --allow-tts`. Run `node check.mjs` to verify CLI replay, streams and captions. Authenticated publication uses `bash share/deploy.sh`.
