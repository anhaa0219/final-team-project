'use client';
import { useEffect, type RefObject } from 'react';
import type { Session } from '../_lib/session';
import { speedKmh } from '../_lib/vehicle';
import { BASE_RPM, createEngineSynth } from './engineSynth';

/** Engine note follows rpm and throttle, tyre rumble follows speed. Press M to mute. */
export function useEngineSound(sessionRef: RefObject<Session>, isRunning: boolean) {
  useEffect(() => {
    if (!isRunning) return;
    const audio = new AudioContext();
    const synth = createEngineSynth(audio);

    let isMuted = false;
    const toggleMute = (event: KeyboardEvent) => {
      if (event.code === 'KeyM' && !event.repeat) isMuted = !isMuted;
    };
    window.addEventListener('keydown', toggleMute);

    let frame = 0;
    const update = () => {
      const { car, throttle } = sessionRef.current;
      const now = audio.currentTime;
      const rpm = Math.max(700, car.rpm);
      synth.engine.playbackRate.setTargetAtTime(rpm / BASE_RPM, now, 0.05);
      synth.muffler.frequency.setTargetAtTime(160 + rpm * 0.06 + throttle * 650, now, 0.08);
      synth.engineGain.gain.setTargetAtTime(0.55 + throttle * 0.45, now, 0.08);
      synth.roadGain.gain.setTargetAtTime(Math.min(0.6, speedKmh(car) / 110), now, 0.25);
      synth.master.gain.setTargetAtTime(isMuted ? 0 : 0.45, now, 0.1);
      frame = requestAnimationFrame(update);
    };
    update();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', toggleMute);
      audio.close().catch((error: unknown) => console.error('audio close failed', error));
    };
  }, [sessionRef, isRunning]);
}
