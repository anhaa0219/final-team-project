/**
 * Keeps a touch on the control that started it. Capture can fail (the pointer was already
 * released, or the browser refuses): the control must still work, so the error is only logged.
 */
export function capturePointer(element: Element, pointerId: number): void {
  try {
    element.setPointerCapture(pointerId);
  } catch (error) {
    console.error('setPointerCapture failed', error);
  }
}
