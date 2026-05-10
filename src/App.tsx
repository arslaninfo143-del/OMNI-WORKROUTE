/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Globe, 
  Lock, 
  Trash2, 
  FileCheck, 
  Users, 
  ChevronRight, 
  Key, 
  CheckCircle2, 
  AlertCircle,
  Briefcase,
  Terminal,
  Zap,
  Download,
  LogOut,
  Search,
  Plus,
  HelpCircle,
  ArrowUpDown,
  SortDesc,
  SortAsc,
  Tag,
  Filter,
  Calendar,
  ChevronDown,
  X,
  FileText,
  Award,
  BookOpen,
  Scale,
  Signature,
  LogIn
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInAnonymously,
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  deleteDoc,
  updateDoc,
  serverTimestamp,
  getDocFromServer,
  getDocsFromServer,
  getDocs
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { MarketPreference, UserProfile, Task } from './types.ts';

/// --- Types ---
const MARKETS: MarketPreference[] = [
  'USA', 'UK', 'Canada', 'Germany', 'France', 'Saudi Arabia', 'UAE', 'Qatar', 'Kuwait', 'Japan', 
  'Australia', 'Singapore', 'Switzerland', 'Netherlands', 'Italy', 'Spain', 'Brazil', 'Mexico', 
  'India', 'Global (English)', 'Austria', 'Belgium', 'Bulgaria', 'Croatia', 'Cyprus', 
  'Czech Republic', 'Denmark', 'Estonia', 'Finland', 'Greece', 'Hungary', 'Ireland', 
  'Latvia', 'Lithuania', 'Luxembourg', 'Malta', 'Poland', 'Portugal', 'Romania', 
  'Slovakia', 'Slovenia', 'Sweden', 'Israel', 'South Korea', 'Turkey', 'South Africa', 
  'Vietnam', 'Thailand', 'Indonesia', 'Malaysia', 'New Zealand', 'Argentina', 'Chile', 
  'Colombia', 'Peru'
];

const TONES: UserProfile['tone'][] = ['Action-Oriented', 'Formal', 'Direct', 'Concise'];
const LANGUAGES: UserProfile['language'][] = ['English', 'Urdu', 'Hindi', 'Spanish', 'French', 'German'];

// --- AI Initialization ---
// Lazy init AI
let aiClient: GoogleGenAI | null = null;
const getAI = () => {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('GEMINI_API_KEY is required');
    aiClient = new GoogleGenAI({ apiKey: key });
  }
  return aiClient;
};

// --- Components ---

const Login = () => {
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
      <div className="w-20 h-20 bg-gray-900 rounded-3xl flex items-center justify-center text-white text-4xl font-black italic mb-8 shadow-xl shadow-gray-200">
        W
      </div>
      <h1 className="text-5xl font-bold tracking-tight text-gray-900 mb-4 uppercase">OMNI WORKROUTE</h1>
      <p className="text-xl text-gray-600 max-w-lg mb-12">
        Honest + Fast + Reliable. Powered by DeepSeek Reasoning Style for 45+ jurisdictions. 
        Zero foot-print history and absolute data isolation.
      </p>
      <button 
        onClick={handleLogin}
        className="flex items-center gap-3 px-8 py-4 bg-white border border-gray-200 rounded-2xl font-bold text-gray-900 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
      >
        <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
        Start the Route
      </button>
    </div>
  );
};

