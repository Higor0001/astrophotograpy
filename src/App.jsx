import React, { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { ControlPanel } from './components/ControlPanel';
import { CanvasViewer } from './components/CanvasViewer';
import { FrameTimeline } from './components/FrameTimeline';
import { VideoImportModal } from './components/VideoImportModal';
import { ExportModal } from './components/ExportModal';
import { TimelapseModal } from './components/TimelapseModal';

import { STACK_MODES, COLOR_TINTS, stackFrames, applyAdjustments } from './utils/stackingEngine';
import { loadImagesAsFrames } from './utils/videoExtractor';
import { generateDemoStarTrails } from './utils/demoGenerator';

export default function App() {
  const [frames, setFrames] = useState([]);
  const [selectedFrameId, setSelectedFrameId] = useState(null);

  // Stacking Parameters
  const [stackMode, setStackMode] = useState(STACK_MODES.MAX);
  const [cometFade, setCometFade] = useState(0.85);

  // Image Fine-Tuning
  const [adjustments, setAdjustments] = useState({
    brightness: 0,
    contrast: 0,
    saturation: 0,
    gamma: 1.0,
    exposure: 0,
    sharpen: 0
  });

  const [colorTint, setColorTint] = useState(COLOR_TINTS.NONE);

  // Drift / Alignment Offsets
  const [globalOffset, setGlobalOffset] = useState({ xStep: 0, yStep: 0 });

  // Output Rendered Stacked ImageData
  const [stackedImageData, setStackedImageData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Modals
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isTimelapseModalOpen, setIsTimelapseModalOpen] = useState(false);

  // Execute Stacking Computation whenever inputs change
  const computeStack = useCallback(() => {
    if (!frames || frames.length === 0) {
      setStackedImageData(null);
      return;
    }

    setIsProcessing(true);

    // Run async tick to avoid blocking main thread UI
    setTimeout(() => {
      try {
        // Apply global offset drift if defined
        const processedFrames = frames.map((f, index) => {
          if (!globalOffset.xStep && !globalOffset.yStep) return f;
          return {
            ...f,
            xOffset: globalOffset.xStep * index,
            yOffset: globalOffset.yStep * index
          };
        });

        const rawStacked = stackFrames(processedFrames, stackMode, { cometFade });
        if (rawStacked) {
          const finalResult = applyAdjustments(rawStacked, {
            ...adjustments,
            tint: colorTint
          });
          setStackedImageData(finalResult);
        } else {
          setStackedImageData(null);
        }
      } catch (err) {
        console.error('Erro ao empilhar quadros:', err);
      } finally {
        setIsProcessing(false);
      }
    }, 20);
  }, [frames, stackMode, cometFade, adjustments, colorTint, globalOffset]);

  useEffect(() => {
    computeStack();
  }, [computeStack]);

  // Load Built-in Star Trails Demo
  const handleLoadDemo = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const demoFrames = generateDemoStarTrails(25, 1000, 650);
      setFrames(demoFrames);
      if (demoFrames.length > 0) setSelectedFrameId(demoFrames[0].id);
      setIsProcessing(false);
    }, 50);
  };

  // Image File Picker Handler
  const handleImageFilesPicked = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsProcessing(true);
    try {
      const newFrames = await loadImagesAsFrames(files, 1920);
      setFrames(prev => [...prev, ...newFrames]);
      if (!selectedFrameId && newFrames.length > 0) {
        setSelectedFrameId(newFrames[0].id);
      }
    } catch (err) {
      alert('Erro ao carregar arquivos de imagem.');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  // Video Frame Extracted Handler
  const handleVideoFramesExtracted = (newFrames) => {
    setFrames(newFrames);
    if (newFrames.length > 0) {
      setSelectedFrameId(newFrames[0].id);
    }
  };

  // Frame Selection & Toggle Helpers
  const handleSelectFrame = (id) => setSelectedFrameId(id);

  const handleToggleFrame = (id) => {
    setFrames(prev => prev.map(f => f.id === id ? { ...f, enabled: !f.enabled } : f));
  };

  const handleSelectAll = () => {
    setFrames(prev => prev.map(f => ({ ...f, enabled: true })));
  };

  const handleDeselectAll = () => {
    setFrames(prev => prev.map(f => ({ ...f, enabled: false })));
  };

  const handleReverseOrder = () => {
    setFrames(prev => [...prev].reverse());
  };

  const handleDeleteFrame = (id) => {
    setFrames(prev => prev.filter(f => f.id !== id));
  };

  const handleDeleteDisabled = () => {
    setFrames(prev => prev.filter(f => f.enabled));
  };

  const handleClearAll = () => {
    if (window.confirm('Deseja limpar todos os quadros carregados?')) {
      setFrames([]);
      setStackedImageData(null);
      setSelectedFrameId(null);
    }
  };

  const handleResetAdjustments = () => {
    setAdjustments({
      brightness: 0,
      contrast: 0,
      saturation: 0,
      gamma: 1.0,
      exposure: 0,
      sharpen: 0
    });
    setColorTint(COLOR_TINTS.NONE);
    setGlobalOffset({ xStep: 0, yStep: 0 });
  };

  const selectedFrame = frames.find(f => f.id === selectedFrameId);
  const activeCount = frames.filter(f => f.enabled).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Header Bar */}
      <Header
        onOpenVideoModal={() => setIsVideoModalOpen(true)}
        onOpenImagePicker={handleImageFilesPicked}
        onLoadDemo={handleLoadDemo}
        onExportImage={() => setIsExportModalOpen(true)}
        onExportTimelapse={() => setIsTimelapseModalOpen(true)}
        onClearAll={handleClearAll}
        frameCount={frames.length}
        activeCount={activeCount}
        isProcessing={isProcessing}
      />

      {/* Main Workspace Split */}
      <div style={{ display: 'flex', flex: 1, marginTop: '16px', paddingLeft: '16px' }}>
        {/* Left Control Panel Sidebar */}
        <ControlPanel
          stackMode={stackMode}
          setStackMode={setStackMode}
          cometFade={cometFade}
          setCometFade={setCometFade}
          adjustments={adjustments}
          setAdjustments={setAdjustments}
          colorTint={colorTint}
          setColorTint={setColorTint}
          globalOffset={globalOffset}
          setGlobalOffset={setGlobalOffset}
          onResetAdjustments={handleResetAdjustments}
        />

        {/* Center Canvas Viewport */}
        <CanvasViewer
          stackedImageData={stackedImageData}
          selectedFrame={selectedFrame}
          isProcessing={isProcessing}
          frameCount={frames.length}
          onOpenVideoModal={() => setIsVideoModalOpen(true)}
          onOpenImagePicker={handleImageFilesPicked}
          onLoadDemo={handleLoadDemo}
        />
      </div>

      {/* Bottom Frames Timeline Bar */}
      <FrameTimeline
        frames={frames}
        selectedFrameId={selectedFrameId}
        onSelectFrame={handleSelectFrame}
        onToggleFrame={handleToggleFrame}
        onSelectAll={handleSelectAll}
        onDeselectAll={handleDeselectAll}
        onReverseOrder={handleReverseOrder}
        onDeleteFrame={handleDeleteFrame}
        onDeleteDisabled={handleDeleteDisabled}
      />

      {/* Modals */}
      <VideoImportModal
        isOpen={isVideoModalOpen}
        onClose={() => setIsVideoModalOpen(false)}
        onFramesExtracted={handleVideoFramesExtracted}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        stackedImageData={stackedImageData}
      />

      <TimelapseModal
        isOpen={isTimelapseModalOpen}
        onClose={() => setIsTimelapseModalOpen(false)}
        frames={frames}
        stackMode={stackMode}
        cometFade={cometFade}
        adjustments={adjustments}
        colorTint={colorTint}
      />
    </div>
  );
}
