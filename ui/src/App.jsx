import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FileSearch, FileText, Upload, CheckCircle2, AlertTriangle, XCircle, Loader2, ArrowRightLeft, Download, Trash2, Sparkles, Search, ExternalLink, ShieldCheck, FileCode2 } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

const App = () => {
  const [text, setText] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('System Ready');

  useEffect(() => { pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker; }, []);

  const extractTextFromPDF = async (file) => {
    if (!file) return;
    setLoading(true); setResults(null); setStatus('Reading File...');
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map(item => item.str).join(' ') + '\n';
      }
      setText(fullText); setStatus('File Loaded'); setLoading(false);
    } catch (err) { setError('Error reading PDF.'); setLoading(false); }
  };

  const analyzeContract = async () => {
    if (!text.trim()) return;
    setLoading(true); setStatus('Scanning Clauses...');
    try {
      const response = await axios.post('http://localhost:8001/analyze', { contract_text: text });
      setResults(response.data); setStatus('Scan Complete'); setLoading(false);
    } catch (err) { setError('Connection failed. Backend may be offline.'); setLoading(false); }
  };

  const highlightText = (content, keywords) => {
    if (!keywords || keywords.length === 0) return content;
    let highlightedContent = content;
    keywords.forEach(keyword => {
      const regex = new RegExp(`(${keyword})`, 'gi');
      highlightedContent = highlightedContent.replace(regex, '<mark class="bg-indigo-100 text-indigo-900 px-0.5 rounded font-semibold italic">$1</mark>');
    });
    return <span dangerouslySetInnerHTML={{ __html: highlightedContent }} />;
  };

  const downloadReport = () => {
    if (!results) return;
    let report = `CLAUSEWISE AUDIT REPORT\n${new Date().toLocaleString()}\n\n`;
    results.forEach((item, index) => { report += `${index + 1}. [${item.risk_level}] ${item.risk_summary}\nClause: ${item.clause}\nReason: ${item.reason}\nMitigation: ${item.safer_rewrite}\n\n`; });
    const blob = new Blob([report], { type: 'text/plain' });
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'ClauseWise_Audit.txt'; link.click();
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-slate-900 font-inter text-base antialiased">
      <nav className="h-20 border-b border-slate-200 bg-white sticky top-0 z-50 px-10 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200"><Search className="w-7 h-7 text-white" /></div>
          <span className="text-3xl font-black tracking-tighter text-slate-900 leading-none">Clause<span className="text-indigo-600">Wise</span></span>
        </div>
        <div className="flex items-center gap-6">
             <div className="flex items-center gap-2 px-4 py-2 bg-indigo-50 border border-indigo-100 rounded-full"><ShieldCheck className="w-4 h-4 text-indigo-600" /><span className="text-xs font-black text-indigo-600 uppercase tracking-widest">Logic: v1.3.2</span></div>
             <div className={`px-5 py-2 rounded-full text-xs font-black tracking-widest border transition-all ${loading ? 'bg-amber-50 border-amber-100 text-amber-600 animate-pulse' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>{status.toUpperCase()}</div>
        </div>
      </nav>

      <main className="max-w-[1500px] mx-auto px-10 py-12">
        <div className="flex items-center justify-between mb-16 border-b border-slate-200 pb-8">
          <div>
            <h2 className="text-5xl font-black text-slate-900 tracking-tight leading-tight">Contract Audit Engine</h2>
            <p className="text-slate-500 mt-3 text-lg font-medium leading-relaxed italic border-l-4 border-indigo-500 pl-4">Precision-balanced mitigation strategies through advanced CUAD-LLM architecture.</p>
          </div>
          {results && <button onClick={downloadReport} className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 transition-all shadow-xl shadow-slate-300 uppercase tracking-widest"><Download className="w-5 h-5" /> Download Report</button>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="bg-white rounded-[40px] border border-slate-200 shadow-xl overflow-hidden sticky top-32">
              <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between font-black text-sm uppercase tracking-widest text-slate-700">
                <div className="flex items-center gap-3"><FileCode2 className="w-5 h-5 text-indigo-500" /> Workspace</div>
                <div className="flex gap-6">
                  <button onClick={() => {setText(''); setResults(null);}} className="text-slate-400 hover:text-rose-500 flex items-center gap-2 transition-colors"><Trash2 className="w-4 h-4" /> Clear</button>
                  <label className="text-indigo-600 cursor-pointer hover:text-indigo-800 flex items-center gap-2 transition-colors"><Upload className="w-4.5 h-4.5" /> PDF <input type="file" accept=".pdf" className="hidden" onChange={(e) => extractTextFromPDF(e.target.files[0])} /></label>
                </div>
              </div>
              <textarea className="w-full h-[550px] p-10 bg-white border-none outline-none resize-none font-mono text-base leading-relaxed text-slate-800 custom-scrollbar placeholder:text-slate-300" placeholder="Input legal text..." value={text} onChange={(e) => {setText(e.target.value); setResults(null);}} />
              <div className="p-8 bg-slate-50/50 border-t border-slate-100">
                <button onClick={analyzeContract} disabled={loading || !text.trim()} className="w-full py-6 bg-indigo-600 hover:bg-indigo-700 text-white rounded-3xl font-black text-lg shadow-2xl shadow-indigo-200 transition-all flex items-center justify-center gap-4 uppercase tracking-[0.2em] transform active:scale-95">{loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <FileSearch className="w-6 h-6" />} {loading ? 'Scanning...' : 'Audit Document'}</button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!results && !loading ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-[750px] border-4 border-dashed border-slate-200 rounded-[60px] flex flex-col items-center justify-center text-center p-20 bg-white shadow-sm">
                  <div className="w-24 h-24 bg-indigo-50 rounded-[35%] flex items-center justify-center mb-10 border-2 border-indigo-100"><Sparkles className="w-12 h-12 text-indigo-400" /></div>
                  <h3 className="text-3xl font-black text-slate-900 tracking-tight leading-none">Ready for Scan</h3>
                  <p className="text-slate-400 text-lg mt-6 font-medium italic">Upload a contract on the left to generate a professional risk report.</p>
                </motion.div>
              ) : loading && !results ? (
                <div className="space-y-8">{[1, 2, 3].map(i => <div key={i} className="h-56 bg-white rounded-[40px] border border-slate-200 animate-pulse" />)}</div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-12 pb-32">
                  <div className="grid grid-cols-3 gap-8">
                    {[ {l: 'Critical High', v: results.filter(r => r.risk_level === 'HIGH').length, c: 'text-rose-600' }, {l: 'Moderate', v: results.filter(r => r.risk_level === 'MEDIUM').length, c: 'text-amber-500' }, {l: 'Scanned', v: results.length, c: 'text-indigo-600' } ].map((s, i) => (
                      <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-200 shadow-xl flex flex-col items-center text-center"><p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">{s.l}</p><p className={`text-5xl font-black ${s.c}`}>{s.v}</p></div>
                    ))}
                  </div>

                  {results.map((item, index) => (
                    <motion.div key={index} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.08 }} className="bg-white border border-slate-200 rounded-[50px] overflow-hidden shadow-2xl group border-b-8 border-b-slate-100">
                      <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-white group-hover:bg-slate-50 transition-colors">
                        <div className="flex items-center gap-6">
                          <div className={`w-14 h-14 rounded-3xl flex items-center justify-center shadow-lg ${item.risk_level === 'HIGH' ? 'bg-rose-50 text-rose-600' : 'bg-amber-50 text-amber-600'}`}>
                            {item.risk_level === 'HIGH' ? <XCircle className="w-8 h-8"/> : <AlertTriangle className="w-8 h-8"/>}
                          </div>
                          <div><h4 className="text-xl font-black text-slate-900 tracking-tight">{item.risk_summary}</h4><p className={`text-xs font-black uppercase tracking-[0.2em] mt-1 ${item.risk_level === 'HIGH' ? 'text-rose-500' : 'text-amber-500'}`}>{item.risk_level} SEVERITY</p></div>
                        </div>
                        <ExternalLink className="w-6 h-6 text-slate-200 hover:text-indigo-400 transition-all cursor-pointer" />
                      </div>
                      <div className="p-10 space-y-10">
                        <div className="p-8 bg-slate-50 rounded-[35px] border border-slate-100 shadow-inner">
                           <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-3">Primary Evidence</p>
                           <p className="text-base text-slate-700 italic font-medium leading-relaxed">"{highlightText(item.clause, item.highlight)}"</p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                          <div className="space-y-4">
                            <p className="text-xs font-black text-rose-500 uppercase tracking-[0.2em]">Legal Impact</p>
                            <p className="text-lg text-slate-700 leading-relaxed font-bold border-l-4 border-rose-500 pl-6">{item.reason}</p>
                          </div>
                          <div className="space-y-4">
                            <p className="text-xs font-black text-emerald-600 uppercase tracking-[0.2em]">Proposed Mitigation</p>
                            <div className="bg-emerald-50/40 p-8 rounded-[35px] border border-emerald-100 shadow-sm transition-transform hover:-translate-y-1">
                               <p className="text-lg text-emerald-950 font-black leading-relaxed italic">"{item.safer_rewrite}"</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
      <footer className="mt-40 border-t border-slate-200 py-16 bg-white text-slate-400 font-bold text-xs uppercase tracking-[0.2em]">
        <div className="max-w-[1500px] mx-auto px-10 flex justify-between items-center">
           <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center border border-slate-100 text-slate-300 tracking-tighter">CW</div>
              <p>© 2024 ClauseWise Logic protocol</p>
           </div>
           <div className="flex gap-16"><a href="#" className="hover:text-indigo-600">Privacy Infrastructure</a><a href="#" className="hover:text-indigo-600">Security Core</a><a href="#" className="text-indigo-500">v1.3.2-STABLE</a></div>
        </div>
      </footer>
    </div>
  );
};
export default App;