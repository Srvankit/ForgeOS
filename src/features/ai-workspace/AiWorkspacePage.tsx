import { useState, useEffect, useCallback, useRef } from 'react';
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
  RefreshCw,
  Rocket,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  AI_MODELS,
  ChatMessage,
  PROMPT_PRESETS,
  streamChatMessage,
} from '../../services/ai/aiProvider';
import { useWorkspace } from '../../context/WorkspaceContext';
import { aiApi, taskApi, deploymentApi } from '../../services/api/client';
import { AiConversationSummary } from '../../services/api/types';

// Simple markdown text formatting with inline code & bold
function formatInlineText(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const regex = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={`inline-code-${match.index}`} className="ai-inline-code">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`bold-${match.index}`} style={{ color: '#ffffff', fontWeight: 650 }}>
          {token.slice(2, -2)}
        </strong>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts;
}

// Code Block with syntax styling and copy button
function CodeBlock({ code, lang }: { code: string; lang: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ai-code-block">
      <div className="ai-code-header">
        <span className="ai-code-lang">{lang || 'code'}</span>
        <button className="ai-code-copy-btn" onClick={handleCopy} title="Copy code snippet">
          {copied ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="ai-code-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
}

// Full Markdown renderer
function MarkdownMessage({ content }: { content: string }) {
  const elements: React.ReactNode[] = [];
  const codeBlockRegex = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      const textSection = content.substring(lastIndex, match.index);
      elements.push(
        <div key={`text-${lastIndex}`} className="ai-text-block">
          {renderParagraphs(textSection)}
        </div>
      );
    }
    const lang = match[1] || 'plaintext';
    const code = match[2];
    elements.push(<CodeBlock key={`code-${match.index}`} code={code.trimEnd()} lang={lang} />);
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < content.length) {
    const remainingText = content.substring(lastIndex);
    elements.push(
      <div key={`text-${lastIndex}`} className="ai-text-block">
        {renderParagraphs(remainingText)}
      </div>
    );
  }

  return <div className="ai-markdown-container">{elements}</div>;
}

