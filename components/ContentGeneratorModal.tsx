
import React, { useState, useEffect } from 'react';
import { generateMarketingContent } from '../services/geminiService';
import { PillarScore, Recommendation } from '../types';

interface ContentGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  brandName: string;
  industry: string;
  brandContext: string;
  initialPlatform?: 'Blog' | 'LinkedIn' | 'Strategy';
  initialTopic?: string;
  initialOutline?: string[];
  pillarScores?: PillarScore[];
  recommendations?: Recommendation[];
}

const TONES = [
  "Professional & Authoritative",
  "Conversational & Relatable",
  "Technical & Deep",
  "Viral & High Energy",
  "Empathetic & Helpful"
];

const ContentGeneratorModal: React.FC<ContentGeneratorModalProps> = ({
  isOpen,
  onClose,
  brandName,
  industry,
  brandContext,
  initialPlatform = 'Blog',
  initialTopic = '',
  initialOutline = [],
  pillarScores,
  recommendations
}) => {
  const [platform, setPlatform] = useState<'Blog' | 'LinkedIn' | 'Strategy'>(initialPlatform);
  const [topic, setTopic] = useState(initialTopic);
  const [tone, setTone] = useState(TONES[0]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState('');
  const [relatedTopics, setRelatedTopics] = useState<string[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  // Reset state when modal opens with new props
  useEffect(() => {
    if (isOpen) {
      setPlatform(initialPlatform);
      setTopic(initialTopic);
      setGeneratedContent('');
      setRelatedTopics([]);
      setTone(TONES[0]);
      setIsCopied(false);
    }
  }, [isOpen, initialPlatform, initialTopic]);

  // Dynamic Prompt Logic
  const getSmartPrompts = () => {
    const smartPrompts = [];

    // 1. Suggest based on Weakest Pillar
    if (pillarScores && pillarScores.length > 0) {
      // Find weakest pillar relative to industry average or absolute score
      const weakest = [...pillarScores].sort((a, b) => a.brandScore - b.brandScore)[0];
      
      if (weakest && weakest.brandScore < 75) {
        if (weakest.criteria.toLowerCase().includes("content")) {
           smartPrompts.push({
             label: "Boost Content Depth",
             topic: `The Comprehensive Guide to ${industry} Workflows and Best Practices`,
             tone: "Technical & Deep"
           });
        } else if (weakest.criteria.toLowerCase().includes("authority")) {
           smartPrompts.push({
             label: "Build Authority",
             topic: `The Future of ${industry}: Strategic Predictions by ${brandName}`,
             tone: "Professional & Authoritative"
           });
        } else if (weakest.criteria.toLowerCase().includes("sentiment")) {
           smartPrompts.push({
             label: "Improve Sentiment",
             topic: `Client Success Story: How ${brandName} Transforms Results`,
             tone: "Empathetic & Helpful"
           });
        }
      }
    }

    // 2. Suggest based on High Impact Recommendations
    if (recommendations && recommendations.length > 0) {
       const highImpact = recommendations.find(r => r.impact === 'High' && r.category === 'Content');
       if (highImpact) {
         // Clean up recommendation title to make it a topic
         const cleanTopic = highImpact.title.replace(/^(Create|Write|Publish)\s+/i, '');
         smartPrompts.push({
           label: "High Impact Fix",
           topic: `Why ${cleanTopic} Matters for ${industry}`,
           tone: "Professional & Authoritative"
         });
       }
    }
    
    return smartPrompts;
  };

  const quickTemplates = [
    { label: "Full Master Plan", topic: "Comprehensive LLM Ranking Strategy", tone: "Professional & Authoritative", platform: 'Strategy' as const },
    { label: "LLM Optimization", topic: "LLM Visibility Optimization Strategies", tone: "Professional & Authoritative", platform: 'Blog' as const },
    { label: "Industry Trends", topic: `Emerging Trends in ${industry || 'the Industry'} for 2025`, tone: "Technical & Deep", platform: 'Blog' as const },
    { label: "Brand Mission", topic: `How ${brandName || 'We'} Are Solving Key Customer Problems`, tone: "Empathetic & Helpful", platform: 'LinkedIn' as const }
  ];

  const smartPrompts = getSmartPrompts();

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!topic) return;
    setIsGenerating(true);
    setIsCopied(false);
    try {
      const result = await generateMarketingContent(
        platform,
        topic,
        tone,
        brandName,
        industry,
        brandContext,
        initialOutline.length > 0 && platform === 'Blog' ? initialOutline : undefined
      );
      setGeneratedContent(result.content);
      setRelatedTopics(result.relatedTopics);
    } catch (error) {
      console.error("Generation failed", error);
      setGeneratedContent("Error generating content. Please try again.");
      setRelatedTopics([]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleTemplateClick = (p: {label: string, topic: string, tone: string, platform?: 'Blog' | 'LinkedIn' | 'Strategy'}) => {
    setTopic(p.topic);
    setTone(p.tone);
    if (p.platform) {
      setPlatform(p.platform);
    }
    if (p.label !== 'Related') {
      // Reset context if starting a fresh suggestion, but keep if continuing a related one
      setRelatedTopics([]);
      setGeneratedContent('');
    } else {
      setGeneratedContent(''); // Clear content to show ready state
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-black border border-zinc-800 w-full max-w-4xl h-[90vh] flex flex-col shadow-2xl animate-fade-in">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-zinc-800">
          <div className="flex items-center gap-3">
             <div className="w-3 h-3 bg-white"></div>
             <h2 className="text-lg font-light tracking-widest uppercase text-white">Content Studio</h2>
          </div>
          <button 
            onClick={onClose}
            className="text-zinc-500 hover:text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Controls (Left Sidebar) */}
          <div className="w-full md:w-1/3 p-6 border-r border-zinc-800 overflow-y-auto space-y-6">
            
            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500">Platform</label>
              <div className="flex border border-zinc-800">
                <button 
                  onClick={() => setPlatform('Blog')}
                  className={`flex-1 py-2 text-[10px] md:text-xs uppercase tracking-wider transition-colors ${platform === 'Blog' ? 'bg-white text-black' : 'bg-black text-zinc-400 hover:bg-zinc-900'}`}
                >
                  Blog Post
                </button>
                <button 
                   onClick={() => setPlatform('LinkedIn')}
                   className={`flex-1 py-2 text-[10px] md:text-xs uppercase tracking-wider transition-colors ${platform === 'LinkedIn' ? 'bg-white text-black' : 'bg-black text-zinc-400 hover:bg-zinc-900'}`}
                >
                  LinkedIn
                </button>
                <button 
                   onClick={() => setPlatform('Strategy')}
                   className={`flex-1 py-2 text-[10px] md:text-xs uppercase tracking-wider transition-colors ${platform === 'Strategy' ? 'bg-white text-black' : 'bg-black text-zinc-400 hover:bg-zinc-900'}`}
                >
                  Full Strategy
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500">
                {platform === 'Strategy' ? 'Strategic Goal' : 'Topic / Title'}
              </label>
              <textarea 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                rows={3}
                className="w-full bg-zinc-900/50 border border-zinc-800 p-3 text-sm text-white focus:border-white outline-none transition-colors placeholder-zinc-600 resize-none"
                placeholder={platform === 'Strategy' ? "e.g. Rank for 'Best AI Tools' in 3 months" : "e.g. The Future of AI in Healthcare"}
              />
              
              {/* Quick Prompts / Related Topics */}
              <div className="pt-2 space-y-4">
                 {relatedTopics.length > 0 ? (
                    <div className="animate-fade-in">
                      <p className="text-[9px] uppercase text-emerald-500 mb-2 font-bold tracking-widest flex items-center gap-2">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                        {platform === 'Strategy' ? 'Recommended Next Steps' : 'Build Topical Cluster'}
                      </p>
                      <div className="flex flex-col gap-2">
                         {relatedTopics.map((rt, i) => (
                           <button
                             key={i}
                             onClick={() => handleTemplateClick({ label: 'Related', topic: rt, tone: tone })}
                             className="text-[10px] p-2 bg-emerald-900/10 border border-emerald-900/30 text-emerald-400 hover:text-white hover:bg-emerald-900/20 transition-all rounded-sm text-left group"
                           >
                             <span className="block font-medium mb-0.5">Next: {rt}</span>
                           </button>
                         ))}
                      </div>
                    </div>
                 ) : (
                   <>
                     {smartPrompts.length > 0 && (
                        <div className="animate-fade-in">
                           <p className="text-[9px] uppercase text-emerald-500 mb-2 font-bold tracking-widest">
                              Smart Suggestions
                           </p>
                           <div className="flex flex-col gap-2">
                              {smartPrompts.map((p, i) => (
                                 <button
                                    key={`smart-${i}`}
                                    onClick={() => handleTemplateClick(p)}
                                    className="text-[10px] p-2 bg-emerald-900/10 border border-emerald-900/30 text-emerald-400 hover:text-white hover:bg-emerald-900/20 transition-all rounded-sm text-left flex items-start gap-2 group"
                                 >
                                    <span className="mt-0.5">★</span>
                                    <div>
                                       <span className="block font-bold mb-0.5">{p.label}</span>
                                       <span className="opacity-70 line-clamp-1">{p.topic}</span>
                                    </div>
                                 </button>
                              ))}
                           </div>
                        </div>
                     )}

                     <div>
                        <p className="text-[9px] uppercase text-zinc-600 mb-2">Quick Templates</p>
                        <div className="flex flex-col gap-2">
                           {quickTemplates.map((p, i) => (
                             <button
                               key={`quick-${i}`}
                               onClick={() => handleTemplateClick(p)}
                               className="text-[10px] p-2 bg-zinc-900/30 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 hover:bg-zinc-800 transition-all rounded-sm text-left flex items-start gap-2 group"
                             >
                               <div>
                                 <span className="block font-bold text-zinc-300 group-hover:text-white mb-0.5">{p.label}</span>
                                 <span className="opacity-70 line-clamp-1">{p.topic}</span>
                               </div>
                             </button>
                           ))}
                        </div>
                     </div>
                   </>
                 )}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] uppercase tracking-widest text-zinc-500">Tone</label>
              <select 
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full bg-zinc-900/50 border border-zinc-800 p-3 text-sm text-white focus:border-white outline-none transition-colors appearance-none"
              >
                {TONES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>

            {platform === 'Blog' && initialOutline.length > 0 && (
               <div className="space-y-2">
                 <label className="text-[10px] uppercase tracking-widest text-zinc-500">Using Context</label>
                 <div className="p-3 bg-zinc-900/30 border border-zinc-800 text-xs text-zinc-400 italic">
                    Generating based on audit outline.
                 </div>
               </div>
            )}

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !topic}
              className={`w-full py-3 mt-4 font-medium text-xs tracking-widest uppercase transition-all border
                ${isGenerating 
                  ? 'bg-zinc-900 border-zinc-800 text-zinc-500 cursor-not-allowed' 
                  : 'bg-white text-black border-white hover:bg-black hover:text-white'
                }`}
            >
              {isGenerating ? 'Generating...' : 'Generate Content'}
            </button>

          </div>

          {/* Preview (Right Main) */}
          <div className="w-full md:w-2/3 bg-zinc-950 flex flex-col">
            <div className="flex-1 p-6 overflow-y-auto">
              {isGenerating ? (
                 <div className="h-full flex flex-col items-center justify-center opacity-50">
                    <div className="w-8 h-8 border-t border-white animate-spin mb-4"></div>
                    <p className="text-zinc-500 text-xs uppercase tracking-widest">Synthesizing...</p>
                 </div>
              ) : generatedContent ? (
                <textarea 
                  className="w-full h-full bg-transparent text-zinc-300 font-mono text-sm leading-relaxed outline-none resize-none"
                  value={generatedContent}
                  onChange={(e) => setGeneratedContent(e.target.value)}
                ></textarea>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-zinc-600">
                   <p className="text-xs uppercase tracking-widest">Ready to generate</p>
                </div>
              )}
            </div>
            
            {generatedContent && (
               <div className="p-4 border-t border-zinc-900 flex justify-end bg-black">
                  <button 
                    onClick={handleCopy}
                    disabled={isCopied}
                    className={`px-4 py-2 border text-xs uppercase tracking-widest transition-all duration-200 flex items-center gap-2
                      ${isCopied 
                        ? 'border-emerald-500 text-emerald-500 bg-emerald-500/10' 
                        : 'border-zinc-700 text-zinc-300 hover:border-white hover:text-white'
                      }`}
                  >
                    {isCopied ? (
                      <>
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                        Copied
                      </>
                    ) : 'Copy to Clipboard'}
                  </button>
               </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default ContentGeneratorModal;
