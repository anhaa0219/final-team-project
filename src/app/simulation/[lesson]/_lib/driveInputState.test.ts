import { describe, expect, it } from 'vitest';
import { createDriveInputState } from './driveInputState';
import type { DriveInput } from './vehicle';

const NO_INPUT: DriveInput = { steer: 0, throttle: 0, brake: 0, handbrake: false };

describe('drive input state', () => {
  it('combines steering and held pedals from separate touch controls', () => {
    const input = createDriveInputState();
    input.setTouchSteer(-1);
    input.setTouchThrottle(true);

    expect(input.read(1)).toMatchObject({ steer: -1, throttle: 1, brake: 0 });

    input.setTouchBrake(true);
    expect(input.read(1)).toMatchObject({ throttle: 0, brake: 1 });
    input.setTouchBrake(false);
    input.setTouchThrottle(false);
    expect(input.read(1)).toMatchObject({ throttle: 0, brake: 0 });
  });

  it('releases touch accelerator and brake without a smoothing tail', () => {
    const input = createDriveInputState();
    input.setTouchThrottle(true);
    input.setTouchBrake(true);
    input.read(0.05);

    input.setTouchThrottle(false);
    input.setTouchBrake(false);

    expect(input.read(0.016)).toMatchObject({ throttle: 0, brake: 0 });
  });

  it('preserves keyboard and gamepad pedals when matching touch is released', () => {
    const keyboardInput = createDriveInputState();
    keyboardInput.keyDown('KeyW', false);
    keyboardInput.setTouchThrottle(true);
    keyboardInput.read(0.05);
    keyboardInput.setTouchThrottle(false);
    expect(keyboardInput.read(0.016).throttle).toBe(1);

    const combinedInput = createDriveInputState();
    combinedInput.keyDown('KeyW', false);
    combinedInput.setTouchBrake(true);
    combinedInput.read(0.05);
    combinedInput.setTouchBrake(false);
    expect(combinedInput.read(0.016).throttle).toBe(1);

    const gamepadInput = createDriveInputState();
    const gamepad: DriveInput = { throttle: 0, brake: 1, steer: 0, handbrake: false };
    gamepadInput.setTouchBrake(true);
    gamepadInput.read(0.05, gamepad);
    gamepadInput.setTouchBrake(false);
    expect(gamepadInput.read(0.016, gamepad).brake).toBe(1);
  });

  it('keeps keyboard and gamepad input available alongside touch', () => {
    const input = createDriveInputState();
    input.keyDown('ArrowLeft', false);
    input.setTouchThrottle(true);

    expect(input.read(1, { steer: 0.5, throttle: 0.4, brake: 0, handbrake: true })).toEqual({
      steer: -0.5,
      throttle: 1,
      brake: 0,
      handbrake: true,
    });
  });

  it('keeps a gamepad-only handbrake press', () => {
    const input = createDriveInputState();

    expect(input.read(1, { steer: 0, throttle: 0, brake: 0, handbrake: true }).handbrake).toBe(
      true,
    );
  });

  it('fully clears held, queued, and smoothed input after interruption', () => {
    const input = createDriveInputState();
    input.keyDown('KeyR', false);
    input.keyDown('KeyQ', false);
    input.keyDown('KeyW', false);
    input.setTouchSteer(1);
    input.setTouchBrake(true);
    input.reset();

    expect(input.read(1)).toEqual(NO_INPUT);
    expect(input.consumeReverseToggle()).toBe(false);
    expect(input.consumeCabinKeys()).toEqual([]);
  });
});
