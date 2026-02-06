import React from 'react';
import { ExternalLink, GitBranch, Clock, RefreshCw } from 'lucide-react';
import { Site } from '../types';

interface SiteCardProps {
  site: Site;
}

const SiteCard: React.FC<SiteCardProps> = ({ site }) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden group">
      <div className="h-40 bg-gray-100 relative overflow-hidden border-b border-gray-100">
         {/* Placeholder for screenshot */}
        <img 
          src={site.screenshotUrl} 
          alt={`Preview of ${site.name}`} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3">
          <span className={`
            px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wider
            ${site.status === 'published' ? 'bg-green-100 text-green-700' : ''}
            ${site.status === 'deploying' ? 'bg-yellow-100 text-yellow-700' : ''}
            ${site.status === 'failed' ? 'bg-red-100 text-red-700' : ''}
          `}>
            {site.status}
          </span>
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-gray-900 truncate pr-4">{site.name}</h3>
            <a 
              href="#" 
              className="text-teal-600 text-sm hover:underline flex items-center gap-1 truncate"
            >
              {site.url}
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-1">
            <GitBranch className="w-3 h-3" />
            <span>{site.branch}</span>
          </div>
          <div className="flex items-center gap-1">
            {site.status === 'deploying' ? (
              <RefreshCw className="w-3 h-3 animate-spin" />
            ) : (
              <Clock className="w-3 h-3" />
            )}
            <span>{site.lastUpdate}</span>
          </div>
          {site.framework && (
            <div className="ml-auto px-2 py-0.5 bg-gray-100 rounded text-gray-600 font-medium">
              {site.framework}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SiteCard;