// The car's audio graph (Web Audio): recorded engine loops, an electric motor and road noise.
import type { CarSound, EngineLoop } from '../_lib/carSounds';

const LOOP_START = 0.1; // the files carry a little extra at both ends for the mp3 codec's padding
const VOLUME = 0.6; // everything together, after the limiter so the balance stays the same
const WHINE_HZ_PER_KMH = 29.4; // torque ripple of a geared hybrid motor, ~1.2 kHz at 40 km/h

export type CarAudioInput = {
  rpm: number;
  engineOn: boolean;
  throttle: number;
  speedKmh: number;
  isInside: boolean;
  isMuted: boolean;
};

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

/** Low rumbling "brown" noise for tyres on asphalt. */
function roadNoise(audio: AudioContext): AudioBufferSourceNode {
  const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

/** The whine: one clear tone with a soft one below it and a faint one above. */
function electricMotor(audio: AudioContext): OscillatorNode {
  const strengths = new Float32Array([0, 0.3, 0, 1, 0, 0, 0.25]);
  const motor = audio.createOscillator();
  motor.setPeriodicWave(audio.createPeriodicWave(new Float32Array(7), strengths));
  return motor;
}

function lowpass(audio: AudioContext, hertz: number): BiquadFilterNode {
  const filter = audio.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = hertz;
  return filter;
}

function silentGain(audio: AudioContext): GainNode {
  const gain = audio.createGain();
  gain.gain.value = 0;
  return gain;
}

export function createCarAudio(audio: AudioContext, sound: CarSound) {
  const master = silentGain(audio);
  const volume = audio.createGain();
  volume.gain.value = VOLUME;
  master.connect(audio.createDynamicsCompressor()).connect(volume).connect(audio.destination);

  const muffler = lowpass(audio, 600); // exhaust heard from inside the cabin = muffled
  const engineGain = silentGain(audio);
  muffler.connect(engineGain).connect(master);
  const addLoop = (loop: EngineLoop) => {
    const source = audio.createBufferSource();
    source.loop = true;
    source.loopStart = LOOP_START;
    source.loopEnd = LOOP_START + loop.seconds;
    const gain = silentGain(audio);
    source.connect(gain).connect(muffler);
    return { source, gain, rpm: loop.rpm };
  };
  const low = addLoop(sound.low);
  const high = addLoop(sound.high);

  const motor = electricMotor(audio);
  const motorGain = silentGain(audio);
  motor.connect(motorGain).connect(master);
  motor.start();

  const road = roadNoise(audio);
  const roadGain = silentGain(audio);
  road.connect(lowpass(audio, 380)).connect(roadGain).connect(master);
  road.start();

  return {
    /** Starts the engine recordings once they are downloaded; until then the rest plays alone. */
    startEngine(lowBuffer: AudioBuffer, highBuffer: AudioBuffer) {
      low.source.buffer = lowBuffer;
      high.source.buffer = highBuffer;
      low.source.start(0, LOOP_START);
      high.source.start(0, LOOP_START);
    },
    update({ rpm, engineOn, throttle, speedKmh, isInside, isMuted }: CarAudioInput) {
      const ease = (param: AudioParam, value: number, seconds: number) =>
        param.setTargetAtTime(value, audio.currentTime, seconds);

      const blend = clamp01((rpm - low.rpm) / (high.rpm - low.rpm)) * (Math.PI / 2);
      ease(low.gain.gain, Math.cos(blend), 0.06);
      ease(high.gain.gain, Math.sin(blend), 0.06);
      for (const { source, rpm: recordedRpm } of [low, high]) {
        ease(source.playbackRate, Math.max(0.2, rpm / recordedRpm), 0.04);
      }
      ease(engineGain.gain, engineOn ? 0.5 + throttle * 0.5 : 0, 0.15);
      const open = isInside ? 450 + rpm * 0.08 + throttle * 700 : 1600 + throttle * 1800;
      ease(muffler.frequency, open * sound.brightness, 0.08);

      // Pulling hard it sings, coasting it hums (it is charging), and tyres drown it at speed.
      const load = throttle > 0.02 ? 0.4 + throttle * 0.6 : 0.5;
      const heard = clamp01(speedKmh / 5) * clamp01((110 - speedKmh) / 60);
      const isHybrid = sound.powertrain === 'hybrid';
      ease(motor.frequency, (speedKmh * WHINE_HZ_PER_KMH) / 3, 0.05);
      ease(motorGain.gain, isHybrid ? load * heard * 0.07 : 0, 0.1);

      ease(roadGain.gain, Math.min(0.6, speedKmh / 110), 0.25);
      ease(master.gain, isMuted ? 0 : 0.45, 0.1);
    },
  };
}
