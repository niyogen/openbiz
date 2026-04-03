"use client";

import React, { useState } from 'react';

export default function AgentBuilderWizard() {
  // State maps precisely to the Stage 3 AgentManifest contract
  const [formData, setFormData] = useState({
    businessName: '',
    targetIndustry: 'Customer Support',
    agentName: '',
    systemPrompt: '',
    webSearchEnabled: false,
    smsAlertsEnabled: false,
    llmApiKey: ''
  });

  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'deploying' | 'success'>('idle');

  const handleDeploy = async () => {
    setDeploymentStatus('deploying');
    
    // Construct the strict AgentManifest JSON payload for the Orchestrator
    const payload = {
      businessDetails: {
        businessName: formData.businessName,
        domainSlug: formData.businessName.toLowerCase().replace(/[^a-z0-9]/g, '-'),
        targetIndustry: formData.targetIndustry,
      },
      agentPersona: {
        agentName: formData.agentName || 'Assistant',
        systemPrompt: formData.systemPrompt,
      },
      knowledgeBase: { s3Uris: [] },
      plugins: {
        webSearchEnabled: formData.webSearchEnabled,
        smsAlertsEnabled: formData.smsAlertsEnabled,
        endUserAuthRequired: false,
      },
      billing: { llmApiKey: formData.llmApiKey || 'sk-test-key' }
    };

    console.log("Publishing Stage 3 Contract Payload to Orchestrator:", payload);
    
    try {
      const response = await fetch('http://localhost:8080/api/v1/tenants/provision', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to deploy agent');
      }
      
      console.log("Agent provisioned successfully! Instance ID:", data.openClawInstanceId);
      setDeploymentStatus('success');
    } catch (err: any) {
      console.error("Provisioning Error:", err);
      alert("Deployment failed: " + err.message);
      setDeploymentStatus('idle');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 flex flex-col font-sans">
      <header className="h-16 border-b border-neutral-800 flex items-center px-6 justify-between shrink-0">
        <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          NiyoGen OpenBiz
        </h1>
        <div className="flex items-center gap-4 text-sm text-neutral-400">
          <span>Step 3 of 3: Deploy & Preview</span>
          <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center font-bold text-xs text-white">V1</div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        
        {/* Left Column: Builder Form */}
        <section className="w-1/2 p-10 overflow-y-auto border-r border-neutral-800">
          <div className="max-w-xl mx-auto space-y-8 pb-10">
            <div>
              <h2 className="text-3xl font-semibold mb-2">Configure Your Agent</h2>
              <p className="text-neutral-400">Define exactly how your AI business operates before publishing to the world.</p>
            </div>

            {/* Step 1: Business Fundamentals */}
            <div className="space-y-4 p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
              <h3 className="font-medium text-lg text-white">1. Business Details</h3>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Business Name</label>
                <input 
                  type="text" 
                  value={formData.businessName}
                  onChange={(e) => setFormData({...formData, businessName: e.target.value})}
                  placeholder="e.g. Acme Support" 
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 focus:ring-1 focus:ring-blue-500 outline-none transition-all" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Target Industry</label>
                <select 
                  value={formData.targetIndustry}
                  onChange={(e) => setFormData({...formData, targetIndustry: e.target.value})}
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 focus:ring-1 focus:ring-blue-500 outline-none text-neutral-300">
                  <option>Customer Support</option>
                  <option>Quality Assurance</option>
                  <option>Data Analyst</option>
                </select>
              </div>
            </div>

            {/* Step 2: Agent Brain */}
            <div className="space-y-4 p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
              <h3 className="font-medium text-lg text-white">2. Agent Persona & Rules</h3>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">System Instructions (ReAct Rules)</label>
                <textarea 
                  rows={4} 
                  value={formData.systemPrompt}
                  onChange={(e) => setFormData({...formData, systemPrompt: e.target.value})}
                  placeholder="You are a strict QA inspector. You must review uploaded images step-by-step..." 
                  className="w-full bg-neutral-950 border border-neutral-700 rounded-lg px-4 py-3 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                ></textarea>
              </div>
              <div className="border-2 border-dashed border-neutral-700 rounded-xl p-8 text-center bg-neutral-950/50 hover:bg-neutral-800 transition-colors cursor-pointer group">
                <p className="text-sm font-medium text-neutral-300">Drag & Drop Knowledge Base Files</p>
                <button className="mt-4 px-5 py-2 bg-neutral-800 border border-neutral-700 text-sm font-medium rounded-lg hover:bg-neutral-700 transition-colors">Browse Files</button>
              </div>
            </div>

            {/* Step 3: Plugins & Deploy */}
            <div className="space-y-4 p-6 bg-neutral-900 border border-neutral-800 rounded-xl">
              <h3 className="font-medium text-lg text-white">3. Plugins & Deployment</h3>
              
              <div className="flex items-center justify-between py-3 border-b border-neutral-800">
                <div>
                  <p className="font-medium text-neutral-200">Web Search Engine</p>
                  <p className="text-sm text-neutral-500">Allow agent to search Google</p>
                </div>
                <div 
                  onClick={() => setFormData({...formData, webSearchEnabled: !formData.webSearchEnabled})}
                  className={`w-12 h-6 rounded-full flex items-center p-1 cursor-pointer transition-colors ${formData.webSearchEnabled ? 'bg-blue-600' : 'bg-neutral-600'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${formData.webSearchEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                </div>
              </div>

              <div className="pt-6">
                <button 
                  onClick={handleDeploy}
                  disabled={deploymentStatus === 'deploying' || deploymentStatus === 'success' || formData.businessName.length < 2 || formData.systemPrompt.length < 10}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold text-lg rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {deploymentStatus === 'deploying' ? (
                    <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Provisioning Sandbox...</>
                  ) : deploymentStatus === 'success' ? (
                    <>Deployed Successfully! View Console</>
                  ) : (
                    <>Publish Agent to Live URL</>
                  )}
                </button>
                {(formData.businessName.length < 2 || formData.systemPrompt.length < 10) && (
                  <p className="text-xs text-red-400 text-center mt-3">Required: Business Name & System Prompt</p>
                )}
              </div>

            </div>
          </div>
        </section>

        {/* Right Column: Sandbox Preview */}
        <section className="w-1/2 bg-neutral-950 flex flex-col items-center justify-center p-8 relative">
          
          <div className="absolute top-6 right-6 text-xs text-emerald-400 font-mono bg-emerald-950/40 px-3 py-1.5 rounded-full border border-emerald-800/50 flex items-center gap-2 shadow-lg">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
            Sandbox Connected
          </div>

          <div className="w-full max-w-[400px] h-[750px] bg-neutral-900 border-[10px] border-neutral-800 rounded-[3rem] shadow-2xl flex flex-col overflow-hidden relative">
            <div className="bg-neutral-800 px-6 pt-10 pb-4 border-b border-neutral-700 shadow-sm z-0">
              <h3 className="font-semibold text-center text-white">{formData.businessName || 'Live Test Preview'}</h3>
              <p className="text-xs text-center text-neutral-400 mt-1">OpenClaw Engine: Generating</p>
            </div>

            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-neutral-950/50">
              <div className="bg-neutral-800 self-start max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-neutral-200 leading-relaxed shadow-sm">
                Hi! {formData.systemPrompt ? "I've received your specific system rules and am ready to execute." : "I'm your newly configured agent. Drop a message to test how I respond before you hit Publish!"}
              </div>
            </div>

            <div className="p-4 bg-neutral-900 border-t border-neutral-800">
              <div className="relative">
                <input type="text" placeholder="Type a message..." className="w-full bg-neutral-950 border border-neutral-700 rounded-full pl-5 pr-14 py-3.5 text-sm text-white focus:outline-none" disabled/>
                <button className="absolute right-2 top-2 p-2 bg-blue-600 rounded-full text-white opacity-50 cursor-not-allowed">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4"><path d="M3.105 2.289a.75.75 0 00-.826.95l1.414 4.925A1.5 1.5 0 005.135 9.25h6.115a.75.75 0 010 1.5H5.135a1.5 1.5 0 00-1.442 1.086l-1.414 4.926a.75.75 0 00.826.95 28.896 28.896 0 0015.293-7.154.75.75 0 000-1.115A28.897 28.897 0 003.105 2.289z" /></svg>
                </button>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
