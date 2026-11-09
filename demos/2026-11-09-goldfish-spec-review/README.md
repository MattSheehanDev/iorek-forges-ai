# Goldfish spec review

**[Live demo](https://iorekforges.mattsheehan.dev/demos/2026-11-09-goldfish-spec-review/)**

Northwind Billing is about to hand a coding agent a spec for CSV export on the invoices page. Goldfish reviewers read only that spec: a comprehension check, an antagonistic pass, and a go or no-go on whether the files and signatures are unambiguous.

## The idea in plain words

A coding agent is fast at filling gaps. The gaps are the problem. The person who wrote the spec spent an hour in a long chat and now believes the plan is obvious. The chat decided the columns, the row cap, who is allowed to press the button, and which file to edit. The spec that gets pasted into a fresh agent says "add the usual export, make it fast." The agent writes something. It is not the thing the team decided.

Google open-sourced a way to catch that before any code is written. The Elephant-Goldfish Model (EGM) is an Apache 2.0 plugin. An Elephant session holds the project: architecture, earlier decisions, the argument you are still having. It drafts the spec and does not write production code. A Goldfish is a new subagent with an empty chat. It sees the spec, and the source the spec points at, and none of the conversation. The plugin's review runs three checks:

1. Comprehension. The goldfish reads the document and explains the plan back. If it cannot, the document is ambiguous and goes back to drafting.
2. Antagonistic review. Skeptical reviewers look for edge cases, hidden dependencies, and logic the text skips. Their notes go back to the Elephant session.
3. Implementation readiness. A last reviewer does a go or no-go. File paths, data structures, and function signatures have to be present and unambiguous, so the implementer is transcribing a decision rather than making one.

The line that makes the method stick: if a stranger cannot follow the spec, the coding agent cannot either. It guesses faster.

Dave Rensin’s essay, which the project cites, puts the same shift as "design is the new code." The human approves the spec. The coding agent builds that spec. A later drift check compares the code with the document.

The real goldfish is a model in a fresh context. If the host cannot start one, EGM stops the review. There is no fallback that quietly reuses the Elephant chat, because that chat is the blind spot.

## A business use

Northwind Billing is fictional. Finance has asked for a CSV export on the invoices page. The Elephant session already settled the plan:

- Only the finance role may export. Anyone else gets status 403 and no file.
- The button is labeled Export CSV, beside the date filter, in `web/templates/billing/invoices.html`.
- `POST /billing/invoices/export` lives in `web/billing/routes.py`. The handler name is `export_invoices`.
- `export_invoices_csv(tenant_id, date_from, date_to, actor_id) -> ExportResult` lives in `services/billing/export_invoices.py`.
- Columns, in order: `invoice_id`, `issued_on` (America/Chicago, `YYYY-MM-DD`), `customer_name`, `status`, `total` as decimal dollars with two digits.
- UTF-8, comma, header row, CRLF, file name `invoices-{tenant_id}-{date_from}-{date_to}.csv`.
- At most 10000 data rows. Over the cap, status 413 and the message "Narrow the date range." No silent truncation.
- Zero invoices returns status 200 and a header-only file. Reversed or missing dates return status 400.
- A cell that starts with `=`, `+`, `-`, or `@` gets a single quote, so a spreadsheet does not treat it as a formula.
- Line items, tax lines, PDF, email, and QuickBooks are out of scope.
- `tests/billing/test_export_invoices.py` covers those cases.

None of that is unusual. What is usual is that it stays in the chat. The page starts from the handoff a team actually pastes: "as discussed," "the usual columns," "handle errors appropriately," "all the invoices." The goldfish on this page is not a model. It is a fixed set of rules that read only the textarea. Each rule stands in for one question a fresh reviewer asks. Findings name a severity and the line. Edit the spec and run again. The ready sample is the same feature with those decisions written down, and the review comes back go.

The comprehension panel copies what the rules can lift out of the spec: the title, the problem section if there is one, the bullets, the paths, the signatures, the numbers. Next to it, the page marks which Elephant decisions those words cover. That comparison is for you. `reviewSpec` does not receive the notes. A summary that cannot mention the tenant, the cap, or the file path is the demo. The agent would ship a guess in that hole.

## How a team would adopt it

1. Install the whole plugin, not the skill files alone. The skills read `agents/` and `resources/document_standards/` when they run. Claude Code: `claude plugin marketplace add google/elephant-goldfish-model` then `claude plugin install egm@egm`. Codex CLI: `codex plugin marketplace add google/elephant-goldfish-model` then `codex plugin add egm@egm`. Antigravity CLI: `agy plugin install https://github.com/google/elephant-goldfish-model`. The desktop apps have their own install path, documented in the repo. Start a new session. A review needs a host that can open a fresh subagent. Claude Code, Codex CLI, and Antigravity CLI are the ones the project treats as able to do that. If the host cannot, stop. Do not run the "goldfish" inside the same chat that drafted the spec.

2. Put a goldfish gate in front of implementation. For a feature the size of this export, brainstorm it (`/egm:egm-brainstorm` in Claude Code and Antigravity; the skill picker in Codex), draft the design (`/egm:egm-draft`), and review the draft (`/egm:egm-review` on the draft path). You decide which findings to fix. The readiness check is the go or no-go. After you approve the spec, ask the coding agent to build it. The design commands write the brief, the draft, and the review reports. They are not the step that edits the billing code.

3. Keep a short spec checklist in `AGENTS.md`, which Claude Code, Codex, and ChatGPT will load. The list this page enforces is a local version of that gate: a problem, non-goals, a data model with types, the files to change, function signatures, acceptance criteria with numbers, and error handling. Add `EGM artifact directory: .dev/docs` if you want briefs and review reports in one folder instead of the working directory. The checklist does not replace the fresh subagent. It stops the empty spec from being the thing you hand over when the plugin is not in the loop.

The page's rules are narrower than the plugin. EGM's review has more stages (including a zoom-out pass) and the goldfish can read source the spec cites. The vague-word list here follows the spirit of ASD-STE100 Simplified Technical English, which leaves words such as fast, simple, and appropriate unapproved because a reader cannot test them. EGM's plain-English rule names the same failure with words such as seamless and robust. The list on this page is short and fixed so a finding can clear when you delete the word. It is not the STE dictionary, and it is not the style prompt from the repo.

## What the page shows

Open `index.html`. Nothing calls a model.

- **Weak handoff** is the chat, lightly formatted. Expect context leaks, vague words, an undefined CSV, no sections, no paths, no signature, and a no-go. The comprehension summary can barely say "add a CSV export." The Elephant notes stay hidden.
- **Partial outline** has a problem, columns, acceptance criteria, and error handling. CSV is expanded. The file shape, the cap, the role's status code, and the paths are still missing. Still a no-go. Some findings from the weak sample are gone.
- **Ready for an agent** is the plan from the Elephant notes, written as a spec. The three gates go. The score is 100. The summary and the notes describe the same feature.
- Edit any sample and press **Run Goldfish review**. Delete "as discussed" and that blocker leaves. Add a number, a path, and a signature of the form `name(arg: type) -> Result` and those readiness blockers leave. The rules list on the page is the complete checker.

The score is the share of those checks that passed, so a partial outline lands between the weak handoff and the ready spec. A note such as "should" costs 2 points. Go means every persona is clear of blockers and warnings. A note does not, by itself, force a no-go.

## How to run

Open `index.html` in a browser. No build step, no network call, no API key. The shared stylesheet is a relative path, so the page also works on the project site.

From this folder, or from the repo root:

```bash
python3 -m http.server
```

Then open the printed local URL and follow the path to `index.html`. Either way works. The page does not need a server.

## Sources

Northwind Billing and the invoice export are made up for this demo. The review shape, the install commands, and the fresh-subagent rule are the sources below.

- [@acudell](https://x.com/acudell/status/2118348153594556759) — The useful idea is not a new model. Zero-context agents read the spec before any code is written. If a stranger cannot follow the spec, the coding agent cannot either. It guesses faster.
- [@johan_builds](https://x.com/johan_builds/status/2119528808890134625) — The elephant keeps the context and drafts the spec. Goldfish are fresh agents that never saw the chat. Claude Code, Codex CLI, Antigravity. Apache 2.0. The catch is fresh subagents.
- [@Decoded08](https://x.com/Decoded08/status/2119428256688382392) — Google open-sourced the Elephant-Goldfish Model plugin. The elephant drafts with full context, zero-context goldfish tear the spec apart, then the coding agent builds. Antigravity, Claude Code, Codex, and ChatGPT.
- [google/elephant-goldfish-model](https://github.com/google/elephant-goldfish-model) — The Apache 2.0 plugin. Elephant, goldfish, and the person who approves the spec. Install, skills, and the fresh-subagent requirement.
- [Google Open Source Blog, introducing the plugin](https://opensource.googleblog.com/2026/10/introducing-elephant-goldfish-model-plugin.html) — Comprehension check, antagonistic review, and the implementation-readiness go/no-go: file paths, data structures, and function signatures.
- [egm.dev](https://egm.dev/) — Design with an elephant. Review with a goldfish. Brainstorm, draft, review, then implement.
- [Dave Rensin, Elephants, Goldfish, and the New Golden Age of Software Engineering](https://medium.com/@drensin/elephants-goldfish-and-the-new-golden-age-of-software-engineering-c33641a48874) — The essay the plugin’s site cites. Design is the artifact the coding agent implements.
