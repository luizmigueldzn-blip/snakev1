import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Send,
  User,
  Sparkles,
  Settings,
  Key,
  ExternalLink,
  Trash2,
  Copy,
  Zap,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldAlert,
  ChevronDown
} from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface AiConfig {
  provider: 'nvidia' | 'openrouter';
  nvidiaApiKey: string;
  nvidiaModel: string;
  openRouterApiKey: string;
  openRouterModel: string;
  systemPrompt: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  error?: boolean;
}

// ─── Constants & Persistence (100% localStorage, zero database) ─────────────

const AI_CONFIG_KEY = 'sc_ai_config_v2';
const AI_HISTORY_KEY = 'sc_ai_history_v2';

const DEFAULT_CONFIG: AiConfig = {
  provider: 'openrouter',
  nvidiaApiKey: '',
  nvidiaModel: 'deepseek-ai/deepseek-r1',
  openRouterApiKey: '',
  openRouterModel: 'deepseek/deepseek-chat:free',
  systemPrompt:
    'Você é o assistente especialista de IA do Snake Club. Ajude o usuário com estratégias persuasivas de Telegram, postagens de alta conversão, funis de vendas, copys e automações. Responda em português do Brasil de forma clara, moderna e objetiva.',
};

interface ModelOption {
  id: string;
  label: string;
  tag?: string;
}

const OPENROUTER_MODELS: ModelOption[] = [
  { id: 'deepseek/deepseek-chat:free', label: 'DeepSeek V3 (Grátis / Free)', tag: 'FREE' },
  { id: 'deepseek/deepseek-r1:free', label: 'DeepSeek R1 (Grátis / Free)', tag: 'FREE' },
  { id: 'google/gemini-2.0-flash-exp:free', label: 'Gemini 2.0 Flash (Grátis / Free)', tag: 'FREE' },
  { id: 'meta-llama/llama-3.1-8b-instruct:free', label: 'Llama 3.1 8B (Grátis / Free)', tag: 'FREE' },
  { id: 'deepseek/deepseek-r1', label: 'DeepSeek R1 (Pro Oficial)', tag: 'PRO' },
  { id: 'deepseek/deepseek-chat', label: 'DeepSeek V3 (Pro Oficial)', tag: 'PRO' },
  { id: 'openai/gpt-4o-mini', label: 'GPT-4o Mini (OpenAI)', tag: 'PRO' },
  { id: 'openai/gpt-4o', label: 'GPT-4o (OpenAI Flagship)', tag: 'PRO' },
  { id: 'openai/o3-mini', label: 'OpenAI o3-Mini (Raciocínio)', tag: 'PRO' },
  { id: 'anthropic/claude-3.5-sonnet', label: 'Claude 3.5 Sonnet (Anthropic)', tag: 'PRO' },
  { id: 'anthropic/claude-3.5-haiku', label: 'Claude 3.5 Haiku', tag: 'PRO' },
  { id: 'google/gemini-pro-1.5', label: 'Gemini Pro 1.5 (Google)', tag: 'PRO' },
  { id: 'meta-llama/llama-3.3-70b-instruct', label: 'Llama 3.3 70B (Meta)', tag: 'PRO' },
  { id: 'mistralai/mistral-large', label: 'Mistral Large', tag: 'PRO' },
  { id: 'qwen/qwen-2.5-72b-instruct', label: 'Qwen 2.5 72B (Alibaba)', tag: 'PRO' },
];

