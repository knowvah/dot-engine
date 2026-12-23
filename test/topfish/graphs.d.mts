// SPDX-License-Identifier: EPL-2.0
export interface TestGraph { positions: number[]; edges: number[] }
export function generator(seed: number): () => number;
export function tree(nodes: number, seed?: number): TestGraph;
export function grid(columns: number, rows: number, step?: number): TestGraph;
export function parts(count: number, length: number, seed?: number): TestGraph;
export function star(leaves: number, seed?: number): TestGraph;
export function ring(nodes: number): TestGraph;
export const DEGENERATE: Record<string, TestGraph>;
