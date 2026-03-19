import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  ShieldCheck, 
  Database, 
  Activity, 
  Plus, 
  Search, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Cpu,
  Lock,
  ExternalLink,
  Wallet
} from 'lucide-react';
import { cn } from './lib/utils';
import { AIModel, InferenceRequest } from './types';

// --- Components ---

const Navbar = () => (
  <nav className="border-b border-white/10 bg-black/50 backdrop-blur-md sticky top-0 z-50">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between h-16">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
            <Brain className="text-black w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">EONference</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-zinc-400">
          <a href="#" className="hover:text-white transition-colors">Marketplace</a>
          <a href="#" className="hover:text-white transition-colors">Models</a>
          <a href="#" className="hover:text-white transition-colors">Verification</a>
          <a href="#" className="hover:text-white transition-colors">Docs</a>
        </div>
        <button className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-full text-sm font-bold hover:bg-emerald-400 transition-all">
          <Wallet size={16} />
          Connect Wallet
        </button>
      </div>
    </div>
  </nav>
);

const SidebarItem = ({ icon: Icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
      active 
        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
        : "text-zinc-500 hover:text-white hover:bg-white/5"
    )}
  >
    <Icon size={18} />
    {label}
  </button>
);

const ModelCard = ({ model, onSelect }: { model: AIModel, onSelect: (m: AIModel) => void }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="bg-zinc-900/50 border border-white/10 rounded-2xl p-6 hover:border-emerald-500/30 transition-all cursor-pointer group"
    onClick={() => onSelect(model)}
  >
    <div className="flex justify-between items-start mb-4">
      <div className="w-12 h-12 bg-zinc-800 rounded-xl flex items-center justify-center group-hover:bg-emerald-500/20 transition-colors">
        <Cpu className="text-zinc-400 group-hover:text-emerald-400" size={24} />
      </div>
      <span className="text-emerald-400 text-xs font-mono font-bold bg-emerald-500/10 px-2 py-1 rounded">
        {model.price}
      </span>
    </div>
    <h3 className="text-white font-bold text-lg mb-1">{model.name}</h3>
    <p className="text-zinc-500 text-sm mb-4">By {model.provider}</p>
    <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
      <ShieldCheck size={14} className="text-emerald-500" />
      ZK-Verified
    </div>
  </motion.div>
);

