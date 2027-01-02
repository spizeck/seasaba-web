---
name: session-closeout
description: "End-of-session review that captures durable knowledge, checks canonical documentation obligations, reports verification and loose ends, and proposes documentation updates for explicit user approval. Invoke ONLY at the user's explicit request — never auto-invoke this skill."
triggers: ["user"]
disable-model-invocation: true
---

## Overview

Run this playbook only when the user explicitly invokes it: `/session-closeout` in Claude Code, or a user-triggered natural-language command such as "run session closeout" in agents that support explicit natural-language skill triggers. Its purpose is to preserve the durable results of the session before the context is lost: decisions, documentation impacts, verification evidence, unresolved risk, and follow-up work.

This is a review and reporting procedure, not permission to expand scope. Do not implement new features, refactor code, or commit documentation changes merely because the closeout reveals them.

## Procedure

1. **Reconstruct the session outcome**
   - Review the conversation, user instructions, issue/spec references, code diff, commits, PR state, validation output, and any review feedback.
   - Separate verified facts from assumptions, hypotheses, and unfinished intent.
   - Identify the actual final state: branch/worktree, commits, pushed/unpushed work, PR URL/number if any, and whether anything remains uncommitted.

2. **Extract durable knowledge**
   Look specifically for:
   - business-rule decisions made or confirmed during the session
   - conflicts between specifications, documentation, implementation, or user direction
   - new conventions, architectural boundaries, or ownership decisions
   - operational learnings (environment setup, deployment, migration, testing, credentials, tooling, rollback, incident handling)
   - security, privacy, data-integrity, money, inventory, or permission implications
   - user corrections that should affect future work

   Capture only durable knowledge. Do not treat transient task state, one-off implementation details, or unresolved speculation as doctrine.

3. **Check canonical documentation obligations**
   - Read the repository's `AGENTS.md` and follow its documentation-maintenance rule.
   - Identify the repository's canonical documents from that guidance (for example architecture/capability maps, business-rule documents, open-decision registers, operations runbooks, security/privacy documentation, testing/release documentation).
   - Compare the session's actual behavior changes and durable decisions against those documents.
   - Determine which documents need updates because the same-PR documentation rule applies, and which possible updates are optional clarification rather than required documentation.
   - If a needed document is missing or the documentation architecture is ambiguous, report that explicitly instead of guessing.

4. **Do not silently change canonical documentation**
   - Prepare documentation updates as an explicit proposed list, patch, or diff for user approval.
   - Do not commit canonical documentation updates discovered during closeout without explicit user approval.
   - Prefer showing the smallest exact diff or section-level proposal. Include the target file, reason, and source evidence for each proposed change.
   - If the user approves updates, apply them in the repository's normal branch/PR workflow and run the relevant validation before reporting completion.

5. **Audit loose ends**
   Inspect and report:
   - uncommitted files or local changes
   - unpushed commits
   - open questions or contradictions never resolved
   - skipped or blocked tests/checks
   - migrations, configuration, feature flags, secrets, or environment variables still requiring action
   - manual verification still needed
   - follow-up issues, tasks, PRs, cleanup, deployments, or owner decisions

6. **Produce the structured final report**
   Use the repository's expected report format when one is defined. Otherwise use exactly these sections, omitting a section only when genuinely not applicable:

   ```markdown
   ## Session closeout

   ### What changed
   ### Key decisions
   ### Tests run
   ### Migrations, configuration, and environment changes
   ### Known limitations
   ### Deviations from spec
   ### Security and data considerations
   ### Manual verification needed
   ### Follow-up recommendations
   ### Loose ends
   ### Proposed documentation updates
   ```

   In **Tests run**, list exact commands and observed outcomes. Never describe a check as passing unless it was run or directly observed.

   In **Proposed documentation updates**, provide the explicit list or diff awaiting approval. If none are needed, say why the canonical docs already cover the change or why no durable documentation impact was found.

7. **End with the closeout reminder**
   Finish with a clear reminder:

   > Once you have captured or dismissed these findings, the session can be marked Done.

## Boundaries

- Repository instructions always win over this generic playbook.
- Do not implement open decisions as if they were approved.
- Do not convert review speculation into doctrine.
- Do not expose secrets, credentials, customer personal data, exploit details, or sensitive operational material in the report.
- Do not merge PRs, deploy, migrate production data, or mutate production configuration as part of closeout unless the user explicitly authorized that work in the session.
