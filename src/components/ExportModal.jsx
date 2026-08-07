import React, { useState } from 'react';
import { Download, X, FileImage, Sparkles, Check } from 'lucide-react';

export function ExportModal({ isOpen, onClose, stackedImageData }) {
  const [format, setFormat] = useState('png'); // 'png' | 'jpeg'
  const [quality, setQuality] = useState(0.95);
  const [isExporting, setIsExporting] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen || !stackedImageData) return null;

  const width = stackedImageData.width;
  const height = stackedImageData.height;

  const handleDownload = () => {
    setIsExporting(true);

    setTimeout(() => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.putImageData(stackedImageData, 0, 0);

      const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
      const dataUrl = canvas.toDataURL(mimeType, format === 'jpeg' ? quality : undefined);

      const a = document.createElement('a');
      a.href = dataUrl;
      const dateStr = new Date().toISOString().slice(0, 10);
      a.download = `astrostack_long_exposure_${dateStr}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setIsExporting(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    }, 100);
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
        width: '460px',
        maxWidth: '100%',
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        position: 'relative'
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileImage size={22} color="var(--primary-cyan)" />
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>
              Exportar Imagem Final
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

        {/* Info Card */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.03)',
          padding: '12px 16px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem'
        }}>
          <span style={{ color: 'var(--text-muted)' }}>Dimensões Finais:</span>
          <span style={{ color: 'var(--primary-cyan)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
            {width} × {height} px
          </span>
        </div>

        {/* Export Format Select */}
        <div>
          <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>
            Formato do Arquivo
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <button
              className={`btn ${format === 'png' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFormat('png')}
            >
              <span>PNG (Sem Perdas)</span>
            </button>
            <button
              className={`btn ${format === 'jpeg' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFormat('jpeg')}
            >
              <span>JPEG (Comprimido)</span>
            </button>
          </div>
        </div>

        {/* Quality slider if JPEG */}
        {format === 'jpeg' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Qualidade JPEG</span>
              <span style={{ color: '#fff', fontWeight: 700 }}>{Math.round(quality * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="1.0"
              step="0.05"
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
            />
          </div>
        )}

        {/* Success toast notification */}
        {downloadSuccess && (
          <div style={{
            background: 'rgba(16, 185, 129, 0.15)',
            border: '1px solid rgba(16, 185, 129, 0.4)',
            color: 'var(--accent-green)',
            padding: '10px 14px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Check size={16} />
            <span>Foto de longa exposição baixada com sucesso!</span>
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
          <button
            className="btn btn-primary btn-lg"
            onClick={handleDownload}
            disabled={isExporting}
          >
            <Download size={18} />
            <span>{isExporting ? 'Baixando...' : 'Baixar Imagem em Alta Resolução'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
