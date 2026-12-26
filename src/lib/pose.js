// On-device pose estimation for the AI Posture Scan and Posture Guard.
//
// Uses MediaPipe Pose (BlazePose GHUM, Apache-2.0), bundled under
// /vendor/pose so it runs offline and no photo or video frame ever leaves
// the device. The engine is only downloaded the first time a scan opens.
//
// Landmarks are returned in pixels (x right, y down) so angles are correct
// whatever the image's aspect ratio.

const BASE = './vendor/pose/';

export const LM = {
  nose: 0, leftEye: 2, rightEye: 5, leftEar: 7, rightEar: 8,
  leftShoulder: 11, rightShoulder: 12, leftElbow: 13, rightElbow: 14,
  leftWrist: 15, rightWrist: 16, leftHip: 23, rightHip: 24,
  leftKnee: 25, rightKnee: 26, leftAnkle: 27, rightAnkle: 28,
  leftHeel: 29, rightHeel: 30, leftFoot: 31, rightFoot: 32,
};

// Bones drawn on the skeleton overlay.
export const BONES = [
  [11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24],
  [23, 25], [25, 27], [24, 26], [26, 28], [27, 29], [29, 31], [27, 31], [28, 30], [30, 32], [28, 32],
  [7, 2], [2, 0], [0, 5], [5, 8],
];

// Is the on-device engine served alongside this copy of the app? (Previews
// that host only the page don't carry the 24 MB engine.)
let available = null;
export async function engineAvailable() {
  if (available != null) return available;
  if (typeof window !== 'undefined' && window.Pose) return (available = true);
  try {
    const r = await fetch(`${BASE}pose.js`, { method: 'HEAD', cache: 'no-store' });
    available = r.ok;
  } catch (e) { available = false; }
  return available;
}

let scriptPromise = null;
function loadEngineScript() {
  if (typeof window !== 'undefined' && window.Pose) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = `${BASE}pose.js`;
      s.async = true;
      s.crossOrigin = 'anonymous';
      s.onload = () => (window.Pose ? resolve() : reject(new Error('Posture engine failed to start')));
      s.onerror = () => { scriptPromise = null; reject(new Error('Could not load the posture engine. Check your connection and try again.')); };
      document.head.appendChild(s);
    });
  }
  return scriptPromise;
}

let engine = null; // one shared instance
let current = { complexity: -1, smooth: null };

// Returns { detect(image) → Promise<result|null>, reset() }.
// complexity 0 = lite (live monitoring), 1 = full (photo analysis).
export async function getPose({ complexity = 1, smooth = false } = {}) {
  await loadEngineScript();
  if (!engine) {
    const pose = new window.Pose({ locateFile: (f) => `${BASE}${f}` });
    let waiting = null;
    pose.onResults((r) => {
      if (!waiting) return;
      const done = waiting;
      waiting = null;
      done(r);
    });
    engine = {
      pose,
      busy: false,
      async detect(image) {
        if (this.busy) return null;
        this.busy = true;
        try {
          const got = new Promise((res) => { waiting = res; });
          await pose.send({ image });
          const r = await Promise.race([got, new Promise((res) => setTimeout(() => res(null), 8000))]);
          return r ? toPixels(r, image) : null;
        } finally {
          this.busy = false;
        }
      },
      reset() { try { pose.reset(); } catch (e) { /* not initialised yet */ } },
    };
  }
  if (current.complexity !== complexity || current.smooth !== smooth) {
    engine.pose.setOptions({
      modelComplexity: complexity,
      smoothLandmarks: smooth,
      enableSegmentation: false,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
      selfieMode: false,
    });
    current = { complexity, smooth };
    await engine.pose.initialize();
  }
  return engine;
}

function sizeOf(image) {
  const w = image.videoWidth || image.naturalWidth || image.width;
  const h = image.videoHeight || image.naturalHeight || image.height;
  return { w, h };
}

function toPixels(r, image) {
  const { w, h } = sizeOf(image);
  if (!r.poseLandmarks || !r.poseLandmarks.length) return { found: false, w, h, points: [] };
  const points = r.poseLandmarks.map((p) => ({ x: p.x * w, y: p.y * h, z: p.z * w, v: p.visibility == null ? 1 : p.visibility }));
  return { found: true, w, h, points, world: r.poseWorldLandmarks || null };
}

// Draw an image (or video frame) to a canvas, optionally capped in size.
export function frameToCanvas(source, maxSide = 1280, mirror = false) {
  const { w, h } = sizeOf(source);
  const k = Math.min(1, maxSide / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const g = c.getContext('2d');
  if (mirror) { g.translate(c.width, 0); g.scale(-1, 1); }
  g.drawImage(source, 0, 0, c.width, c.height);
  return c;
}

// A small JPEG for history and the report (kept on the device only).
export function thumbnail(canvas, maxSide = 360, quality = 0.7) {
  const k = Math.min(1, maxSide / Math.max(canvas.width, canvas.height));
  const c = document.createElement('canvas');
  c.width = Math.round(canvas.width * k);
  c.height = Math.round(canvas.height * k);
  c.getContext('2d').drawImage(canvas, 0, 0, c.width, c.height);
  return { url: c.toDataURL('image/jpeg', quality), w: c.width, h: c.height, scale: k };
}

export function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('That file could not be opened as a photo.')); };
    img.src = url;
  });
}

export const cameraSupported = () => typeof navigator !== 'undefined' && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

export async function openCamera(facing = 'user') {
  if (!cameraSupported()) throw new Error('This browser cannot open the camera. You can upload a photo instead.');
  try {
    return await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
  } catch (e) {
    if (e && e.name === 'NotAllowedError') throw new Error('The camera isn\u2019t allowed here yet. If you were just asked, allow it and try again; otherwise upload a photo instead.');
    if (e && e.name === 'NotFoundError') throw new Error('No camera was found. You can upload a photo instead.');
    throw new Error('The camera could not start. You can upload a photo instead.');
  }
}

export const stopStream = (stream) => { if (stream) stream.getTracks().forEach((t) => t.stop()); };
