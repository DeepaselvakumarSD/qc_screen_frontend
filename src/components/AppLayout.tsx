import { ReactNode } from 'react';
import logo from '../assets/VFTLogo.png';
import { Sidebar } from './Sidebar';

type Screen = 'home' | 'create' | 'listing' | 'review' | 'document';

interface AppLayoutProps {
  children: ReactNode;
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export function AppLayout({ children, currentScreen, onNavigate }: AppLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar currentScreen={currentScreen} onNavigate={onNavigate} />

      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="px-6 py-3">
            <div className="flex items-center gap-8">
              <img src={logo} alt="VFT Logo" className="h-12" />
              <h1 className="text-xl font-semibold text-gray-900">QC Review System</h1>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto">
          {children}
        </main>

        <footer className="bg-white border-t border-gray-200 py-4 px-6">
          <div className="text-sm text-gray-600 text-center">
            <p>&copy; 2026 VisionFirst Technologies Private Limited. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export type { Screen };
