import React from 'react';
import { Bell, Plus, Search, Menu } from 'lucide-react';

interface NavbarProps {
  onNewSite: () => void;
  mode: 'landing' | 'dashboard';
  onLogin?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ onNewSite, mode, onLogin }) => {
  return (
    <nav className="h-16 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 sticky top-0 z-50">
      <div className="flex items-center gap-8 flex-1">
        {/* Logo */}
        <div className="flex items-center gap-2 text-teal-600 font-bold text-xl tracking-tight cursor-pointer" onClick={onLogin}>
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2L2 19.7778H22L12 2Z" />
          </svg>
          <span className="hidden sm:inline text-gray-900 tracking-tighter">MiniNetlify</span>
        </div>
        
        {/* Landing Page Links */}
        {mode === 'landing' && (
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-teal-600 transition-colors">Features</a>
            <a href="#" className="hover:text-teal-600 transition-colors">Pricing</a>
            <a href="#" className="hover:text-teal-600 transition-colors">Enterprise</a>
            <a href="#" className="hover:text-teal-600 transition-colors">Docs</a>
          </div>
        )}

        {/* Dashboard Search */}
        {mode === 'dashboard' && (
          <div className="hidden md:flex items-center bg-gray-100 rounded-md px-3 py-1.5 w-64 border border-transparent focus-within:border-teal-500 focus-within:bg-white transition-all">
            <Search className="w-4 h-4 text-gray-500 mr-2" />
            <input 
              type="text" 
              placeholder="Search sites..." 
              className="bg-transparent border-none outline-none text-sm w-full text-gray-700 placeholder-gray-500"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {mode === 'landing' ? (
          <>
            <button 
              onClick={onLogin} 
              className="hidden md:block text-gray-600 hover:text-gray-900 font-medium text-sm"
            >
              Log in
            </button>
            <button 
              onClick={onLogin}
              className="bg-gray-900 hover:bg-black text-white text-sm font-medium px-4 py-2 rounded-full transition-colors"
            >
              Sign Up
            </button>
            <button className="md:hidden text-gray-600">
              <Menu className="w-6 h-6" />
            </button>
          </>
        ) : (
          <>
            <button 
              onClick={onNewSite}
              className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2 rounded shadow-sm transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New site</span>
            </button>
            
            <button className="text-gray-500 hover:text-gray-700 relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            
            <div className="w-8 h-8 bg-gradient-to-tr from-teal-400 to-blue-500 rounded-full flex items-center justify-center text-white font-bold text-xs cursor-pointer shadow-sm ring-2 ring-white">
              MN
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;