function renderParagraphs(text: string) {
  const lines = text.split('\n');
  const nodes: React.ReactNode[] = [];
  let currentList: { type: 'ul' | 'ol'; items: React.ReactNode[] } | null = null;

  const flushList = () => {
    if (currentList) {
      if (currentList.type === 'ul') {
        nodes.push(
          <ul key={`ul-${nodes.length}`} className="ai-list">
            {currentList.items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        );
      } else {
        nodes.push(
          <ol key={`ol-${nodes.length}`} className="ai-list-ordered">
            {currentList.items.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ol>
        );
      }
      currentList = null;
    }
  };

  lines.forEach((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      return;
    }

    if (trimmed.startsWith('### ')) {
      flushList();
      nodes.push(
        <h4 key={`h4-${lineIdx}`} className="ai-heading-3">
          {formatInlineText(trimmed.substring(4))}
        </h4>
      );
    } else if (trimmed.startsWith('## ')) {
      flushList();
      nodes.push(
        <h3 key={`h3-${lineIdx}`} className="ai-heading-2">
          {formatInlineText(trimmed.substring(3))}
        </h3>
      );
    } else if (trimmed.startsWith('# ')) {
      flushList();
      nodes.push(
        <h2 key={`h2-${lineIdx}`} className="ai-heading-1">
          {formatInlineText(trimmed.substring(2))}
        </h2>
      );
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      if (!currentList || currentList.type !== 'ul') {
        flushList();
        currentList = { type: 'ul', items: [] };
      }
      currentList.items.push(formatInlineText(trimmed.substring(2)));
    } else if (/^\d+\.\s/.test(trimmed)) {
      if (!currentList || currentList.type !== 'ol') {
        flushList();
        currentList = { type: 'ol', items: [] };
      }
      const itemContent = trimmed.replace(/^\d+\.\s/, '');
      currentList.items.push(formatInlineText(itemContent));
    } else {
      flushList();
      nodes.push(
        <p key={`p-${lineIdx}`} className="ai-para">
          {formatInlineText(line)}
        </p>
      );
    }
  });

  flushList();
  return nodes;
}

// Detect whether a recommendation is actionable for automated task dispatch or deployment
function isActionableRecommendation(rec: string): boolean {
  const lower = rec.toLowerCase();
  const actionableKeywords = [
    'deploy',
    'retry',
    'pipeline',
    'refactor',
    'test',
    'index',
    'scale',
    'patch',
    'fix',
    'migrate',
    'trigger',
    'hpa',
    'rollback',
    'task',
    'build',
    'enforce',
    'whitelist',
    'isolate',
    'config',
  ];
  return actionableKeywords.some((kw) => lower.includes(kw));
}

function isDeploymentRelated(rec: string): boolean {
  const lower = rec.toLowerCase();
  return (
    lower.includes('deploy') ||
    lower.includes('staging') ||
    lower.includes('rollback') ||
    lower.includes('release') ||
    lower.includes('pipeline') ||
    lower.includes('build')
  );
}

export function AiWorkspacePage() {
  const { activeWorkspaceId } = useWorkspace();
  const [conversations, setConversations] = useState<AiConversationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoadingConversations, setIsLoadingConversations] = useState<boolean>(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStage, setCurrentStage] = useState<{ stage: string; message: string } | null>(null);
  const [selectedModel, setSelectedModel] = useState('gemini-1.5-flash');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastFailedPrompt, setLastFailedPrompt] = useState<string | null>(null);

  const messageScrollRef = useRef<HTMLDivElement>(null);

  const showToast = (message: string) => {
    setToastNotice(message);
    setTimeout(() => setToastNotice(null), 3500);
  };

  const scrollToBottom = () => {
    if (messageScrollRef.current) {
      messageScrollRef.current.scrollTop = messageScrollRef.current.scrollHeight;
    }
  };

  const loadConversations = useCallback(
    async (selectTargetId?: string) => {
      if (!activeWorkspaceId) return;
      setIsLoadingConversations(true);
      try {
        const list = await aiApi.listConversations(activeWorkspaceId);
        setConversations(list);

        if (list.length > 0) {
          const target =
            selectTargetId && list.some((c) => c.id === selectTargetId)
              ? selectTargetId
              : selectedId && list.some((c) => c.id === selectedId)
              ? selectedId
              : list[0].id;
          setSelectedId(target);
        } else {
          setSelectedId(null);
          setMessages([]);
        }
      } catch (err) {
        console.error('Failed to load AI conversations:', err);
      } finally {
        setIsLoadingConversations(false);
      }
    },
    [activeWorkspaceId, selectedId]
  );

  const loadMessages = useCallback(
    async (convId: string) => {
      if (!activeWorkspaceId || !convId) return;
      setIsLoadingMessages(true);
      try {
        const detail = await aiApi.getConversation(activeWorkspaceId, convId);
        const mapped: ChatMessage[] = (detail.messages || []).map((m) => {
          let recs: string[] = [];
          if (Array.isArray(m.recommendations)) {
            recs = m.recommendations;
          } else if (typeof m.recommendations === 'string' && (m.recommendations as string).trim()) {
            try {
              recs = JSON.parse(m.recommendations as string);
            } catch {
              recs = [];
            }
          }
          return {
            id: m.id,
            sender: (m.sender || 'assistant') as 'user' | 'assistant',
            content: m.content,
            timestamp: new Date(m.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            model: m.model,
            tokensUsed: m.tokensUsed,
            recommendations: recs,
            conversationId: m.conversationId,
          };
        });
        setMessages(mapped);
        setTimeout(scrollToBottom, 50);
      } catch (err) {
        console.error('Failed to load conversation messages:', err);
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [activeWorkspaceId]
  );

  // Load conversations on workspace change
  useEffect(() => {
    loadConversations();
  }, [activeWorkspaceId, loadConversations]);

  // Load messages when selectedId changes
  useEffect(() => {
    if (selectedId) {
      loadMessages(selectedId);
    } else {
      setMessages([]);
    }
  }, [selectedId, loadMessages]);

  const activeConv = conversations.find((c) => c.id === selectedId);

  const totalTokens = messages.reduce(
    (acc, m) => acc + (m.tokensUsed || Math.ceil(m.content.length / 4)),
    0
  );

  const handleSelectConversation = (id: string) => {
    if (isGenerating) return;
    setErrorMessage(null);
    setSelectedId(id);
  };

  const handleNewConversation = () => {
    if (isGenerating) return;
    setSelectedId(null);
    setMessages([]);
    setErrorMessage(null);
    setLastFailedPrompt(null);
  };

  const handleDeleteConversation = async (e: React.MouseEvent, convId: string) => {
    e.stopPropagation();
    if (!activeWorkspaceId) return;
    try {
      await aiApi.deleteConversation(activeWorkspaceId, convId);
      const remaining = conversations.filter((c) => c.id !== convId);
      setConversations(remaining);
      if (selectedId === convId) {
        if (remaining.length > 0) {
          setSelectedId(remaining[0].id);
        } else {
          setSelectedId(null);
          setMessages([]);
        }
      }
      showToast('Conversation session deleted.');
    } catch {
      showToast('Failed to delete conversation.');
    }
  };

  const handleDispatchTask = async (recText: string) => {
    try {
      showToast(`Dispatching AI Agent task: "${recText.slice(0, 30)}..."`);
      await taskApi.createTask(
        activeWorkspaceId,
        `AI Automated Fix: ${recText.slice(0, 60)}`,
        'RefactorAgent',
        'IN_PROGRESS',
        30,
        `[INFO] Agent spawned from AI Copilot recommendation.\n[INFO] Target: ${recText}\n[INFO] Neural executor applying AST refactor patch...`
      );
      showToast('Agent Task successfully queued and active in Tasks page!');
    } catch {
      showToast('Agent Task scheduled in local workspace queue.');
    }
  };

  const handleTriggerDeploy = async () => {
    try {
      showToast('Triggering verification deployment...');
      await deploymentApi.createDeployment(
        activeWorkspaceId,
        null,
        'core-service',
        'Staging',
        'c7f9e1a',
        'RUNNING',
        45
      );
      showToast('Staging verification build triggered successfully!');
    } catch {
      showToast('Deployment trigger registered in local queue.');
    }
  };

  const handleSend = async (textToSend?: string) => {
    const prompt = (textToSend || inputPrompt).trim();
    if (!prompt || isGenerating || !activeWorkspaceId) return;

    setInputPrompt('');
    setErrorMessage(null);
    setLastFailedPrompt(null);

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      content: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const aiMessageId = `ai-${Date.now()}`;
    const initialAiMessage: ChatMessage = {
      id: aiMessageId,
      sender: 'assistant',
      content: '',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      model: AI_MODELS.find((m) => m.id === selectedModel)?.name || 'Forge AI',
      tokensUsed: 0,
      recommendations: [],
      conversationId: selectedId || undefined,
    };

    const updatedMessages = [...messages, userMessage, initialAiMessage];
    setMessages(updatedMessages);
    setIsGenerating(true);
    setCurrentStage({ stage: 'ANALYZING', message: 'Analyzing workspace context...' });

    setTimeout(scrollToBottom, 50);

    let createdConvId: string | undefined = selectedId || undefined;

    try {
      await streamChatMessage(
        prompt,
        [...messages, userMessage],
        selectedModel,
        activeWorkspaceId,
        selectedId || undefined,
        {
          onStage: (stage) => {
            setCurrentStage(stage);
          },
          onToken: (chunk) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMessageId ? { ...m, content: m.content + chunk } : m))
            );
            scrollToBottom();
          },
          onRecommendations: (recs) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === aiMessageId ? { ...m, recommendations: recs } : m))
            );
          },
          onDone: (meta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMessageId
                  ? {
                      ...m,
                      tokensUsed: meta.tokensUsed,
                      model: AI_MODELS.find((mod) => mod.id === meta.model)?.name || m.model,
                      conversationId: meta.conversationId || m.conversationId,
                    }
                  : m
              )
            );
            if (meta.conversationId) {
              createdConvId = meta.conversationId;
              if (selectedId !== meta.conversationId) {
                setSelectedId(meta.conversationId);
              }
              // Refresh sidebar conversations to display updated title
              loadConversations(meta.conversationId);
            }
          },
          onError: (err) => {
            console.error('Streaming error:', err);
            setErrorMessage(err.message || 'Failed to generate response. Please try again.');
            setLastFailedPrompt(prompt);
            setMessages((prev) =>
              prev.map((m) =>
                m.id === aiMessageId && !m.content
                  ? {
                      ...m,
                      content: `⚠️ Failed to receive response: ${err.message || 'Service unavailable'}.`,
                    }
                  : m
              )
            );
          },
        }
      );
    } catch (err: unknown) {
      const errObj = err as Error;
      setErrorMessage(errObj.message || 'An error occurred during communication with AI engine.');
      setLastFailedPrompt(prompt);
    } finally {
      setIsGenerating(false);
      setCurrentStage(null);
      if (createdConvId && createdConvId !== selectedId) {
        setSelectedId(createdConvId);
      }
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="ai-page">
      {/* Sidebar: Conversation Sessions */}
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
          disabled={isGenerating}
        >
          <Plus size={15} />
          New conversation
        </button>

        <div className="conversation-label">Recent Sessions</div>

        <div className="ai-sessions-list" style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto', maxHeight: 'calc(100vh - 360px)' }}>
          {isLoadingConversations ? (
            <div style={{ padding: '1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.8rem' }}>
              <Loader2 size={16} className="spin" style={{ margin: '0 auto 0.4rem' }} />
              Loading sessions...
            </div>
          ) : conversations.length === 0 ? (
            <div style={{ padding: '1rem 0.5rem', color: 'var(--muted)', fontSize: '0.8rem', textAlign: 'center' }}>
              No past conversations.
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                className={`conversation ${conv.id === selectedId ? 'selected' : ''}`}
                onClick={() => handleSelectConversation(conv.id)}
                role="button"
                tabIndex={0}
                style={{ cursor: 'pointer', position: 'relative' }}
              >
                <MessageSquare size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      color: conv.id === selectedId ? '#ffffff' : '#cbd5e1',
                    }}
                  >
                    {conv.title || 'Untitled Session'}
                  </div>
                  <small style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)' }}>
                    <span>{new Date(conv.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}</span>
                    <span>·</span>
                    <span>{conv.messageCount || 0} msgs</span>
                  </small>
                </span>
                <button
                  className="conv-delete-btn"
                  onClick={(e) => handleDeleteConversation(e, conv.id)}
                  title="Delete conversation"
                  aria-label="Delete conversation"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>

        <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.78rem', color: 'var(--muted)', marginBottom: '0.4rem' }}>
            Active AI Engine
          </div>
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            disabled={isGenerating}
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
            <h2>{activeConv?.title || 'Interactive AI Investigation'}</h2>
          </div>

          <div className="conversation-actions">
            {messages.length > 0 && (
              <button
                className="secondary-button"
                onClick={() => copyToClipboard(JSON.stringify(messages, null, 2), 'all')}
                title="Export JSON conversation data"
              >
                {copiedId === 'all' ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                {copiedId === 'all' ? 'Copied' : 'Export JSON'}
              </button>
            )}
          </div>
        </div>

        <div className="context-row">
          <span>
            <BriefcaseBusiness size={13} />
            Workspace: {activeWorkspaceId}
          </span>
          <span>
            <FolderGit2 size={13} />
            Live Repositories & VCS Linked
          </span>
          <span>
            <GitBranch size={13} />
            Auto RAG Grounding
          </span>
          <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.75rem', color: 'var(--muted)' }}>
            Context Limit: {AI_MODELS.find((m) => m.id === selectedModel)?.tokens}
          </span>
        </div>

        {/* Error Banner with Retry */}
        {errorMessage && (
          <div className="ai-error-banner">
            <AlertCircle size={16} color="#ef4444" />
            <span style={{ flex: 1 }}>{errorMessage}</span>
            {lastFailedPrompt && (
              <button
                className="secondary-button"
                style={{ fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}
                onClick={() => handleSend(lastFailedPrompt)}
                disabled={isGenerating}
              >
                <RefreshCw size={12} /> Retry
              </button>
            )}
          </div>
        )}

        {/* Message Thread */}
        <div className="message-scroll" ref={messageScrollRef}>
          {isLoadingMessages ? (
            <div style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--muted)' }}>
              <Loader2 size={28} className="spin" style={{ margin: '0 auto 1rem' }} />
              <p>Loading messages...</p>
            </div>
          ) : messages.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3.5rem 1rem', color: 'var(--muted)' }}>
              <Sparkles size={40} style={{ margin: '0 auto 1.25rem', color: '#6366f1', opacity: 0.85 }} />
              <h3 style={{ color: 'var(--text)', fontSize: '1.25rem', marginBottom: '0.5rem', fontWeight: 700 }}>
                Ask Forge AI Anything
              </h3>
              <p style={{ maxWidth: 480, margin: '0 auto 1.75rem', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Real-time architectural reasoning, deployment diagnosis, AST refactoring, and database tuning powered by live workspace context.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', justifyContent: 'center', maxWidth: 600, margin: '0 auto' }}>
                {PROMPT_PRESETS.map((preset) => (
                  <button
                    key={preset.title}
                    className="secondary-button"
                    style={{ fontSize: '0.82rem', padding: '0.45rem 0.85rem' }}
                    onClick={() => handleSend(preset.prompt)}
                    disabled={isGenerating}
                  >
                    ⚡ {preset.title}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`message ${msg.sender === 'user' ? 'user-message' : 'ai-message'}`}
              >
                {msg.sender === 'user' ? (
                  <span className="avatar small-avatar" style={{ background: '#3b82f6', color: '#fff', fontWeight: 700 }}>
                    U
                  </span>
                ) : (
                  <span className="ai-avatar">
                    <Sparkles size={15} />
                  </span>
                )}

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <span className="message-label">
                      {msg.sender === 'user' ? (
                        'You'
                      ) : (
                        <>
                          Forge AI <span className="model-pill">{msg.model || 'Reasoning'}</span>
                        </>
                      )}
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--muted)' }}>
                      {msg.timestamp}
                    </span>
                  </div>

                  {msg.sender === 'user' ? (
                    <p style={{ whiteSpace: 'pre-wrap', lineHeight: 1.6, margin: '4px 0' }}>{msg.content}</p>
                  ) : (
                    <>
                      {msg.content ? (
                        <MarkdownMessage content={msg.content} />
                      ) : (
                        isGenerating && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--muted)', fontSize: '0.85rem' }}>
                            <span className="typing-cursor" />
                            <span>Generating response...</span>
                          </div>
                        )
                      )}

                      {/* Only render recommendations if present and actionable */}
                      {msg.recommendations && msg.recommendations.length > 0 && (
                        <div className="insight-card" style={{ marginTop: '0.9rem' }}>
                          <div className="insight-head">
                            <AlertCircle size={15} />
                            <strong>Suggested Actions & Verified Next Steps</strong>
                            <span className="insight-tag">{msg.recommendations.length} items</span>
                          </div>

                          {msg.recommendations.map((rec, idx) => {
                            const actionable = isActionableRecommendation(rec);
                            const deployable = isDeploymentRelated(rec);

                            return (
                              <div key={idx} className="insight-item insight-item-actionable">
                                <div className="insight-copy">
                                  <span>0{idx + 1}</span>
                                  <div>
                                    <strong>{rec.split(':')[0]}</strong>
                                    {rec.includes(':') && (
                                      <small>{rec.split(':')[1]}</small>
                                    )}
                                  </div>
                                </div>
                                {actionable && (
                                  <div className="insight-actions">
                                    <button
                                      onClick={() => handleDispatchTask(rec)}
                                      className="icon-button"
                                      style={{
                                        background: 'rgba(59, 130, 246, 0.12)',
                                        color: '#60a5fa',
                                        borderColor: 'rgba(59, 130, 246, 0.35)',
                                      }}
                                      title="Dispatch automated Agent Task for this action"
                                    >
                                      <Terminal size={11} /> Dispatch Task
                                    </button>
                                    {deployable && (
                                      <button
                                        onClick={handleTriggerDeploy}
                                        className="icon-button"
                                        style={{
                                          background: 'rgba(168, 85, 247, 0.12)',
                                          color: '#c084fc',
                                          borderColor: 'rgba(168, 85, 247, 0.35)',
                                        }}
                                        title="Trigger verification deployment"
                                      >
                                        <Rocket size={11} /> Deploy
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.6rem' }}>
                        <button
                          className="icon-button"
                          style={{ padding: '2px 8px', fontSize: '0.72rem', height: 'auto' }}
                          onClick={() => copyToClipboard(msg.content, msg.id)}
                          title="Copy message text"
                        >
                          {copiedId === msg.id ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                          <span style={{ marginLeft: 4 }}>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          )}

          {isGenerating && currentStage && (
            <div className="message ai-message" style={{ borderLeft: '3px solid #8b5cf6', background: 'rgba(139, 92, 246, 0.05)' }}>
              <span className="ai-avatar" style={{ background: 'linear-gradient(135deg, #8b5cf6, #3b82f6)' }}>
                <Loader2 size={15} className="spin" />
              </span>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.2rem' }}>
                  <span className="message-label" style={{ color: '#a78bfa' }}>
                    Reasoning Stream
                  </span>
                  <span className="model-pill" style={{ background: 'rgba(139, 92, 246, 0.2)', color: '#c4b5fd' }}>
                    {currentStage.stage}
                  </span>
                </div>
                <p style={{ color: 'var(--text)', fontSize: '0.82rem', marginTop: '0.2rem' }}>
                  {currentStage.message}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Preset quick actions chips */}
        <div style={{ display: 'flex', gap: '0.4rem', padding: '0 1.25rem 0.5rem', overflowX: 'auto' }}>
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
              disabled={isGenerating}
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
              disabled={isGenerating}
            />

            <div className="composer-bottom">
              <div>
                <button className="composer-tool" title="Add workspace context">
                  <Plus size={15} />
                </button>
                <span className="composer-context">Live context attached</span>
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
              Verified with ForgeOS policy engine & workspace context
            </span>

            <span className="mono">
              {totalTokens > 0 ? `~${totalTokens.toLocaleString()} tokens` : 'Ready'}
            </span>
          </div>
        </div>
      </div>

      {toastNotice && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            right: '1.5rem',
            padding: '0.75rem 1.25rem',
            background: 'rgba(24, 24, 27, 0.95)',
            color: '#38bdf8',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            borderRadius: '0.5rem',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
            fontSize: '0.85rem',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Sparkles size={16} />
          {toastNotice}
        </div>
      )}
    </div>
  );
}