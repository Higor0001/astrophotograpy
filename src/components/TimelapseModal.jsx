import React, { useRef, useState, useEffect } from 'react';
import { stackFrames, applyAdjustments } from '../utils/stackingEngine';
import { Film, Play, Pause, Download, X, Check, RefreshCw } from 'lucide-react';

export function TimelapseModal({
  isOpen,
  onClose,
  frames,
  stackMode,
  cometFade,
  adjustments,
  colorTint
}) {
  const canvasRef = useRef(null);

  const [fps, setFps] = useState(15);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState(null);

  const activeFrames = frames ? frames.filter(f => f.enabled) : [];
  const totalActive = activeFrames.length;

  // Render current cumulative frame step
  useEffect(() => {
    if (!isOpen || totalActive === 0 || !canvasRef.current) return;

    const subFrames = activeFrames.slice(0, currentStep);
    const rawStacked = stackFrames(subFrames, stackMode, { cometFade });
    const finalData = applyAdjustments(rawStacked, { ...adjustments, tint: colorTint });

    if (finalData) {
      const canvas = canvasRef.current;
      canvas.width = finalData.width;
      canvas.height = finalData.height;
      const ctx = canvas.getContext('2d');
      ctx.putImageData(finalData, 0, 0);
    }
  }, [isOpen, currentStep, stackMode, cometFade, adjustments, colorTint, totalActive]);

  // Animation Loop
  useEffect(() => {
    let intervalId = null;

    if (isPlaying && totalActive > 0) {
      const delay = 1000 / fps;
      intervalId = setInterval(() => {
        setCurrentStep(prev => {
          if (prev >= totalActive) {
            setIsPlaying(false);
            return totalActive;
          }
          return prev + 1;
        });
      }, delay);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isPlaying, fps, totalActive]);

  if (!isOpen || totalActive === 0) return null;

  const handleTogglePlay = () => {
    if (currentStep >= totalActive) {
      setCurrentStep(1);
    }
    setIsPlaying(!isPlaying);
  };

  const handleStartRecordVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    setIsRecording(true);
    setRecordedBlobUrl(null);
    setCurrentStep(1);

    const stream = canvas.captureStream(fps);
    let recorder;
    try {
      recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
    } catch (e) {
      recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    }

    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      setRecordedBlobUrl(url);
      setIsRecording(false);
    };

    recorder.start();
    setIsPlaying(true);

    // Stop recorder when animation reaches end
    const checkEnd = setInterval(() => {
      setCurrentStep(step => {
        if (step >= totalActive) {
          clearInterval(checkEnd);
          setTimeout(() => {
            if (recorder.state !== 'inactive') {
              recorder.stop();
              setIsPlaying(false);
            }
          }, 300);
        }
        return step;
      });
    }, 1000 / fps);
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(5, 7, 12, 0.85)',
      backdropFilter: 'blur(12px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 100,
      padding: '20px'
    }}>
      <div className="glass-panel-glow" style={{
        width: '680px',
        maxWidth: '100%',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Film size={22} color="var(--primary-purple)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Gerador de Timelapse da Construção
            </h2>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Video Canvas Preview */}
        <div style={{
          width: '100%',
          maxHeight: '380px',
          background: '#000',
          borderRadius: 'var(--radius-sm)',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative'
        }}>
          <canvas ref={canvasRef} style={{ maxWidth: '100%', maxHeight: '380px', objectFit: 'contain' }} />

          <div style={{
            position: 'absolute',
            bottom: '10px',
            left: '10px',
            background: 'rgba(0,0,0,0.75)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontFamily: 'var(--font-mono)',
            color: 'var(--primary-cyan)'
          }}>
            Quadro {currentStep} / {totalActive}
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button className="btn btn-primary" onClick={handleTogglePlay} disabled={isRecording}>
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
              <span>{isPlaying ? 'Pausar' : 'Reproduzir'}</span>
            </button>

            <button
              className="btn btn-secondary"
              onClick={() => setCurrentStep(1)}
              disabled={isRecording}
            >
              <RefreshCw size={14} />
              <span>Reiniciar</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Velocidade (FPS):</label>
            <select
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              disabled={isRecording}
              style={{ padding: '4px 8px' }}
            >
              <option value={5}>5 fps (Lento)</option>
              <option value={15}>15 fps (Suave)</option>
              <option value={30}>30 fps (Rápido)</option>
              <option value={60}>60 fps (Ultra Rápido)</option>
            </select>
          </div>
        </div>

        {/* Timeline Slider */}
        <input
          type="range"
          min="1"
          max={totalActive}
          value={currentStep}
          onChange={(e) => setCurrentStep(Number(e.target.value))}
          disabled={isRecording}
        />

        {/* Record & Export Action */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px' }}>
          {recordedBlobUrl ? (
            <a
              className="btn btn-accent"
              href={recordedBlobUrl}
              download="astrostack_timelapse.webm"
              style={{ textDecoration: 'none' }}
            >
              <Download size={16} />
              <span>Baixar Vídeo Timelapse (.webm)</span>
            </a>
          ) : (
            <button
              className="btn btn-accent"
              onClick={handleStartRecordVideo}
              disabled={isRecording}
            >
              <Film size={16} />
              <span>{isRecording ? 'Gravando Timelapse...' : 'Gravar & Renderizar Vídeo'}</span>
            </button>
          )}

          <button className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
