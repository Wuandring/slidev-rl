import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ALPHA,
  DEFAULT_GAMMA,
  DEFAULT_SEED,
  EVAL_SEED,
  GOAL,
  GridLearner,
  MAX_STEPS,
  OPTIMAL_REWARD,
  OPTIMAL_STEPS,
  SMALL,
  START,
  TRAP,
  WALLS,
  computeQUpdate,
  createNearGoalCheckpoint,
  runExplorationBenchmark,
  transition,
} from '../lib/rl-engine';
import {
  CROSS_EPISODES,
  DIRECT_EVALUATION_VALUES,
  computeTDSequence,
} from '../lib/cross-map';
import {
  APPROX_MAPS,
  DEFAULT_APPROX_WEIGHTS,
  computeApproxWalkthroughExample,
  evaluateApproxActions,
} from '../lib/approx-q';

describe('Two-Goal 5x5 Gridworld Engine', () => {
  it('retains state and costs -1 on boundary and wall collisions', () => {
    expect(transition(START, 3)).toEqual({ next: START, reward: -1, terminal: false }); // left boundary at (2,0)
    expect(transition(START, 1)).toEqual({ next: START, reward: -1, terminal: false }); // wall at 11=(2,1)
    expect(transition(0, 0)).toEqual({ next: 0, reward: -1, terminal: false }); // top boundary
  });

  it('terminates with exact rewards on GOAL (+20), SMALL (+6), and TRAP (-20)', () => {
    expect(transition(3, 1)).toEqual({ next: GOAL, reward: 20, terminal: true });
    expect(transition(8, 1)).toEqual({ next: TRAP, reward: -20, terminal: true });
    expect(transition(22, 1)).toEqual({ next: SMALL, reward: 6, terminal: true });
    expect(transition(GOAL, 0)).toEqual({ next: GOAL, reward: 0, terminal: true });
  });

  it('computes non-terminal and terminal Q updates without bootstrapping terminal states', () => {
    const nonTerm = computeQUpdate(2, 4, 6, false, 0.5, 0.9);
    expect(nonTerm.target).toBeCloseTo(9.4, 9);
    expect(nonTerm.newQ).toBeCloseTo(5.7, 9);

    // Terminal Q-exercise toggle (Slide 14): y = r = 4 => Q = 2 + 0.5*(4-2) = 3.0
    const termQuiz = computeQUpdate(2, 4, 6, true, 0.5, 0.9);
    expect(termQuiz.target).toBeCloseTo(4, 9);
    expect(termQuiz.newQ).toBeCloseTo(3.0, 9);

    // Large successor Q must be ignored when terminal=true
    const termIgnore = computeQUpdate(2, 20, 999, true, DEFAULT_ALPHA, DEFAULT_GAMMA);
    expect(termIgnore.target).toBeCloseTo(20, 9);
    expect(termIgnore.newQ).toBeCloseTo(7.4, 9);
  });

  it('keeps evaluation completely immutable and leaves training RNG untouched', () => {
    const a = new GridLearner({ epsilon: 0.2, seed: DEFAULT_SEED });
    const b = new GridLearner({ epsilon: 0.2, seed: DEFAULT_SEED });
    a.trainEpisodes(150);
    b.trainEpisodes(150);

    const snapshot = JSON.stringify({
      q: a.q,
      visits: a.visits,
      history: a.history,
      state: a.state,
      last: a.last,
    });
    const evalRes = a.evaluate(EVAL_SEED);
    expect(evalRes.steps).toBeGreaterThan(0);
    expect(
      JSON.stringify({
        q: a.q,
        visits: a.visits,
        history: a.history,
        state: a.state,
        last: a.last,
      })
    ).toBe(snapshot);

    a.trainEpisodes(20);
    b.trainEpisodes(20);
    expect(a.q).toEqual(b.q);
    expect(a.history).toEqual(b.history);
  });

  it('reproduces deterministic Two-Goal 500-episode benchmark numbers', () => {
    const results = runExplorationBenchmark(500);
    const byId = Object.fromEntries(results.map((r) => [r.id, r]));

    // eps = 0 gets stuck in local optimum (+6)
    expect(byId['eps-0'].evalResult.smallReached).toBe(true);
    expect(byId['eps-0'].evalResult.goalReached).toBe(false);
    expect(byId['eps-0'].evalResult.total).toBe(2);
    expect(byId['eps-0'].evalResult.steps).toBe(5);
    expect(byId['eps-0'].meanLast50).toBeCloseTo(2.0, 2);
    expect(byId['eps-0'].totalRegret).toBe(6635);

    // eps = 0.2 discovers big goal (+20 -> total +15 in 6 optimal steps)
    expect(byId['eps-0.2'].evalResult.goalReached).toBe(true);
    expect(byId['eps-0.2'].evalResult.total).toBe(OPTIMAL_REWARD);
    expect(byId['eps-0.2'].evalResult.steps).toBe(OPTIMAL_STEPS);
    expect(byId['eps-0.2'].meanLast50).toBeCloseTo(12.14, 2);
    expect(byId['eps-0.2'].totalRegret).toBe(3520);

    // eps = 0.8 finds optimal policy at eval, but suffers heavy training regret
    expect(byId['eps-0.8'].evalResult.goalReached).toBe(true);
    expect(byId['eps-0.8'].evalResult.total).toBe(OPTIMAL_REWARD);
    expect(byId['eps-0.8'].meanLast50).toBeCloseTo(-13.66, 2);
    expect(byId['eps-0.8'].totalRegret).toBe(14806);

    // Exploration function f(u,n)=u+k/n finds optimal policy quickly and minimizes regret
    expect(byId['explore'].evalResult.goalReached).toBe(true);
    expect(byId['explore'].evalResult.total).toBe(OPTIMAL_REWARD);
    expect(byId['explore'].evalResult.steps).toBe(OPTIMAL_STEPS);
    expect(byId['explore'].meanLast50).toBeCloseTo(14.9, 2);
    expect(byId['explore'].totalRegret).toBe(1946);

    // Verify legal path steps for optimal evaluation
    const path = byId['eps-0.2'].evalResult.path;
    for (let i = 1; i < path.length; i++) {
      expect(WALLS.includes(path[i])).toBe(false);
      expect(path[i]).not.toBe(TRAP);
    }
  });

  it('distinguishes 100-step truncation from physical terminal and preserves bootstrap', () => {
    const learner = new GridLearner({ epsilon: 0, seed: DEFAULT_SEED });
    learner.state = START;
    learner.steps = MAX_STEPS - 1;
    learner.q[START] = [5, 0, 0, 0];
    // Force action 3 (left wall, stays at START) to test truncation bootstrap
    learner.chooseAction = () => ({ action: 3, explored: false });
    const rec = learner.step();
    expect(rec.done).toBe(true);
    expect(rec.terminal).toBe(false);
    expect(rec.truncated).toBe(true);
    expect(rec.target).toBeCloseTo(-1 + DEFAULT_GAMMA * 5, 9);
  });

  it('provides near-goal checkpoint that immediately triggers +20 terminal update', () => {
    const cp = createNearGoalCheckpoint();
    expect(cp.state).toBe(3);
    const rec = cp.step();
    expect(rec.next).toBe(GOAL);
    expect(rec.reward).toBe(20);
    expect(rec.terminal).toBe(true);
    expect(rec.target).toBe(20);
  });
});

