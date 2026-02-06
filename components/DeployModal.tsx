import React, { useState, useRef, useEffect } from 'react';
import { Upload, X, Terminal, CheckCircle, AlertCircle, Loader2, FolderOpen, ImageIcon, Download } from 'lucide-react';
import { generateBuildLogStream, generateSitePreview } from '../services/geminiService';
import { Site } from '../types';

interface DeployModalProps {
  onClose: () => void;
  onDeployComplete: (newSite: Site) => void;
}

const DeployModal: React.FC<DeployModalProps> = ({ onClose, onDeployComplete }) => {
  const [step, setStep] = useState<'upload' | 'building' | 'success'>('upload');
  const [logs, setLogs] = useState<string>('');
  const [files, setFiles] = useState<File[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);
  const [siteData, setSiteData] = useState<{name: string, framework: string} | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const startDeployment = async () => {
    if (files.length === 0) return;
    setStep('building');
    setLogs('Initializing build environment...\n');

    const fileNames = files.map(f => f.name);
    const stream = generateBuildLogStream(fileNames);
    
    let accumulatedLog = '';
    
    try {
      for await (const chunk of stream) {
        accumulatedLog += chunk;
        
        // Check for the special JSON line at the end
        const lines = accumulatedLog.split('\n');
        // Check last few lines in case of trailing newline
        const lastLine = lines[lines.length - 1] || lines[lines.length - 2]; 
        
        let jsonMatch = null;
        try {
           // Attempt to find JSON in the recent chunks
           const jsonStartIndex = accumulatedLog.lastIndexOf('{');
           if (jsonStartIndex !== -1) {
             const potentialJson = accumulatedLog.substring(jsonStartIndex);
             jsonMatch = JSON.parse(potentialJson);
           }
        } catch (e) {
          // Ignore parse errors while streaming
        }

        if (jsonMatch && jsonMatch.status) {
           // Clean logs to not show the JSON
           const cleanLogs = accumulatedLog.substring(0, accumulatedLog.lastIndexOf('{'));
           setLogs(cleanLogs);
           setSiteData({ name: jsonMatch.siteName, framework: jsonMatch.framework });
           setStep('success');
           
           // Start generating preview
           setIsGeneratingPreview(true);
           generateSitePreview(jsonMatch.siteName, jsonMatch.framework).then(url => {
             setPreviewUrl(url);
             setIsGeneratingPreview(false);
           });

           return; 
        }

        setLogs(accumulatedLog);
      }
      
      // Fallback if no JSON found (shouldn't happen with good prompt)
      setStep('success');
      const fallbackName = 'unknown-site-' + Math.floor(Math.random() * 1000);
      setSiteData({ name: fallbackName, framework: 'Static' });
      setPreviewUrl(`https://picsum.photos/seed/${fallbackName}/400/300`);

    } catch (err) {
      setLogs(prev => prev + '\n\nError: Build process failed.');
    }
  };
  
  const handleFinalize = () => {
    if (siteData) {
        const newSite: Site = {
            id: Date.now().toString(),
            name: siteData.name,
            url: `${siteData.name}.netlify.app`,
            status: 'published',
            lastUpdate: 'Just now',
            screenshotUrl: previewUrl || `https://picsum.photos/seed/${siteData.name}/400/300`,
            framework: siteData.framework,
            branch: 'main'
        };
        onDeployComplete(newSite);
    }
  };

  const downloadLogs = () => {
    const element = document.createElement("a");
    const file = new Blob([logs], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${siteData?.name || 'deploy'}-build.log`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-white">
          <h2 className="text-lg font-semibold text-gray-800">
            {step === 'upload' && 'New Deployment'}
            {step === 'building' && 'Deploying...'}
            {step === 'success' && 'Deployment Complete'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
          
          {step === 'upload' && (
            <div className="flex flex-col items-center justify-center h-full space-y-6 py-8">
              <div className="w-full max-w-md">
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-white hover:bg-gray-50 hover:border-teal-500 transition-all group">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center px-4">
                    <div className="mb-4 p-4 bg-teal-50 rounded-full group-hover:bg-teal-100 transition-colors">
                        <Upload className="w-8 h-8 text-teal-600" />
                    </div>
                    <p className="mb-2 text-sm text-gray-700 font-medium">Click to upload project files</p>
                    <p className="text-xs text-gray-500">Select index.html, css, js, or package.json</p>
                    <p className="mt-4 text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">Supports multi-file selection</p>
                  </div>
                  <input 
                    type="file" 
                    className="hidden" 
                    multiple 
                    onChange={handleFileChange} 
                  />
                </label>
              </div>

              {files.length > 0 && (
                <div className="w-full max-w-md bg-white rounded-lg border border-gray-200 p-4">
                   <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700">
                        <FolderOpen className="w-4 h-4 text-teal-600" />
                        Selected Files ({files.length})
                   </div>
                   <div className="max-h-32 overflow-y-auto text-xs text-gray-600 space-y-1">
                        {files.map((f, i) => (
                            <div key={i} className="flex justify-between">
                                <span className="truncate">{f.name}</span>
                                <span className="text-gray-400">{(f.size / 1024).toFixed(1)} KB</span>
                            </div>
                        ))}
                   </div>
                   <button 
                    onClick={startDeployment}
                    className="mt-4 w-full bg-teal-600 hover:bg-teal-700 text-white font-medium py-2 rounded-md transition-colors"
                   >
                    Deploy Site
                   </button>
                </div>
              )}
            </div>
          )}

          {step === 'building' && (
            <div className="bg-gray-900 rounded-lg p-4 font-mono text-xs md:text-sm text-gray-300 h-96 overflow-y-auto shadow-inner border border-gray-700">
               <div className="flex items-center gap-2 mb-4 border-b border-gray-800 pb-2">
                   <Loader2 className="w-4 h-4 animate-spin text-teal-400" />
                   <span className="text-gray-100 font-semibold">Build Logs</span>
               </div>
               <pre className="whitespace-pre-wrap leading-relaxed font-mono">
                   {logs}
               </pre>
               <div ref={logsEndRef} />
            </div>
          )}

          {step === 'success' && (
            <div className="flex flex-col gap-6">
                <div className="bg-green-50 border border-green-100 rounded-lg p-4 flex items-start gap-3">
                   <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                   <div>
                       <h3 className="font-semibold text-green-800">Deployment Successful!</h3>
                       <p className="text-sm text-green-700 mt-1">
                           Your site <span className="font-mono font-medium">{siteData?.name}</span> has been built and deployed.
                       </p>
                   </div>
                </div>

                <div className="bg-gray-100 rounded-lg border border-gray-200 overflow-hidden relative aspect-video flex items-center justify-center group">
                    {previewUrl ? (
                         <img 
                            src={previewUrl} 
                            alt="Site Preview" 
                            className="w-full h-full object-cover"
                         />
                    ) : (
                        <div className="flex flex-col items-center text-gray-400">
                             {isGeneratingPreview ? (
                                <>
                                    <Loader2 className="w-8 h-8 animate-spin mb-2 text-teal-500" />
                                    <span className="text-sm">Generating AI preview...</span>
                                </>
                             ) : (
                                <>
                                    <ImageIcon className="w-8 h-8 mb-2" />
                                    <span className="text-sm">Preview unavailable</span>
                                </>
                             )}
                        </div>
                    )}
                </div>

                <div className="bg-gray-900 rounded-lg p-4 font-mono text-xs text-gray-400 relative">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-gray-500 text-[10px] uppercase tracking-wider font-semibold">Deployment Summary</span>
                        <button 
                            onClick={downloadLogs} 
                            className="text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
                            title="Download Logs"
                        >
                            <Download className="w-3 h-3" />
                            <span className="text-[10px]">Download</span>
                        </button>
                    </div>
                    <div className="max-h-32 overflow-y-auto">
                        <pre className="whitespace-pre-wrap">{logs.slice(-500)}</pre>
                    </div>
                </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {step === 'success' && (
            <div className="p-6 border-t border-gray-200 bg-white flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="hidden md:block text-sm text-gray-500">
                    <span className="font-medium text-gray-900">Framework:</span> {siteData?.framework}
                </div>
                <button 
                    onClick={handleFinalize}
                    className="w-full md:w-auto bg-gray-900 hover:bg-black text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
                >
                    Go to Dashboard
                </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default DeployModal;