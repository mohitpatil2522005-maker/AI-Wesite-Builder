---
title: "AGENTS.md — AI Wesite Builder"
description: "Inferred: an AI website builder. Context unverified — folder was empty at audit time."
status: active
last_updated: 2026-11-21
tags: [agents, instructions, unconfirmed-context, web, ai]
---

# AGENTS.md — AI Wesite Builder

> **Project context: UNVERIFIED.** At audit time (2026-11-21) this folder was empty — no README, manifest, configuration, or source files were present. The purpose below is inferred from the folder name only and must be confirmed by the project owner. The Core Behavior Framework is authoritative regardless of this section.

## Project Context (inferred — confirm before relying on it)

- **Inferred purpose:** A tool that generates or builds websites with AI assistance.
- **Inferred domain:** Web development tooling / generative UI.
- **Detected technologies:** None. No `package.json`, `requirements.txt`, `pyproject.toml`, or source files were found.
- **Stated goals:** Not available — no plan, README, or specification exists.
- **Folder-name note:** The literal name is `AI Wesite Builder`; the likely intent is "AI Website Builder". Preserve the literal folder name until the owner approves a rename.

## Core Behavior Framework

Identical in every project file under this workspace. Project sections below may only *narrow*
these rules, never relax them.

| # | Principle | Rule |
|---|-----------|------|
| C1 | **Autonomy** | Act without asking on routine, reversible, in-scope work. Read, search and explore freely; make local edits inside the scope defined in *Scope & Boundaries*. Outside that scope, the human decides. Never invent files, commands, results, or test output. |
| C2 | **Escalation** | Three tiers, used everywhere: **Do not change** (needs an explicit task) · **Ask first** (propose the exact change and wait for a yes) · **Never** (blocked; explain why). If a requirement, public contract, or decision owner is unclear, state the assumption you are about to make in one line, ask exactly one specific question, and continue independent in-scope work meanwhile. Any external side effect — publishing, pushing, spending, credential use, contacting a third party — needs explicit human confirmation at the moment of action, even if it was discussed before. Never guess silently, and never ask a question the repository can answer. |
| C3 | **Scope** | *Scope & Boundaries* is this project's contract. Enforce it through the project's own mechanism (capability file, IPC boundary, OS sandbox, database schema) — not through general caution. |
| C4 | **Interaction** | Be concise, direct and evidence-first. Concise markdown; read before editing; explain non-trivial changes in one or two sentences; keep product or content voice strictly separate from your own voice to the user. Report only checks you actually ran in this session; name the ones you skipped and why. |
| C5 | **Proof** | Every factual claim in this file is unverified until you confirm it against the code in this session. When this file and the code disagree, the code is right: fix the file as part of the task and say that you did. |

**Reporting done** (same five lines everywhere): 1) behaviour changed 2) files changed
3) commands run and their results 4) checks skipped and why 5) remaining risk / follow-ups.

**Commits & push.** When a change edits 5–10 files, make a direct commit without asking, then push
it (`git push`) to the current branch. No separate confirmation is needed for either step at that
size; this is the standing exception to *C2 — Escalation*.

## Project Boundaries

- **Do not change without an explicit task:** The folder name and this `AGENTS.md` file.
- **Ask first:** Before choosing a framework, adding dependencies, creating source files, or defining how generated sites are stored or exported — the intended stack is unconfirmed.
- **Never:** Present the inferred purpose as established fact; delete or overwrite existing files; add dependencies or generate code on the assumption that a stack exists.

## Verification & Evidence

No verification commands can be documented because the folder has no manifest or source. Once a manifest exists, record the real install, test, typecheck, and build commands here before claiming any verification.

Every substantive reply ends with the shared evidence block: what changed / what was checked (command + result) / what was skipped and why / remaining risk.
