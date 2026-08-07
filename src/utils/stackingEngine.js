/**
 * AstroStack Stacking Engine
 * Performs high-performance pixel operations across image frames.
 */

export const STACK_MODES = {
  MAX: 'max',               // Star trails, light trails, fireworks (Lighten)
  MEAN: 'mean',             // Noise reduction, smooth silky water/sky (Average)
  MEDIAN: 'median',         // Moving object removal (planes, birds, people)
  MIN: 'min',               // Dark trails, solar eclipse, shadow stacking
  COMET: 'comet',           // Fading meteor/comet trail effect
  STAR_LIGHTEN: 'star_plus' // Enhanced star trail stacking with threshold boost
};

export const COLOR_TINTS = {
  NONE: 'none',
  DEEP_SPACE: 'deep_space',  // Cool astro blue & magenta
  GOLDEN_NIGHT: 'golden',    // Warm gold/amber star trails
  AURORA_NEON: 'aurora',      // Vibrant green & cyan aurora
  CYBERPUNK: 'cyberpunk',    // Neon magenta & cyan
  MONOCHROME: 'monochrome'   // B&W crisp high contrast
};

/**
 * Execute pixel stacking on an array of Frame objects.
 * @param {Array<{imageData: ImageData, xOffset: number, yOffset: number, enabled: boolean}>} frames 
 * @param {string} mode - STACK_MODES value
 * @param {object} options - { cometFade: number }
 * @returns {ImageData} Combined raw stacked ImageData
 */