const RequestRow = ({ request }: { request: InferenceRequest }) => (
  <div className="flex items-center justify-between p-4 border-b border-white/5 hover:bg-white/5 transition-colors">
    <div className="flex items-center gap-4">
      <div className={cn(
        "w-10 h-10 rounded-full flex items-center justify-center",
        request.status === 'completed' ? "bg-emerald-500/10 text-emerald-500" : "bg-zinc-800 text-zinc-500"
      )}>
        {request.status === 'completed' ? <CheckCircle2 size={20} /> : <Clock size={20} />}
      </div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-white font-medium text-sm">#{request.id}</span>
          <span className="text-zinc-500 text-xs">{request.modelId}</span>
        </div>
        <p className="text-zinc-400 text-xs mt-1 truncate max-w-[200px]">{request.input}</p>
      </div>
    </div>
    <div className="flex items-center gap-8">
      <div className="text-right">
        <p className="text-zinc-500 text-[10px] uppercase tracking-wider font-bold">Verification</p>
        <div className="flex items-center gap-1 mt-1">
          <ShieldCheck size={12} className={cn(request.verificationStatus === 'verified' ? "text-emerald-500" : "text-zinc-600")} />
          <span className={cn(
            "text-xs font-bold",
            request.verificationStatus === 'verified' ? "text-emerald-400" : "text-zinc-600"
          )}>
            {request.verificationStatus === 'verified' ? "VERIFIED" : "PENDING"}
          </span>
        </div>
      </div>
      <button className="p-2 hover:bg-white/10 rounded-lg text-zinc-400 transition-colors">
        <ArrowRight size={18} />
      </button>
    </div>
  </div>
);

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'marketplace' | 'dashboard' | 'request'>('marketplace');
  const [models, setModels] = useState<AIModel[]>([]);
  const [results, setResults] = useState<InferenceRequest[]>([]);
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchModels();
    fetchResults();
    const interval = setInterval(fetchResults, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchModels = async () => {
    const res = await fetch('/api/models');
    const data = await res.json();
    setModels(data);
  };

  const fetchResults = async () => {
    const res = await fetch('/api/results');
    const data = await res.json();
    setResults(data);
  };

  const handleRequest = async () => {
    if (!selectedModel || !input) return;
    setLoading(true);
    try {
      const res = await fetch('/api/inference/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelId: selectedModel.id, input })
      });
      const data = await res.json();
      setView('dashboard');
      setInput('');
      setSelectedModel(null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-emerald-500/30">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar */}
          <div className="lg:col-span-3 space-y-2">
            <SidebarItem 
              icon={Activity} 
              label="Marketplace" 
              active={view === 'marketplace'} 
              onClick={() => setView('marketplace')} 
            />
            <SidebarItem 
              icon={Database} 
              label="My Requests" 
              active={view === 'dashboard'} 
              onClick={() => setView('dashboard')} 
            />
            <SidebarItem 
              icon={ShieldCheck} 
              label="Verification Node" 
              active={false} 
              onClick={() => {}} 
            />
            
            <div className="pt-8 px-4">
              <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-emerald-400 mb-2">
                  <Lock size={16} />
                  <span className="text-xs font-bold uppercase tracking-wider">zkVerify Active</span>
                </div>
                <p className="text-zinc-500 text-[11px] leading-relaxed">
                  All inference proofs are being verified on the zkVerify testnet.
                </p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              {view === 'marketplace' && (
                <motion.div
                  key="marketplace"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <div className="flex justify-between items-end">
                    <div>
                      <h1 className="text-4xl font-bold tracking-tight text-white mb-2">EONference Marketplace</h1>
                      <p className="text-zinc-500">Select a verifiable model to run your inference tasks on Horizen EON.</p>
                    </div>
                    <div className="flex items-center gap-2 bg-zinc-900 border border-white/10 rounded-xl px-4 py-2">
                      <Search size={18} className="text-zinc-500" />
                      <input 
                        type="text" 
                        placeholder="Search models..." 
                        className="bg-transparent border-none focus:ring-0 text-sm text-white placeholder:text-zinc-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {models.map(model => (
                      <div key={model.id}>
                        <ModelCard 
                          model={model} 
                          onSelect={(m) => {
                            setSelectedModel(m);
                            setView('request');
                          }} 
                        />
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {view === 'request' && selectedModel && (
                <motion.div
                  key="request"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="max-w-2xl mx-auto"
                >
                  <div className="bg-zinc-900 border border-white/10 rounded-3xl p-8 shadow-2xl">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="w-14 h-14 bg-emerald-500/20 rounded-2xl flex items-center justify-center">
                        <Cpu className="text-emerald-400" size={28} />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-white">{selectedModel.name}</h2>
                        <p className="text-zinc-500 text-sm">Provider: {selectedModel.provider}</p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest mb-2">Input Data</label>
                        <textarea 
                          value={input}
                          onChange={(e) => setInput(e.target.value)}
                          placeholder="Enter your inference input here..."
                          className="w-full bg-black border border-white/10 rounded-2xl p-4 text-white focus:border-emerald-500/50 focus:ring-0 min-h-[150px] transition-all"
                        />
                      </div>

                      <div className="bg-zinc-800/50 rounded-2xl p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Wallet className="text-zinc-500" size={20} />
                          <div>
                            <p className="text-white text-sm font-bold">Cost: {selectedModel.price}</p>
                            <p className="text-zinc-500 text-[10px]">Horizen ZEN (Testnet)</p>
                          </div>
                        </div>
                        <ShieldCheck className="text-emerald-500" size={24} />
                      </div>

                      <button 
                        onClick={handleRequest}
                        disabled={loading || !input}
                        className="w-full bg-emerald-500 text-black font-bold py-4 rounded-2xl hover:bg-emerald-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                        ) : (
                          <>
                            <Activity size={20} />
                            Request Verifiable Inference
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {view === 'dashboard' && (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-white">Inference History</h2>
                    <div className="flex items-center gap-4 text-xs font-mono">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-zinc-400">Live Updates</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-zinc-900/50 border border-white/10 rounded-3xl overflow-hidden">
                    {results.length === 0 ? (
                      <div className="p-20 text-center">
                        <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Search className="text-zinc-600" size={24} />
                        </div>
                        <p className="text-zinc-500">No inference requests found.</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-white/5">
                        {results.map(req => (
                          <div key={req.id}>
                            <RequestRow request={req} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Footer Stats */}
      <div className="fixed bottom-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-t border-white/5 py-3 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center text-[10px] uppercase tracking-[0.2em] font-bold text-zinc-500">
          <div className="flex gap-8">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              zkVerify: <span className="text-emerald-400">Connected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
              Horizen: <span className="text-emerald-400">EON Gobi Testnet</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Activity size={12} />
            Network Load: <span className="text-white">Low</span>
          </div>
        </div>
      </div>
    </div>
  );
}
