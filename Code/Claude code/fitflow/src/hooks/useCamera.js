// Module-level stream so it persists across screen transitions
let sharedStream = null;

export async function acquireCamera() {
  if (sharedStream && sharedStream.active) return sharedStream;
  try {
    sharedStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
    });
    return sharedStream;
  } catch (err) {
    console.warn('Camera unavailable:', err.message);
    return null;
  }
}

export function releaseCamera() {
  if (sharedStream) {
    sharedStream.getTracks().forEach((t) => t.stop());
    sharedStream = null;
  }
}

export function getStream() {
  return sharedStream;
}
