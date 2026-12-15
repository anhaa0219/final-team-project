// Keeps the free-drive city alive: cars lap their block for ever and walkers cross again later.
import type { Agent } from '../traffic/driver';
import { createWalker } from '../traffic/walkers';
import type { World } from '../traffic/world';

const WALKER_BACK_M = 60; // a walker turns back only while the player is this far away

/** Length of one lap: from the first junction to the same junction one lap later. */
function lapLength(agent: Agent, crossingsPerLap: number): number {
  const { crossings } = agent.path;
  const again = crossings[crossingsPerLap];
  return again ? again.startM - crossings[0].startM : Infinity;
}

/** Sees a zebra on both sides of the lap's end, so nobody is missed just before it. */
function repeatCrosswalks(agent: Agent, lap: number) {
  agent.crosswalks = agent.crosswalks.flatMap(({ index, along }) => {
    const first = along % lap;
    return [
      { index, along: first },
      { index, along: first + lap },
    ];
  });
}

export function loopTraffic(world: World, lapCrossings: Map<string, number>): () => void {
  const laps = world.agents.map((agent) => lapLength(agent, lapCrossings.get(agent.id) ?? 0));
  world.agents.forEach((agent, i) => {
    if (Number.isFinite(laps[i])) repeatCrosswalks(agent, laps[i]);
  });
  return () => {
    world.agents.forEach((agent, i) => {
      if (agent.along < laps[i]) return;
      agent.along -= laps[i]; // the same spot on the road, one lap earlier
      agent.halted = [];
    });
    world.walkers.forEach((walker, i) => {
      if (!walker.done) return;
      const { player } = world;
      if (Math.hypot(player.x - walker.x, player.z - walker.z) < WALKER_BACK_M) return;
      const fromSide = walker.def.fromSide === 'left' ? 'right' : 'left';
      const back = { ...walker.def, fromSide } as const;
      world.walkers[i] = createWalker(world.map, back, world.level.player.dir);
    });
  };
}
