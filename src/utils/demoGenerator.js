/**
 * AstroStack Demo Generator
 * Generates synthetic night sky frames with rotating stars to simulate a long exposure sequence.
 */

export function generateDemoStarTrails(frameCount = 25, width = 1000, height = 650) {
  const frames = [];

  // Generate fixed stars seed
  const numStars = 250;
  const stars = [];

  // Center of rotation (Polaris position e.g., upper middle)
  const polarisX = width * 0.45;
  const polarisY = height * 0.3;

  for (let i = 0; i < numStars; i++) {
    const angle = Math.random() * Math.PI * 2;
    // Radius from polaris
    const radius = 30 + Math.pow(Math.random(), 1.5) * (width * 0.7);
    const brightness = 150 + Math.floor(Math.random() * 105);
    const size = Math.random() < 0.15 ? 2.5 : Math.random() < 0.4 ? 1.8 : 1.0;
    // Star color tint (blue, white, warm orange)
    let color = [brightness, brightness, brightness];
    const type = Math.random();
    if (type < 0.25) {
      color = [Math.round(brightness * 0.8), Math.round(brightness * 0.9), brightness]; // Blue giant
    } else if (type < 0.45) {
      color = [brightness, Math.round(brightness * 0.85), Math.round(brightness * 0.6)]; // Warm orange
    }

    stars.push({ angle, radius, size, color });
  }

  // Pre-generate foreground silhouette (mountain/trees)
  const fgCanvas = document.createElement('canvas');
  fgCanvas.width = width;
  fgCanvas.height = height;
  const fgCtx = fgCanvas.getContext('2d');
  
  // Draw silhouette
  fgCtx.fillStyle = '#05070c';
  fgCtx.beginPath();
  fgCtx.moveTo(0, height);
  fgCtx.lineTo(0, height * 0.75);
  // Mountains
  fgCtx.lineTo(width * 0.25, height * 0.65);
  fgCtx.lineTo(width * 0.5, height * 0.78);
  fgCtx.lineTo(width * 0.75, height * 0.60);
  fgCtx.lineTo(width, height * 0.72);
  fgCtx.lineTo(width, height);
  fgCtx.closePath();
  fgCtx.fill();

  // Subtle ambient mountain glow
  const grad = fgCtx.createLinearGradient(0, height * 0.6, 0, height);
  grad.addColorStop(0, 'rgba(0, 242, 254, 0.05)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.8)');
  fgCtx.fillStyle = grad;
  fgCtx.fillRect(0, height * 0.6, width, height * 0.4);

  const thumbCanvas = document.createElement('canvas');
  thumbCanvas.width = 120;
  thumbCanvas.height = Math.round((120 * height) / width);
  const thumbCtx = thumbCanvas.getContext('2d');

  const rotationStep = (Math.PI / 180) * 0.75; // 0.75 deg per frame

  for (let f = 0; f < frameCount; f++) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    // Background sky gradient (dark midnight blue)
    const skyGrad = ctx.createRadialGradient(polarisX, polarisY, 10, polarisX, polarisY, width);
    skyGrad.addColorStop(0, '#0c101d');
    skyGrad.addColorStop(0.5, '#070912');
    skyGrad.addColorStop(1, '#030408');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Draw stars at current angle offset
    const currentRotation = f * rotationStep;

    stars.forEach(star => {
      const a = star.angle + currentRotation;
      const x = polarisX + Math.cos(a) * star.radius;
      const y = polarisY + Math.sin(a) * star.radius;

      if (x >= 0 && x < width && y >= 0 && y < height * 0.8) {
        ctx.fillStyle = `rgb(${star.color[0]}, ${star.color[1]}, ${star.color[2]})`;
        ctx.beginPath();
        ctx.arc(x, y, star.size, 0, Math.PI * 2);
        ctx.fill();

        // Subtle glow for bright stars
        if (star.size > 2) {
          ctx.fillStyle = `rgba(${star.color[0]}, ${star.color[1]}, ${star.color[2]}, 0.25)`;
          ctx.beginPath();
          ctx.arc(x, y, star.size * 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });

    // Draw Polaris (static north star)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(polarisX, polarisY, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Draw foreground silhouette
    ctx.drawImage(fgCanvas, 0, 0);

    const imageData = ctx.getImageData(0, 0, width, height);

    // Draw thumbnail
    thumbCtx.drawImage(canvas, 0, 0, thumbCanvas.width, thumbCanvas.height);
    const thumbnail = thumbCanvas.toDataURL('image/jpeg', 0.7);

    frames.push({
      id: `demo_frame_${f + 1}`,
      name: `Quadro Estelar #${f + 1}`,
      timestamp: f,
      width,
      height,
      imageData,
      thumbnail,
      enabled: true,
      xOffset: 0,
      yOffset: 0
    });
  }

  return frames;
}
