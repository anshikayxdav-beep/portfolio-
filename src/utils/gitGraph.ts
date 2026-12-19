export interface GitCommit {
  id: string;
  shortHash: string;
  message: string;
  branch: string;
  column: number; // 0 = main, 1 = feature branch
  row: number;
  parents: string[];
  type: 'commit' | 'merge' | 'init';
  pushed: boolean;
}

export interface GitPullRequest {
  id: number;
  sourceBranch: string;
  targetBranch: string;
  title: string;
  status: 'open' | 'merged';
}

export interface GitGraphState {
  commits: GitCommit[];
  branches: Record<string, string>; // branchName -> commitId
  headBranch: string;
  nextFeatureNumber: number;
  nextHashIndex: number;
  pullRequest: GitPullRequest | null;
  lastAction: string;
}

const HASH_SEQUENCE = [
  'a1f3c9b',
  'c8d204e',
  'f4b912a',
  '7e31d5c',
  '9a02f11',
  '3b6c4e8',
  'e519a02',
  '2d84f7b',
  '6c10e3d',
  'b94a21f',
  '4f72c8a',
  '8d15b6e',
  '1e90c3f',
  '5a28d4b',
  'd367f9a',
  '0c41e2b',
];

const FEATURE_MESSAGES = [
  'feat: add inverse kinematics solver',
  'feat: wire servo angle readouts',
  'style: refine drafting grid contrast',
  'fix: clamp unreachable target arc',
  'docs: update branch workflow notes',
  'refactor: extract motion timing math',
];

const MAIN_MESSAGES = [
  'docs: update project readme',
  'chore: organize repository folders',
  'feat: polish responsive navigation',
  'fix: adjust mobile card spacing',
];

function nextHash(index: number): string {
  return HASH_SEQUENCE[index % HASH_SEQUENCE.length];
}

export function createInitialGitState(): GitGraphState {
  const c1: GitCommit = {
    id: 'c1',
    shortHash: 'a1f3c9b',
    message: 'init: create portfolio repository',
    branch: 'main',
    column: 0,
    row: 0,
    parents: [],
    type: 'init',
    pushed: true,
  };
  const c2: GitCommit = {
    id: 'c2',
    shortHash: 'c8d204e',
    message: 'feat: add semantic HTML structure',
    branch: 'main',
    column: 0,
    row: 1,
    parents: ['c1'],
    type: 'commit',
    pushed: true,
  };
  const c3: GitCommit = {
    id: 'c3',
    shortHash: 'f4b912a',
    message: 'style: build responsive CSS layout',
    branch: 'main',
    column: 0,
    row: 2,
    parents: ['c2'],
    type: 'commit',
    pushed: true,
  };

  return {
    commits: [c1, c2, c3],
    branches: { main: 'c3' },
    headBranch: 'main',
    nextFeatureNumber: 1,
    nextHashIndex: 3,
    pullRequest: null,
    lastAction: 'Ready on main (synced with GitHub origin).',
  };
}

export function getActiveFeatureBranch(state: GitGraphState): string | null {
  const names = Object.keys(state.branches).filter((b) => b !== 'main');
  return names.length > 0 ? names[names.length - 1] : null;
}

export function createBranch(state: GitGraphState): GitGraphState {
  if (getActiveFeatureBranch(state)) {
    return {
      ...state,
      headBranch: getActiveFeatureBranch(state)!,
      lastAction: `Switched HEAD to ${getActiveFeatureBranch(state)}.`,
    };
  }
  const branchName = `feature/arm-${state.nextFeatureNumber}`;
  const mainHead = state.branches.main;
  return {
    ...state,
    branches: { ...state.branches, [branchName]: mainHead },
    headBranch: branchName,
    nextFeatureNumber: state.nextFeatureNumber + 1,
    pullRequest: null,
    lastAction: `Created and checked out branch ${branchName} from main.`,
  };
}

export function switchBranch(state: GitGraphState, branchName: string): GitGraphState {
  if (!state.branches[branchName]) {
    return state;
  }
  return {
    ...state,
    headBranch: branchName,
    lastAction: `Checked out branch ${branchName}.`,
  };
}

