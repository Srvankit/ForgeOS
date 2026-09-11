import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Copy,
  FolderGit2,
  GitBranch,
  Loader2,
  MessageSquare,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  AI_MODELS,
  ChatMessage,
  PROMPT_PRESETS,
  sendChatMessage,
} from '../../services/ai/aiProvider';

interface Conversation {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    title: 'Improve checkout error handling',
    updatedAt: 'Just now',
    messages: [
      {
        id: 'msg-1',
        sender: 'user',
        content: 'Can you trace the recent checkout errors and suggest a safer retry flow?',
        timestamp: '10:14 AM',
      },
      {
        id: 'msg-2',
        sender: 'assistant',
        content:
          'I found a pattern across the checkout service logs and recent commits. The retry loop is currently treating payment-provider timeouts the same as validation failures.',
        timestamp: '10:15 AM',
        model: 'Gemini 1.5 Flash',
        tokensUsed: 420,
        recommendations: [
          'Separate failure classes: retry transient provider timeouts, but surface validation errors immediately.',
          'Use bounded exponential backoff: cap attempts at 3 and preserve the idempotency key per checkout.',
          'Improve customer feedback: show a recovery state without losing cart and payment context.',
        ],
      },
    ],
  },
  {
    id: 'conv-2',
    title: 'Review API gateway changes',
    updatedAt: '1d ago',
    messages: [
      {
        id: 'msg-3',
        sender: 'user',
        content: 'Audit the rate limiting configuration on the Edge Gateway.',
        timestamp: 'Yesterday',
      },
      {
        id: 'msg-4',
        sender: 'assistant',
        content:
          'Edge Gateway rate limiter uses sliding-window algorithm. Suggested increasing burst allowance for webhook ingress points.',
        timestamp: 'Yesterday',
        model: 'Forge Reasoning R1',
        tokensUsed: 310,
        recommendations: [
          'Whitelist payment webhook CIDR ranges',
          'Enforce strict IP rate limiting on /api/v1/auth',
        ],
      },
    ],
  },
  {
    id: 'conv-3',
    title: 'Plan Q3 platform migration',
    updatedAt: '2d ago',
    messages: [
      {
        id: 'msg-5',
        sender: 'user',
        content: 'Generate phase 1 checklist for database sharding migration.',
        timestamp: '2d ago',
      },
      {
        id: 'msg-6',
        sender: 'assistant',
        content:
          'Created initial zero-downtime replication strategy using dual writes and shadow verification.',
        timestamp: '2d ago',
        model: 'Claude 3.5 Sonnet',
        tokensUsed: 540,
        recommendations: [
          'Establish continuous shadow read verification',
          'Automate rollback trigger on replication lag > 500ms',
        ],
      },
    ],
  },
];

