export const evidenceSteps = [
  {
    id: "objective",
    eyebrow: "Incident evidence",
    title: "Refund agent repeated a credit",
    detail: "Braintrust · INC-284 · redacted",
    tone: "paper" as const,
  },
  {
    id: "evidence",
    eyebrow: "Repository snapshot",
    title: "Exact source under review",
    detail: "main · c418a7f",
    tone: "evidence" as const,
  },
  {
    id: "decision",
    eyebrow: "Behavioral regression",
    title: "1 linked test passed, 0 skipped",
    detail: "refund-idempotency.test.ts",
    tone: "decision" as const,
  },
  {
    id: "run",
    eyebrow: "Human release decision",
    title: "Awaiting approval",
    detail: "Source drift blocks publication",
    tone: "resolved" as const,
  },
];

export const productPrinciples = [
  {
    label: "Ground",
    title: "Bind the incident to the source.",
    body: "A redacted production incident is tied to a durable repository snapshot before any work is proposed.",
  },
  {
    label: "Shape",
    title: "Turn criteria into a regression.",
    body: "The incident's acceptance criteria become a critical path and a repository-owned regression test.",
  },
  {
    label: "Execute",
    title: "Approve work before it runs.",
    body: "Codex runs only after approval, in an isolated sandbox, and returns independently verified draft evidence.",
  },
];
