
import React, { useState } from 'react';
import { AnalysisResult, Recommendation, SimulatedQuery, RoadmapTask, BlogPost, SocialPost, Directory, WeeklyTask } from '../types';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend } from 'recharts';
import ContentGeneratorModal from './ContentGeneratorModal';

interface DashboardProps {
  data: AnalysisResult;
  onReset: () => void;
  isClientView?: boolean;
}

const ROADMAP_DESCRIPTIONS: Record<string, string> = {
  "LLM Content Optimization": "Refine content so AI models deeply understand its value and prioritize your solutions.",
  "AI Citation Building": "Secure authoritative mentions for your brand within AI-generated content.",
  "AI Chat Platform Ranking": "Targeted strategies to elevate visibility in ChatGPT, Claude, and Perplexity.",
  "Knowledge Graph Enhancement": "Structure data to directly feed AI knowledge graphs as an authoritative source.",
  "SGE Optimization": "Proactive preparation for Google's Search Generative Experience.",
  "Strategic Community Seeding": "Leverage niche communities (Reddit, Quora) to inform AI model learning."
};

const ScoreCard = ({ title, score }: { title: string, score: number }) => (
  <div className="bg-zinc-900/30 border border-zinc-800 p-6 relative overflow-hidden h-full print:border-zinc-200 print:bg-white">
    <h3 className="text-zinc-500 text-xs uppercase tracking-widest mb-4 print:text-black">{title}</h3>
    <div className="flex items-baseline gap-2">
      <span className="text-5xl font-light text-white print:text-black">{score}</span>
      <span className="text-zinc-600 text-sm">/ 100</span>
    </div>
    <div className="w-full h-1 bg-zinc-800 mt-6 print:bg-zinc-200">
      <div className="h-full bg-white print:bg-black" style={{ width: `${score}%` }}></div>
    </div>
  </div>
);

const QueryItem: React.FC<{ query: SimulatedQuery }> = ({ query }) => (
  <div className="border-l-2 border-zinc-800 pl-4 py-2 hover:border-white transition-colors group break-inside-avoid print:border-zinc-300">
    <div className="flex justify-between items-start gap-4 mb-2">
      <h4 className="font-mono text-sm text-zinc-300 group-hover:text-white transition-colors print:text-black">"{query.query}"</h4>
      <div className="flex items-center gap-2">
        {query.brandMentioned ? (
          <span className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold bg-white text-black print:border print:border-black">
            Mentioned
          </span>
        ) : (
          <span className="px-2 py-1 text-[10px] uppercase tracking-wider font-bold border border-zinc-700 text-zinc-500 print:border-zinc-300">
            Missing
          </span>
        )}
      </div>
    </div>
    <p className="text-zinc-500 text-xs leading-relaxed print:text-zinc-600">{query.llmResponseSummary}</p>
    {query.rankPosition > 0 && (
      <div className="mt-2 text-[10px] text-zinc-600 uppercase tracking-wider">
        Rank Position: <span className="text-zinc-300 print:text-black">#{query.rankPosition}</span>
      </div>
    )}
  </div>
);

const RecommendationCard: React.FC<{ rec: Recommendation }> = ({ rec }) => {
  return (
    <div className="bg-zinc-900/20 border border-zinc-800 p-5 hover:bg-zinc-900/40 transition-colors group break-inside-avoid print:border-zinc-200 print:bg-white">
      <div className="flex justify-between items-start mb-3">
        <span className="text-[10px] uppercase tracking-widest text-zinc-500 border-b border-zinc-800 pb-1 print:text-zinc-600">
          {rec.category}
        </span>
        <span className={`text-[10px] uppercase tracking-widest ${rec.impact === 'High' ? 'text-white print:text-black font-bold' : 'text-zinc-600'}`}>
          {rec.impact} Impact
        </span>
      </div>
      <h4 className="font-medium text-zinc-200 mb-2 group-hover:text-white transition-colors text-sm print:text-black">{rec.title}</h4>
      <p className="text-zinc-500 text-xs leading-relaxed print:text-zinc-600">{rec.description}</p>
    </div>
  );
};

