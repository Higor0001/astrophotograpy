import React from 'react';
import { CheckSquare, Square, Trash2, ArrowLeftRight, CheckCircle2, Eye, ShieldAlert } from 'lucide-react';

export function FrameTimeline({
  frames,
  selectedFrameId,
  onSelectFrame,
  onToggleFrame,
  onSelectAll,
  onDeselectAll,
  onReverseOrder,
  onDeleteFrame,
  onDeleteDisabled
}) {
  if (!frames || frames.length === 0) return null;

  const activeCount = frames.filter(f => f.enabled).length;

  return (
    <footer className="glass-panel" style={{
      margin: '16px 16px 16px 16px',
      padding: '14px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      borderColor: 'rgba(255, 255, 255, 0.08)'
    }}>
      {/* Timeline Controls Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <h3 style={{ fontSize: '0.88rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Galeria de Quadros ({activeCount}/{frames.length})
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Selecione ou desative quadros individuais para remover ruído ou objetos indesejados.
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button className="btn btn-sm btn-secondary" onClick={onSelectAll} title="Ativar todos os quadros">
            <CheckCircle2 size={14} color="var(--accent-green)" />
            <span>Selecionar Todos</span>
          </button>

          <button className="btn btn-sm btn-secondary" onClick={onDeselectAll} title="Desativar todos">
            <Square size={14} />
            <span>Limpar Seleção</span>
          </button>

          <button className="btn btn-sm btn-secondary" onClick={onReverseOrder} title="Inverter ordem dos quadros">
            <ArrowLeftRight size={14} />
            <span>Inverter Ordem</span>
          </button>

          <button className="btn btn-sm btn-secondary" onClick={onDeleteDisabled} title="Excluir quadros desativados">
            <Trash2 size={14} color="#ef4444" />
            <span>Remover Desativados</span>
          </button>
        </div>
      </div>

      {/* Frame Cards Carousel */}
      <div style={{
        display: 'flex',
        gap: '10px',
        overflowX: 'auto',
        paddingBottom: '6px',
        scrollBehavior: 'smooth'
      }}>
        {frames.map((frame, index) => {
          const isSelected = frame.id === selectedFrameId;

          return (
            <div
              key={frame.id}
              onClick={() => onSelectFrame(frame.id)}
              style={{
                minWidth: '100px',
                width: '100px',
                height: '95px',
                borderRadius: 'var(--radius-sm)',
                border: isSelected
                  ? '2px solid var(--primary-cyan)'
                  : frame.enabled
                  ? '1px solid rgba(255, 255, 255, 0.12)'
                  : '1px solid rgba(239, 68, 68, 0.3)',
                background: frame.enabled ? 'rgba(15, 20, 30, 0.8)' : 'rgba(30, 10, 10, 0.5)',
                opacity: frame.enabled ? 1 : 0.4,
                position: 'relative',
                cursor: 'pointer',
                overflow: 'hidden',
                transition: 'all 0.15s ease',
                boxShadow: isSelected ? '0 0 12px rgba(0, 242, 254, 0.3)' : 'none'
              }}
            >
              {/* Thumbnail image */}
              <img
                src={frame.thumbnail}
                alt={frame.name}
                style={{
                  width: '100%',
                  height: '64px',
                  objectFit: 'cover',
                  display: 'block'
                }}
              />

              {/* Checkbox toggle overlay */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleFrame(frame.id);
                }}
                style={{
                  position: 'absolute',
                  top: '4px',
                  right: '4px',
                  background: 'rgba(0, 0, 0, 0.7)',
                  border: 'none',
                  borderRadius: '4px',
                  color: frame.enabled ? 'var(--primary-cyan)' : '#ef4444',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title={frame.enabled ? 'Desativar quadro' : 'Ativar quadro'}
              >
                {frame.enabled ? <CheckSquare size={14} /> : <Square size={14} />}
              </button>

              {/* Delete button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteFrame(frame.id);
                }}
                style={{
                  position: 'absolute',
                  top: '4px',
                  left: '4px',
                  background: 'rgba(0, 0, 0, 0.7)',
                  border: 'none',
                  borderRadius: '4px',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  padding: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                title="Excluir quadro"
              >
                <Trash2 size={12} />
              </button>

              {/* Frame Label */}
              <div style={{
                padding: '4px 6px',
                fontSize: '0.68rem',
                fontFamily: 'var(--font-mono)',
                color: frame.enabled ? 'var(--text-main)' : '#ef4444',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                textAlign: 'center',
                background: 'rgba(0, 0, 0, 0.6)'
              }}>
                #{index + 1}
              </div>
            </div>
          );
        })}
      </div>
    </footer>
  );
}
