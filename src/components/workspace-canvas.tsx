import {
  ArrowSquareOutIcon,
  CalendarBlankIcon,
  CheckCircleIcon,
  CircleIcon,
  ClockIcon,
  FileCodeIcon,
  FingerprintSimpleIcon,
  FlowArrowIcon,
  GitBranchIcon,
  GithubLogoIcon,
  LockSimpleIcon,
  WarningIcon,
} from "@phosphor-icons/react/dist/ssr";
import { format, formatDistanceToNowStrict } from "date-fns";

import { AdaptWorkspaceForm } from "@/components/adapt-workspace-form";
import { CodexPanel } from "@/components/codex-panel";
import { DecisionOptions } from "@/components/decision-options";
import {
  RetryGenerationButton,
  WorkspaceActions,
} from "@/components/workspace-actions";
import { WorkspaceRefresh } from "@/components/workspace-refresh";
import type { IncidentEvidence } from "@/lib/domain/incident";
import type { WorkspacePlan } from "@/lib/domain/workspace";
import { cn } from "@/lib/utils";

type WorkspaceData = {
  id: string;
  objective: string;
  targetDate: Date | null;
  constraints: string[];
  incident: IncidentEvidence | null;
  status: "generating" | "active" | "archived" | "failed";
  currentVersion: number;
  lastError: string | null;
  updatedAt: Date;
};

type RepositoryData = {
  fullName: string;
  defaultBranch: string;
  isPrivate: boolean;
};

type RunData = {
  id: string;
  instruction: string;
  status:
    | "awaiting_approval"
    | "queued"
    | "provisioning"
    | "running"
    | "completed"
    | "failed"
    | "cancelled";
  pullRequestNumber: number | null;
  pullRequestUrl: string | null;
  resultSummary: string | null;
  error: string | null;
  createdAt: Date;
  approvalContext: {
    snapshotSha: string;
    workspaceVersion: number;
  } | null;
};

function statusLabel(status: WorkspaceData["status"]) {
  if (status === "active") return "Live";
  if (status === "generating") return "Adapting";
  if (status === "failed") return "Needs attention";
  return "Archived";
}

function sourceUrl(
  repository: RepositoryData,
  sourceType: string,
  sourceNumber: number | null,
) {
  if (!sourceNumber) return null;
  const segment = sourceType === "pull_request" ? "pull" : "issues";
  return `https://github.com/${repository.fullName}/${segment}/${sourceNumber}`;
}

function moduleOrder(plan: WorkspacePlan, module: string) {
  const index = plan.interface.moduleOrder.indexOf(
    module as (typeof plan.interface.moduleOrder)[number],
  );
  return index === -1 ? 99 : index;
}