export function stackFrames(frames, mode = STACK_MODES.MAX, options = {}) {
  const activeFrames = frames.filter(f => f.enabled && f.imageData);
  if (activeFrames.length === 0) return null;

  const width = activeFrames[0].imageData.width;
  const height = activeFrames[0].imageData.height;
  const totalPixels = width * height;
  const byteCount = totalPixels * 4;

  const resultData = new Uint8ClampedArray(byteCount);

  if (mode === STACK_MODES.MAX || mode === STACK_MODES.STAR_LIGHTEN) {
    // Initialize with first frame
    const firstData = activeFrames[0].imageData.data;
    for (let i = 0; i < byteCount; i += 4) {
      resultData[i] = firstData[i];
      resultData[i + 1] = firstData[i + 1];
      resultData[i + 2] = firstData[i + 2];
      resultData[i + 3] = 255;
    }

    const isStarPlus = mode === STACK_MODES.STAR_LIGHTEN;

    // Iterate through remaining frames
    for (let f = 1; f < activeFrames.length; f++) {
      const frameData = activeFrames[f].imageData.data;
      for (let i = 0; i < byteCount; i += 4) {
        let r = frameData[i];
        let g = frameData[i + 1];
        let b = frameData[i + 2];

        if (isStarPlus) {
          // Slight enhancement for star pixels
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          if (lum > 80) {
            const boost = 1.08;
            r = Math.min(255, r * boost);
            g = Math.min(255, g * boost);
            b = Math.min(255, b * boost);
          }
        }

        if (r > resultData[i]) resultData[i] = r;
        if (g > resultData[i + 1]) resultData[i + 1] = g;
        if (b > resultData[i + 2]) resultData[i + 2] = b;
      }
    }
  } else if (mode === STACK_MODES.MEAN) {
    // Mean / Average Stacking using Float32 accumulators
    const accR = new Float32Array(totalPixels);
    const accG = new Float32Array(totalPixels);
    const accB = new Float32Array(totalPixels);

    const count = activeFrames.length;

    for (let f = 0; f < count; f++) {
      const frameData = activeFrames[f].imageData.data;
      for (let p = 0, i = 0; i < byteCount; i += 4, p++) {
        accR[p] += frameData[i];
        accG[p] += frameData[i + 1];
        accB[p] += frameData[i + 2];
      }
    }

    for (let p = 0, i = 0; i < byteCount; i += 4, p++) {
      resultData[i] = Math.round(accR[p] / count);
      resultData[i + 1] = Math.round(accG[p] / count);
      resultData[i + 2] = Math.round(accB[p] / count);
      resultData[i + 3] = 255;
    }
  } else if (mode === STACK_MODES.MIN) {
    // Minimum / Darken Stacking
    const firstData = activeFrames[0].imageData.data;
    for (let i = 0; i < byteCount; i += 4) {
      resultData[i] = firstData[i];
      resultData[i + 1] = firstData[i + 1];
      resultData[i + 2] = firstData[i + 2];
      resultData[i + 3] = 255;
    }

    for (let f = 1; f < activeFrames.length; f++) {
      const frameData = activeFrames[f].imageData.data;
      for (let i = 0; i < byteCount; i += 4) {
        if (frameData[i] < resultData[i]) resultData[i] = frameData[i];
        if (frameData[i + 1] < resultData[i + 1]) resultData[i + 1] = frameData[i + 1];
        if (frameData[i + 2] < resultData[i + 2]) resultData[i + 2] = frameData[i + 2];
      }
    }
  } else if (mode === STACK_MODES.MEDIAN) {
    // Median Stacking
    const count = activeFrames.length;
    const midIdx = Math.floor(count / 2);
    const rVals = new Uint8Array(count);
    const gVals = new Uint8Array(count);
    const bVals = new Uint8Array(count);

    for (let i = 0; i < byteCount; i += 4) {
      for (let f = 0; f < count; f++) {
        const frameData = activeFrames[f].imageData.data;
        rVals[f] = frameData[i];
        gVals[f] = frameData[i + 1];
        bVals[f] = frameData[i + 2];
      }
      rVals.sort();
      gVals.sort();
      bVals.sort();

      resultData[i] = rVals[midIdx];
      resultData[i + 1] = gVals[midIdx];
      resultData[i + 2] = bVals[midIdx];
      resultData[i + 3] = 255;
    }
  } else if (mode === STACK_MODES.COMET) {
    // Comet / Exponential Fading Star Trails
    const fadeDecay = options.cometFade || 0.85;
    const count = activeFrames.length;

    // Start with last frame as base or empty
    for (let f = 0; f < count; f++) {
      const frameData = activeFrames[f].imageData.data;
      // Exponential weight based on age (newer frame = index closer to count-1)
      const age = count - 1 - f;
      const weight = Math.pow(fadeDecay, age);

      for (let i = 0; i < byteCount; i += 4) {
        const r = Math.round(frameData[i] * weight);
        const g = Math.round(frameData[i + 1] * weight);
        const b = Math.round(frameData[i + 2] * weight);

        if (r > resultData[i]) resultData[i] = r;
        if (g > resultData[i + 1]) resultData[i + 1] = g;
        if (b > resultData[i + 2]) resultData[i + 2] = b;
      }
    }
    for (let i = 3; i < byteCount; i += 4) resultData[i] = 255;
  }

  return new ImageData(resultData, width, height);
}

/**
 * Apply color, exposure, gamma, and filter adjustments to an ImageData object.
 * @param {ImageData} inputImageData 
 * @param {object} params - { brightness, contrast, saturation, gamma, exposure, tint, sharpen }
 * @returns {ImageData} Adjusted ImageData
 */