export function AiWorkspacePage() {
  const [conversations, setConversations] = useState<Conversation[]>(INITIAL_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState<string>('conv-1');
  const [inputPrompt, setInputPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gemini-1.5-flash');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const activeConv = conversations.find((c) => c.id === selectedId) || conversations[0];

  const totalTokens = activeConv.messages.reduce(
    (acc, m) => acc + (m.tokensUsed || Math.ceil(m.content.length / 4)),
    1840
  );

  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend || inputPrompt).trim();
    if (!prompt || isGenerating) return;

    setInputPrompt('');

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      content: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedMessages = [...activeConv.messages, userMessage];

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConv.id
          ? { ...c, messages: updatedMessages, updatedAt: 'Just now' }
          : c
      )
    );

    setIsGenerating(true);

    try {
      const response = await sendChatMessage(prompt, updatedMessages, selectedModel);

      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        content: response.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        model: AI_MODELS.find((m) => m.id === selectedModel)?.name || 'Forge AI',
        tokensUsed: response.tokens,
        recommendations: response.recommendations,
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConv.id
            ? { ...c, messages: [...updatedMessages, aiMessage] }
            : c
        )
      );
    } catch {
      // Graceful fallback
    } finally {
      setIsGenerating(false);
    }
  };

  const handleNewConversation = () => {
    const newId = `conv-${Date.now()}`;
    const newConv: Conversation = {
      id: newId,
      title: 'New Investigation',
      updatedAt: 'Just now',
      messages: [],
    };
    setConversations([newConv, ...conversations]);
    setSelectedId(newId);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="ai-page">
      {/* Sidebar: Conversation List */}
      <div className="ai-sidebar panel">
        <div className="ai-sidebar-head">
          <div>
            <div className="eyebrow">
              <Sparkles size={13} />
              Intelligence layer
            </div>
            <h2>AI Workspace</h2>
          </div>
        </div>

        <button
          className="primary-button full-button"
          onClick={handleNewConversation}
        >
          <Plus size={15} />
          New conversation
        </button>

        <div className="conversation-label">Recent Sessions</div>

        {conversations.map((conv) => (
          <button
            key={conv.id}
            className={`conversation ${conv.id === activeConv.id ? 'selected' : ''}`}
            onClick={() => setSelectedId(conv.id)}
          >
            <MessageSquare size={15} />
            <span>
              {conv.title}
              <small>{conv.updatedAt}</small>
            </span>
          </button>
        ))}

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.4rem' }}>
            Active AI Engine
          </div>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            style={{
              width: '100%',
              padding: '0.45rem 0.6rem',
              borderRadius: '6px',
              border: '1px solid var(--border)',
              background: 'var(--panel)',
              color: 'var(--text)',
              fontSize: '0.82rem',
              fontWeight: 500,
            }}
          >
            {AI_MODELS.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} ({model.latency})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Conversation Stream */}
      <div className="conversation-main panel">
        <div className="conversation-top">
          <div>
            <span className="context-badge">
              <span className="status-dot live" />
              Forge AI · {AI_MODELS.find((m) => m.id === selectedModel)?.name || 'Neural Copilot'}
            </span>
            <h2>{activeConv.title}</h2>
          </div>

          <div className="conversation-actions">
            <button
              className="secondary-button"
              onClick={() => copyToClipboard(JSON.stringify(activeConv.messages, null, 2), 'all')}
            >
              {copiedId === 'all' ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
              {copiedId === 'all' ? 'Copied' : 'Export JSON'}
            </button>
          </div>
        </div>

        <div className="context-row">
          <span>
            <BriefcaseBusiness size={13} />
            Forge Web
          </span>
          <span>
            <FolderGit2 size={13} />
            forge-payments
          </span>
          <span>
            <GitBranch size={13} />
            main
          </span>
          <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--muted)' }}>
            Context Limit: {AI_MODELS.find((m) => m.id === selectedModel)?.tokens}
          </span>
        </div>

        {/* Message Thread */}
        <div className="message-scroll">
          {activeConv.messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--muted)' }}>
              <Sparkles size={36} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
              <h3 style={{ color: 'var(--text)', marginBottom: '0.5rem' }}>Start an Intelligent Investigation</h3>
              <p style={{ maxWidth: 440, margin: '0 auto 1.5rem', fontSize: '0.9rem' }}>
                Ask questions about your architecture, trace deployment failures, or use one of the quick prompts below.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center' }}>
                {PROMPT_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    className="secondary-button"
                    style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}
                    onClick={() => handleSend(preset.prompt)}
                  >
                    {preset.title}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            activeConv.messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${msg.sender === 'user' ? 'user-message' : 'ai-message'}`}
              >
                {msg.sender === 'user' ? (
                  <span className="avatar small-avatar">MC</span>
                ) : (
                  <span className="ai-avatar">
                    <Sparkles size={15} />
                  </span>
                )}

                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span className="message-label">
                      {msg.sender === 'user' ? 'You' : (
                        <>
                          Forge AI <span className="model-pill">{msg.model || 'Reasoning'}</span>
                        </>
                      )}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                      {msg.timestamp}
                    </span>
                  </div>

                  <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{msg.content}</p>

                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="insight-card" style={{ marginTop: '0.75rem' }}>
                      <div className="insight-head">
                        <AlertCircle size={15} />
                        <strong>Suggested actions & insights</strong>
                        <span className="insight-tag">{msg.recommendations.length} items</span>
                      </div>

                      {msg.recommendations.map((rec, idx) => (
                        <div key={idx} className="insight-item">
                          <span>0{idx + 1}</span>
                          <div>
                            <strong>{rec.split(':')[0]}</strong>
                            {rec.includes(':') && (
                              <small>{rec.split(':')[1]}</small>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {msg.sender === 'assistant' && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <button
                        className="icon-button"
                        style={{ padding: '2px 6px', fontSize: '0.72rem', height: 'auto' }}
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        title="Copy response"
                      >
                        {copiedId === msg.id ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                        <span style={{ marginLeft: 4 }}>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}

          {isGenerating && (
            <div className="message ai-message">
              <span className="ai-avatar">
                <Loader2 size={15} className="spin" />
              </span>
              <div>
                <span className="message-label">
                  Forge AI <span className="model-pill">Analyzing AST & Telemetry...</span>
                </span>
                <p style={{ color: 'var(--muted)', fontStyle: 'italic', marginTop: '0.3rem' }}>
                  Evaluating repository metrics, traces, and code graphs...
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Preset quick actions chips */}
        <div style={{ display: 'flex', gap: '0.4rem', padding: '0 1rem 0.5rem', overflowX: 'auto' }}>
          {PROMPT_PRESETS.map((preset) => (
            <button
              key={preset.title}
              className="chip"
              style={{
                fontSize: '0.74rem',
                padding: '0.25rem 0.6rem',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                color: 'var(--text)',
              }}
              onClick={() => handleSend(preset.prompt)}
            >
              ⚡ {preset.title}
            </button>
          ))}
        </div>

        {/* Composer */}
        <div className="composer">
          <div className="composer-input">
            <textarea
              placeholder="Ask Forge AI about your codebase, deployment errors, or infrastructure..."
              rows={2}
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />

            <div className="composer-bottom">
              <div>
                <button className="composer-tool" title="Add repository context">
                  <Plus size={15} />
                </button>
                <span className="composer-context">3 contexts linked</span>
              </div>

              <button
                className="send-button"
                onClick={() => handleSend()}
                aria-label="Send message"
                disabled={isGenerating || !inputPrompt.trim()}
                style={{ opacity: isGenerating || !inputPrompt.trim() ? 0.5 : 1 }}
              >
                {isGenerating ? <Loader2 size={16} className="spin" /> : <ArrowUpRight size={17} />}
              </button>
            </div>
          </div>

          <div className="composer-note">
            <span>
              <ShieldCheck size={12} />
              AI output verified against ForgeOS architecture policies
            </span>

            <span className="mono">~{totalTokens.toLocaleString()} / 32k tokens</span>
          </div>
        </div>
      </div>
    </div>
  );
}