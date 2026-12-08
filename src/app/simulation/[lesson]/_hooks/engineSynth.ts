// Builds the audio graph for a 4-cylinder engine plus road noise (Web Audio, no sound files).

export const BASE_RPM = 1000;

function seeded(seed: number) {
  let value = seed;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

/**
 * Six engine cycles at BASE_RPM: every firing is a short thump (decaying low tone + a little
 * noise) with slightly different strength, like real cylinders. Played faster for higher rpm.
 */
function engineCycles(audio: AudioContext): AudioBuffer {
  const random = seeded(7);
  const firingsPerSecond = (BASE_RPM / 60) * 2;
  const pulse = Math.round(audio.sampleRate / firingsPerSecond);
  const buffer = audio.createBuffer(1, pulse * 24, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let firing = 0; firing < 24; firing++) {
    const strength = 0.75 + random() * 0.25;
    for (let i = 0; i < pulse; i++) {
      const t = i / audio.sampleRate;
      const envelope = Math.exp(-t / 0.009);
      const body = Math.sin(2 * Math.PI * 70 * t) + 0.35 * Math.sin(2 * Math.PI * 140 * t);
      data[firing * pulse + i] = envelope * strength * (body * 0.8 + (random() - 0.5) * 0.35);
    }
  }
  return buffer;
}

/** Low rumbling "brown" noise for tyres on asphalt. */
function roadNoise(audio: AudioContext): AudioBuffer {
  const random = seeded(3);
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
}

function loop(audio: AudioContext, buffer: AudioBuffer) {
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

export function createEngineSynth(audio: AudioContext) {
  const master = audio.createGain();
  master.gain.value = 0;
  const limiter = audio.createDynamicsCompressor();
  master.connect(limiter).connect(audio.destination);

  const engine = loop(audio, engineCycles(audio));
  const muffler = audio.createBiquadFilter(); // exhaust heard from inside the cabin = muffled
  muffler.type = 'lowpass';
  muffler.Q.value = 0.8;
  const engineGain = audio.createGain();
  engine.connect(muffler).connect(engineGain).connect(master);

  const road = loop(audio, roadNoise(audio));
  const roadFilter = audio.createBiquadFilter();
  roadFilter.type = 'lowpass';
  roadFilter.frequency.value = 380;
  const roadGain = audio.createGain();
  roadGain.gain.value = 0;
  road.connect(roadFilter).connect(roadGain).connect(master);

  engine.start();
  road.start();
  return { master, engine, muffler, engineGain, roadGain };
}
