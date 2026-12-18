'use client';
import { useEffect, useEffectEvent, type RefObject } from 'react';
import type { CameraView } from '../_lib/carLayout';
import { CAR_SOUNDS } from '../_lib/carSounds';
import type { Session } from '../_lib/session';
import { speedKmh } from '../_lib/vehicle';
import { useMyCar } from '@/lib/myCar';
import { createCarAudio } from './engineSynth';

// Safari 17+: 'playback' plays like a media app, through the silent switch. Not in TS yet.
type NavigatorWithAudioSession = Navigator & { audioSession?: { type: string } };

async function loadLoop(audio: AudioContext, url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return audio.decodeAudioData(await response.arrayBuffer());
}

/** The chosen car's engine, electric motor and tyres, heard from the current view. M mutes. */
export function useEngineSound(
  sessionRef: RefObject<Session>,
  isRunning: boolean,
  view: CameraView,
) {
  const model = useMyCar();
  const readDrive = useEffectEvent(() => {
    const { car, throttle, powertrain } = sessionRef.current;
    const { rpm, engineOn } = powertrain;
    return { rpm, engineOn, throttle, speedKmh: speedKmh(car), isInside: view === 'cockpit' };
  });

  useEffect(() => {
    if (!isRunning) return;
    const { audioSession } = navigator as NavigatorWithAudioSession;
    if (audioSession) audioSession.type = 'playback';
    const audio = new AudioContext();
    // A lock, a call or an app switch leaves iPhone sound suspended: wake it on return or a touch.
    const wake = () => {
      if (document.hidden || audio.state === 'running' || audio.state === 'closed') return;
      audio.resume().catch((error: unknown) => console.error('audio resume failed', error));
    };
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pointerdown', wake);
    const sound = CAR_SOUNDS[model];
    const carAudio = createCarAudio(audio, sound);
    const download = new AbortController();
    Promise.all([sound.low, sound.high].map(({ url }) => loadLoop(audio, url, download.signal)))
      .then(([low, high]) => {
        if (!download.signal.aborted) carAudio.startEngine(low, high);
      })
      .catch((error: unknown) => {
        if (!download.signal.aborted) console.error('engine sound failed to load', error);
      });

    let isMuted = false;
    const toggleMute = (event: KeyboardEvent) => {
      if (event.code === 'KeyM' && !event.repeat) isMuted = !isMuted;
    };
    window.addEventListener('keydown', toggleMute);

    let frame = 0;
    const update = () => {
      carAudio.update({ ...readDrive(), isMuted });
      frame = requestAnimationFrame(update);
    };
    update();

    return () => {
      cancelAnimationFrame(frame);
      download.abort();
      window.removeEventListener('keydown', toggleMute);
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('pointerdown', wake);
      audio.close().catch((error: unknown) => console.error('audio close failed', error));
    };
  }, [isRunning, model]);
}
