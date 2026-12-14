'use client';
import { useMemo, type RefObject } from 'react';
import type { LevelCourse } from '../_lib/levelCourse';
import type { RoadMap } from '../_lib/map/buildMap';
import { lightPosts, walkerPosts } from '../_lib/map/props';
import type { Session } from '../_lib/session';
import { LightHead } from './LightHead';
import { PedestrianLight } from './PedestrianLight';

type JunctionLightsProps = {
  map: RoadMap;
  hasLight: boolean;
  arrow?: 'left' | 'right';
  sessionRef: RefObject<Session<LevelCourse>>;
};

/** Every traffic and pedestrian light of the level's signalled junctions. */
export function JunctionLights({ map, hasLight, arrow, sessionRef }: JunctionLightsProps) {
  const posts = useMemo(() => lightPosts(map, hasLight), [map, hasLight]);
  const walkers = useMemo(() => {
    const signalled = new Set(posts.map((post) => post.crossId));
    return walkerPosts(map).filter((post) => signalled.has(post.crossId));
  }, [map, posts]);
  return (
    <>
      {posts.map((post, i) => (
        <LightHead key={i} post={post} arrow={arrow} sessionRef={sessionRef} />
      ))}
      {walkers.map((post) => (
        <PedestrianLight
          key={`${post.crosswalkId}${post.walks}`}
          post={post}
          sessionRef={sessionRef}
        />
      ))}
    </>
  );
}
