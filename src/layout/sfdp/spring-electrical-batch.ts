// SPDX-License-Identifier: EPL-2.0

/**
 * The two embeddings that find the forces on all nodes before they move any:
 * `quadtree=none` and `quadtree=fast`. The usual one moves each node at once.
 * @see lib/sfdpgen/spring_electrical.c
 */

import { fma } from '../../common/fma.js';
import { quadTreeGetRepulsiveForce } from './quadtree-force.js';
import { quadTreeNewFromPointList } from './quadtree.js';
import type { SpMatrix } from './sparse-matrix.js';
import {
  attractiveForce, beautifyLeaves, BH, type ForceCtx, moveNode, onedOptimizerNew,
  onedOptimizerTrain, repulsiveForceDirect, type SpringElectricalControl, startEmbedding, TOL,
  updateStep,
} from './spring-electrical.js';

/** Runs `add` on the accumulator of node `i`, starting from what `force` has for it. */
function addToForce(ctx: ForceCtx, force: number[], i: number, add: typeof attractiveForce): void {
  const { dim, f } = ctx;
  for (let k = 0; k < dim; k++) f[k] = force[i * dim + k]!;
  add(ctx, i);
  for (let k = 0; k < dim; k++) force[i * dim + k] = f[k]!;
}

/** Repeats a round of forces and moves until the step is small. */
function iterate(ctx: ForceCtx, ctrl: SpringElectricalControl, findForces: (force: number[]) => void): void {
  const { x, dim, n, f } = ctx;
  const force = new Array<number>(dim * n).fill(0);
  let { step } = ctrl;
  let Fnorm = 0;
  let iter = 0;
  do {
    iter++;
    const Fnorm0 = Fnorm;
    Fnorm = 0;
    findForces(force);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < dim; k++) f[k] = force[i * dim + k]!;
      Fnorm += moveNode(x, dim, i, f, step);
    }
    step = updateStep(ctrl.adaptiveCooling, step, Fnorm, Fnorm0);
  } while (step > TOL && iter < ctrl.maxiter);
  if (ctrl.beautifyLeaves) beautifyLeaves(dim, ctx.A, x);
}

/**
 * Every pair of nodes, without a quadtree. C also writes the name of this
 * function to stderr; that is left out.
 * @see lib/sfdpgen/spring_electrical.c:spring_electrical_embedding_slow
 */
export function springElectricalEmbeddingSlow(
  dim: number, A0: SpMatrix, ctrl: SpringElectricalControl, x: number[],
): void {
  const ctx = startEmbedding(dim, A0, ctrl, x);
  if (ctx === null) return;
  const { n, f } = ctx;
  iterate(ctx, ctrl, (force) => {
    force.fill(0);
    for (let i = 0; i < n; i++) addToForce(ctx, force, i, repulsiveForceDirect);
    for (let i = 0; i < n; i++) {
      // C sums the attraction by itself first.
      f.fill(0);
      attractiveForce(ctx, i);
      for (let k = 0; k < dim; k++) force[i * dim + k]! += f[k]!;
    }
  });
}

/** Barnes-Hut between cells. @see lib/sfdpgen/spring_electrical.c:spring_electrical_embedding_fast */
export function springElectricalEmbeddingFast(
  dim: number, A0: SpMatrix, ctrl: SpringElectricalControl, x: number[],
): void {
  const ctx = startEmbedding(dim, A0, ctrl, x);
  if (ctx === null) return;
  const { n, fp } = ctx;
  const optimizer = onedOptimizerNew(ctrl.maxQtreeLevel);
  iterate(ctx, ctrl, (force) => {
    ctrl.maxQtreeLevel = optimizer.i;
    const qt = quadTreeNewFromPointList(dim, n, optimizer.i, x);
    const counts = quadTreeGetRepulsiveForce(qt, force, { x, bh: BH, p: fp.p, KP: fp.KP });
    for (let i = 0; i < n; i++) addToForce(ctx, force, i, attractiveForce);
    onedOptimizerTrain(
      optimizer, fma(3.3, counts.cells, fma(0.85, counts.nodeNode, counts.cellCell)));
  });
}
