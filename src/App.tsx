import { useCallback, useEffect, useRef, useState } from 'react';
import { useCardStudioStore } from '@/stores/useCardStudioStore';
import { TopNavBar } from '@/components/studio/TopNavBar';
import { EditorPanel } from '@/components/studio/EditorPanel';
import { TemplatePanel } from '@/components/studio/TemplatePanel';
import { CustomizePanel } from '@/components/studio/CustomizePanel';
import { WidgetsPanel } from '@/components/studio/WidgetsPanel';
import { AiCardPanel } from '@/components/studio/AiCardPanel';
import { PreviewCanvas } from '@/components/studio/PreviewCanvas';
import { AiAssistantPanel } from '@/components/studio/AiAssistantPanel';
import { WebImportModal } from '@/components/studio/WebImportModal';
import { ProviderModal } from '@/components/modals/ProviderModal';

export function App() {
  const activeTab = useCardStudioStore((s) => s.activeTab);
  const assistantOpen = useCardStudioStore((s) => s.assistantOpen);

  const exportHandlerRef = useRef<(() => Promise<void>) | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [exportBusy, setExportBusy] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2200);
  }, []);

  const registerExportHandler = useCallback((fn: () => Promise<void>) => {
    exportHandlerRef.current = fn;
  }, []);

  const triggerExport = useCallback(() => {
    exportHandlerRef.current?.();
  }, []);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col aurora-shell text-[#111318]">
      {/* Unified Floating Top Navigation Bar */}
      <TopNavBar onExport={triggerExport} exportBusy={exportBusy} toast={toast} />

      {/* Luminous Frosted-Glass Bento Workspace */}
      <div className="flex-1 min-h-0 flex gap-3.5 px-4 lg:px-5 pb-4 pt-1 overflow-hidden">
        {/* Left Functional Glass Panel */}
        <section className="w-[355px] xl:w-[400px] shrink-0 h-full flex flex-col min-h-0">
          {activeTab === 'edit' && <EditorPanel />}
          {activeTab === 'template' && <TemplatePanel />}
          {activeTab === 'customize' && <CustomizePanel />}
          {activeTab === 'widgets' && <WidgetsPanel />}
          {activeTab === 'ai-card' && <AiCardPanel />}
        </section>

        {/* Center Glass Artboard Stage */}
        <PreviewCanvas
          registerExportHandler={registerExportHandler}
          onBusyChange={setExportBusy}
          onToast={showToast}
        />

        {/* Right Floating Glass AI Copilot */}
        {assistantOpen && <AiAssistantPanel />}
      </div>

      {/* Modals */}
      <WebImportModal />
      <ProviderModal />
    </div>
  );
}

export default App;
