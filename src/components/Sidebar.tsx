import { Home, FolderPlus, List, CheckSquare, FileText } from 'lucide-react';

type Screen = 'home' | 'create' | 'listing' | 'review' | 'document';

interface SidebarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
}

export function Sidebar({ currentScreen, onNavigate }: SidebarProps) {
  const menuItems = [
    { id: 'home' as Screen, icon: Home, label: 'Home' },
    { id: 'create' as Screen, icon: FolderPlus, label: 'Create Job' },
    { id: 'listing' as Screen, icon: List, label: 'Job Listing' },
    { id: 'review' as Screen, icon: CheckSquare, label: 'Review Jobs' },
    { id: 'document' as Screen, icon: FileText, label: 'Document Check' },
  ];

  return (
    <div className="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-xl font-bold">QC System</h2>
        <p className="text-sm text-gray-400 mt-1">Quality Control</p>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;

            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-700">
        <div className="bg-gray-800 rounded-lg p-4">
          <p className="text-xs text-gray-400">Version 1.0.0</p>
          <p className="text-xs text-gray-500 mt-1">VisionFirst Technologies</p>
        </div>
      </div>
    </div>
  );
}
