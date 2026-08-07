import React, { useState } from 'react';
import { extractFramesFromVideo } from '../utils/videoExtractor';
import { X, Video, Sliders, Play, CheckCircle, AlertCircle } from 'lucide-react';

export function VideoImportModal({ isOpen, onClose, onFramesExtracted }) {
  const [videoFile, setVideoFile] = useState(null);
  const [videoInfo, setVideoInfo] = useState(null);

  const [sampleRate, setSampleRate] = useState(5);       // Every 5th frame
  const [maxFrames, setMaxFrames] = useState(60);        // 60 frames max
  const [maxDimension, setMaxDimension] = useState(1280); // 720p / 1080p scale

  const [isExtracting, setIsExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setVideoFile(file);
    setErrorMessage('');

    // Load metadata preview
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.src = URL.createObjectURL(file);
    video.onloadedmetadata = () => {
      setVideoInfo({
        duration: video.duration.toFixed(1),
        width: video.videoWidth,
        height: video.videoHeight,
        name: file.name
      });
      URL.revokeObjectURL(video.src);
    };
  };

  const handleStartExtraction = async () => {
    if (!videoFile) return;

    setIsExtracting(true);
    setProgress(0);
    setErrorMessage('');
    setStatusText('Iniciando leitura do vídeo...');

    try {
      const frames = await extractFramesFromVideo(videoFile, {
        sampleRate,
        maxFrames,
        maxDimension,
        onProgress: ({ percent, extracted, totalEstimated }) => {
          setProgress(percent);
          setStatusText(`Extraindo quadro ${extracted} de ~${totalEstimated} (${percent}%)`);
        }
      });

      setIsExtracting(false);
      onFramesExtracted(frames);
      onClose();
    } catch (err) {
      console.error(err);
      setIsExtracting(false);
      setErrorMessage(err.message || 'Erro ao extrair quadros do vídeo.');
    }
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
        width: '540px',
        maxWidth: '100%',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        position: 'relative'
      }}>
        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Video size={22} color="var(--primary-cyan)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Cortar Vídeo Frame a Frame
            </h2>
          </div>
          <button
            onClick={onClose}
            disabled={isExtracting}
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

        {/* Video Upload Drop Area */}
        {!videoFile ? (
          <label style={{
            border: '2px dashed rgba(0, 242, 254, 0.3)',
            borderRadius: 'var(--radius-md)',
            padding: '36px 20px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            cursor: 'pointer',
            background: 'rgba(0, 242, 254, 0.02)',
            transition: 'border-color 0.2s'
          }}>
            <Video size={36} color="var(--primary-cyan)" />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                Clique ou arraste seu vídeo aqui
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Suporta MP4, WebM, MOV, AVI (4K / 1080p)
              </div>
            </div>
            <input
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
          </label>
        ) : (
          <div style={{
            background: 'rgba(255, 255, 255, 0.04)',
            padding: '14px',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>
                {videoInfo?.name}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                {videoInfo?.width}x{videoInfo?.height} px | {videoInfo?.duration}s de duração
              </div>
            </div>
            <label className="btn btn-sm btn-secondary" style={{ cursor: 'pointer' }}>
              Alterar
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/x-msvideo"
                onChange={handleFileChange}
                style={{ display: 'none' }}
                disabled={isExtracting}
              />
            </label>
          </div>
        )}

        {/* Extraction Settings */}
        {videoFile && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Interval */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Frequência de Amostragem</span>
                <span style={{ color: 'var(--primary-cyan)', fontWeight: 700 }}>
                  A cada {sampleRate}º quadro (1 frame / { (sampleRate/30).toFixed(2) }s)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={sampleRate}
                onChange={(e) => setSampleRate(Number(e.target.value))}
                disabled={isExtracting}
              />
            </div>

            {/* Max Frames */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Limite Máximo de Quadros</span>
                <span style={{ color: '#fff', fontWeight: 700 }}>{maxFrames} quadros</span>
              </div>
              <input
                type="range"
                min="10"
                max="200"
                step="10"
                value={maxFrames}
                onChange={(e) => setMaxFrames(Number(e.target.value))}
                disabled={isExtracting}
              />
            </div>

            {/* Resolution Preset */}
            <div>
              <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>
                Resolução de Processamento
              </label>
              <select
                value={maxDimension}
                onChange={(e) => setMaxDimension(Number(e.target.value))}
                disabled={isExtracting}
                style={{ width: '100%' }}
              >
                <option value={1280}>720p HD (Rápido - 1280px)</option>
                <option value={1920}>1080p Full HD (Recomendado - 1920px)</option>
                <option value={3840}>4K Ultra HD (Alta Resolução - 3840px)</option>
              </select>
            </div>
          </div>
        )}

        {/* Error message */}
        {errorMessage && (
          <div style={{
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#ef4444',
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Extraction Progress */}
        {isExtracting && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--primary-cyan)' }}>
              <span>{statusText}</span>
              <span>{progress}%</span>
            </div>
            <div style={{
              width: '100%',
              height: '8px',
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                width: `${progress}%`,
                height: '100%',
                background: 'var(--gradient-main)',
                transition: 'width 0.15s ease-out'
              }} />
            </div>
          </div>
        )}

        {/* Footer buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
          <button className="btn btn-secondary" onClick={onClose} disabled={isExtracting}>
            Cancelar
          </button>
          <button
            className="btn btn-primary"
            onClick={handleStartExtraction}
            disabled={!videoFile || isExtracting}
          >
            <Play size={16} />
            <span>{isExtracting ? 'Extraindo...' : 'Iniciar Extração & Empilhar'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