describe('CS188 Cross Map & TD Walkthrough', () => {
  it('matches CS188 L10 model-based and direct evaluation numbers', () => {
    expect(CROSS_EPISODES).toHaveLength(4);
    const cReturns = CROSS_EPISODES.map((ep) => ep.returnsFrom.C);
    expect(cReturns).toEqual([9, 9, -11, 9]);
    const avgC = cReturns.reduce((a, b) => a! + b!, 0)! / 4;
    expect(avgC).toBe(DIRECT_EVALUATION_VALUES.C);
    expect(DIRECT_EVALUATION_VALUES.B).toBe(8);
    expect(DIRECT_EVALUATION_VALUES.E).toBe(-2);
  });

  it('matches CS188 L10 P29 TD sequence at alpha=0.5 and demonstrates step-3 propagation', () => {
    const seq = computeTDSequence(0.5, 1);
    expect(seq[0].values).toEqual({ A: 0, B: 0, C: 0, D: 8, E: 0 });
    expect(seq[1].target).toBe(-2);
    expect(seq[1].newV).toBe(-1);
    expect(seq[2].target).toBe(6);
    expect(seq[2].newV).toBe(3);
    // Step 3: B -> C again propagates D's value via V(C)=3 into V(B): y=-2+3=1 => V(B)=-1+0.5*(1 - -1)=0
    expect(seq[3].target).toBe(1);
    expect(seq[3].newV).toBe(0);
  });
});

describe('Approximate Q-Learning Engine', () => {
  it('computes exact simultaneous weight updates for Slide 26 walkthrough', () => {
    const ex = computeApproxWalkthroughExample();
    expect(ex.oldQ).toBeCloseTo(0, 9);
    expect(ex.target).toBe(-10);
    expect(ex.delta).toBe(-10);
    expect(ex.newW).toEqual([0, 2, -2.5]);
    expect(ex.newQ).toBeCloseTo(-5.0, 9);
  });

  it('generalizes to unseen Mini-Pacman maps and exposes dead-end limitation', () => {
    const map2 = APPROX_MAPS.find((m) => m.id === 'map2')!;
    const eval2 = evaluateApproxActions(map2, map2.agentStart, map2.foods, DEFAULT_APPROX_WEIGHTS);
    // Ghost is directly above agentStart (2,3) from (3,3), so moving Up (0) must have lowest Q
    const up = eval2.actions.find((a) => a.action === 0)!;
    expect(eval2.bestAction).not.toBe(0);
    expect(up.qValue).toBeLessThan(eval2.actions.find((a) => a.action === eval2.bestAction)!.qValue);

    // Dead-end demo: moving Up (1,2) vs Down (3,2) from (2,2) have identical food/ghost distances!
    const dead = APPROX_MAPS.find((m) => m.id === 'deadend')!;
    const evalDead = evaluateApproxActions(dead, dead.agentStart, dead.foods, DEFAULT_APPROX_WEIGHTS);
    const deadUp = evalDead.actions.find((a) => a.action === 0)!;
    const deadDown = evalDead.actions.find((a) => a.action === 2)!;
    expect(deadUp.features[1]).toBeCloseTo(deadDown.features[1], 6);
    expect(deadUp.features[2]).toBeCloseTo(deadDown.features[2], 6);
  });
});