export function WorkspaceCanvas({
  workspace,
  repository,
  plan,
  version,
  runs,
}: {
  workspace: WorkspaceData;
  repository: RepositoryData;
  plan: WorkspacePlan | null;
  version: number | null;
  runs: RunData[];
}) {
  const adapting = workspace.status === "generating";

  return (
    <main id="main-content" className="min-h-screen bg-ink">
      <WorkspaceRefresh workspaceId={workspace.id} active={adapting} />

      <header className="bg-surface px-4 pb-5 pt-5 sm:px-6 lg:px-7">
        <div className="mx-auto max-w-[1500px] rounded-2xl border border-line bg-surface-raised px-5 py-5 shadow-[0_2px_8px_rgba(26,26,26,.08)]">
          <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.13em] text-evidence">
                <span>Active outcome route</span>
                <span className="text-muted">/</span>
                <a
                  href={`https://github.com/${repository.fullName}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 normal-case tracking-normal text-muted-light transition hover:text-paper"
                >
                  <GithubLogoIcon size={12} weight="fill" />
                  {repository.fullName}
                  <ArrowSquareOutIcon size={10} />
                </a>
              </div>
              <h1 className="font-display mt-3 max-w-4xl text-3xl font-semibold tracking-[-0.045em] text-paper sm:text-4xl">
                {workspace.objective}
              </h1>
              {plan && (
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-light">
                  {plan.summary}
                </p>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold",
                  workspace.status === "active" &&
                    "border-mint/20 bg-mint/10 text-mint",
                  workspace.status === "generating" &&
                    "border-evidence/30 bg-evidence/10 text-evidence",
                  workspace.status === "failed" &&
                    "border-danger/25 bg-danger/10 text-danger",
                  workspace.status === "archived" &&
                    "border-line-strong text-muted-light",
                )}
              >
                {adapting ? (
                  <FlowArrowIcon
                    size={13}
                    weight="bold"
                    className="animate-pulse"
                  />
                ) : (
                  <span className="size-1.5 rounded-full bg-current" />
                )}
                {statusLabel(workspace.status)}
              </span>
              {workspace.targetDate && (
                <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-xs text-muted-light">
                  <CalendarBlankIcon size={13} />
                  {format(workspace.targetDate, "MMM d, yyyy")}
                </span>
              )}
              <span className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 font-mono text-[11px] text-muted-light">
                <GitBranchIcon size={12} />
                {repository.defaultBranch}
              </span>
              {repository.isPrivate && (
                <span
                  className="inline-flex size-9 items-center justify-center rounded-full border border-line text-muted-light"
                  aria-label="Private repository"
                >
                  <LockSimpleIcon size={13} />
                </span>
              )}
              <WorkspaceActions
                workspaceId={workspace.id}
                status={workspace.status}
              />
            </div>
          </div>

          {workspace.constraints.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                Guardrails
              </span>
              {workspace.constraints.map((constraint) => (
                <span
                  key={constraint}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-xs text-muted-light"
                >
                  {constraint}
                </span>
              ))}
            </div>
          )}
          {workspace.incident && (
            <section
              aria-label="Production incident evidence"
              className="mt-5 rounded-lg border border-amber/20 bg-amber/5 p-4"
            >
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-amber">
                      Production incident
                    </span>
                    <code className="rounded border border-amber/20 bg-amber/5 px-1.5 py-0.5 font-mono text-[10px] text-amber">
                      {workspace.incident.externalId}
                    </code>
                    <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                      {workspace.incident.source}
                    </span>
                  </div>
                  <h2 className="mt-2 text-sm font-semibold text-paper">
                    {workspace.incident.title}
                  </h2>
                </div>
                {workspace.incident.traceUrl && (
                  <a
                    href={workspace.incident.traceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-amber transition hover:text-paper"
                  >
                    Open redacted trace
                    <ArrowSquareOutIcon size={12} />
                  </a>
                )}
              </div>
              <dl className="mt-3 grid gap-3 text-xs md:grid-cols-2">
                <div>
                  <dt className="text-muted">Observed behavior</dt>
                  <dd className="mt-1 leading-5 text-muted-light">
                    {workspace.incident.observedBehavior}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted">Expected behavior</dt>
                  <dd className="mt-1 leading-5 text-muted-light">
                    {workspace.incident.expectedBehavior}
                  </dd>
                </div>
              </dl>
              <div className="mt-3 border-t border-amber/10 pt-3">
                <p className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted">
                  Behavioral acceptance
                </p>
                <ul className="mt-2 grid gap-1.5 text-xs text-muted-light sm:grid-cols-2">
                  {workspace.incident.acceptanceCriteria.map((criterion) => (
                    <li key={criterion} className="flex gap-2 leading-5">
                      <CheckCircleIcon
                        size={13}
                        className="mt-1 shrink-0 text-amber"
                      />
                      {criterion}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}
        </div>
      </header>

      {!plan ? (
        <section className="mx-auto grid min-h-[640px] max-w-[1500px] place-items-center px-5">
          <div className="max-w-lg rounded-2xl border border-line bg-surface-raised px-7 py-9 text-center shadow-[0_2px_8px_rgba(26,26,26,.08)]">
            {workspace.status === "failed" ? (
              <WarningIcon
                size={34}
                weight="duotone"
                className="mx-auto text-danger"
              />
            ) : (
              <FlowArrowIcon
                size={34}
                weight="duotone"
                className="mx-auto animate-pulse text-violet-light"
              />
            )}
            <h2 className="mt-5 text-lg font-semibold text-paper">
              {workspace.status === "failed"
                ? "Workspace compilation stopped"
                : "Mapping the evidence route"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              {workspace.status === "failed"
                ? (workspace.lastError ??
                  "Morphic could not compile this repository state.")
                : "Morphic is storing the current GitHub snapshot, tracing dependencies, and identifying the first decision that can move the outcome forward."}
            </p>
            {workspace.status === "failed" && (
              <div className="mt-6 space-y-4">
                <RetryGenerationButton workspaceId={workspace.id} />
                <AdaptWorkspaceForm
                  workspaceId={workspace.id}
                  disabled={false}
                />
              </div>
            )}
          </div>
        </section>
      ) : (
        <>
          <section className="mx-auto max-w-[1500px] px-4 pb-6 pt-5 sm:px-6 lg:px-7">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FingerprintSimpleIcon
                  size={17}
                  weight="duotone"
                  className="text-evidence"
                />
                <h2 className="text-sm font-semibold text-paper">
                  Evidence plan
                </h2>
                <span className="rounded-full border border-line px-2 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-light">
                  v{version}
                </span>
              </div>
              <span className="text-[11px] text-muted">
                Updated{" "}
                {formatDistanceToNowStrict(workspace.updatedAt, {
                  addSuffix: true,
                })}
              </span>
            </div>

            <div className="grid grid-cols-1 border-y border-line xl:grid-cols-12">
              <section
                style={{ order: moduleOrder(plan, "outcome") }}
                className="border-b border-line py-5 pr-5 xl:col-span-2 xl:border-b-0 xl:border-r"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-paper">
                  <CheckCircleIcon
                    size={17}
                    weight="duotone"
                    className="text-violet-light"
                  />
                  Outcome
                </div>
                <p className="mt-4 text-sm leading-6 text-paper">
                  {plan.outcome.statement}
                </p>
                <ul className="mt-4 space-y-2.5">
                  {plan.outcome.definitionOfDone.map((item) => (
                    <li
                      key={item}
                      className="flex gap-2 text-xs leading-5 text-muted-light"
                    >
                      <CheckCircleIcon
                        size={14}
                        className="mt-0.5 shrink-0 text-violet-light"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 border-t border-line pt-4">
                  <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
                    Success signal
                  </p>
                  <p className="mt-2 text-xs leading-5 text-muted-light">
                    {plan.outcome.successSignal}
                  </p>
                </div>
              </section>

              <section
                style={{ order: moduleOrder(plan, "critical_path") }}
                className={cn(
                  "border-b border-line py-5 xl:border-b-0 xl:border-r xl:px-5",
                  plan.interface.primaryModule === "critical_path"
                    ? "xl:col-span-4"
                    : "xl:col-span-3",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-paper">
                    <GitBranchIcon
                      size={17}
                      weight="duotone"
                      className="text-violet-light"
                    />
                    Critical path
                  </div>
                  <span className="rounded border border-line px-2 py-0.5 font-mono text-[9px] text-muted">
                    {plan.criticalPath.length} steps
                  </span>
                </div>
                <div className="mt-4 divide-y divide-line">
                  {plan.criticalPath.map((item, index) => {
                    const url = sourceUrl(
                      repository,
                      item.sourceType,
                      item.sourceNumber,
                    );
                    return (
                      <div key={item.id} className="relative py-3 pl-7">
                        <span
                          className={cn(
                            "absolute left-0 top-3.5 inline-flex size-4 items-center justify-center rounded-full border text-[9px]",
                            item.status === "done" &&
                              "border-mint bg-mint/10 text-mint",
                            item.status === "in_progress" &&
                              "border-violet bg-violet/15 text-violet-light",
                            item.status === "blocked" &&
                              "border-danger bg-danger/10 text-danger",
                            item.status === "todo" &&
                              "border-line-strong text-muted",
                          )}
                        >
                          {item.status === "done" ? (
                            <CheckCircleIcon size={11} weight="fill" />
                          ) : (
                            index + 1
                          )}
                        </span>
                        <p className="text-xs font-medium leading-5 text-paper">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-4 text-muted">
                          {item.detail}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[9px] uppercase tracking-[0.06em] text-muted">
                          {url ? (
                            <a
                              href={url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-violet-light hover:text-paper"
                            >
                              #{item.sourceNumber}
                              <ArrowSquareOutIcon size={9} />
                            </a>
                          ) : (
                            <span>{item.sourceType}</span>
                          )}
                          {item.estimatedMinutes && (
                            <span className="inline-flex items-center gap-1">
                              <ClockIcon size={9} />
                              {item.estimatedMinutes}m
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section
                style={{ order: moduleOrder(plan, "repository_impact") }}
                className={cn(
                  "border-b border-line py-5 xl:border-b-0 xl:border-r xl:px-5",
                  plan.interface.primaryModule === "repository_impact"
                    ? "xl:col-span-4"
                    : "xl:col-span-3",
                )}
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-paper">
                  <FileCodeIcon
                    size={17}
                    weight="duotone"
                    className="text-violet-light"
                  />
                  Repository impact
                </div>
                <p className="mt-1 text-[11px] text-muted">
                  Evidence-backed paths for this objective.
                </p>
                <div className="mt-4 divide-y divide-line">
                  {plan.repositoryImpact.map((impact) => (
                    <div
                      key={`${impact.path}:${impact.changeKind}`}
                      className="py-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 truncate font-mono text-[11px] text-muted-light">
                          {impact.path}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 font-mono text-[9px] uppercase",
                            impact.changeKind === "delete"
                              ? "text-danger"
                              : impact.changeKind === "inspect"
                                ? "text-muted"
                                : "text-mint",
                          )}
                        >
                          {impact.changeKind}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] leading-4 text-muted">
                        {impact.reason}
                      </p>
                      <div className="mt-2 h-px bg-line">
                        <div
                          className="h-px bg-violet/70"
                          style={{ width: `${impact.confidence * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {plan.repositoryImpact.length === 0 && (
                    <p className="py-6 text-xs leading-5 text-muted">
                      No file impact is supported by the current evidence.
                    </p>
                  )}
                </div>
              </section>

              <section
                style={{ order: moduleOrder(plan, "decisions") }}
                className="py-5 xl:col-span-3 xl:pl-5"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-paper">
                  <CircleIcon
                    size={17}
                    weight="duotone"
                    className="text-violet-light"
                  />
                  Open decisions
                  {plan.decisions.length > 0 && (
                    <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[9px] text-muted">
                      {plan.decisions.length}
                    </span>
                  )}
                </div>
                <div className="mt-4 space-y-5">
                  {plan.decisions.map((decision) => (
                    <DecisionOptions
                      key={decision.id}
                      workspaceId={workspace.id}
                      version={version ?? 0}
                      decision={decision}
                      disabled={adapting}
                    />
                  ))}
                  {plan.decisions.length === 0 && (
                    <p className="text-xs leading-5 text-muted">
                      No consequential decision is currently blocking this
                      objective.
                    </p>
                  )}
                </div>

                <div className="mt-6 border-t border-line pt-5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-paper">
                    <WarningIcon
                      size={16}
                      weight="duotone"
                      className="text-amber"
                    />
                    Risks
                    {plan.risks.length > 0 && (
                      <span className="rounded border border-line px-1.5 py-0.5 font-mono text-[9px] text-muted">
                        {plan.risks.length}
                      </span>
                    )}
                  </div>
                  <div className="mt-3 space-y-2">
                    {plan.risks.map((risk) => (
                      <details
                        key={risk.id}
                        className="group rounded-lg border border-line bg-surface px-3 py-2"
                      >
                        <summary className="cursor-pointer list-none text-xs font-medium leading-5 text-paper">
                          <span
                            className={cn(
                              "mr-2 inline-block size-1.5 rounded-full",
                              risk.severity === "critical" && "bg-danger",
                              risk.severity === "high" && "bg-amber",
                              risk.severity === "medium" && "bg-violet-light",
                              risk.severity === "low" && "bg-muted",
                            )}
                          />
                          {risk.title}
                        </summary>
                        <p className="mt-2 text-[11px] leading-4 text-muted">
                          {risk.detail}
                        </p>
                        <p className="mt-2 text-[11px] leading-4 text-muted-light">
                          Mitigation: {risk.mitigation}
                        </p>
                      </details>
                    ))}
                  </div>
                </div>
              </section>
            </div>
          </section>

          <CodexPanel
            workspaceId={workspace.id}
            workspaceReady={workspace.status === "active"}
            repositoryFullName={repository.fullName}
            incident={workspace.incident}
            runs={runs}
          />
          <section className="mx-auto max-w-[1000px] px-4 py-3 sm:px-6">
            <AdaptWorkspaceForm
              workspaceId={workspace.id}
              disabled={adapting}
            />
          </section>
        </>
      )}
    </main>
  );
}
