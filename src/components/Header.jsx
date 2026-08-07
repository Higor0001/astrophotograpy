import React from 'react';
import { Layers, Video, ImagePlus, Sparkles, Download, Film, Trash2, RefreshCw } from 'lucide-react';

export function Header({
  onOpenVideoModal,
  onOpenImagePicker,
  onLoadDemo,
  onExportImage,
  onExportTimelapse,
  onClearAll,
  frameCount,
  activeCount,
  isProcessing
}) {
  return (
    <header className="glass-panel" style={{
      padding: '14px 24px',
      margin: '16px 16px 0 16px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px',
      flexWrap: 'wrap',
      borderColor: 'rgba(0, 242, 254, 0.15)'
    }}>
      {/* Logo & Title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{
          width: '42px',
          height: '42px',
          borderRadius: '12px',
          background: 'var(--gradient-main)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 15px rgba(0, 242, 254, 0.4)'
        }}>
          <Layers size={24} color="#000" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 800, letterSpacing: '-0.02em', background: 'var(--gradient-main)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              AstroStack
            </h1>
            <span className="badge badge-cyan">PRO v2.5</span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Empilhador de Imagens & Vídeos em Longa Exposição
          </p>
        </div>
      </div>

      {/* Frame Status Badge */}
      {frameCount > 0 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          background: 'rgba(255, 255, 255, 0.04)',
          borderRadius: '20px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          fontSize: '0.82rem',
          color: 'var(--text-muted)'
        }}>
          <span style={{ color: 'var(--primary-cyan)', fontWeight: 700 }}>{activeCount}</span> de{' '}
          <span style={{ color: '#fff', fontWeight: 700 }}>{frameCount}</span> quadros ativos
        </div>
      )}

      {/* Primary Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
        {/* Load Demo */}
        <button
          className="btn btn-secondary"
          onClick={onLoadDemo}
          disabled={isProcessing}
          title="Carregar exemplo de trilhas de estrelas para teste rápido"
        >
          <Sparkles size={16} color="var(--primary-cyan)" />
          <span>Testar Exemplo</span>
        </button>

        {/* Video Import */}
        <button
          className="btn btn-secondary"
          onClick={onOpenVideoModal}
          disabled={isProcessing}
        >
          <Video size={16} color="var(--accent-blue)" />
          <span>Cortar Vídeo</span>
        </button>

        {/* File / Image Import */}
        <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
          <ImagePlus size={16} color="var(--accent-green)" />
          <span>Enviar Imagens</span>
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/tiff"
            onChange={onOpenImagePicker}
            style={{ display: 'none' }}
            disabled={isProcessing}
          />
        </label>

        {frameCount > 0 && (
          <>
            <button
              className="btn btn-outline btn-sm"
              onClick={onClearAll}
              disabled={isProcessing}
              title="Limpar todos os quadros"
              style={{ padding: '8px 12px' }}
            >
              <Trash2 size={16} color="#ef4444" />
            </button>

            {/* Export Timelapse */}
            <button
              className="btn btn-secondary"
              onClick={onExportTimelapse}
              disabled={isProcessing || activeCount === 0}
            >
              <Film size={16} color="#c084fc" />
              <span>Timelapse</span>
            </button>

            {/* Main Export */}
            <button
              className="btn btn-primary"
              onClick={onExportImage}
              disabled={isProcessing || activeCount === 0}
            >
              <Download size={16} />
              <span>Exportar Foto</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}
