import React, { useRef, useEffect, useState } from 'react';
import { computeHistogram } from '../utils/stackingEngine';
import { ZoomIn, ZoomOut, Maximize2, Columns, Eye, Activity, Sparkles, UploadCloud } from 'lucide-react';

export function CanvasViewer({
  stackedImageData,
  selectedFrame,
  isProcessing,
  frameCount,
  onOpenVideoModal,
  onOpenImagePicker,
  onLoadDemo
}) {
  const canvasRef = useRef(null);
  const histCanvasRef = useRef(null);

  const [zoom, setZoom] = useState(1);
  const [showSplit, setShowSplit] = useState(false);
  const [splitPos, setSplitPos] = useState(50); // % position of split divider
  const [showHistogram, setShowHistogram] = useState(true);

  // Render Stacked ImageData to Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stackedImageData) return;

    canvas.width = stackedImageData.width;
    canvas.height = stackedImageData.height;

    const ctx = canvas.getContext('2d');
    ctx.putImageData(stackedImageData, 0, 0);

    // If Split View is active and selectedFrame exists, draw single frame on left half
    if (showSplit && selectedFrame && selectedFrame.imageData) {
      const splitX = Math.round((stackedImageData.width * splitPos) / 100);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, stackedImageData.height);
      ctx.clip();

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = selectedFrame.imageData.width;
      tempCanvas.height = selectedFrame.imageData.height;
      tempCanvas.getContext('2d').putImageData(selectedFrame.imageData, 0, 0);

      ctx.drawImage(tempCanvas, 0, 0);

      // Draw split divider line
      ctx.strokeStyle = 'var(--primary-cyan)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, stackedImageData.height);
      ctx.stroke();

      ctx.restore();
    }

    // Render Histogram
    if (showHistogram) {
      drawHistogram(stackedImageData);
    }
  }, [stackedImageData, selectedFrame, showSplit, splitPos, showHistogram]);

  // Draw Histogram onto overlay canvas
  const drawHistogram = (imgData) => {
    const histCanvas = histCanvasRef.current;
    if (!histCanvas || !imgData) return;

    const ctx = histCanvas.getContext('2d');
    const width = histCanvas.width;
    const height = histCanvas.height;

    ctx.clearRect(0, 0, width, height);

    const { rHist, gHist, bHist } = computeHistogram(imgData);

    let maxVal = 0;
    for (let i = 0; i < 256; i++) {
      if (rHist[i] > maxVal) maxVal = rHist[i];
      if (gHist[i] > maxVal) maxVal = gHist[i];
      if (bHist[i] > maxVal) maxVal = bHist[i];
    }
    if (maxVal === 0) return;

    // Draw channels
    ctx.globalCompositeOperation = 'screen';
    
    // Red
    ctx.fillStyle = 'rgba(239, 68, 68, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * width;
      const y = height - (rHist[i] / maxVal) * height;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.fill();

    // Green
    ctx.fillStyle = 'rgba(16, 185, 129, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * width;
      const y = height - (gHist[i] / maxVal) * height;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.fill();

    // Blue
    ctx.fillStyle = 'rgba(59, 130, 246, 0.5)';
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let i = 0; i < 256; i++) {
      const x = (i / 255) * width;
      const y = height - (bHist[i] / maxVal) * height;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
  };

  // Zoom handlers
  const handleZoomIn = () => setZoom(z => Math.min(3, z + 0.25));
  const handleZoomOut = () => setZoom(z => Math.max(0.25, z - 0.25));
  const handleResetZoom = () => setZoom(1);

  if (frameCount === 0) {
    return (
      <main className="glass-panel" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '40px',
        textAlign: 'center',
        marginRight: '16px',
        minHeight: '480px'
      }}>
        <div style={{
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          background: 'rgba(0, 242, 254, 0.1)',
          border: '1px dashed var(--primary-cyan)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: '24px',
          boxShadow: 'var(--shadow-glow)'
        }}>
          <UploadCloud size={38} color="var(--primary-cyan)" />
        </div>

        <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: '10px' }}>
          Nenhum Quadro Carregado
        </h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '480px', fontSize: '0.92rem', marginBottom: '28px', lineHeight: '1.6' }}>
          Escolha como deseja iniciar: você pode recortar quadros diretamente de um arquivo de vídeo (MP4/MOV), enviar fotos contínuas de sua câmera ou experimentar com nosso simulador estelar.
        </p>

        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="btn btn-primary btn-lg" onClick={onOpenVideoModal}>
            <UploadCloud size={20} />
            <span>Cortar Quadro a Quadro de Vídeo</span>
          </button>

          <label className="btn btn-secondary btn-lg" style={{ cursor: 'pointer' }}>
            <UploadCloud size={20} color="var(--accent-green)" />
            <span>Enviar Fotos em Lote</span>
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/tiff"
              onChange={onOpenImagePicker}
              style={{ display: 'none' }}
            />
          </label>

          <button className="btn btn-accent btn-lg" onClick={onLoadDemo}>
            <Sparkles size={20} />
            <span>Carregar Exemplo (Star Trails)</span>
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="glass-panel" style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      marginRight: '16px',
      overflow: 'hidden',
      minHeight: '480px'
    }}>
      {/* Viewport Overlay Controls */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 10,
        display: 'flex',
        gap: '8px',
        background: 'rgba(10, 14, 22, 0.85)',
        backdropFilter: 'blur(10px)',
        padding: '6px 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-color)'
      }}>
        <button className="btn btn-sm btn-secondary" onClick={handleZoomOut} title="Reduzir Zoom">
          <ZoomOut size={14} />
        </button>
        <span style={{ fontSize: '0.8rem', display: 'flex', alignItems: 'center', minWidth: '45px', justifyContent: 'center', fontFamily: 'var(--font-mono)' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button className="btn btn-sm btn-secondary" onClick={handleZoomIn} title="Aumentar Zoom">
          <ZoomIn size={14} />
        </button>
        <button className="btn btn-sm btn-secondary" onClick={handleResetZoom} title="Ajustar 100%">
          <Maximize2 size={14} />
        </button>

        <div style={{ width: '1px', background: 'var(--border-color)', margin: '0 4px' }} />

        {/* Split screen toggle */}
        <button
          className={`btn btn-sm ${showSplit ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowSplit(!showSplit)}
          title="Modo Comparação: Esquerda (Original) vs Direita (Empilhado)"
        >
          <Columns size={14} />
          <span>Comparar</span>
        </button>

        {/* Histogram toggle */}
        <button
          className={`btn btn-sm ${showHistogram ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setShowHistogram(!showHistogram)}
          title="Alternar Histograma RGB"
        >
          <Activity size={14} />
        </button>
      </div>

      {/* Main Canvas Scroll Area */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'auto',
        position: 'relative',
        padding: '24px',
        background: 'radial-gradient(circle, rgba(15, 20, 30, 0.9) 0%, rgba(5, 7, 12, 0.98) 100%)'
      }}>
        <div style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'center center',
          transition: 'transform 0.15s ease-out',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.6)',
          borderRadius: '4px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <canvas ref={canvasRef} style={{ display: 'block', maxWidth: '100%', maxHeight: '100%' }} />

          {/* Split divider slider overlay */}
          {showSplit && (
            <input
              type="range"
              min="0"
              max="100"
              value={splitPos}
              onChange={(e) => setSplitPos(Number(e.target.value))}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                opacity: 0,
                cursor: 'ew-resize',
                zIndex: 5
              }}
            />
          )}
        </div>

        {/* Split View Badge Indicator */}
        {showSplit && (
          <div style={{
            position: 'absolute',
            bottom: '16px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(0,0,0,0.8)',
            padding: '6px 16px',
            borderRadius: '20px',
            fontSize: '0.78rem',
            border: '1px solid var(--primary-cyan)',
            display: 'flex',
            gap: '12px'
          }}>
            <span style={{ color: 'var(--text-muted)' }}>⬅️ Quadro Original</span>
            <span style={{ color: 'var(--primary-cyan)', fontWeight: 700 }}>Empilhado ➡️</span>
          </div>
        )}
      </div>

      {/* Floating RGB Histogram */}
      {showHistogram && stackedImageData && (
        <div style={{
          position: 'absolute',
          bottom: '16px',
          right: '16px',
          width: '200px',
          height: '90px',
          background: 'rgba(10, 14, 22, 0.85)',
          backdropFilter: 'blur(10px)',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--border-color)',
          padding: '8px',
          display: 'flex',
          flexDirection: 'column',
          zIndex: 9
        }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Histograma RGB
          </div>
          <canvas ref={histCanvasRef} width={184} height={60} style={{ width: '100%', height: '60px' }} />
        </div>
      )}

      {/* Processing Loader Overlay */}
      {isProcessing && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(9, 10, 15, 0.75)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 20
        }}>
          <div className="spinner" style={{
            width: '44px',
            height: '44px',
            border: '3px solid rgba(0, 242, 254, 0.2)',
            borderTopColor: 'var(--primary-cyan)',
            borderRadius: '50%',
            marginBottom: '14px'
          }} />
          <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--primary-cyan)' }}>
            Processando e Empilhando Quadros...
          </span>
        </div>
      )}
    </main>
  );
}
