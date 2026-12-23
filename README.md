# JSONL object filter

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Nghyuu/jsonl-filter-entry-1/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/Nghyuu/jsonl-filter-entry-1/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

A Node 22 program (standard library only) that reads the only
`/input/<id>.in` file and writes `/output/<id>.out` holding just the
lines that are exactly one JSON object under RFC 8259. Lines split at
LF only, so a CR stays part of its line, and each kept line is written
as its original bytes plus one LF. `JSON.parse` makes the decision for
every candidate line, after a fast first/last-byte check drops arrays,
strings, numbers, literals and blank lines without parsing them.
`MAKEFUN_INPUT_DIR` and `MAKEFUN_OUTPUT_DIR` override the input and
output directories when set.

## License

MIT, see [LICENSE](LICENSE).