export function applyAdjustments(inputImageData, params = {}) {
  if (!inputImageData) return null;

  const {
    brightness = 0,    // -100 to 100
    contrast = 0,      // -100 to 100
    saturation = 0,    // -100 to 100
    gamma = 1.0,       // 0.2 to 3.0
    exposure = 0,      // -2.0 to 2.0
    tint = COLOR_TINTS.NONE,
    sharpen = 0        // 0 to 100
  } = params;

  const width = inputImageData.width;
  const height = inputImageData.height;
  const src = inputImageData.data;
  const output = new ImageData(width, height);
  const dst = output.data;

  // Pre-calculate lookup tables (LUT) for speed
  const lutR = new Uint8Array(256);
  const lutG = new Uint8Array(256);
  const lutB = new Uint8Array(256);

  // Contrast factor: [-100, 100] -> scale [0, 3]
  const cFactor = (255 + contrast * 2.55) / (255 - contrast * 2.55);
  const expMult = Math.pow(2, exposure);
  const invGamma = 1.0 / gamma;

  for (let i = 0; i < 256; i++) {
    // 1. Exposure
    let val = i * expMult;

    // 2. Brightness
    val += brightness * 2.55;

    // 3. Contrast around 128
    val = cFactor * (val - 128) + 128;

    // 4. Gamma correction
    val = 255 * Math.pow(Math.max(0, val) / 255, invGamma);

    // Clamp
    const clamped = Math.min(255, Math.max(0, Math.round(val)));
    lutR[i] = clamped;
    lutG[i] = clamped;
    lutB[i] = clamped;
  }

  // Saturation factor
  const satFactor = (saturation + 100) / 100;

  for (let i = 0; i < src.length; i += 4) {
    let r = lutR[src[i]];
    let g = lutG[src[i + 1]];
    let b = lutB[src[i + 2]];

    // Apply Saturation adjustments if non-zero
    if (saturation !== 0) {
      const gray = 0.299 * r + 0.587 * g + 0.114 * b;
      r = Math.min(255, Math.max(0, gray + satFactor * (r - gray)));
      g = Math.min(255, Math.max(0, gray + satFactor * (g - gray)));
      b = Math.min(255, Math.max(0, gray + satFactor * (b - gray)));
    }

    // Apply Color Tints
    if (tint === COLOR_TINTS.DEEP_SPACE) {
      r = Math.min(255, r * 0.95 + 10);
      g = Math.min(255, g * 0.9 + 5);
      b = Math.min(255, b * 1.15 + 25);
    } else if (tint === COLOR_TINTS.GOLDEN_NIGHT) {
      r = Math.min(255, r * 1.15 + 20);
      g = Math.min(255, g * 1.05 + 10);
      b = Math.min(255, b * 0.85);
    } else if (tint === COLOR_TINTS.AURORA_NEON) {
      r = Math.min(255, r * 0.8 + 5);
      g = Math.min(255, g * 1.2 + 25);
      b = Math.min(255, b * 1.1 + 15);
    } else if (tint === COLOR_TINTS.CYBERPUNK) {
      r = Math.min(255, r * 1.2 + 20);
      g = Math.min(255, g * 0.85);
      b = Math.min(255, b * 1.25 + 30);
    } else if (tint === COLOR_TINTS.MONOCHROME) {
      const lum = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      r = lum;
      g = lum;
      b = lum;
    }

    dst[i] = r;
    dst[i + 1] = g;
    dst[i + 2] = b;
    dst[i + 3] = 255;
  }

  // Apply Sharpen filter if requested
  if (sharpen > 0) {
    applySharpenKernel(output, sharpen / 100);
  }

  return output;
}

/**
 * 3x3 Convolution Sharpening Kernel
 */
function applySharpenKernel(imageData, intensity = 0.5) {
  const width = imageData.width;
  const height = imageData.height;
  const src = new Uint8ClampedArray(imageData.data);
  const dst = imageData.data;

  // Kernel weights
  const kCenter = 1 + 4 * intensity;
  const kEdge = -1 * intensity;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;

      for (let c = 0; c < 3; c++) {
        const center = src[idx + c];
        const top = src[((y - 1) * width + x) * 4 + c];
        const bottom = src[((y + 1) * width + x) * 4 + c];
        const left = src[(y * width + (x - 1)) * 4 + c];
        const right = src[(y * width + (x + 1)) * 4 + c];

        const val = center * kCenter + (top + bottom + left + right) * kEdge;
        dst[idx + c] = Math.min(255, Math.max(0, val));
      }
    }
  }
}

/**
 * Compute RGB Histogram data from ImageData for visualization
 */
export function computeHistogram(imageData) {
  if (!imageData) return null;
  const data = imageData.data;
  const rHist = new Uint32Array(256);
  const gHist = new Uint32Array(256);
  const bHist = new Uint32Array(256);

  // Sample every 4th pixel for speed
  for (let i = 0; i < data.length; i += 16) {
    rHist[data[i]]++;
    gHist[data[i + 1]]++;
    bHist[data[i + 2]]++;
  }

  return { rHist, gHist, bHist };
}
