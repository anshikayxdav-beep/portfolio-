import {
  GitBranch,
  GitCommitHorizontal,
  GitMerge,
  GitPullRequest,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { useState } from 'react';
import {
  commitChange,
  countUnpushedCommits,
  createBranch,
  createInitialGitState,
  getActiveFeatureBranch,
  mergePullRequest,
  openPullRequest,
  pushToOrigin,
  switchBranch,
  type GitCommit,
  type GitGraphState,
} from '../utils/gitGraph';

const ROW_GAP = 46;
const TOP_PAD = 36;
const MAIN_X = 72;
const FEATURE_X = 168;

function getNodePos(commit: GitCommit) {
  return {
    x: commit.column === 0 ? MAIN_X : FEATURE_X,
    y: TOP_PAD + commit.row * ROW_GAP,
  };
}

export function GitWorkflowLab() {
  const [gitState, setGitState] = useState<GitGraphState>(() => createInitialGitState());

  const featureBranch = getActiveFeatureBranch(gitState);
  const unpushedCount = countUnpushedCommits(gitState);
  const branchNames = Object.keys(gitState.branches);

  const canCommit = gitState.commits.length < 10;
  const hasFeatureDiverged =
    featureBranch !== null && gitState.branches[featureBranch] !== gitState.branches.main;
  const canOpenPr = hasFeatureDiverged && (!gitState.pullRequest || gitState.pullRequest.status !== 'open');
  const canMerge = hasFeatureDiverged;

  const commitMap = new Map<string, GitCommit>(gitState.commits.map((c) => [c.id, c]));
  const svgHeight = Math.max(240, TOP_PAD * 2 + Math.max(gitState.commits.length - 1, 1) * ROW_GAP);

  return (
    <div className="overflow-hidden rounded-2xl border border-[#262B36] bg-[#0F1115] text-white">
      {/* Lab toolbar */}
      <div className="border-b border-[#262B36] bg-[#171A21] px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h3 className="font-display text-lg font-semibold tracking-tight text-white">
              Interactive Git &amp; GitHub Lab
            </h3>
            <p className="text-xs text-slate-400">
              Active branch:{' '}
              <span className="font-mono text-slate-200">{gitState.headBranch}</span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums text-slate-300">
                {gitState.commits.length} commits
              </span>
              <span aria-hidden="true"> · </span>
              <span className="font-mono tabular-nums text-slate-300">
                {unpushedCount === 0 ? 'origin synced' : `${unpushedCount} unpushed`}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGitState((s) => createBranch(s))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#323846] bg-[#202530] px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#4B5563] hover:bg-[#2A303E] whitespace-nowrap shrink-0"
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              {featureBranch ? 'Checkout Feature' : 'New Branch'}
            </button>

            <button
              type="button"
              disabled={!canCommit}
              onClick={() => setGitState((s) => commitChange(s))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
            >
              <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              Commit
            </button>

            <button
              type="button"
              disabled={!canOpenPr}
              onClick={() => setGitState((s) => openPullRequest(s))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#323846] bg-[#202530] px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#4B5563] hover:bg-[#2A303E] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <GitPullRequest className="h-3.5 w-3.5" aria-hidden="true" />
              Open PR
            </button>

            <button
              type="button"
              disabled={!canMerge}
              onClick={() => setGitState((s) => mergePullRequest(s))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#323846] bg-[#202530] px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#4B5563] hover:bg-[#2A303E] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <GitMerge className="h-3.5 w-3.5" aria-hidden="true" />
              Merge PR
            </button>

            <button
              type="button"
              disabled={unpushedCount === 0}
              onClick={() => setGitState((s) => pushToOrigin(s))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#323846] bg-[#202530] px-3 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-[#4B5563] hover:bg-[#2A303E] disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Push
            </button>

            <button
              type="button"
              aria-label="Reset Git graph"
              onClick={() => setGitState(createInitialGitState())}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#323846] text-slate-300 transition-colors hover:border-[#4B5563] hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive graph + history split */}
      <div className="grid lg:grid-cols-12">
        <div className="border-b border-[#262B36] p-4 sm:p-6 lg:col-span-7 lg:border-r lg:border-b-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span className="font-mono">Commit graph</span>
            <div className="flex items-center gap-2">
              {branchNames.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={gitState.headBranch === name}
                  onClick={() => setGitState((s) => switchBranch(s, name))}
                  className={`rounded px-2 py-1 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    gitState.headBranch === name
                      ? 'bg-[#2563EB]/25 text-[#93C5FD]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 600 ${svgHeight}`}
              className="h-auto w-full min-w-[460px]"
              role="img"
              aria-label="Interactive Git commit and branch history graph"
            >
              {/* Lane guides */}
              <line
                x1={MAIN_X}
                y1={TOP_PAD - 16}
                x2={MAIN_X}
                y2={svgHeight - TOP_PAD + 16}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
              <line
                x1={FEATURE_X}
                y1={TOP_PAD - 16}
                x2={FEATURE_X}
                y2={svgHeight - TOP_PAD + 16}
                stroke="rgba(96,165,250,0.08)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />

              {/* Parent-child edges */}
              {gitState.commits.map((commit) => {
                const to = getNodePos(commit);
                return commit.parents.map((parentId) => {
                  const parent = commitMap.get(parentId);
                  if (!parent) return null;
                  const from = getNodePos(parent);
                  const isCurve = from.x !== to.x;
                  const strokeColor =
                    commit.column === 1 || parent.column === 1 ? '#60A5FA' : '#94A3B8';
                  const d = isCurve
                    ? `M ${from.x} ${from.y} C ${from.x} ${(from.y + to.y) / 2}, ${to.x} ${(from.y + to.y) / 2}, ${to.x} ${to.y}`
                    : `M ${from.x} ${from.y} L ${to.x} ${to.y}`;
                  return (
                    <path
                      key={`${parentId}-${commit.id}`}
                      d={d}
                      fill="none"
                      stroke={strokeColor}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  );
                });
              })}

              {/* Commit nodes & inline labels */}
              {gitState.commits.map((commit) => {
                const pos = getNodePos(commit);
                const isMainHead = gitState.branches.main === commit.id;
                const isFeatureHead = featureBranch ? gitState.branches[featureBranch] === commit.id : false;
                const nodeFill =
                  commit.type === 'merge'
                    ? '#2563EB'
                    : commit.column === 1
                      ? '#60A5FA'
                      : '#E5E7EB';

                return (
                  <g key={commit.id} className="animate-node-pop">
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={commit.type === 'merge' ? 9.5 : 7.5}
                      fill="#0F1115"
                      stroke={nodeFill}
                      strokeWidth="3"
                    />
                    {!commit.pushed && (
                      <circle cx={pos.x} cy={pos.y} r="3" fill="#60A5FA" />
                    )}

                    <text
                      x="208"
                      y={pos.y + 4}
                      fill="#93C5FD"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {commit.shortHash}
                    </text>

                    <text
                      x="278"
                      y={pos.y + 4}
                      fill="#E5E7EB"
                      fontSize="12"
                      fontFamily="DM Sans, sans-serif"
                    >
                      {commit.message}
                    </text>

                    {(isMainHead || isFeatureHead) && (
                      <text
                        x={pos.x - 16}
                        y={pos.y + 4}
                        textAnchor="end"
                        fill={isFeatureHead && !isMainHead ? '#93C5FD' : '#CBD5E1'}
                        fontSize="10"
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {isMainHead ? 'main' : 'feat'}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Side status & history readout */}
        <div className="flex flex-col justify-between gap-6 p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div>
              <p className="font-mono text-[11px] text-slate-400">Latest action</p>
              <p
                role="status"
                aria-live="polite"
                className="mt-1.5 text-sm leading-relaxed text-slate-100"
              >
                {gitState.lastAction}
              </p>
            </div>

            {gitState.pullRequest && (
              <div className="border-t border-[#262B36] pt-4">
                <p className="font-mono text-[11px] text-slate-400">
                  Pull Request #{gitState.pullRequest.id}
                </p>
                <p className="mt-1 text-sm font-medium text-white">
                  {gitState.pullRequest.title}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  State:{' '}
                  <span className="text-slate-200">
                    {gitState.pullRequest.status === 'open'
                      ? 'Open — ready to merge into main'
                      : 'Merged into main'}
                  </span>
                </p>
              </div>
            )}

            <div className="border-t border-[#262B36] pt-4">
              <p className="font-mono text-[11px] text-slate-400">Remote sync</p>
              <p className="mt-1 text-sm text-slate-200">
                {unpushedCount === 0
                  ? 'All local commits are pushed to GitHub origin.'
                  : `${unpushedCount} local commit${unpushedCount === 1 ? '' : 's'} waiting to be pushed (blue center dot).`}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            Tip: Try New Branch → Commit → Open PR → Merge PR → Push to trace a complete
            collaborative repository workflow.
          </p>
        </div>
      </div>
    </div>
  );
}