const NVIDIA_MODELS: ModelOption[] = [
  { id: 'deepseek-ai/deepseek-r1', label: 'DeepSeek R1 (NVIDIA NIM)', tag: 'NVIDIA' },
  { id: 'deepseek-ai/deepseek-r1-distill-llama-70b', label: 'DeepSeek R1 Distill 70B', tag: 'NVIDIA' },
  { id: 'meta/llama-3.3-70b-instruct', label: 'Llama 3.3 70B', tag: 'NVIDIA' },
  { id: 'meta/llama-3.1-70b-instruct', label: 'Llama 3.1 70B', tag: 'NVIDIA' },
  { id: 'meta/llama-3.1-8b-instruct', label: 'Llama 3.1 8B', tag: 'NVIDIA' },
  { id: 'mistralai/mixtral-8x22b-instruct-v0.1', label: 'Mixtral 8x22B', tag: 'NVIDIA' },
  { id: 'mistralai/mistral-large-2-instruct', label: 'Mistral Large 2', tag: 'NVIDIA' },
  { id: 'qwen/qwen2.5-72b-instruct', label: 'Qwen 2.5 72B', tag: 'NVIDIA' },
  { id: 'nvidia/neva-22b', label: 'NVIDIA Neva 22B', tag: 'NVIDIA' },
];

function saveConfig(cfg: AiConfig) {
  try { localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(cfg)); } catch { /* noop */ }
}

function loadConfig(): AiConfig {
  try {
    const raw = localStorage.getItem(AI_CONFIG_KEY);
    if (raw) return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
  } catch { /* noop */ }
  return DEFAULT_CONFIG;
}

function saveHistory(msgs: ChatMessage[]) {
  try {
    const toSave = msgs.slice(-80).map(m => ({
      ...m,
      timestamp: m.timestamp instanceof Date ? m.timestamp.toISOString() : m.timestamp,
    }));
    localStorage.setItem(AI_HISTORY_KEY, JSON.stringify(toSave));
  } catch { /* noop */ }
}

function loadHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(AI_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return parsed.map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) }));
    }
  } catch { /* noop */ }
  return [
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Olá! Sou o assistente de IA do Snake Club.\n\nEstou pronto para ajudar você a criar copys persuasivas, funis de vendas para Telegram, postagens estratégicas e tirar qualquer dúvida.\n\nPara começar, adicione sua API Key do OpenRouter ou NVIDIA NIM nas configurações.',
      timestamp: new Date(),
    },
  ];
}

