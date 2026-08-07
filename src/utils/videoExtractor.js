/**
 * AstroStack Video Frame Extractor
 * Extracts frames frame-by-frame from video files directly in the browser canvas.
 */

/**
 * Extract frames from video file
 * @param {File} file - Video file from file input
 * @param {object} options - { frameInterval: number, maxFrames: number, targetWidth: number, onProgress: function }
 * @returns {Promise<Array<Frame>>}
 */
export async function extractFramesFromVideo(file, options = {}) {
  const {
    sampleRate = 5,       // Extract 1 frame every N frames
    maxFrames = 100,      // Max frames limit
    maxDimension = 1280,  // Max width/height to keep processing smooth
    onProgress = () => {}
  } = options;

  return new Promise((resolve, reject) => {
    const videoUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.src = videoUrl;

    video.onloadedmetadata = async () => {
      try {
        const duration = video.duration;
        const origWidth = video.videoWidth || 1280;
        const origHeight = video.videoHeight || 720;

        // Calculate aspect ratio scale
        let width = origWidth;
        let height = origHeight;
        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        const thumbCanvas = document.createElement('canvas');
        thumbCanvas.width = 120;
        thumbCanvas.height = Math.round((120 * height) / width);
        const thumbCtx = thumbCanvas.getContext('2d');

        // Estimate total frames (assuming ~30fps default if unknown)
        const approxFps = 30;
        const totalDurationFrames = Math.floor(duration * approxFps);
        const step = Math.max(1, sampleRate);
        const totalToExtract = Math.min(maxFrames, Math.floor(totalDurationFrames / step));

        const extractedFrames = [];
        let frameCount = 0;
        let currentTime = 0;
        const timeStep = (duration / totalDurationFrames) * step;

        const seekAndCapture = () => {
          if (currentTime > duration || extractedFrames.length >= totalToExtract) {
            URL.revokeObjectURL(videoUrl);
            resolve(extractedFrames);
            return;
          }

          video.currentTime = currentTime;
        };

        video.onseeked = () => {
          // Draw video frame to canvas
          ctx.drawImage(video, 0, 0, width, height);
          const imageData = ctx.getImageData(0, 0, width, height);

          // Draw thumbnail
          thumbCtx.drawImage(video, 0, 0, thumbCanvas.width, thumbCanvas.height);
          const thumbnail = thumbCanvas.toDataURL('image/jpeg', 0.7);

          frameCount++;
          const frameObj = {
            id: `frame_vid_${Date.now()}_${frameCount}`,
            name: `Quadro #${frameCount} (${currentTime.toFixed(2)}s)`,
            timestamp: currentTime,
            width,
            height,
            imageData,
            thumbnail,
            enabled: true,
            xOffset: 0,
            yOffset: 0
          };

          extractedFrames.push(frameObj);

          onProgress({
            percent: Math.min(100, Math.round((extractedFrames.length / totalToExtract) * 100)),
            extracted: extractedFrames.length,
            totalEstimated: totalToExtract,
            currentFrame: frameObj
          });

          currentTime += timeStep;
          // Short delay to avoid browser lockup
          setTimeout(seekAndCapture, 20);
        };

        video.onerror = (e) => {
          URL.revokeObjectURL(videoUrl);
          reject(new Error('Erro ao carregar o arquivo de vídeo. Formato pode não ser suportado.'));
        };

        // Start extraction
        seekAndCapture();

      } catch (err) {
        URL.revokeObjectURL(videoUrl);
        reject(err);
      }
    };

    video.onerror = () => {
      URL.revokeObjectURL(videoUrl);
      reject(new Error('Falha ao abrir vídeo. Verifique se o formato é válido.'));
    };
  });
}

/**
 * Helper to convert File list of images (JPG, PNG) into Frame objects
 */
export async function loadImagesAsFrames(files, maxDimension = 1920, onProgress = () => {}) {
  const frames = [];
  const total = files.length;

  for (let i = 0; i < total; i++) {
    const file = files[i];
    const frame = await loadImageFile(file, i + 1, maxDimension);
    frames.push(frame);

    onProgress({
      percent: Math.round(((i + 1) / total) * 100),
      extracted: i + 1,
      totalEstimated: total,
      currentFrame: frame
    });
  }

  return frames;
}

function loadImageFile(file, index, maxDimension) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (evt) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, width, height);

        const imageData = ctx.getImageData(0, 0, width, height);

        // Thumbnail
        const thumbCanvas = document.createElement('canvas');
        thumbCanvas.width = 120;
        thumbCanvas.height = Math.round((120 * height) / width);
        const thumbCtx = thumbCanvas.getContext('2d');
        thumbCtx.drawImage(img, 0, 0, thumbCanvas.width, thumbCanvas.height);
        const thumbnail = thumbCanvas.toDataURL('image/jpeg', 0.7);

        resolve({
          id: `frame_img_${Date.now()}_${index}`,
          name: file.name || `Imagem #${index}`,
          timestamp: Date.now(),
          width,
          height,
          imageData,
          thumbnail,
          enabled: true,
          xOffset: 0,
          yOffset: 0
        });
      };

      img.onerror = () => reject(new Error(`Erro ao carregar imagem ${file.name}`));
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  });
}
