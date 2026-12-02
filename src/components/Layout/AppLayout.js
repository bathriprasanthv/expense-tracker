import React from 'react';
import { MotionConfig } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Toast } from '../UI/UIComponents';
import TopNavbar from './TopNavbar';
import LeftRail from './LeftRail';
import CopilotDrawer from './CopilotDrawer';
import CommandPalette from './CommandPalette';
import MobileBottomNav from './MobileBottomNav';
import './AppLayout.css';

function AppLayout({ children }) {
  const { toast, dismissToast, copilotOpen, setCopilotOpen } = useApp();

  return (
    <MotionConfig reducedMotion="user">
      <div className="workspace-shell">
        <TopNavbar />

        <div className="workspace-body">
          <LeftRail />
          <main className="workspace-main">{children}</main>
          <CopilotDrawer />
        </div>

        {!copilotOpen && (
          <button
            type="button"
            className="copilot-fab"
            onClick={() => setCopilotOpen(true)}
            aria-label="Open AI Copilot"
          >
            <Sparkles size={18} />
            <span>AI Copilot</span>
          </button>
        )}

        <MobileBottomNav />
        <CommandPalette />
        <Toast toast={toast} onDismiss={dismissToast} />
      </div>
    </MotionConfig>
  );
}

export default AppLayout;