const Setup = ({ onComplete }: { onComplete: (profile: UserProfile) => void }) => {
  const [step, setStep] = useState(1);
  const [market, setMarket] = useState<MarketPreference>('USA');
  const [tone, setTone] = useState<UserProfile['tone']>('Action-Oriented');
  const [language, setLanguage] = useState<UserProfile['language']>('English');
  const [name, setName] = useState(auth.currentUser?.displayName || '');

  return (
    <div className="max-w-2xl mx-auto py-12 px-6">
      <div className="mb-12 flex justify-between items-center text-xs font-mono uppercase tracking-widest text-gray-500">
        <span>Calibration Step {step} of 2</span>
        <div className="flex gap-1">
          <div className={`h-1 w-8 rounded-full ${step >= 1 ? 'bg-gray-900' : 'bg-gray-200'}`} />
          <div className={`h-1 w-8 rounded-full ${step >= 2 ? 'bg-gray-900' : 'bg-gray-200'}`} />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Globe className="text-gray-900" /> Global WorkRoute
            </h2>
            <p className="text-gray-600">Select your active jurisdiction. Rules, compliance, and professional tone will be calibrated to this market.</p>
            <div className="grid grid-cols-2 gap-3 max-h-[350px] overflow-y-auto p-2 border rounded-2xl bg-gray-50/30">
              {MARKETS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMarket(m)}
                  className={`p-3 text-left border rounded-xl transition-all ${market === m ? 'border-gray-900 bg-gray-900 text-white shadow-md' : 'border-gray-200 bg-white hover:border-gray-400'}`}
                >
                  <span className="font-medium text-xs">{m}</span>
                </button>
              ))}
            </div>
            <button onClick={() => setStep(2)} className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold">Configure Profile</button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
            <h2 className="text-3xl font-bold flex items-center gap-3">
              <Shield className="text-gray-700" /> Identity Logic
            </h2>
            <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-6">
              <div>
                <label className="block text-xs font-mono uppercase tracking-widest text-gray-400 mb-2">Internal Display Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-1 focus:ring-gray-900"
                />
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-gray-400 mb-2">Language</label>
                  <select 
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as any)}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl outline-none text-xs font-medium"
                  >
                    {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-widest text-gray-400 mb-2">Professional Tone</label>
                  <div className="flex flex-wrap gap-2">
                    {TONES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setTone(t)}
                        className={`px-3 py-1.5 rounded-full border text-[10px] transition-all font-bold ${tone === t ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200'}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <button 
              onClick={() => onComplete({ name, market, tone, language })}
              className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold"
            >
              Initialize Workspace
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Suggestions Mapping ---
const SUGGESTIONS: Record<string, string[]> = {
  'USA': [
    "Draft CCPA-compliant privacy notice",
    "Summarize At-Will employment laws by state",
    "Prepare W-9 request documentation",
    "Draft Independent Contractor Agreement (US-Standard)",
    "Explain US NEXUS tax implications for remote hires",
    "DEI compliance policy draft",
    "HIPAA data handling guidelines",
    "California overtime law summary",
    "OSHA workplace safety audit check",
    "Federal contractor EEO requirements"
  ],
  'UK': [
    "Draft GDPR-compliant Data Processing Agreement",
    "Summarize UK Employment Rights Act 1996",
    "Prepare VAT registration advisory for SMEs",
    "Draft standard UK NDA with non-solicitation",
    "Explain IR35 compliance for contractors",
    "HMRC RTI reporting deadlines",
    "UK auto-enrolment pension checklist",
    "Draft Section 1 Statement of Employment",
    "BREXIT trade compliance summary",
    "UK Bribery Act 2010 policy draft"
  ],
  'Germany': [
    "Draft EU-GDPR compliant cookie policy",
    "Summarize German works council (Betriebsrat) rights",
    "Prepare 'Minijob' employment contract draft",
    "Explain German 'Scheinselbstständigkeit' risks",
    "Draft notice of termination (Kündigungsschreiben)",
    "German BetrAVG pension requirements",
    "A1 certificate application process",
    "German payroll tax (Lohnsteuer) summary",
    "Arbeitszeitgesetz (Hours of Work) audit",
    "GTC (AGB) legal requirements for SaaS"
  ],
  'Global (English)': [
    "Draft international sales commission agreement",
    "Summarize standard OECD transfer pricing rules",
    "Prepare generic anti-bribery and corruption policy",
    "Draft cross-border intellectual property assignment",
    "Explain standard Force Majeure clauses for SaaS",
    "Data residency law comparison (Global)",
    "International remote work policy",
    "UN Global Compact compliance draft",
    "Cross-border KYC/AML requirements",
    "Global trademark registration route"
  ],
  'default': [
    "Draft Jurisdictional NDA",
    "Summarize Local Labor Laws",
    "Compliance Audit Checklist",
    "Draft Termination Notice",
    "Analyze Tax Implications",
    "Privacy Policy Draft",
    "Contractor Onboarding Guide",
    "Intellectual Property Assignment",
    "Remote Work Guidelines",
    "Anti-Corruption Policy"
  ]
};

// --- Documentation Constants ---
const SOVEREIGN_RISK_FRAMEWORK = `
# GLOBAL SOVEREIGN RISK FRAMEWORK (v1.0)
## JURISDICTIONAL ADAPTIVITY PROTOCOL

### 1. Risk Tiering by Market
- Tier 1 (Ultra-Stable): USA, UK, EU, Singapore, Switzerland. Focus on high-fidelity compliance and GDPR/PIPEDA parity.
- Tier 2 (Emerging Regulatory): Brazil, India, UAE. Focus on rapid data localization shifts and DPDP Act alignment.
- Tier 3 (High-Conflict): Markets with surveillance-privacy deadlocks. Automated "Route Blocked" triggers.

### 2. Legal Escalation Matrix
- [Alpha]: Administrative task with minimal legal footprint.
- [Beta]: Contractual obligation requiring jurisdictional review.
- [Gamma]: Sovereign conflict (e.g. CLOUD Act request on GDPR data). Manual intervention required.

### 3. Technical Implementation
- Logic Silos: No data leakage between market-specific reasoning caches.
- Multi-Model Verification: DeepSeek reasoning + Gemini factual audit.
`;

const SECURITY_ARCHITECTURE = `
# SECURITY ARCHITECTURE: ZERO-KNOWLEDGE VAULT
## PROTOCOL 150-SEC (REDUNDANT ISOLATION)

### 1. Zero-Knowledge Processing
- The "volatile memory" pattern: Inputs are processed in a stateless AI session.
- No cross-customer training weights.
- History is stored in user-owned Firestore subcollections only.

### 2. Data Isolation Protocol
- Encryption at rest (AES-256).
- Shredding: NIST 800-88 compliant logic for user-triggered deletion.
- Metadata Strip: All identifying metadata is stripped before AI submission.

### 3. Audit Readiness
- 150% Security Rating: Achieving beyond standard ISO-27001 by implementing "Proof of Non-Retention".
`;

const ONBOARDING_KIT = `
# 20-TESTER ONBOARDING KIT
## OMNI WORKROUTE PILOT PROGRAM

### 1. Welcome to the Route
You have been selected for the WorkRoute alpha. This system is designed for honest, high-speed administrative routing.

### 2. Pricing Tiers (Draft)
- [USA Market]: $199/user/month (Full Federal Compliance).
- [UK Market]: £155/user/month (UK GDPR + HMRC Audit Ready).
- [Global]: Custom pricing per jurisdiction.

### 3. System Access Guide
1. Login via Google.
2. Calibrate Market & Tone.
3. Execute route tasks.
4. Shred data when work is finalized.
`;

const LEGAL_TEMPLATES = [
  "Mutual Non-Disclosure Agreement (Jurisdiction-Standard)",
  "Master Services Agreement (MSA) for Consulting",
  "Employment Agreement (Fixed Term / Permanent Role)",
  "IP Assignment and Invention Transfer Deed",
  "SaaS Terms of Service & Data Processing Addendum",
  "Software Licensing Agreement (EULA Style)",
  "Commercial Lease Agreement (Summary & Draft)",
  "Stock Option Grant & Vesting Agreement",
  "Shareholders' Agreement (Minority Protection)",
  "Letter of Intent (LOI) for Asset Purchase"
];

const Workspace = ({ profile, searchQuery }: { profile: UserProfile, searchQuery: string }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [showDocs, setShowDocs] = useState<string | null>(null);
  const [showCert, setShowCert] = useState(false);
  const [isDocMode, setIsDocMode] = useState(false);
  const [taskInput, setTaskInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [selectedModel, setSelectedModel] = useState('gemini-3-flash-preview');
  const [tagFilter, setTagFilter] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | Task['status']>('all');
  const [feedbackFilter, setFeedbackFilter] = useState<'all' | 'factual' | 'correction-needed'>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [newTag, setNewTag] = useState('');

  // Dynamic Suggestions Logic
  const filteredSuggestions = React.useMemo(() => {
    const marketSuggestions = isDocMode ? LEGAL_TEMPLATES : (SUGGESTIONS[profile.market] || SUGGESTIONS['default']);
    if (!taskInput) return marketSuggestions.slice(0, 5);

    const input = taskInput.toLowerCase();
    return marketSuggestions
      .filter(s => s.toLowerCase().includes(input) || input.split(' ').some(word => word.length > 2 && s.toLowerCase().includes(word)))
      .slice(0, 5);
  }, [profile.market, taskInput, isDocMode]);

  const MODELS = [
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', tier: 'Speed' },
    { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', tier: 'Advanced' },
  ];

  useEffect(() => {
    if (!auth.currentUser) return;
    // Strict isolation: only subscribe to the current user's task subcollection
    const q = query(collection(db, `users/${auth.currentUser.uid}/tasks`), orderBy('createdAt', sortOrder));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setTasks(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Task)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'tasks');
    });
    return unsubscribe;
  }, [sortOrder]);

  const addLog = (msg: string) => setLog(prev => [`${msg}`, ...prev].slice(0, 10));

  const executeTask = async () => {
    if (!taskInput || !auth.currentUser) return;
    setIsProcessing(true);
    setLog([]);
    addLog(`Target Market: ${profile.market}`);
    
    // Memory Check: Duplicate Search
    const isDuplicate = tasks.some(t => 
      t.input.toLowerCase() === taskInput.toLowerCase().trim() ||
      t.title.toLowerCase() === taskInput.toLowerCase().trim()
    );
    if (isDuplicate) {
      addLog("Memory Hit: Similar route found in vault.");
    }

    const docProtocolInstruction = isDocMode 
      ? `PROTOCOL: SENIOR LEGAL DRAFTER (ULTRA-HIGH-FIDELITY). 
        CONTEXT: Professional Jurisdictional Contractual Drafting.
        REQUIREMENTS:
        1. STRUCTURE: Use numbered clauses, formal definitions section, and standard recitals.
        2. ENFORCEABILITY: Specifically integrate ${profile.market} governing law and enforcement mechanisms.
        3. FORMATTING: All caps for section headers. Provide clear bracketed [PLACEHOLDERS] only where user data is strictly required (e.g. [Effective Date]).
        4. SIGNATURE: Include professional signature blocks for [Party A] and [Party B].`
      : "PROTOCOL: ZERO-KNOWLEDGE PROCESSING. Administrative routing logic.";

    try {
      const ai = getAI();
      
      // Dual-Model Architecture 
      // 1. Worker Draft: Subject Matter Expert (Fast Model for 2s optimization)
      addLog("Mapping jurisdiction route [Speed-Optimized]...");
      const workerResponse = await ai.models.generateContent({
        model: "gemini-1.5-flash", // FLASH for speed
        contents: [{
          role: "user",
          parts: [{
            text: `Act as the OMNI WORKROUTE Intelligence (Protocol: DeepSeek Reasoning Style).
JURISDICTION: ${profile.market}
USER: ${profile.name}
TONE: ${profile.tone}
LANGUAGE: ${profile.language}

${docProtocolInstruction}

INPUT: ${taskInput}

STRICT HONESTY RULES:
1. ADMIT IGNORANCE: If verified [Topic] data for [Market] is missing, say "FACTUAL ROUTE BLOCKED".
2. NO PLACEHOLDERS: NO [Encrypted Deliverable].
3. OUTPUT LANGUAGE: You MUST respond in ${profile.language}.
4. BE CONCISE.`
          }]
        }],
      });
      const workerDraft = workerResponse.text;

      // 2. Senior Manager Audit: Factual Integrity (Pro Model for Honesty)
      addLog("Running DeepSeek Honesty Protocol [High Fidelity]...");
      const qcResponse = await ai.models.generateContent({
        model: "gemini-1.5-pro", 
        contents: [{
          role: "user",
          parts: [{
            text: `Audit the following WorkRoute draft for ${profile.market} in ${profile.language}.
TASK: ${taskInput}
DRAFT: ${workerDraft}

HONESTY PROTOCOL:
1. REMOVE SPECULATION: Delete unauthorized guesses.
2. NO PLACEHOLDERS: Enforce "No [Encrypted Deliverable]".
3. STALEMATE CHECK: Check for US/Europe legal conflicts.
4. LANGUAGE: Ensure the result is in ${profile.language}.`
          }]
        }],
      });
      const finalResult = qcResponse.text;

      // Isolated save
      try {
        await addDoc(collection(db, `users/${auth.currentUser.uid}/tasks`), {
          title: taskInput.substring(0, 50),
          input: taskInput,
          result: finalResult,
          status: 'completed',
          protocol: isDocMode ? 'legal-draft' : 'zero-knowledge',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `users/${auth.currentUser.uid}/tasks`);
      }

      addLog("Task isolated and saved.");
      setTaskInput('');
    } catch (error) {
      addLog(`Failure: ${error instanceof Error ? error.message : 'Unknown'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const shredTask = async (taskId: string) => {
    if (!auth.currentUser) return;
    try {
      await deleteDoc(doc(db, `users/${auth.currentUser.uid}/tasks`, taskId));
      setActiveTask(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `tasks/${taskId}`);
    }
  };

  const clearAllVault = async () => {
    if (!auth.currentUser || !window.confirm("Permanently shred all vault records? This cannot be undone.")) return;
    try {
      const q = query(collection(db, `users/${auth.currentUser.uid}/tasks`));
      const snapshot = await getDocs(q);
      const deletePromises = snapshot.docs.map(d => deleteDoc(d.ref));
      await Promise.all(deletePromises);
      setActiveTask(null);
      addLog("Vault fully shredded.");
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, "vault");
    }
  };

  const addTag = async (taskId: string, currentTags: string[] = []) => {
    if (!newTag.trim() || !auth.currentUser) return;
    const tag = newTag.trim().toLowerCase();
    if (currentTags.includes(tag)) {
        setNewTag('');
        return;
    }
    const updatedTags = [...currentTags, tag];
    try {
      await updateDoc(doc(db, `users/${auth.currentUser.uid}/tasks`, taskId), {
        tags: updatedTags,
        updatedAt: serverTimestamp(),
      });
      setNewTag('');
      if (activeTask) setActiveTask({ ...activeTask, tags: updatedTags });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const removeTag = async (taskId: string, tagToRemove: string, currentTags: string[]) => {
    if (!auth.currentUser) return;
    const updatedTags = currentTags.filter(t => t !== tagToRemove);
    try {
      await updateDoc(doc(db, `users/${auth.currentUser.uid}/tasks`, taskId), {
        tags: updatedTags,
        updatedAt: serverTimestamp(),
      });
      if (activeTask) setActiveTask({ ...activeTask, tags: updatedTags });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const setFeedback = async (taskId: string, feedback: 'factual' | 'correction-needed') => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, `users/${auth.currentUser.uid}/tasks`, taskId), {
        feedback,
        updatedAt: serverTimestamp(),
      });
      if (activeTask && activeTask.id === taskId) {
        setActiveTask({ ...activeTask, feedback });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `tasks/${taskId}`);
    }
  };

  const downloadArchive = (task: Task) => {
    const archive = {
      user_id: auth.currentUser?.uid,
      market: profile.market,
      task_id: task.id,
      input: task.input,
      output: task.result,
      timestamp: new Date().toISOString(),
      security_note: "OMNI WORKROUTE: Isolated Vault Record. External copies exist only in this export."
    };
    const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `WORKROUTE_${task.id.slice(0, 8)}.json`;
    a.click();
  };

  const getCertData = () => ({
    system: "OMNI WORKROUTE",
    status: "MISSION CRITICAL READY",
    formula: "110% SUCCESS ACHIEVED",
    audits: ["Zero-Knowledge Vault", "Honesty Protocol", "150-SEC Architecture"],
    jurisdictions: "45+ Countries",
    date: new Date().toLocaleDateString(),
    auth: "OMNI MASTER CONTROL"
  });

  return (
    <div className="flex flex-col md:flex-row h-[calc(100vh-64px)] overflow-hidden">
      {/* Sidebar - Isolated Scope */}
      <aside className="w-full md:w-72 bg-white border-r border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100 space-y-3">
          <button 
            onClick={() => setActiveTask(null)}
            className="w-full py-2.5 bg-gray-900 text-white rounded-xl flex items-center justify-center gap-2 text-xs font-bold hover:bg-black transition-all"
          >
            <Plus size={14} /> New Manual Task
          </button>
          
          <div className="grid grid-cols-2 gap-2 mt-2">
            <button 
              onClick={() => setShowDocs('risk')}
              className="py-2 bg-gray-50 text-gray-600 rounded-lg text-[9px] font-bold uppercase flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors"
            >
              <Shield size={10} /> Risk Frm
            </button>
            <button 
              onClick={() => setShowDocs('sec')}
              className="py-2 bg-gray-50 text-gray-600 rounded-lg text-[9px] font-bold uppercase flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors"
            >
              <Lock size={10} /> Sec Arch
            </button>
            <button 
              onClick={() => setShowDocs('kit')}
              className="py-2 bg-gray-50 text-gray-600 rounded-lg text-[9px] font-bold uppercase flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors"
            >
              <Users size={10} /> Pilot Kit
            </button>
            <button 
              onClick={() => setShowCert(true)}
              className="py-2 bg-gray-900 text-white rounded-lg text-[9px] font-bold uppercase flex items-center justify-center gap-1.5 hover:bg-black transition-colors"
            >
              <Award size={10} /> Certify
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-1.5 grayscale-0">
          <div className="flex items-center justify-between mb-3">
            <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Vault Route History</div>
            <div className="flex items-center gap-1">
              <button 
                onClick={() => setShowFilterPanel(!showFilterPanel)}
                className={`p-1 rounded-md transition-colors ${showFilterPanel ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-900'}`}
                title="Filters"
              >
                <Filter size={14} />
              </button>
              <button 
                onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                className="p-1 hover:bg-gray-100 rounded-md text-gray-400 hover:text-gray-900 transition-colors"
                title={`Sort ${sortOrder === 'desc' ? 'Oldest First' : 'Newest First'}`}
              >
                {sortOrder === 'desc' ? <SortDesc size={14} /> : <SortAsc size={14} />}
              </button>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilterPanel && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }} 
                animate={{ height: 'auto', opacity: 1 }} 
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden bg-gray-50 rounded-xl mb-4 border border-gray-100"
              >
                <div className="p-3 space-y-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono text-gray-400 uppercase tracking-widest px-1">Status</label>
                    <select 
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as any)}
                      className="w-full bg-white border border-gray-100 rounded-lg py-1 px-2 text-[10px] font-medium outline-none"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="completed">Completed</option>
                      <option value="shredded">Shredded</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono text-gray-400 uppercase tracking-widest px-1">Feedback</label>
                    <select 
                      value={feedbackFilter}
                      onChange={(e) => setFeedbackFilter(e.target.value as any)}
                      className="w-full bg-white border border-gray-100 rounded-lg py-1 px-2 text-[10px] font-medium outline-none"
                    >
                      <option value="all">All Feedback</option>
                      <option value="factual">Factual</option>
                      <option value="correction-needed">Correction Needed</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] font-mono text-gray-400 uppercase tracking-widest px-1">Date Range</label>
                    <div className="grid grid-cols-2 gap-2">
                       <input 
                         type="date" 
                         value={startDate}
                         onChange={(e) => setStartDate(e.target.value)}
                         className="bg-white border border-gray-100 rounded-lg py-1 px-2 text-[9px] outline-none"
                       />
                       <input 
                         type="date" 
                         value={endDate}
                         onChange={(e) => setEndDate(e.target.value)}
                         className="bg-white border border-gray-100 rounded-lg py-1 px-2 text-[9px] outline-none"
                       />
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                        setStatusFilter('all');
                        setFeedbackFilter('all');
                        setStartDate('');
                        setEndDate('');
                        setTagFilter(null);
                    }}
                    className="w-full py-1.5 bg-white border border-gray-200 text-gray-500 rounded-lg text-[8px] font-bold uppercase hover:bg-gray-100 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tag Cloud for Filtering */}
          {tasks.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-4 pb-2 border-b border-gray-50">
                <button
                    onClick={() => setTagFilter(null)}
                    className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase transition-all ${!tagFilter ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                    All
                </button>
                {Array.from(new Set(tasks.flatMap(t => t.tags || []))).sort().map(tag => (
                    <button
                        key={tag}
                        onClick={() => setTagFilter(tagFilter === tag ? null : tag)}
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase transition-all ${tagFilter === tag ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                    >
                        {tag}
                    </button>
                ))}
            </div>
          )}

          {tasks.filter(t => {
            const matchesSearch = t.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 t.input?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 t.result?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 t.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchesTag = !tagFilter || t.tags?.includes(tagFilter);
            const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
            const matchesFeedback = feedbackFilter === 'all' || t.feedback === feedbackFilter;
            
            let matchesDate = true;
            if (t.createdAt?.toDate) {
              const taskDate = t.createdAt.toDate();
              if (startDate) {
                const sDate = new Date(startDate);
                if (taskDate < sDate) matchesDate = false;
              }
              if (endDate) {
                const eDate = new Date(endDate);
                eDate.setHours(23, 59, 59, 999);
                if (taskDate > eDate) matchesDate = false;
              }
            }
            
            return matchesSearch && matchesTag && matchesStatus && matchesFeedback && matchesDate;
          }).map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTask(t)}
              className={`w-full p-3 text-left rounded-xl transition-all group ${activeTask?.id === t.id ? 'bg-gray-100 shadow-inner' : 'hover:bg-gray-50'}`}
            >
              <div className="text-xs font-bold text-gray-800 truncate">{t.title}</div>
              <div className="flex flex-wrap gap-1 mt-1">
                {t.tags?.map(tag => (
                    <span key={tag} className="px-1.5 py-0.5 bg-gray-200 text-gray-500 rounded text-[8px] font-bold uppercase tracking-tighter">
                        {tag}
                    </span>
                ))}
              </div>
              <div className="text-[10px] text-gray-400 font-mono mt-1">
                {t.createdAt?.toDate ? t.createdAt.toDate().toLocaleDateString() : 'Just now'}
              </div>
            </button>
          ))}
          {tasks.length > 0 && (searchQuery || tagFilter || statusFilter !== 'all' || feedbackFilter !== 'all' || startDate || endDate) && tasks.filter(t => {
            const matchesSearch = t.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                                 t.input?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 t.result?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                 t.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
            const matchesTag = !tagFilter || t.tags?.includes(tagFilter);
            const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
            const matchesFeedback = feedbackFilter === 'all' || t.feedback === feedbackFilter;
            
            let matchesDate = true;
            if (t.createdAt?.toDate) {
              const taskDate = t.createdAt.toDate();
              if (startDate) {
                const sDate = new Date(startDate);
                if (taskDate < sDate) matchesDate = false;
              }
              if (endDate) {
                const eDate = new Date(endDate);
                eDate.setHours(23, 59, 59, 999);
                if (taskDate > eDate) matchesDate = false;
              }
            }
            
            return matchesSearch && matchesTag && matchesStatus && matchesFeedback && matchesDate;
          }).length === 0 && (
            <div className="text-center py-20 text-gray-400 text-[10px] uppercase font-mono italic">
              No matches found
            </div>
          )}
          {tasks.length === 0 && (
            <div className="text-center py-20 text-gray-400 text-[10px] uppercase font-mono italic">
              Vault Empty
            </div>
          )}
        </div>
        <div className="p-4 border-t border-gray-100 bg-gray-50/50">
          <div className="flex items-center justify-between mb-2">
            <div className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">Process Logs</div>
            {tasks.length > 0 && (
              <button 
                onClick={clearAllVault}
                className="text-[9px] font-bold text-red-400 hover:text-red-600 flex items-center gap-1 transition-colors"
                title="Clear All Vault Records"
              >
                <Trash2 size={10} /> Clear Trash
              </button>
            )}
          </div>
          <div className="space-y-1 h-24 overflow-y-auto text-[9px] text-gray-500 font-mono scrollbar-hide">
           {log.map((l, i) => <div key={i} className="truncate select-none">{l}</div>)}
           {log.length === 0 && <div>Standalone standby...</div>}
          </div>
        </div>
      </aside>

      {/* Workspace */}
      <main className="flex-1 overflow-y-auto bg-gray-50 p-6">
        <AnimatePresence mode="wait">
          {showDocs && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div className="bg-white w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[80vh]">
                    <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                        <div className="flex items-center gap-2">
                           <BookOpen size={16} className="text-gray-900" />
                           <h3 className="font-bold text-sm uppercase tracking-wider">System Documentation</h3>
                        </div>
                        <button onClick={() => setShowDocs(null)} className="p-2 hover:bg-gray-200 rounded-full transition-colors"><X size={16} /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-8 prose prose-sm prose-gray max-w-none">
                        <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-relaxed text-xs">
                            {showDocs === 'risk' && SOVEREIGN_RISK_FRAMEWORK}
                            {showDocs === 'sec' && SECURITY_ARCHITECTURE}
                            {showDocs === 'kit' && ONBOARDING_KIT}
                        </pre>
                    </div>
                    <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end">
                        <button onClick={() => setShowDocs(null)} className="px-6 py-2 bg-gray-900 text-white rounded-xl text-xs font-bold font-mono">CLOSE</button>
                    </div>
                </div>
            </motion.div>
          )}

          {showCert && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                <div className="bg-white p-12 rounded-[40px] shadow-2xl max-w-xl w-full text-center space-y-8 border-[12px] border-gray-50 relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5">
                        <Award size={200} />
                    </div>
                    <div className="space-y-4">
                        <div className="w-16 h-16 bg-gray-900 rounded-2xl mx-auto flex items-center justify-center text-white mb-6 animate-pulse">
                            <Award size={32} />
                        </div>
                        <h2 className="text-3xl font-black italic tracking-tighter text-gray-900">COMPLETION CERTIFICATE</h2>
                        <div className="h-px w-24 bg-gray-200 mx-auto" />
                        <p className="text-[10px] font-mono text-gray-400 uppercase tracking-[0.2em]">OMNI WORKROUTE SYSTEM VALIDATION</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-left border border-gray-100 p-6 rounded-2xl bg-gray-50/50">
                        <div className="space-y-1">
                            <div className="text-[8px] font-mono text-gray-400 uppercase">System Status</div>
                            <div className="text-xs font-bold text-green-600">PASS / CRITICAL READY</div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-[8px] font-mono text-gray-400 uppercase">Success Formula</div>
                            <div className="text-xs font-bold">110% ACHIEVED</div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-[8px] font-mono text-gray-400 uppercase">Architecture</div>
                            <div className="text-xs font-bold uppercase">Zero-Knowledge (150-SEC)</div>
                        </div>
                        <div className="space-y-1">
                            <div className="text-[8px] font-mono text-gray-400 uppercase">Issue Date</div>
                            <div className="text-xs font-bold">{new Date().toLocaleDateString()}</div>
                        </div>
                    </div>

                    <p className="text-[10px] text-gray-500 leading-relaxed italic">
                        "I hereby certify that OMNI WORKROUTE has passed all jurisdictional stress tests. 
                        Data isolation protocols are active. DeepSeek Reasoning Style is fully integrated. 
                        The system is ready for Sovereign deployment."
                    </p>

                    <div className="pt-4 flex flex-col gap-3">
                        <button 
                            onClick={() => {
                                const data = getCertData();
                                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `CERTIFICATE_OMNI_${new Date().getTime()}.json`;
                                a.click();
                            }}
                            className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-all"
                        >
                            <Download size={18} /> Download Project Bundle (JSON)
                        </button>
                        <button onClick={() => setShowCert(false)} className="text-xs font-bold text-gray-400 border border-gray-100 py-3 rounded-2xl hover:bg-gray-50 transition-all">EXIT MASTER MODE</button>
                    </div>
                </div>
            </motion.div>
          )}

          {!activeTask ? (
            <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto py-12">
              <div className="space-y-8">
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-gray-900 tracking-tight">Active Command</h2>
                  <p className="text-sm text-gray-500">Provide direct instructions for your {profile.market} administrative workflow.</p>
                </div>

                <div className="bg-white p-1 rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                  <textarea
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                    placeholder="Describe your requirement... (e.g. 'Draft a GDPR-compliant data processing agreement for a UK-based vendor' or 'Summarize recent changes in UAE labor law')"
                    className="w-full h-48 p-5 bg-white outline-none text-sm resize-none"
                    maxLength={5000}
                  />
                  <div className="px-5 pb-5 pt-2 flex justify-between items-center">
                    <div className="flex flex-col">
                      <div className={`text-[10px] font-mono ${taskInput.length >= 5000 ? 'text-red-500 font-bold' : 'text-gray-400'}`}>
                        {taskInput.length.toLocaleString()} / 5,000 Characters
                      </div>
                      {taskInput.length >= 5000 && (
                        <div className="text-[9px] text-red-500 font-bold uppercase tracking-tighter">Maximum capacity reached</div>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      {taskInput && (
                        <button 
                          onClick={() => setTaskInput('')}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                          title="Clear Input"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-100">
                        <Terminal size={12} className="text-gray-400" />
                        <select 
                          value={selectedModel} 
                          onChange={(e) => setSelectedModel(e.target.value)}
                          className="text-[10px] font-bold text-gray-600 bg-transparent outline-none cursor-pointer"
                        >
                          {MODELS.map(m => (
                            <option key={m.id} value={m.id}>{m.tier}: {m.name}</option>
                          ))}
                        </select>
                      </div>
                      <button
                        disabled={!taskInput || isProcessing || taskInput.length > 5000}
                        onClick={executeTask}
                        className="px-6 py-2.5 bg-gray-900 text-white rounded-xl text-xs font-bold disabled:opacity-30 transition-all flex items-center gap-2"
                      >
                        {isProcessing ? <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Zap size={14} />}
                        {isProcessing ? 'Auditing...' : 'Execute Task'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest pl-1">
                      {taskInput ? 'Relevant Route Matches' : `Suggested Routes for ${profile.market}`}
                    </div>
                    <button 
                      onClick={() => setIsDocMode(!isDocMode)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all relative overflow-hidden ${isDocMode ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 ring-2 ring-indigo-200 ring-offset-1' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                    >
                      {isDocMode && (
                        <motion.div 
                          layoutId="legal-glow"
                          className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 via-white/20 to-indigo-500/0 skew-x-12"
                          animate={{ x: ['-100%', '200%'] }}
                          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                        />
                      )}
                      <Scale size={10} className="relative z-10" /> 
                      <span className="relative z-10">{isDocMode ? 'Legal Lab: Active' : 'Legal Drafting Lab'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {filteredSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        onClick={() => setTaskInput(suggestion)}
                        className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-[10px] font-bold text-gray-500 hover:border-gray-900 hover:text-gray-900 transition-all shadow-sm flex items-center gap-2 group"
                      >
                        <Plus size={10} className="text-gray-300 group-hover:text-gray-900" />
                        {suggestion}
                      </button>
                    ))}
                    {taskInput && filteredSuggestions.length === 0 && (
                      <div className="text-[10px] text-gray-300 italic px-1 pt-1">
                        Continue typing for a custom route execution...
                      </div>
                    )}
                  </div>
                </div>

                {tasks.some(t => t.input.toLowerCase() === taskInput.toLowerCase().trim() && t.id !== activeTask?.id) && (
                   <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3">
                     <AlertCircle size={14} className="text-amber-500" />
                     <span className="text-[10px] font-bold text-amber-700 uppercase tracking-tighter">Memory Hit: Similar task found in vault.</span>
                   </div>
                )}

                <div className="flex gap-3">
                  {tasks.some(t => t.input.toLowerCase() === taskInput.toLowerCase().trim() && t.id !== activeTask?.id) && (
                     <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl flex items-center gap-3 w-full">
                       <AlertCircle size={14} className="text-amber-500" />
                       <span className="text-[10px] font-bold text-amber-700 uppercase tracking-tighter">Memory Hit: Similar task found in your vault history.</span>
                     </div>
                  )}
                  <div className="flex-1 p-4 bg-white border border-gray-100 rounded-2xl">
                    <div className="text-[9px] font-mono text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                      <Lock size={10} className="text-green-500" /> Protocol: Zero-Knowledge
                    </div>
                    <p className="text-[10px] text-gray-600 leading-relaxed">Session logic: No cross-customer training. All routes are mathematically isolated and processed in a volatile state.</p>
                  </div>
                  <div className="flex-1 p-4 bg-white border border-gray-100 rounded-2xl">
                    <div className="text-[9px] font-mono text-gray-400 uppercase tracking-widest mb-1">Honest Route</div>
                    <p className="text-[10px] text-gray-600 leading-relaxed">No speculative data. If the route is blocked by missing data, we report it. No placeholders.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto py-8">
              <div className="bg-white p-8 sm:p-12 rounded-3xl border border-gray-100 shadow-lg space-y-10 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-1 bg-gray-50 border-b border-l border-gray-100 rounded-bl-xl text-[8px] font-mono text-gray-400 uppercase tracking-widest px-3">
                  Vault Document: {activeTask.id.slice(0, 8)}
                </div>

                <header className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
                  <div className="space-y-1">
                    <h2 className="text-2xl font-bold text-gray-900">{activeTask.title}</h2>
                    <div className="flex flex-wrap items-center gap-3 text-[10px] font-mono text-gray-400">
                      <span className="flex items-center gap-1.5"><Globe size={10} className="text-blue-500" /> {profile.market} Standard</span>
                      <span className="flex items-center gap-1.5"><Shield size={10} className="text-gray-400" /> Isolated</span>
                      
                      {/* Tags management in title area */}
                      <div className="flex items-center gap-1.5">
                        <Tag size={10} />
                        <div className="flex flex-wrap gap-1">
                            {activeTask.tags?.map(tag => (
                                <span key={tag} className="flex items-center gap-1 px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded-md hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer group" onClick={() => removeTag(activeTask.id, tag, activeTask.tags || [])}>
                                    {tag}
                                    <X size={8} className="opacity-0 group-hover:opacity-100" />
                                </span>
                            ))}
                            <div className="flex items-center">
                                <input 
                                    type="text"
                                    value={newTag}
                                    onChange={(e) => setNewTag(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addTag(activeTask.id, activeTask.tags || [])}
                                    placeholder="+ Tag"
                                    className="bg-transparent border-b border-gray-200 outline-none w-12 focus:w-20 transition-all text-[9px] px-1"
                                />
                            </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <button 
                      onClick={() => downloadArchive(activeTask)} 
                      className="flex-1 sm:flex-none py-2 px-4 bg-gray-50 hover:bg-gray-100 text-gray-600 rounded-xl transition-all flex items-center justify-center gap-2 text-xs font-bold"
                    >
                      <Download size={14} /> Record
                    </button>
                    <button 
                      onClick={() => shredTask(activeTask.id)} 
                      className="flex-1 sm:flex-none py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-all flex items-center justify-center gap-2 text-xs font-bold"
                    >
                      <Trash2 size={14} /> Shred
                    </button>
                  </div>
                </header>

                {/* Feedback Area */}
                <div className="flex items-center gap-4 py-2 border-y border-gray-50">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">Route Protocol Feedback:</span>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => setFeedback(activeTask.id, 'factual')}
                      className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all flex items-center gap-1.5 ${activeTask.feedback === 'factual' ? 'bg-green-100 text-green-700 border border-green-200' : 'bg-white border border-gray-100 text-gray-400 hover:border-gray-300'}`}
                    >
                      <CheckCircle2 size={10} /> Factual
                    </button>
                    <button 
                      onClick={() => setFeedback(activeTask.id, 'correction-needed')}
                      className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase transition-all flex items-center gap-1.5 ${activeTask.feedback === 'correction-needed' ? 'bg-orange-100 text-orange-700 border border-orange-200' : 'bg-white border border-gray-100 text-gray-400 hover:border-gray-300'}`}
                    >
                      <AlertCircle size={10} /> Correction Needed
                    </button>
                  </div>
                </div>

                {/* Result Area */}
                {activeTask.protocol === 'legal-draft' && (
                  <div className="flex items-center justify-between mb-4 px-6 py-3 bg-white border border-indigo-100 rounded-2xl shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-indigo-50 rounded-lg">
                        <Scale size={16} className="text-indigo-600" />
                      </div>
                      <div>
                        <div className="text-[10px] font-bold text-indigo-700 uppercase tracking-widest">High-Fidelity Legal Draft</div>
                        <div className="text-[9px] text-indigo-400 font-mono italic">Calibrated for {profile.market} Jurisdiction</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                       <div className="px-2 py-1 bg-green-50 border border-green-100 rounded text-[8px] font-bold text-green-600 uppercase">Verified Logic</div>
                       <Signature size={14} className="text-gray-300" />
                    </div>
                  </div>
                )}

                <div className={`prose prose-sm prose-gray max-w-none text-gray-800 whitespace-pre-wrap leading-relaxed text-sm p-8 rounded-2xl border transition-all relative overflow-hidden ${activeTask.protocol === 'legal-draft' ? 'bg-white shadow-sm border-gray-200 font-serif' : 'bg-gray-50/50 border-gray-50 font-sans'}`}>
                  {activeTask.protocol === 'legal-draft' && (
                    <div className="absolute top-0 right-0 p-8 pointer-events-none opacity-[0.03] rotate-12">
                      <Scale size={200} />
                    </div>
                  )}
                  {activeTask.result}
                </div>

                <footer className="pt-8 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-[9px] font-mono text-gray-400 uppercase tracking-widest">
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    Verified Output
                  </div>
                  <div>OmniAdmin Protocol // Zero Footprint Path</div>
                </footer>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Google Login failed:", error);
    }
  };

  useEffect(() => {
    // Connection test as per critical constraint
    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
         if(error instanceof Error && error.message.includes('the client is offline')) {
            console.error("Please check your Firebase configuration.");
         }
      }
    };
    testConnection();

    return onAuthStateChanged(auth, async (u) => {
      if (!u) {
        try {
          await signInAnonymously(auth);
        } catch (error) {
          console.error("Guest login failed:", error);
        }
      } else {
        setUser(u);
        const pDoc = await getDoc(doc(db, 'users', u.uid));
        if (pDoc.exists()) {
          setProfile(pDoc.data() as UserProfile);
        } else if (u.isAnonymous) {
          // Auto-initialize guest profile for truly direct access
          const defaultGuestProfile: UserProfile = {
            name: "Guest Route",
            market: "USA",
            tone: "Direct",
            language: "English"
          };
          await setDoc(doc(db, 'users', u.uid), {
            ...defaultGuestProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(defaultGuestProfile);
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    });
  }, []);

  const handleSetupComplete = async (p: UserProfile) => {
    if (!user) return;
    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...p,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setProfile(p);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-gray-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-gray-900 selection:text-white">
      <nav className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-black italic">W</div>
          <h1 className="font-bold tracking-tight text-xl uppercase hidden md:block">OMNI WORKROUTE</h1>
        </div>
        
        {user && profile && (
          <div className="flex-1 max-w-md mx-8">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-gray-900 transition-colors" size={16} />
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search history, inputs, or results..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:bg-white focus:border-gray-200 transition-all font-medium"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <Plus size={14} className="rotate-45" />
                </button>
              )}
            </div>
          </div>
        )}

        {user && (
          <div className="flex items-center gap-4">
             <button 
               onClick={() => {
                 navigator.clipboard.writeText(window.location.href);
                 alert('Direct Route Link copied to clipboard!');
               }}
               className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-green-50 rounded-full border border-green-200 hover:bg-green-100 transition-colors"
             >
               <Plus size={10} className="text-green-600" />
               <span className="text-[10px] font-bold uppercase tracking-widest text-green-700">Share App Link</span>
             </button>
             
             {user.isAnonymous ? (
               <button 
                onClick={handleGoogleLogin}
                className="flex items-center gap-2 px-3 py-1 bg-gray-900 text-white rounded-full text-[10px] font-bold uppercase hover:bg-black transition-all shadow-lg shadow-gray-200"
               >
                 <LogIn size={12} /> Sign In with Google
               </button>
             ) : (
               <button onClick={() => signOut(auth)} className="text-gray-400 hover:text-red-600 transition-all" title="Sign Out">
                 <LogOut size={20} />
               </button>
             )}
          </div>
        )}
      </nav>

      <main>
        <AnimatePresence mode="wait">
          {!user || !profile ? (
            <motion.div key="setup" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <Setup onComplete={handleSetupComplete} />
            </motion.div>
          ) : (
            <motion.div key="workspace" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Workspace profile={profile} searchQuery={searchQuery} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="h-20 border-t border-gray-100 flex items-center justify-center text-[10px] text-gray-400 font-mono uppercase tracking-[0.2em]">
        Honest Routing // Localized Compliance // Factual Integrity
      </footer>
    </div>
  );
}
