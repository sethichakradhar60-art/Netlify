import React, { useState } from 'react';
import Navbar from './components/Navbar';
import SiteCard from './components/SiteCard';
import DeployModal from './components/DeployModal';
import LandingPage from './components/LandingPage';
import { Site } from './types';
import { LayoutGrid, List, Plus } from 'lucide-react';

const INITIAL_SITES: Site[] = [
  {
    id: '1',
    name: 'frosty-mountain-8821',
    url: 'frosty-mountain.netlify.app',
    status: 'published',
    lastUpdate: '2 hours ago',
    screenshotUrl: 'https://picsum.photos/seed/frosty/400/300',
    framework: 'React',
    branch: 'main'
  },
  {
    id: '2',
    name: 'jolly-sunset-2201',
    url: 'jolly-sunset.netlify.app',
    status: 'published',
    lastUpdate: '1 day ago',
    screenshotUrl: 'https://picsum.photos/seed/jolly/400/300',
    framework: 'Vue',
    branch: 'dev'
  },
  {
    id: '3',
    name: 'rapid-river-9912',
    url: 'rapid-river.netlify.app',
    status: 'failed',
    lastUpdate: '3 days ago',
    screenshotUrl: 'https://picsum.photos/seed/rapid/400/300',
    framework: 'Static',
    branch: 'main'
  }
];

const App: React.FC = () => {
  const [view, setView] = useState<'landing' | 'dashboard'>('landing');
  const [sites, setSites] = useState<Site[]>(INITIAL_SITES);
  const [isDeployModalOpen, setIsDeployModalOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const handleNewSite = (site: Site) => {
    setSites([site, ...sites]);
    setIsDeployModalOpen(false);
  };

  const enterDashboard = () => setView('dashboard');

  if (view === 'landing') {
    return (
      <div className="min-h-screen flex flex-col font-sans">
         <Navbar mode="landing" onNewSite={() => {}} onLogin={enterDashboard} />
         <LandingPage onStart={enterDashboard} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col font-sans text-gray-900 bg-gray-50">
      <Navbar mode="dashboard" onNewSite={() => setIsDeployModalOpen(true)} />

      <main className="flex-1 max-w-7xl w-full mx-auto p-6 md:p-8">
        
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">Team Overview</h1>
            <p className="text-gray-500 mt-1">Manage your deployed projects and sites.</p>
          </div>
          
          <div className="flex items-center gap-3 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button 
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-gray-100 text-teal-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
            <button 
               onClick={() => setViewMode('list')}
               className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-gray-100 text-teal-600' : 'text-gray-500 hover:text-gray-900'}`}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Sites Grid */}
        <div className={`
          grid gap-6 
          ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}
        `}>
          {/* Empty State / Add New Card */}
          <button 
             onClick={() => setIsDeployModalOpen(true)}
             className="group border-2 border-dashed border-gray-300 rounded-lg h-full min-h-[300px] flex flex-col items-center justify-center p-8 hover:border-teal-500 hover:bg-teal-50/30 transition-all cursor-pointer bg-white"
          >
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 group-hover:bg-white group-hover:shadow-md transition-all">
              <Plus className="w-8 h-8 text-gray-400 group-hover:text-teal-600 transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-700 group-hover:text-teal-700">Add new site</h3>
            <p className="text-sm text-gray-500 text-center mt-2">Deploy from Git or upload manually</p>
          </button>

          {sites.map(site => (
            <SiteCard key={site.id} site={site} />
          ))}
        </div>
      </main>

      {isDeployModalOpen && (
        <DeployModal 
          onClose={() => setIsDeployModalOpen(false)} 
          onDeployComplete={handleNewSite} 
        />
      )}
    </div>
  );
};

export default App;