const RoadmapItem: React.FC<{ item: RoadmapTask; index: number; isChecked: boolean; onToggle: () => void }> = ({ item, index, isChecked, onToggle }) => {
  return (
    <div className={`flex flex-col md:flex-row gap-6 py-6 border-t border-zinc-800 first:border-0 transition-opacity break-inside-avoid print:border-zinc-200 ${isChecked ? 'opacity-50' : 'opacity-100'}`}>
      <div className="md:w-1/3 flex items-start gap-3">
         <div 
            onClick={onToggle}
            className={`mt-0.5 w-5 h-5 border cursor-pointer flex items-center justify-center transition-colors print:hidden ${isChecked ? 'bg-white border-white' : 'border-zinc-700 hover:border-white'}`}
         >
            {isChecked && <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
         </div>
         <div>
            <h4 className={`text-sm font-medium uppercase tracking-wide transition-colors print:text-black ${isChecked ? 'text-zinc-500 line-through' : 'text-white'}`}>{item.pillar}</h4>
            <p className="text-xs text-zinc-500 leading-relaxed mt-1">
              {ROADMAP_DESCRIPTIONS[item.pillar] || "Optimization Strategy"}
            </p>
         </div>
      </div>
      <div className="md:w-2/3 pl-8 md:pl-0 border-l md:border-l-0 border-zinc-800 print:border-l print:border-zinc-200 print:pl-4">
        <div className={`p-4 border transition-colors print:border-0 print:p-0 ${isChecked ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-900/20 border-zinc-800/50'}`}>
          <span className="text-[10px] text-zinc-600 uppercase tracking-widest block mb-2 print:hidden">Action Plan</span>
          <p className={`text-sm leading-relaxed font-light print:text-black ${isChecked ? 'text-zinc-600' : 'text-zinc-300'}`}>
            {item.specificAction}
          </p>
        </div>
      </div>
    </div>
  );
};

const BlogCard: React.FC<{ blog: BlogPost; onGenerate: (blog: BlogPost) => void }> = ({ blog, onGenerate }) => (
  <div className="bg-zinc-950 border border-zinc-800 p-5 flex flex-col h-full group hover:border-zinc-700 transition-colors print:border-zinc-200 print:bg-white break-inside-avoid">
    <div className="flex justify-between items-start mb-4">
       <span className={`text-[10px] uppercase tracking-widest px-2 py-1 border ${blog.type === 'Owned' ? 'border-white text-white print:border-black print:text-black' : 'border-zinc-700 text-zinc-500 print:border-zinc-400'}`}>
         {blog.type}
       </span>
       <div className="flex gap-1">
         {blog.targetKeywords?.slice(0,2).map((kw, i) => (
           <span key={i} className="text-[9px] text-zinc-600 bg-zinc-900 px-1 py-0.5 print:bg-zinc-100 print:text-zinc-800">{kw}</span>
         ))}
       </div>
    </div>
    <h4 className="text-sm font-medium text-white mb-4 leading-snug print:text-black">{blog.title}</h4>
    <ul className="space-y-2 mt-auto mb-4">
      {blog.outline?.map((point, i) => (
        <li key={i} className="text-xs text-zinc-400 flex gap-2 print:text-zinc-600">
          <span className="text-zinc-700">•</span> {point}
        </li>
      ))}
    </ul>
    <button 
      onClick={() => onGenerate(blog)}
      className="w-full mt-auto border border-zinc-800 text-zinc-400 hover:bg-white hover:text-black hover:border-white text-[10px] uppercase tracking-widest py-2 transition-colors print:hidden"
    >
      Generate Draft
    </button>
  </div>
);

const SocialPostCard: React.FC<{ post: SocialPost }> = ({ post }) => (
  <div className="bg-zinc-900/20 border border-zinc-800 p-5 print:border-zinc-200 print:bg-white break-inside-avoid">
    <div className="flex items-center gap-3 mb-4 border-b border-zinc-800 pb-3 print:border-zinc-200">
      <div className="w-8 h-8 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-400 text-xs print:bg-zinc-200 print:text-black">
        {post.platform === 'LinkedIn_Company' ? 'C' : 'P'}
      </div>
      <div>
        <div className="text-xs font-bold text-white print:text-black">
          {post.platform === 'LinkedIn_Company' ? 'Company Page' : 'Founder/Personal'}
        </div>
        <div className="text-[10px] text-zinc-500">LinkedIn Optimized</div>
      </div>
    </div>
    <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed font-light print:text-black">
      {post.content}
    </p>
    <div className="mt-4 flex gap-2 text-[10px] text-zinc-500 font-mono">
      <span>#AI_Growth</span> <span>#Strategy</span>
    </div>
  </div>
);

const DirectoryItem: React.FC<{ dir: Directory }> = ({ dir }) => (
  <div className="flex justify-between items-center p-3 border-b border-zinc-800 last:border-0 print:border-zinc-200">
    <div>
      <div className="text-sm text-white font-medium print:text-black">{dir.name}</div>
      <div className="text-xs text-zinc-600">{dir.url}</div>
    </div>
    <div className="text-[10px] uppercase tracking-widest text-zinc-500 bg-zinc-900 px-2 py-1 print:bg-zinc-100">
      Auth: {dir.authority}
    </div>
  </div>
);

const TimelineItem: React.FC<{ task: WeeklyTask; onExecute: (task: WeeklyTask) => void; isCompleted: boolean; onToggle: () => void }> = ({ task, onExecute, isCompleted, onToggle }) => {
  const canExecute = task.taskType === 'Blog' || task.taskType === 'LinkedIn_Strategy';
  
  return (
    <div className="flex gap-4 relative pb-8 last:pb-0 break-inside-avoid">
       <div className="flex flex-col items-center">
          <div 
            onClick={onToggle}
            className={`w-6 h-6 rounded-full border flex items-center justify-center text-[10px] cursor-pointer z-10 transition-all print:border-black print:text-black
              ${isCompleted ? 'bg-white border-white text-black' : 'bg-zinc-900 border-zinc-700 text-zinc-400 hover:border-zinc-500'}`}
          >
            {isCompleted ? '✓' : task.week}
          </div>
          <div className="w-px h-full bg-zinc-800 absolute top-6 print:bg-zinc-300"></div>
       </div>
       <div className={`flex-1 border p-4 transition-all group print:border-zinc-200 print:bg-white ${isCompleted ? 'bg-zinc-950 border-zinc-800 opacity-60' : 'bg-zinc-900/20 border-zinc-800/50 hover:border-zinc-700'}`}>
          <div className="flex justify-between items-start mb-2">
             <span className="text-[10px] text-zinc-500 uppercase tracking-widest border border-zinc-800 px-2 py-0.5 rounded-full print:border-zinc-300">
               {task.taskType.replace(/_/g, ' ')}
             </span>
          </div>
          <h4 className={`text-sm font-medium mb-2 print:text-black ${isCompleted ? 'text-zinc-500 line-through' : 'text-white'}`}>{task.title}</h4>
          <p className="text-xs text-zinc-400 leading-relaxed mb-3 print:text-zinc-600">
             {task.description}
          </p>
          {canExecute && !isCompleted && (
            <button 
              onClick={() => onExecute(task)}
              className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-white hover:text-zinc-300 transition-colors print:hidden"
            >
              <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
              Generate Content
            </button>
          )}
       </div>
    </div>
  );
};

// Generate shareable link utility
const generateShareLink = (brandName: string) => {
  const mockId = btoa(brandName + Date.now()).substring(0, 12);
  return `${window.location.origin}?client=${mockId}`;
};

const Dashboard: React.FC<DashboardProps> = ({ data, onReset, isClientView = false }) => {
  const [isGeneratorOpen, setIsGeneratorOpen] = useState(false);
  const [generatorProps, setGeneratorProps] = useState<{
    initialPlatform: 'Blog' | 'LinkedIn' | 'Strategy';
    initialTopic: string;
    initialOutline?: string[];
  }>({ initialPlatform: 'Blog', initialTopic: '' });
  
  // Local state for tracking completion in the session
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({});
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [sharePassword, setSharePassword] = useState('');
  const [generatedLink, setGeneratedLink] = useState('');

  const competitorData = [
    { name: data.brandName, score: data.overallVisibilityScore, isMain: true },
    ...data.competitors.map(c => ({ name: c.name, score: c.visibilityScore, isMain: false }))
  ].sort((a, b) => b.score - a.score);

  const radarData = data.pillarScores?.map(p => ({
    subject: p.criteria,
    A: p.brandScore, // Brand
    B: p.industryAvg, // Competitor/Avg
    fullMark: 100,
  })) || [];

  const openGenerator = (platform: 'Blog' | 'LinkedIn' | 'Strategy', topic: string = '', outline: string[] = []) => {
    setGeneratorProps({ initialPlatform: platform, initialTopic: topic, initialOutline: outline });
    setIsGeneratorOpen(true);
  };

  const handleExecuteTask = (task: WeeklyTask) => {
    const platform = task.taskType === 'LinkedIn_Strategy' ? 'LinkedIn' : 'Blog';
    const contextTopic = `${task.title}: ${task.actionableContext}`;
    openGenerator(platform, contextTopic);
  };

  const toggleTask = (id: string) => {
    setCompletedTasks(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleGenerateLink = () => {
    const link = generateShareLink(data.brandName);
    setGeneratedLink(link);
  };

  const copyLink = () => {
    navigator.clipboard.writeText(generatedLink);
    alert("Secure link copied to clipboard. Use the password you just set to access it.");
    setShareModalOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="animate-fade-in space-y-16 relative pb-32 print:pb-0 print:space-y-8">
      <ContentGeneratorModal 
        isOpen={isGeneratorOpen}
        onClose={() => setIsGeneratorOpen(false)}
        brandName={data.brandName}
        industry={data.industry}
        brandContext={data.summary}
        pillarScores={data.pillarScores}
        recommendations={data.recommendations}
        {...generatorProps}
      />

      {/* Share Modal */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-sm p-6 print:hidden">
          <div className="bg-zinc-950 border border-zinc-800 p-8 max-w-md w-full">
             <h3 className="text-xl text-white font-light mb-2">Create Client Portal</h3>
             <p className="text-zinc-500 text-xs mb-6">Generate a password-protected 6-month access link.</p>
             
             {!generatedLink ? (
               <>
                 <div className="mb-4">
                    <label className="text-[10px] uppercase text-zinc-500 block mb-2">Set Access Password</label>
                    <input 
                      type="password" 
                      value={sharePassword}
                      onChange={(e) => setSharePassword(e.target.value)}
                      className="w-full bg-black border border-zinc-800 p-2 text-white"
                      placeholder="Enter 6-digit PIN"
                    />
                 </div>
                 <div className="flex gap-2">
                    <button 
                      onClick={() => setShareModalOpen(false)}
                      className="flex-1 py-2 border border-zinc-800 text-zinc-400 text-xs uppercase hover:text-white"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={handleGenerateLink}
                      disabled={!sharePassword}
                      className="flex-1 py-2 bg-white text-black text-xs uppercase font-medium hover:bg-zinc-200 disabled:opacity-50"
                    >
                      Generate Link
                    </button>
                 </div>
               </>
             ) : (
               <div className="space-y-4">
                 <div className="bg-zinc-900 p-3 border border-zinc-800 break-all">
                    <p className="text-xs text-zinc-300 font-mono">{generatedLink}</p>
                 </div>
                 <button 
                   onClick={copyLink}
                   className="w-full py-2 bg-emerald-500 text-white text-xs uppercase font-medium hover:bg-emerald-600"
                 >
                   Copy Link & Close
                 </button>
               </div>
             )}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end border-b border-zinc-800 pb-6 gap-6 print:border-zinc-300">
        <div>
          <h2 className="text-4xl font-light text-white tracking-tight mb-2 print:text-black">{data.brandName}</h2>
          <p className="text-zinc-500 text-sm font-mono uppercase tracking-widest print:text-zinc-600">GEO Audit Protocol // {data.industry}</p>
        </div>
        <div className="flex gap-4 print:hidden">
          {!isClientView && (
             <button 
               onClick={() => setShareModalOpen(true)}
               className="px-6 py-2 border border-zinc-700 text-white text-xs uppercase tracking-widest hover:bg-zinc-900 transition-colors"
             >
               Share Report
             </button>
          )}
           <button 
             onClick={handlePrint}
             className="px-6 py-2 border border-zinc-700 text-white text-xs uppercase tracking-widest hover:bg-zinc-900 transition-colors"
           >
             Download PDF
           </button>
          <button 
             onClick={() => openGenerator('Strategy', 'Overall Ranking Strategy')}
             className="px-6 py-2 bg-white border border-white text-black text-xs uppercase tracking-widest hover:bg-zinc-200 transition-colors"
           >
             Create Master Plan
           </button>
          <button 
             onClick={() => openGenerator('Blog')}
             className="px-6 py-2 bg-black border border-zinc-700 text-zinc-300 text-xs uppercase tracking-widest hover:bg-zinc-900 transition-colors"
           >
             Open Studio
           </button>
          <button 
            onClick={onReset}
            className="px-6 py-2 bg-zinc-900 text-zinc-300 text-xs uppercase tracking-widest hover:bg-white hover:text-black transition-colors"
          >
            {isClientView ? 'Logout' : 'New Audit'}
          </button>
        </div>
      </div>

      {/* Problem Analysis Section (The "Why it's not working") */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 print:block print:space-y-8">
        {/* Radar Chart */}
        <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 p-6 flex flex-col print:border-zinc-200 print:bg-white print:break-inside-avoid">
           <div className="mb-6">
              <h3 className="text-lg font-light text-white mb-1 print:text-black">Gap Analysis</h3>
              <p className="text-zinc-500 text-xs">Visualizing the performance deficit against industry leaders.</p>
           </div>
           <div className="flex-1 min-h-[300px] print:h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#27272a" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#71717a', fontSize: 10 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar
                    name={data.brandName}
                    dataKey="A"
                    stroke="#8884d8" 
                    strokeWidth={2}
                    fill="#8884d8"
                    fillOpacity={0.3}
                  />
                  <Radar
                    name="Industry Avg"
                    dataKey="B"
                    stroke="#52525b"
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    fill="transparent"
                    fillOpacity={0.1}
                  />
                  <Legend iconType="rect" wrapperStyle={{ fontSize: '10px', paddingTop: '10px', color: '#000' }} />
                </RadarChart>
              </ResponsiveContainer>
           </div>
        </div>

        {/* Metrics & Explanation */}
        <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
           <div className="bg-black print:bg-white">
              <ScoreCard title="Overall Visibility" score={data.overallVisibilityScore} />
           </div>
           <div className="bg-black border border-zinc-800 p-6 flex flex-col justify-center print:bg-white print:border-zinc-200">
              <h3 className="text-zinc-500 text-xs uppercase tracking-widest mb-4 print:text-black">Competitor Landscape</h3>
              <div className="h-32">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={competitorData} layout="vertical" margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={80} 
                        tick={{fill: '#71717a', fontSize: 10, fontFamily: 'monospace'}} 
                        axisLine={false} 
                        tickLine={false} 
                    />
                    <Tooltip 
                        cursor={{fill: '#18181b'}} 
                        contentStyle={{backgroundColor: '#000000', borderColor: '#27272a', color: '#fff', fontSize: '12px'}} 
                    />
                    <Bar dataKey="score" barSize={16}>
                        {competitorData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.isMain ? '#ffffff' : '#27272a'} />
                        ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
           </div>
           
           {/* Problem Summary Text */}
           <div className="md:col-span-2 bg-zinc-900/10 border border-zinc-800 p-6 print:bg-white print:border-zinc-200">
              <h4 className="text-sm text-white font-medium mb-2 print:text-black">Analysis Summary</h4>
              <p className="text-zinc-400 text-sm leading-relaxed font-light print:text-zinc-700">{data.summary}</p>
           </div>
        </div>
      </div>

      {/* 3-Month Makeover Plan (The "Roadmap") */}
      {data.makeoverPlan?.length > 0 && (
        <div className="border border-zinc-800 bg-black p-8 print:bg-white print:border-zinc-200 print:break-before-page">
          <div className="flex items-center justify-between mb-8">
             <div>
               <h3 className="text-2xl font-light text-white flex items-center gap-3 print:text-black">
                 <span className="w-2 h-2 bg-white print:bg-black"></span>
                 Action Roadmap
               </h3>
               <p className="text-zinc-500 text-sm mt-1">Step-by-step execution plan to close the gap.</p>
             </div>
             <span className="text-xs text-zinc-500 uppercase tracking-widest border border-zinc-800 px-3 py-1 print:hidden">
                {isClientView ? 'Client Mode Active' : 'Planning Mode'}
             </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 print:gap-6">
             {data.makeoverPlan.map((month, i) => (
               <div key={i} className="relative break-inside-avoid">
                  <div className="mb-6 border-b border-zinc-800 pb-4 print:border-zinc-300">
                     <h4 className="text-3xl font-thin text-zinc-700 mb-1 print:text-zinc-400">Month 0{month.month}</h4>
                     <h5 className="text-sm font-medium text-white uppercase tracking-wide print:text-black">{month.theme}</h5>
                  </div>
                  <div className="space-y-0">
                     {month.tasks?.map((task, j) => {
                        const taskId = `m${month.month}-w${task.week}`;
                        return (
                          <TimelineItem 
                            key={j} 
                            task={task} 
                            onExecute={handleExecuteTask}
                            isCompleted={!!completedTasks[taskId]}
                            onToggle={() => toggleTask(taskId)}
                          />
                        );
                     })}
                  </div>
               </div>
             ))}
          </div>
        </div>
      )}

      {/* Strategic Pillars */}
      {data.roadmap?.length > 0 && (
        <div className="border border-zinc-800 bg-black p-8 print:bg-white print:border-zinc-200 print:break-before-page">
           <h3 className="text-xl font-light text-white mb-8 flex items-center gap-3 print:text-black">
             <span className="w-1.5 h-1.5 bg-white print:bg-black"></span>
             Strategic Pillars
           </h3>
           <div className="space-y-2">
             {data.roadmap.map((item, i) => (
               <RoadmapItem 
                 key={i} 
                 item={item} 
                 index={i} 
                 isChecked={!!completedTasks[`pillar-${i}`]}
                 onToggle={() => toggleTask(`pillar-${i}`)}
               />
             ))}
           </div>
        </div>
      )}

      {/* Content Engine Section */}
      {(data.contentStrategy.blogs?.length > 0 || data.contentStrategy.socialPosts?.length > 0) && (
        <div className="space-y-8 pt-8 border-t border-zinc-900 print:border-zinc-300 print:break-before-page">
           <h3 className="text-2xl font-light text-white tracking-tight print:text-black">Tactical Asset Library</h3>
           
           {/* Blog Grid */}
           {data.contentStrategy.blogs?.length > 0 && (
             <div>
                <h4 className="text-sm text-zinc-500 uppercase tracking-widest mb-4 border-l-2 border-white pl-3 print:border-black">Generated Content Plan</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {data.contentStrategy.blogs.map((blog, i) => (
                    <BlogCard key={i} blog={blog} onGenerate={(b) => openGenerator('Blog', b.title, b.outline)} />
                  ))}
                </div>
             </div>
           )}

           <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8">
              {/* Social Posts */}
              {data.contentStrategy.socialPosts?.length > 0 && (
                <div className="break-inside-avoid">
                   <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm text-zinc-500 uppercase tracking-widest border-l-2 border-white pl-3 print:border-black">Social Amplification</h4>
                      <button 
                        onClick={() => openGenerator('LinkedIn')}
                        className="text-[10px] uppercase tracking-widest text-white hover:text-zinc-400 print:hidden"
                      >
                        + Create Custom Post
                      </button>
                   </div>
                   <div className="space-y-6">
                      {data.contentStrategy.socialPosts.map((post, i) => (
                        <SocialPostCard key={i} post={post} />
                      ))}
                   </div>
                </div>
              )}

              {/* Authority & Community */}
              <div className="space-y-8 break-inside-avoid">
                 {/* Directories */}
                 {data.contentStrategy.directories?.length > 0 && (
                   <div>
                      <h4 className="text-sm text-zinc-500 uppercase tracking-widest mb-4 border-l-2 border-white pl-3 print:border-black">Authority Directories</h4>
                      <div className="bg-zinc-900/10 border border-zinc-800 print:bg-white print:border-zinc-200">
                         {data.contentStrategy.directories.map((dir, i) => (
                           <DirectoryItem key={i} dir={dir} />
                         ))}
                      </div>
                   </div>
                 )}

                 {/* Reddit/Quora */}
                 {data.contentStrategy.communityStrategies?.length > 0 && (
                   <div>
                      <h4 className="text-sm text-zinc-500 uppercase tracking-widest mb-4 border-l-2 border-white pl-3 print:border-black">Community Seeding</h4>
                      <div className="grid grid-cols-1 gap-4">
                         {data.contentStrategy.communityStrategies.map((strat, i) => (
                           <div key={i} className="bg-black border border-zinc-800 p-4 print:bg-white print:border-zinc-200">
                             <div className="flex justify-between mb-2">
                               <span className="text-white font-bold print:text-black">{strat.platform}</span>
                               <span className="text-zinc-600 text-[10px] uppercase">Strategy</span>
                             </div>
                             <p className="text-sm text-zinc-400 print:text-zinc-700">{strat.strategy}</p>
                           </div>
                         ))}
                      </div>
                   </div>
                 )}
              </div>
           </div>
        </div>
      )}

      {/* Existing Queries and Recs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 pt-8 border-t border-zinc-900 print:border-zinc-300 print:break-before-page">
        <div>
          <h3 className="text-lg font-light text-white mb-6 flex items-center gap-3 print:text-black">
            <span className="w-1 h-1 bg-white rounded-full print:bg-black"></span>
            Response Simulation
          </h3>
          <div className="space-y-6">
            {data.queries.map((q, i) => (
              <QueryItem key={i} query={q} />
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-lg font-light text-white mb-6 flex items-center gap-3 print:text-black">
            <span className="w-1 h-1 bg-white rounded-full print:bg-black"></span>
            Quick Wins
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {data.recommendations.map((rec, i) => (
              <RecommendationCard key={i} rec={rec} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
