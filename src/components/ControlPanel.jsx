import React from 'react';
import { STACK_MODES, COLOR_TINTS } from '../utils/stackingEngine';
import { Sliders, Flame, Sun, Moon, Eye, RotateCcw, Palette, Move, Zap } from 'lucide-react';

export function ControlPanel({
  stackMode,
  setStackMode,
  cometFade,
  setCometFade,
  adjustments,
  setAdjustments,
  colorTint,
  setColorTint,
  globalOffset,
  setGlobalOffset,
  onResetAdjustments
}) {
  const handleAdjustmentChange = (key, value) => {
    setAdjustments(prev => ({ ...prev, [key]: Number(value) }));
  };

  return (
    <aside className="glass-panel" style={{
      width: '320px',
      minWidth: '300px',
      padding: '18px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      maxHeight: 'calc(100vh - 140px)',
      overflowY: 'auto'
    }}>
      {/* 1. Stacking Algorithm Selector */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
          <Flame size={18} color="var(--primary-cyan)" />
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Modo de Empilhamento
          </h3>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <button
            className={`btn btn-sm ${stackMode === STACK_MODES.MAX ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStackMode(STACK_MODES.MAX)}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>⭐ Máximo</div>
              <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>Trilhas de Estrelas</div>
            </div>
          </button>

          <button
            className={`btn btn-sm ${stackMode === STACK_MODES.STAR_LIGHTEN ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStackMode(STACK_MODES.STAR_LIGHTEN)}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>✨ Astro Plus</div>
              <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>Realce Foco</div>
            </div>
          </button>

          <button
            className={`btn btn-sm ${stackMode === STACK_MODES.MEAN ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStackMode(STACK_MODES.MEAN)}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>🌊 Média</div>
              <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>Reduz Ruído</div>
            </div>
          </button>

          <button
            className={`btn btn-sm ${stackMode === STACK_MODES.MEDIAN ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStackMode(STACK_MODES.MEDIAN)}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>🎯 Mediana</div>
              <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>Remove Objetos</div>
            </div>
          </button>

          <button
            className={`btn btn-sm ${stackMode === STACK_MODES.COMET ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStackMode(STACK_MODES.COMET)}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>☄️ Cometa</div>
              <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>Rastro Fading</div>
            </div>
          </button>

          <button
            className={`btn btn-sm ${stackMode === STACK_MODES.MIN ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setStackMode(STACK_MODES.MIN)}
            style={{ justifyContent: 'flex-start', textAlign: 'left', padding: '10px' }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.82rem' }}>🌑 Mínimo</div>
              <div style={{ fontSize: '0.68rem', opacity: 0.8 }}>Trilhas Escuras</div>
            </div>
          </button>
        </div>

        {/* Comet Fade Slider */}
        {stackMode === STACK_MODES.COMET && (
          <div style={{
            marginTop: '12px',
            padding: '12px',
            background: 'rgba(0, 242, 254, 0.05)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid rgba(0, 242, 254, 0.2)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '6px' }}>
              <span style={{ color: 'var(--primary-cyan)', fontWeight: 600 }}>Decaimento Cometa</span>
              <span>{Math.round(cometFade * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="0.98"
              step="0.01"
              value={cometFade}
              onChange={(e) => setCometFade(Number(e.target.value))}
            />
          </div>
        )}
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

      {/* 2. Image Fine Tuning */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sliders size={18} color="var(--accent-pink)" />
            <h3 style={{ fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Ajustes Finais
            </h3>
          </div>
          <button
            onClick={onResetAdjustments}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '0.75rem'
            }}
            title="Restaurar ajustes originais"
          >
            <RotateCcw size={12} /> Redefinir
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* Exposure */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Exposição (EV)</span>
              <span>{adjustments.exposure > 0 ? `+${adjustments.exposure}` : adjustments.exposure}</span>
            </div>
            <input
              type="range"
              min="-2"
              max="2"
              step="0.1"
              value={adjustments.exposure}
              onChange={(e) => handleAdjustmentChange('exposure', e.target.value)}
            />
          </div>

          {/* Brightness */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Brilho</span>
              <span>{adjustments.brightness}</span>
            </div>
            <input
              type="range"
              min="-80"
              max="80"
              step="1"
              value={adjustments.brightness}
              onChange={(e) => handleAdjustmentChange('brightness', e.target.value)}
            />
          </div>

          {/* Contrast */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Contraste</span>
              <span>{adjustments.contrast}</span>
            </div>
            <input
              type="range"
              min="-80"
              max="80"
              step="1"
              value={adjustments.contrast}
              onChange={(e) => handleAdjustmentChange('contrast', e.target.value)}
            />
          </div>

          {/* Saturation */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Saturação</span>
              <span>{adjustments.saturation}</span>
            </div>
            <input
              type="range"
              min="-100"
              max="100"
              step="1"
              value={adjustments.saturation}
              onChange={(e) => handleAdjustmentChange('saturation', e.target.value)}
            />
          </div>

          {/* Gamma */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Gama</span>
              <span>{adjustments.gamma}</span>
            </div>
            <input
              type="range"
              min="0.4"
              max="2.5"
              step="0.05"
              value={adjustments.gamma}
              onChange={(e) => handleAdjustmentChange('gamma', e.target.value)}
            />
          </div>

          {/* Sharpen */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Nitidez</span>
              <span>{adjustments.sharpen}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              value={adjustments.sharpen}
              onChange={(e) => handleAdjustmentChange('sharpen', e.target.value)}
            />
          </div>
        </div>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

      {/* 3. Color Presets */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <Palette size={18} color="var(--accent-amber)" />
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Presets Astro
          </h3>
        </div>

        <select
          value={colorTint}
          onChange={(e) => setColorTint(e.target.value)}
          style={{ width: '100%' }}
        >
          <option value={COLOR_TINTS.NONE}>Natural / Sem Filtro</option>
          <option value={COLOR_TINTS.DEEP_SPACE}>🌌 Deep Space (Azul & Violeta)</option>
          <option value={COLOR_TINTS.GOLDEN_NIGHT}>✨ Noite Dourada (Âmbar Quente)</option>
          <option value={COLOR_TINTS.AURORA_NEON}>🧪 Aurora Borealis (Ciano/Verde)</option>
          <option value={COLOR_TINTS.CYBERPUNK}>👾 Cyberpunk Astro (Magenta/Ciano)</option>
          <option value={COLOR_TINTS.MONOCHROME}>🏁 P&B Alto Contraste</option>
        </select>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)' }} />

      {/* 4. Global Alignment Shift */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
          <Move size={18} color="var(--accent-blue)" />
          <h3 style={{ fontSize: '0.92rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Compensação de Deriva
          </h3>
        </div>
        <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
          Ajuste o alinhamento X/Y progressivo se a câmera tremeu ou derivou.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
          <div>
            <label style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Passo Offset X (px)</label>
            <input
              type="number"
              step="0.5"
              value={globalOffset.xStep}
              onChange={(e) => setGlobalOffset(prev => ({ ...prev, xStep: Number(e.target.value) }))}
              style={{ width: '100%', marginTop: '4px' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '0.72rem', color: 'var(--text-dim)' }}>Passo Offset Y (px)</label>
            <input
              type="number"
              step="0.5"
              value={globalOffset.yStep}
              onChange={(e) => setGlobalOffset(prev => ({ ...prev, yStep: Number(e.target.value) }))}
              style={{ width: '100%', marginTop: '4px' }}
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