function fmtTime(d: Date): string {
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

// ─── Main Component ──────────────────────────────────────────────────────────

interface Props {
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const AiChatView: React.FC<Props> = ({ showToast }) => {
  const [config, setConfig] = useState<AiConfig>(loadConfig);
  const [messages, setMessages] = useState<ChatMessage[]>(loadHistory);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [quickKey, setQuickKey] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { saveConfig(config); }, [config]);
  useEffect(() => { saveHistory(messages); }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const activeKey = (config.provider === 'nvidia' ? config.nvidiaApiKey : config.openRouterApiKey).trim();
  const activeModels = config.provider === 'openrouter' ? OPENROUTER_MODELS : NVIDIA_MODELS;
  const activeModel = config.provider === 'openrouter'
    ? activeModels.find(m => m.id === config.openRouterModel) || activeModels[0]
    : activeModels.find(m => m.id === config.nvidiaModel) || activeModels[0];

  const handleSaveQuickKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickKey.trim()) return;
    if (config.provider === 'nvidia') {
      setConfig(prev => ({ ...prev, nvidiaApiKey: quickKey.trim() }));
    } else {
      setConfig(prev => ({ ...prev, openRouterApiKey: quickKey.trim() }));
    }
    setQuickKey('');
    showToast('API Key salva com sucesso!', 'success');
  };

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const currentKey = (config.provider === 'nvidia' ? config.nvidiaApiKey : config.openRouterApiKey).trim();
    
    // Check if key is present to prevent 'Missing Authentication header' error
    if (!currentKey) {
      const authWarning: ChatMessage = {
        id: `warn_${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Chave de API Necessária**\n\nPara conversar com os modelos (como DeepSeek, GPT-4o, Claude ou Llama), você precisa informar uma API Key do **${config.provider === 'nvidia' ? 'NVIDIA NIM' : 'OpenRouter'}**.\n\n👉 Clique em **Configurações** acima ou no banner para inserir sua chave.\n\n🔗 Chave gratuita do OpenRouter: https://openrouter.ai/keys\n🔗 Chave da NVIDIA NIM: https://build.nvidia.com/`,
        timestamp: new Date(),
        error: true,
      };
      setMessages(prev => [...prev, { id: `u_${Date.now()}`, role: 'user', content: text, timestamp: new Date() }, authWarning]);
      setInput('');
      setShowSettings(true);
      showToast('Por favor, adicione sua API Key para continuar!', 'error');
      return;
    }

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const recentMessages = messages.filter(m => !m.error).slice(-16);
    const apiMessages = [
      { role: 'system', content: config.systemPrompt },
      ...recentMessages.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: text },
    ];

    try {
      let responseText = '';

      if (config.provider === 'nvidia') {
        const res = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentKey}`,
          },
          body: JSON.stringify({
            model: config.nvidiaModel,
            messages: apiMessages,
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 2048,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(
            errData?.detail || errData?.error?.message || `Erro ${res.status}: ${res.statusText}`
          );
        }

        const data = await res.json();
        responseText = data?.choices?.[0]?.message?.content;
        if (!responseText) throw new Error('Nenhuma resposta recebida da NVIDIA.');

      } else {
        // OpenRouter
        const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${currentKey}`,
            'HTTP-Referer': 'https://snakeclub.app',
            'X-Title': 'Snake Club Telegram AI',
          },
          body: JSON.stringify({
            model: config.openRouterModel,
            messages: apiMessages,
            temperature: 0.7,
            top_p: 0.9,
            max_tokens: 2048,
          }),
        });

        const data = await res.json();

        if (!res.ok || data?.error) {
          const errMsg = data?.error?.message || `Erro HTTP ${res.status}: ${res.statusText}`;
          if (errMsg.includes('Missing Authentication header') || res.status === 401) {
            throw new Error('Chave de API inválida ou expirada. Verifique sua chave no OpenRouter (https://openrouter.ai/keys).');
          }
          throw new Error(errMsg);
        }

        responseText = data?.choices?.[0]?.message?.content;
        if (!responseText) throw new Error('Nenhuma resposta recebida do OpenRouter.');
      }

      const aiMsg: ChatMessage = {
        id: `a_${Date.now()}`,
        role: 'assistant',
        content: responseText.trim(),
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMsg]);

    } catch (err: any) {
      const errMsg: ChatMessage = {
        id: `e_${Date.now()}`,
        role: 'assistant',
        content: `❌ ${err.message || 'Erro ao conectar com o serviço de IA. Verifique sua API Key.'}`,
        timestamp: new Date(),
        error: true,
      };
      setMessages(prev => [...prev, errMsg]);
      showToast(`Falha na IA: ${err.message}`, 'error');
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [input, loading, config, messages, showToast]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `welcome_${Date.now()}`,
        role: 'assistant',
        content: 'Conversa reiniciada. Como posso te ajudar hoje?',
        timestamp: new Date(),
      },
    ]);
    showToast('Histórico limpo.', 'info');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text).catch(() => {});
    showToast('Texto copiado!', 'success');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-100px)] max-w-6xl mx-auto space-y-3.5 select-none relative">
      
      {/* ── Top Header Bar (Unified pure dark styling) ── */}
      <div className="sc-card px-5 py-3.5 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="sc-icon w-9 h-9">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[14px] font-bold text-[var(--text-primary)]">
                Snake AI Assistant
              </h2>
              <span className="sc-badge text-[10px]">
                {activeModel.label}
              </span>
            </div>
            <p className="text-[11px] text-[var(--text-secondary)]">
              Provedor: <strong className="text-[var(--text-primary)]">{config.provider === 'nvidia' ? 'NVIDIA NIM' : 'OpenRouter'}</strong> · Sem banco de dados (100% local)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleClearChat}
            className="p-2 rounded-xl bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
            title="Limpar Conversa"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setShowSettings(!showSettings)}
            className={`sc-btn-ghost px-3.5 py-2 text-xs flex items-center gap-1.5 ${showSettings ? 'bg-[var(--green)] text-black font-bold' : ''}`}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>Configurações & API</span>
          </button>
        </div>
      </div>

      {/* ── Quick API Key Banner if not configured ── */}
      {!activeKey && !showSettings && (
        <div className="sc-card p-4 border-l-4 border-l-amber-500 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 bg-[var(--bg-card)]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--text-primary)]">
                API Key não configurada para o {config.provider === 'nvidia' ? 'NVIDIA NIM' : 'OpenRouter'}
              </p>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Insira sua chave para conversar com {config.openRouterModel}. As chaves ficam salvas no seu navegador.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveQuickKey} className="flex items-center gap-2 w-full md:w-auto">
            <input
              type="password"
              value={quickKey}
              onChange={(e) => setQuickKey(e.target.value)}
              placeholder={config.provider === 'nvidia' ? 'nvapi-...' : 'sk-or-v1-...'}
              className="sc-input py-1.5 px-3 text-xs w-full md:w-60 font-mono"
            />
            <button type="submit" className="sc-btn-green px-3.5 py-1.5 text-xs font-bold shrink-0 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirmar API</span>
            </button>
          </form>
        </div>
      )}

      {/* ── Settings Drawer ── */}
      {showSettings && (
        <div className="sc-card p-5 space-y-4 animate-fade-in shadow-xl">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-[var(--green)]" />
              <h3 className="text-xs font-bold text-[var(--text-primary)] uppercase tracking-wider">
                Configurações da Inteligência Artificial
              </h3>
            </div>
            <button
              onClick={() => setShowSettings(false)}
              className="text-xs text-[var(--green)] font-bold hover:underline cursor-pointer"
            >
              Concluído
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Choose Provider */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                Escolha o Provedor
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfig(prev => ({ ...prev, provider: 'openrouter' }))}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    config.provider === 'openrouter'
                      ? 'bg-[var(--green-dim)] border-[var(--green)] text-[var(--green)]'
                      : 'bg-[var(--bg-card-inner)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <Globe className="w-3.5 h-3.5" />
                    OpenRouter
                  </div>
                  <span className="text-[10px] opacity-75">DeepSeek V3/R1, GPT-4o, Claude</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfig(prev => ({ ...prev, provider: 'nvidia' }))}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    config.provider === 'nvidia'
                      ? 'bg-[var(--green-dim)] border-[var(--green)] text-[var(--green)]'
                      : 'bg-[var(--bg-card-inner)] border-[var(--border-subtle)] text-[var(--text-secondary)]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs">
                    <Zap className="w-3.5 h-3.5" />
                    NVIDIA NIM
                  </div>
                  <span className="text-[10px] opacity-75">Llama 3.3, Mistral, DeepSeek</span>
                </button>
              </div>
            </div>

            {/* API Key Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider">
                  {config.provider === 'nvidia' ? 'NVIDIA NIM API Key' : 'OpenRouter API Key'}
                </label>
                <a
                  href={config.provider === 'nvidia' ? 'https://build.nvidia.com/' : 'https://openrouter.ai/keys'}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] text-[var(--green)] hover:underline flex items-center gap-1 font-bold"
                >
                  <span>Obter Chave</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="password"
                  value={config.provider === 'nvidia' ? config.nvidiaApiKey : config.openRouterApiKey}
                  onChange={(e) => {
                    const val = e.target.value;
                    setConfig(prev => config.provider === 'nvidia' ? { ...prev, nvidiaApiKey: val } : { ...prev, openRouterApiKey: val });
                  }}
                  placeholder={config.provider === 'nvidia' ? 'nvapi-...' : 'sk-or-v1-...'}
                  className="sc-input font-mono text-xs py-2 flex-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    const k = config.provider === 'nvidia' ? config.nvidiaApiKey : config.openRouterApiKey;
                    if (!k.trim()) {
                      showToast('Digite uma chave de API antes de confirmar!', 'error');
                      return;
                    }
                    saveConfig(config);
                    showToast('✅ API Key confirmada e salva com sucesso!', 'success');
                  }}
                  className="sc-btn-green px-3.5 py-2 text-xs font-bold shrink-0 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirmar API</span>
                </button>
              </div>
            </div>

            {/* Model Selector */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                Modelo Ativo
              </label>
              <select
                value={config.provider === 'nvidia' ? config.nvidiaModel : config.openRouterModel}
                onChange={(e) => {
                  const val = e.target.value;
                  setConfig(prev => config.provider === 'nvidia' ? { ...prev, nvidiaModel: val } : { ...prev, openRouterModel: val });
                }}
                className="sc-select text-xs py-2"
              >
                {activeModels.map(m => (
                  <option key={m.id} value={m.id}>
                    [{m.tag}] {m.label}
                  </option>
                ))}
              </select>
            </div>

            {/* System Instructions */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider block">
                Instruções do Sistema (Prompt Base)
              </label>
              <input
                type="text"
                value={config.systemPrompt}
                onChange={(e) => setConfig(prev => ({ ...prev, systemPrompt: e.target.value }))}
                className="sc-input text-xs py-2"
                placeholder="Como a IA deve se comportar..."
              />
            </div>
          </div>

          {/* Bottom Confirmation Actions */}
          <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              {activeKey ? (
                <span className="text-[11px] text-[var(--green)] flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  API Key ativa ({config.provider === 'nvidia' ? 'NVIDIA' : 'OpenRouter'})
                </span>
              ) : (
                <span className="text-[11px] text-amber-400 flex items-center gap-1 font-semibold">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Nenhuma chave de API salva
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                saveConfig(config);
                setShowSettings(false);
                showToast('Configurações da IA salvas com sucesso!', 'success');
              }}
              className="sc-btn-green px-5 py-2 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Confirmar & Fechar</span>
            </button>
          </div>
        </div>
      )}

      {/* ── Main Chat Feed ── */}
      <div className="sc-card flex-1 flex flex-col justify-between overflow-hidden shadow-lg">
        {/* Messages */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div key={msg.id} className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                  isUser
                    ? 'bg-[var(--green)] text-black'
                    : 'bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] text-[var(--green)]'
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                </div>

                <div className={`space-y-1 ${isUser ? 'text-right' : 'text-left'}`}>
                  <div className={`group relative p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                    isUser
                      ? 'bg-[var(--green)] text-black font-semibold rounded-tr-none'
                      : msg.error
                      ? 'bg-red-950/40 border border-red-800/40 text-red-300 rounded-tl-none'
                      : 'bg-[var(--bg-card-inner)] text-[var(--text-primary)] border border-[var(--border-subtle)] rounded-tl-none'
                  }`}>
                    {msg.content}

                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.content)}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-white cursor-pointer"
                        title="Copiar texto"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <span className="text-[10px] text-[var(--text-muted)] px-1 font-mono">
                    {fmtTime(msg.timestamp)}
                  </span>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex gap-3 max-w-[80%]">
              <div className="w-8 h-8 rounded-xl bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] text-[var(--green)] flex items-center justify-center">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-3.5 rounded-2xl bg-[var(--bg-card-inner)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--green)]" />
                <span>Gerando resposta com {activeModel.label}...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3.5 bg-[var(--bg-card-inner)] border-t border-[var(--border-subtle)]">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            className="flex items-center gap-2.5"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Digite sua mensagem para a IA... (Enter para enviar, Shift+Enter para pular linha)"
              rows={1}
              className="sc-input py-2.5 px-4 text-xs flex-1 rounded-xl resize-none min-h-[42px] max-h-[120px]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="sc-btn-green px-5 py-2.5 text-xs flex items-center gap-1.5 shrink-0 disabled:opacity-40"
            >
              <span>Enviar</span>
              <Send className="w-3.5 h-3.5 text-black" />
            </button>
          </form>
        </div>
      </div>

    </div>
  );
};