export function commitChange(state: GitGraphState, customMessage?: string): GitGraphState {
  if (state.commits.length >= 10) {
    return {
      ...state,
      lastAction: 'Graph preview full (10 commits). Merge or reset to continue.',
    };
  }
  const parentId = state.branches[state.headBranch];
  const isFeature = state.headBranch !== 'main';
  const id = `c${state.commits.length + 1}`;
  const msgPool = isFeature ? FEATURE_MESSAGES : MAIN_MESSAGES;
  const fallbackMessage = msgPool[state.nextHashIndex % msgPool.length];
  const message = (customMessage ?? '').trim() || fallbackMessage;

  const newCommit: GitCommit = {
    id,
    shortHash: nextHash(state.nextHashIndex),
    message,
    branch: state.headBranch,
    column: isFeature ? 1 : 0,
    row: state.commits.length,
    parents: [parentId],
    type: 'commit',
    pushed: false,
  };

  return {
    ...state,
    commits: [...state.commits, newCommit],
    branches: { ...state.branches, [state.headBranch]: id },
    nextHashIndex: state.nextHashIndex + 1,
    lastAction: `Committed ${newCommit.shortHash} on ${state.headBranch}.`,
  };
}

export function openPullRequest(state: GitGraphState): GitGraphState {
  const feature = getActiveFeatureBranch(state);
  if (!feature) {
    return {
      ...state,
      lastAction: 'Create a feature branch before opening a Pull Request.',
    };
  }
  const featureHead = state.branches[feature];
  const mainHead = state.branches.main;
  if (featureHead === mainHead) {
    return {
      ...state,
      lastAction: `Add at least one commit on ${feature} before opening a Pull Request.`,
    };
  }
  const pr: GitPullRequest = {
    id: state.nextFeatureNumber - 1,
    sourceBranch: feature,
    targetBranch: 'main',
    title: `Merge ${feature} into main`,
    status: 'open',
  };
  return {
    ...state,
    pullRequest: pr,
    lastAction: `Opened Pull Request #${pr.id}: ${feature} → main.`,
  };
}

export function mergePullRequest(state: GitGraphState): GitGraphState {
  const feature = getActiveFeatureBranch(state);
  if (!feature) {
    return {
      ...state,
      lastAction: 'No active feature branch to merge.',
    };
  }
  const featureHead = state.branches[feature];
  const mainHead = state.branches.main;
  if (featureHead === mainHead) {
    return {
      ...state,
      lastAction: `${feature} has no new commits to merge into main.`,
    };
  }

  const id = `c${state.commits.length + 1}`;
  const mergeCommit: GitCommit = {
    id,
    shortHash: nextHash(state.nextHashIndex),
    message: `merge: ${feature} into main`,
    branch: 'main',
    column: 0,
    row: state.commits.length,
    parents: [mainHead, featureHead],
    type: 'merge',
    pushed: false,
  };

  const remainingBranches: Record<string, string> = { main: id };

  return {
    ...state,
    commits: [...state.commits, mergeCommit],
    branches: remainingBranches,
    headBranch: 'main',
    nextHashIndex: state.nextHashIndex + 1,
    pullRequest: state.pullRequest ? { ...state.pullRequest, status: 'merged' } : null,
    lastAction: `Merged ${feature} into main via ${mergeCommit.shortHash}.`,
  };
}

export function pushToOrigin(state: GitGraphState): GitGraphState {
  const pendingCount = state.commits.filter((c) => !c.pushed).length;
  if (pendingCount === 0) {
    return {
      ...state,
      lastAction: 'Everything up-to-date with origin on GitHub.',
    };
  }
  return {
    ...state,
    commits: state.commits.map((c) => (c.pushed ? c : { ...c, pushed: true })),
    lastAction: `Pushed ${pendingCount} commit${pendingCount === 1 ? '' : 's'} to GitHub origin.`,
  };
}

export function countUnpushedCommits(state: GitGraphState): number {
  return state.commits.filter((c) => !c.pushed).length;
}
