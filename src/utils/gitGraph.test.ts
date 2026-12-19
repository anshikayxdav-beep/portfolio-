import test from 'node:test';
import assert from 'node:assert/strict';
import {
  commitChange,
  countUnpushedCommits,
  createBranch,
  createInitialGitState,
  getActiveFeatureBranch,
  mergePullRequest,
  openPullRequest,
  pushToOrigin,
} from './gitGraph';

test('initial Git state starts synced on main with 3 commits', () => {
  const state = createInitialGitState();
  assert.equal(state.headBranch, 'main');
  assert.equal(state.commits.length, 3);
  assert.equal(countUnpushedCommits(state), 0);
  assert.equal(getActiveFeatureBranch(state), null);
});

test('full feature branch -> commit -> PR -> merge -> push lifecycle works', () => {
  let state = createInitialGitState();

  state = createBranch(state);
  const feature = getActiveFeatureBranch(state);
  assert.ok(feature && feature.startsWith('feature/'));
  assert.equal(state.headBranch, feature);

  state = commitChange(state, 'feat: test robotic arm branch');
  assert.equal(state.commits.length, 4);
  assert.equal(countUnpushedCommits(state), 1);

  state = openPullRequest(state);
  assert.equal(state.pullRequest?.status, 'open');

  state = mergePullRequest(state);
  assert.equal(state.headBranch, 'main');
  assert.equal(state.commits.length, 5);
  assert.equal(state.commits[4].type, 'merge');
  assert.equal(state.commits[4].parents.length, 2);
  assert.equal(state.pullRequest?.status, 'merged');
  assert.equal(countUnpushedCommits(state), 2);

  state = pushToOrigin(state);
  assert.equal(countUnpushedCommits(state), 0);
});

test('guards against opening a PR or merging when feature branch has no new commits', () => {
  let state = createInitialGitState();
  state = openPullRequest(state);
  assert.equal(state.pullRequest, null);

  state = createBranch(state);
  state = openPullRequest(state);
  assert.equal(state.pullRequest, null);

  state = mergePullRequest(state);
  assert.equal(state.commits.length, 3);
});
