import React, { useState } from 'react';
import { AuditFormData } from '../types';

interface AuditFormProps {
  onSubmit: (data: AuditFormData) => void;
  isLoading: boolean;
}

const AuditForm: React.FC<AuditFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<AuditFormData>({
    brandName: '',
    websiteUrl: '',
    industry: '',
    competitors: '',
    description: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-zinc-900/30 border border-zinc-800 p-8 backdrop-blur-sm">
      <div className="mb-8">
        <h2 className="text-2xl font-light text-white mb-2 tracking-tight">
          Analyze Presence
        </h2>
        <p className="text-zinc-500 text-sm">
          Simulate LLM perception for your entity.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-zinc-500">Brand Name</label>
            <input
              required
              name="brandName"
              value={formData.brandName}
              onChange={handleChange}
              placeholder="e.g. Acme Corp"
              className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:border-white outline-none transition-colors placeholder-zinc-700"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-wider text-zinc-500">Website URL</label>
            <input
              required
              type="url"
              name="websiteUrl"
              value={formData.websiteUrl}
              onChange={handleChange}
              placeholder="e.g. https://acme.com"
              className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:border-white outline-none transition-colors placeholder-zinc-700"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-500">Industry</label>
          <input
            required
            name="industry"
            value={formData.industry}
            onChange={handleChange}
            placeholder="e.g. SaaS"
            className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:border-white outline-none transition-colors placeholder-zinc-700"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-500">Competitors (Comma separated)</label>
          <input
            name="competitors"
            value={formData.competitors}
            onChange={handleChange}
            placeholder="e.g. CompetitorA, CompetitorB"
            className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:border-white outline-none transition-colors placeholder-zinc-700"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-wider text-zinc-500">Context</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            placeholder="Brief description of the entity..."
            className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:border-white outline-none transition-colors resize-none placeholder-zinc-700"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 font-medium text-sm tracking-widest uppercase transition-all border
            ${isLoading 
              ? 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed' 
              : 'bg-white text-black border-white hover:bg-black hover:text-white'
            }`}
        >
          {isLoading ? 'Processing Simulation...' : 'Initialize Audit'}
        </button>
      </form>
    </div>
  );
};

export default AuditForm;