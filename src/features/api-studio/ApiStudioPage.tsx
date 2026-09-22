import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  ArrowUpRight,
  Check,
  Code,
  Copy,
  Database,
  Download,
  Folder,
  FolderPlus,
  History,
  Key,
  Layers,
  Loader2,
  Lock,
  MoreVertical,
  Play,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Share2,
  Sparkles,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { apiClient } from '../../services/api/client';
import { useWorkspace } from '../../context/WorkspaceContext';
import {
  ApiCollection,
  ApiEnvironment,
  ApiHistoryItem,
  ApiRequestItem,
  ApiRequestTab,
  ApiResponseState,
  AuthType,
  BodyType,
  HttpMethod,
  KeyValueItem,
} from './types';
import {
  createDefaultTab,
  generateCurlCommand,
  loadStoredCollections,
  loadStoredEnvironments,
  loadStoredHistory,
  loadStoredTabs,
  resolveVariables,
  saveStoredCollections,
  saveStoredEnvironments,
  saveStoredHistory,
  saveStoredTabs,
} from './storage';

const HTTP_METHODS: HttpMethod[] = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

const METHOD_COLORS: Record<HttpMethod, { bg: string; text: string; border: string }> = {
  GET: { bg: 'rgba(16, 185, 129, 0.15)', text: '#34d399', border: 'rgba(16, 185, 129, 0.35)' },
  POST: { bg: 'rgba(245, 158, 11, 0.15)', text: '#fbbf24', border: 'rgba(245, 158, 11, 0.35)' },
  PUT: { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.35)' },
  PATCH: { bg: 'rgba(168, 85, 247, 0.15)', text: '#c084fc', border: 'rgba(168, 85, 247, 0.35)' },
  DELETE: { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.35)' },
  HEAD: { bg: 'rgba(148, 163, 184, 0.15)', text: '#cbd5e1', border: 'rgba(148, 163, 184, 0.35)' },
  OPTIONS: { bg: 'rgba(148, 163, 184, 0.15)', text: '#cbd5e1', border: 'rgba(148, 163, 184, 0.35)' },
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export function ApiStudioPage() {
  const { activeWorkspaceId } = useWorkspace();

  // Workspace Storage State
  const [collections, setCollections] = useState<ApiCollection[]>([]);
  const [history, setHistory] = useState<ApiHistoryItem[]>([]);
  const [environments, setEnvironments] = useState<ApiEnvironment[]>([]);
  const [selectedEnvId, setSelectedEnvId] = useState<string>('env-default');

  // Tabs State
  const [tabs, setTabs] = useState<ApiRequestTab[]>([createDefaultTab()]);
  const [activeTabId, setActiveTabId] = useState<string>('tab-default-1');

  // Sidebar Tab
  const [sidebarTab, setSidebarTab] = useState<'collections' | 'history' | 'environments'>('collections');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Active Request Sub-Tabs
  const [activeRequestTab, setActiveRequestTab] = useState<'params' | 'headers' | 'auth' | 'body'>('params');
  const [activeResponseTab, setActiveResponseTab] = useState<'body' | 'headers' | 'details'>('body');
  const [responseViewMode, setResponseViewMode] = useState<'pretty' | 'raw'>('pretty');
  const [responseSearch, setResponseSearch] = useState<string>('');

  // UI Modals & Toast
  const [toastNotice, setToastNotice] = useState<string | null>(null);
  const [copiedResponse, setCopiedResponse] = useState<boolean>(false);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const [isEnvModalOpen, setIsEnvModalOpen] = useState<boolean>(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState<boolean>(false);
  const [saveTargetCollectionId, setSaveTargetCollectionId] = useState<string>('');
  const [saveRequestName, setSaveRequestName] = useState<string>('');

  const activeTab = useMemo(
    () => tabs.find((t) => t.id === activeTabId) || tabs[0] || createDefaultTab(),
    [tabs, activeTabId]
  );

  const activeEnv = useMemo(
    () => environments.find((e) => e.id === selectedEnvId),
    [environments, selectedEnvId]
  );

  const showToast = (message: string) => {
    setToastNotice(message);
    setTimeout(() => setToastNotice(null), 3000);
  };

  // Load state on workspace change
  useEffect(() => {
    if (!activeWorkspaceId) return;
    const loadedCols = loadStoredCollections(activeWorkspaceId);
    const loadedHist = loadStoredHistory(activeWorkspaceId);
    const loadedEnvs = loadStoredEnvironments(activeWorkspaceId);
    const loadedTabs = loadStoredTabs(activeWorkspaceId);

    setCollections(loadedCols);
    setHistory(loadedHist);
    setEnvironments(loadedEnvs);
    setTabs(loadedTabs);
    if (loadedTabs.length > 0) {
      setActiveTabId(loadedTabs[0].id);
    }
  }, [activeWorkspaceId]);

  // Save collections when modified
  const updateCollections = (newCols: ApiCollection[]) => {
    setCollections(newCols);
    if (activeWorkspaceId) saveStoredCollections(activeWorkspaceId, newCols);
  };

  // Save environments when modified
  const updateEnvironments = (newEnvs: ApiEnvironment[]) => {
    setEnvironments(newEnvs);
    if (activeWorkspaceId) saveStoredEnvironments(activeWorkspaceId, newEnvs);
  };

  // Update tabs
  const updateActiveTab = useCallback((updater: (prev: ApiRequestTab) => ApiRequestTab) => {
    setTabs((prevTabs) => {
      const nextTabs = prevTabs.map((t) => (t.id === activeTab.id ? updater(t) : t));
      if (activeWorkspaceId) saveStoredTabs(activeWorkspaceId, nextTabs);
      return nextTabs;
    });
  }, [activeTab.id, activeWorkspaceId]);

  // Tab Management
  const handleAddNewTab = () => {
    const newId = `tab-${Date.now()}`;
    const newTab: ApiRequestTab = {
      id: newId,
      name: 'Untitled Request',
      method: 'GET',
      url: '',
      params: [{ id: `p-${Date.now()}-1`, key: '', value: '', enabled: true }],
      headers: [
        { id: `h-${Date.now()}-1`, key: 'Accept', value: 'application/json', enabled: true },
        { id: `h-${Date.now()}-2`, key: '', value: '', enabled: true },
      ],
      auth: { type: 'none' },
      body: { type: 'none', jsonText: '{\n  \n}' },
      isDirty: false,
      response: null,
      isSending: false,
    };
    const nextTabs = [...tabs, newTab];
    setTabs(nextTabs);
    setActiveTabId(newId);
    if (activeWorkspaceId) saveStoredTabs(activeWorkspaceId, nextTabs);
  };

  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation();
    if (tabs.length === 1) {
      const resetTab = createDefaultTab();
      setTabs([resetTab]);
      setActiveTabId(resetTab.id);
      if (activeWorkspaceId) saveStoredTabs(activeWorkspaceId, [resetTab]);
      return;
    }
    const remaining = tabs.filter((t) => t.id !== tabId);
    setTabs(remaining);
    if (activeTabId === tabId) {
      setActiveTabId(remaining[remaining.length - 1].id);
    }
    if (activeWorkspaceId) saveStoredTabs(activeWorkspaceId, remaining);
  };

  // URL & Query Params Synchronization
  const handleUrlChange = (newUrl: string) => {
    updateActiveTab((prev) => {
      // Parse query params from URL if present
      try {
        const questionIdx = newUrl.indexOf('?');
        if (questionIdx !== -1) {
          const queryString = newUrl.substring(questionIdx + 1);
          const searchParams = new URLSearchParams(queryString);
          const newParams: KeyValueItem[] = [];
          searchParams.forEach((val, k) => {
            newParams.push({ id: `p-${Date.now()}-${newParams.length}`, key: k, value: val, enabled: true });
          });
          newParams.push({ id: `p-${Date.now()}-empty`, key: '', value: '', enabled: true });
          return { ...prev, url: newUrl, params: newParams, isDirty: true };
        }
      } catch {
        // Fallthrough
      }
      return { ...prev, url: newUrl, isDirty: true };
    });
  };

  const handleParamChange = (
    index: number,
    field: 'key' | 'value' | 'enabled' | 'description',
    val: string | boolean
  ) => {
    updateActiveTab((prev) => {
      const updated = [...prev.params];
      updated[index] = { ...updated[index], [field]: val };

      // Ensure trailing empty row
      if (index === updated.length - 1 && (updated[index].key || updated[index].value)) {
        updated.push({ id: `p-${Date.now()}-new`, key: '', value: '', enabled: true });
      }

      // Reconstruct URL query string
      let baseUrl = prev.url;
      const qIdx = baseUrl.indexOf('?');
      if (qIdx !== -1) baseUrl = baseUrl.substring(0, qIdx);

      const activeParams = updated.filter((p) => p.enabled && p.key.trim());
      if (activeParams.length > 0) {
        const sp = new URLSearchParams();
        activeParams.forEach((p) => sp.append(p.key.trim(), p.value));
        baseUrl = `${baseUrl}?${sp.toString()}`;
      }

      return { ...prev, params: updated, url: baseUrl, isDirty: true };
    });
  };

  const handleRemoveParam = (index: number) => {
    updateActiveTab((prev) => {
      const updated = prev.params.filter((_, i) => i !== index);
      if (updated.length === 0) {
        updated.push({ id: `p-${Date.now()}-empty`, key: '', value: '', enabled: true });
      }
      let baseUrl = prev.url;
      const qIdx = baseUrl.indexOf('?');
      if (qIdx !== -1) baseUrl = baseUrl.substring(0, qIdx);
      const activeParams = updated.filter((p) => p.enabled && p.key.trim());
      if (activeParams.length > 0) {
        const sp = new URLSearchParams();
        activeParams.forEach((p) => sp.append(p.key.trim(), p.value));
        baseUrl = `${baseUrl}?${sp.toString()}`;
      }
      return { ...prev, params: updated, url: baseUrl, isDirty: true };
    });
  };

  // Headers Management
  const handleHeaderChange = (index: number, field: 'key' | 'value' | 'enabled', val: string | boolean) => {
    updateActiveTab((prev) => {
      const updated = [...prev.headers];
      updated[index] = { ...updated[index], [field]: val };
      if (index === updated.length - 1 && (updated[index].key || updated[index].value)) {
        updated.push({ id: `h-${Date.now()}-new`, key: '', value: '', enabled: true });
      }
      return { ...prev, headers: updated, isDirty: true };
    });
  };

  const handleRemoveHeader = (index: number) => {
    updateActiveTab((prev) => {
      const updated = prev.headers.filter((_, i) => i !== index);
      if (updated.length === 0) {
        updated.push({ id: `h-${Date.now()}-empty`, key: '', value: '', enabled: true });
      }
      return { ...prev, headers: updated, isDirty: true };
    });
  };

  // Request Execution
  const handleSendRequest = async () => {
    if (activeTab.isSending) return;

    const rawUrl = resolveVariables(activeTab.url.trim(), activeEnv);
    if (!rawUrl) {
      updateActiveTab((p) => ({ ...p, error: 'Please enter a valid request URL.' }));
      return;
    }

    updateActiveTab((p) => ({ ...p, isSending: true, error: null }));

    try {
      // Build resolved headers
      const requestHeaders: Record<string, string> = {};
      activeTab.headers.forEach((h) => {
        if (h.enabled && h.key.trim()) {
          requestHeaders[resolveVariables(h.key.trim(), activeEnv)] = resolveVariables(h.value, activeEnv);
        }
      });

      // Handle Authentication
      let finalUrl = rawUrl;
      if (activeTab.auth.type === 'bearer' && activeTab.auth.bearerToken?.trim()) {
        requestHeaders['Authorization'] = `Bearer ${resolveVariables(activeTab.auth.bearerToken.trim(), activeEnv)}`;
      } else if (activeTab.auth.type === 'basic' && activeTab.auth.basicUsername) {
        const u = resolveVariables(activeTab.auth.basicUsername, activeEnv);
        const p = resolveVariables(activeTab.auth.basicPassword || '', activeEnv);
        const encoded = btoa(`${u}:${p}`);
        requestHeaders['Authorization'] = `Basic ${encoded}`;
      } else if (activeTab.auth.type === 'apiKey' && activeTab.auth.apiKeyKey?.trim() && activeTab.auth.apiKeyValue) {
        const k = resolveVariables(activeTab.auth.apiKeyKey.trim(), activeEnv);
        const v = resolveVariables(activeTab.auth.apiKeyValue, activeEnv);
        if (activeTab.auth.apiKeyAddTo === 'query') {
          const delim = finalUrl.includes('?') ? '&' : '?';
          finalUrl = `${finalUrl}${delim}${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
        } else {
          requestHeaders[k] = v;
        }
      }

      // Build Body
      let requestBody: string | undefined = undefined;
      if (activeTab.method !== 'GET' && activeTab.method !== 'HEAD') {
        if (activeTab.body.type === 'json' && activeTab.body.jsonText?.trim()) {
          requestBody = resolveVariables(activeTab.body.jsonText.trim(), activeEnv);
          if (!requestHeaders['Content-Type'] && !requestHeaders['content-type']) {
            requestHeaders['Content-Type'] = 'application/json';
          }
        } else if (activeTab.body.type === 'raw' && activeTab.body.rawText?.trim()) {
          requestBody = resolveVariables(activeTab.body.rawText.trim(), activeEnv);
        } else if (activeTab.body.type === 'urlencoded' && activeTab.body.urlencoded) {
          const sp = new URLSearchParams();
          activeTab.body.urlencoded.forEach((item) => {
            if (item.enabled && item.key.trim()) {
              sp.append(resolveVariables(item.key.trim(), activeEnv), resolveVariables(item.value, activeEnv));
            }
          });
          requestBody = sp.toString();
          requestHeaders['Content-Type'] = 'application/x-www-form-urlencoded';
        }
      }

      const startTime = performance.now();
      const result = await apiClient.post<{
        status: number;
        headers: Record<string, string[]>;
        body: string;
        durationMs: number;
      }>('/api-studio/execute', {
        url: finalUrl,
        method: activeTab.method,
        headers: requestHeaders,
        body: requestBody,
      });

      const totalTime = Math.round(performance.now() - startTime);
      const sizeBytes = new TextEncoder().encode(result.body || '').length;

      const responseState: ApiResponseState = {
        status: result.status,
        statusText: getStatusText(result.status),
        headers: result.headers || {},
        body: result.body || '',
        durationMs: result.durationMs || totalTime,
        sizeBytes,
        timestamp: new Date().toLocaleTimeString(),
      };

      updateActiveTab((p) => ({
        ...p,
        response: responseState,
        isSending: false,
        error: null,
      }));

      // Add to History
      const historyItem: ApiHistoryItem = {
        id: `hist-${Date.now()}`,
        request: {
          method: activeTab.method,
          url: finalUrl,
          name: activeTab.name,
        },
        status: result.status,
        durationMs: responseState.durationMs,
        sizeBytes,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        snapshot: {
          method: activeTab.method,
          url: activeTab.url,
          params: activeTab.params,
          headers: activeTab.headers,
          auth: activeTab.auth,
          body: activeTab.body,
        },
      };

      const updatedHistory = [historyItem, ...history.slice(0, 49)];
      setHistory(updatedHistory);
      if (activeWorkspaceId) saveStoredHistory(activeWorkspaceId, updatedHistory);
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Execution failed';
      updateActiveTab((p) => ({
        ...p,
        response: null,
        isSending: false,
        error: errMsg,
      }));
    }
  };

  // Copy cURL
  const handleCopyCurl = () => {
    const rawUrl = resolveVariables(activeTab.url.trim(), activeEnv) || 'https://api.example.com';
    const hdrs: Record<string, string> = {};
    activeTab.headers.forEach((h) => {
      if (h.enabled && h.key.trim()) hdrs[h.key.trim()] = resolveVariables(h.value, activeEnv);
    });
    const curl = generateCurlCommand(
      activeTab,
      rawUrl,
      hdrs,
      activeTab.body.type === 'json' ? activeTab.body.jsonText : activeTab.body.rawText
    );
    navigator.clipboard.writeText(curl);
    setCopiedCurl(true);
    showToast('cURL command copied to clipboard!');
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  // Copy Response Body
  const handleCopyResponse = () => {
    if (!activeTab.response?.body) return;
    navigator.clipboard.writeText(activeTab.response.body);
    setCopiedResponse(true);
    showToast('Response copied to clipboard!');
    setTimeout(() => setCopiedResponse(false), 2000);
  };

  // Download Response
  const handleDownloadResponse = () => {
    if (!activeTab.response?.body) return;
    const blob = new Blob([activeTab.response.body], { type: 'application/json' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `response-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(u);
  };

  // Beautify JSON Body
  const handleBeautifyJson = () => {
    try {
      const parsed = JSON.parse(activeTab.body.jsonText || '{}');
      updateActiveTab((p) => ({
        ...p,
        body: { ...p.body, jsonText: JSON.stringify(parsed, null, 2) },
      }));
      showToast('JSON beautified');
    } catch {
      showToast('Invalid JSON syntax');
    }
  };

  // Open Request from Collection or History
  const handleOpenSavedRequest = (req: ApiRequestItem, collectionId?: string) => {
    const newId = `tab-${Date.now()}`;
    const newTab: ApiRequestTab = {
      id: newId,
      name: req.name,
      method: req.method,
      url: req.url,
      params: req.params.length > 0 ? req.params : [{ id: `p-${Date.now()}`, key: '', value: '', enabled: true }],
      headers: req.headers.length > 0 ? req.headers : [{ id: `h-${Date.now()}`, key: 'Accept', value: 'application/json', enabled: true }],
      auth: req.auth || { type: 'none' },
      body: req.body || { type: 'none' },
      collectionId,
      isDirty: false,
      response: null,
      isSending: false,
    };
    const nextTabs = [...tabs, newTab];
    setTabs(nextTabs);
    setActiveTabId(newId);
    if (activeWorkspaceId) saveStoredTabs(activeWorkspaceId, nextTabs);
  };

  const handleOpenHistoryItem = (item: ApiHistoryItem) => {
    const newId = `tab-${Date.now()}`;
    const newTab: ApiRequestTab = {
      id: newId,
      name: item.request.name || `${item.request.method} ${item.request.url.split('?')[0].split('/').pop() || 'Request'}`,
      method: item.request.method,
      url: item.request.url,
      params: item.snapshot.params || [{ id: `p-${Date.now()}`, key: '', value: '', enabled: true }],
      headers: item.snapshot.headers || [{ id: `h-${Date.now()}`, key: 'Accept', value: 'application/json', enabled: true }],
      auth: item.snapshot.auth || { type: 'none' },
      body: item.snapshot.body || { type: 'none' },
      isDirty: false,
      response: null,
      isSending: false,
    };
    const nextTabs = [...tabs, newTab];
    setTabs(nextTabs);
    setActiveTabId(newId);
    if (activeWorkspaceId) saveStoredTabs(activeWorkspaceId, nextTabs);
  };

  // Save Request into Collection Modal
  const handleOpenSaveModal = () => {
    setSaveRequestName(activeTab.name || 'My Request');
    setSaveTargetCollectionId(activeTab.collectionId || collections[0]?.id || '');
    setIsSaveModalOpen(true);
  };

  const handleConfirmSave = () => {
    if (!saveRequestName.trim() || !saveTargetCollectionId) return;

    const newItem: ApiRequestItem = {
      id: `req-${Date.now()}`,
      name: saveRequestName.trim(),
      method: activeTab.method,
      url: activeTab.url,
      params: activeTab.params.filter((p) => p.key.trim()),
      headers: activeTab.headers.filter((h) => h.key.trim()),
      auth: activeTab.auth,
      body: activeTab.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedCols = collections.map((col) => {
      if (col.id === saveTargetCollectionId) {
        return { ...col, requests: [...col.requests, newItem], updatedAt: new Date().toISOString() };
      }
      return col;
    });

    updateCollections(updatedCols);
    updateActiveTab((p) => ({
      ...p,
      name: saveRequestName.trim(),
      collectionId: saveTargetCollectionId,
      isDirty: false,
    }));

    setIsSaveModalOpen(false);
    showToast(`Request saved to collection!`);
  };

  // Create Collection
  const handleCreateCollection = () => {
    const name = prompt('Enter new Collection name:');
    if (!name || !name.trim()) return;
    const newCol: ApiCollection = {
      id: `col-${Date.now()}`,
      name: name.trim(),
      description: 'Custom API Collection',
      requests: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    updateCollections([...collections, newCol]);
    showToast(`Collection "${name}" created!`);
  };

  // Delete Collection
  const handleDeleteCollection = (colId: string) => {
    if (!confirm('Are you sure you want to delete this collection?')) return;
    updateCollections(collections.filter((c) => c.id !== colId));
    showToast('Collection deleted');
  };

  // Filter collections
  const filteredCollections = collections.map((col) => ({
    ...col,
    requests: col.requests.filter((r) =>
      searchQuery ? r.name.toLowerCase().includes(searchQuery.toLowerCase()) || r.url.toLowerCase().includes(searchQuery.toLowerCase()) : true
    ),
  })).filter((col) =>
    searchQuery ? col.name.toLowerCase().includes(searchQuery.toLowerCase()) || col.requests.length > 0 : true
  );

  const filteredHistory = history.filter((h) =>
    searchQuery
      ? h.request.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
        h.request.method.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (h.request.name && h.request.name.toLowerCase().includes(searchQuery.toLowerCase()))
      : true
  );

  // Formatted Response Text
  const formattedResponseText = useMemo(() => {
    if (!activeTab.response?.body) return '';
    if (responseViewMode === 'raw') return activeTab.response.body;
    try {
      const parsed = JSON.parse(activeTab.response.body);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return activeTab.response.body;
    }
  }, [activeTab.response?.body, responseViewMode]);

  return (
    <div className="api-studio-layout">
      {/* Left Sidebar */}
      <div className="api-studio-sidebar panel">
        <div className="sidebar-header">
          <div className="sidebar-title">
            <div className="eyebrow">
              <Layers size={13} />
              API Client Workspace
            </div>
            <h2>API Studio</h2>
          </div>

          <button
            className="icon-button"
            onClick={() => setIsEnvModalOpen(true)}
            title="Manage Environment Variables"
            style={{ padding: '6px', height: 'auto' }}
          >
            <Settings2 size={15} />
          </button>
        </div>

        {/* Environment Selector */}
        <div className="env-selector-bar">
          <span style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Key size={12} /> Env:
          </span>
          <select
            value={selectedEnvId}
            onChange={(e) => setSelectedEnvId(e.target.value)}
            className="env-select"
          >
            <option value="">No Environment</option>
            {environments.map((env) => (
              <option key={env.id} value={env.id}>
                {env.name} ({env.variables.filter((v) => v.enabled && v.key.trim()).length} vars)
              </option>
            ))}
          </select>
        </div>

        {/* Sidebar Navigation Tabs */}
        <div className="sidebar-nav-tabs">
          <button
            className={`sidebar-nav-tab ${sidebarTab === 'collections' ? 'active' : ''}`}
            onClick={() => setSidebarTab('collections')}
          >
            <Folder size={13} /> Collections
          </button>
          <button
            className={`sidebar-nav-tab ${sidebarTab === 'history' ? 'active' : ''}`}
            onClick={() => setSidebarTab('history')}
          >
            <History size={13} /> History {history.length > 0 && `(${history.length})`}
          </button>
        </div>

        {/* Search */}
        <div className="sidebar-search">
          <Search size={13} />
          <input
            placeholder={sidebarTab === 'collections' ? 'Search requests...' : 'Filter history...'}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button className="clear-search-btn" onClick={() => setSearchQuery('')}>
              <X size={12} />
            </button>
          )}
        </div>

        {/* Sidebar Content */}
        <div className="sidebar-content-scroll">
          {sidebarTab === 'collections' && (
            <div className="collections-tree">
              <div className="collections-actions-bar">
                <span className="section-label">Collections</span>
                <button
                  className="icon-button small-btn"
                  onClick={handleCreateCollection}
                  title="New Collection"
                >
                  <FolderPlus size={13} /> New
                </button>
              </div>

              {filteredCollections.length === 0 ? (
                <div className="sidebar-empty">
                  <p>No collections found.</p>
                  <button className="secondary-button" style={{ fontSize: '0.75rem', marginTop: '0.4rem' }} onClick={handleCreateCollection}>
                    Create Collection
                  </button>
                </div>
              ) : (
                filteredCollections.map((col) => (
                  <div key={col.id} className="collection-node">
                    <div className="collection-header">
                      <Folder size={14} className="folder-icon" />
                      <strong className="collection-name">{col.name}</strong>
                      <span className="req-count">{col.requests.length}</span>
                      <button
                        className="col-delete-btn"
                        onClick={() => handleDeleteCollection(col.id)}
                        title="Delete Collection"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <div className="collection-requests">
                      {col.requests.map((req) => (
                        <div
                          key={req.id}
                          className="request-item"
                          onClick={() => handleOpenSavedRequest(req, col.id)}
                          role="button"
                          tabIndex={0}
                        >
                          <span
                            className="method-tag"
                            style={{
                              color: METHOD_COLORS[req.method]?.text || '#cbd5e1',
                              background: METHOD_COLORS[req.method]?.bg || 'rgba(255,255,255,0.05)',
                              borderColor: METHOD_COLORS[req.method]?.border || 'transparent',
                            }}
                          >
                            {req.method}
                          </span>
                          <span className="request-title">{req.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {sidebarTab === 'history' && (
            <div className="history-list">
              <div className="collections-actions-bar">
                <span className="section-label">Execution History</span>
                {history.length > 0 && (
                  <button
                    className="icon-button small-btn"
                    onClick={() => {
                      setHistory([]);
                      if (activeWorkspaceId) saveStoredHistory(activeWorkspaceId, []);
                      showToast('History cleared');
                    }}
                    title="Clear History"
                  >
                    Clear
                  </button>
                )}
              </div>

              {filteredHistory.length === 0 ? (
                <div className="sidebar-empty">
                  <p>No requests executed yet.</p>
                </div>
              ) : (
                filteredHistory.map((item) => {
                  const isSuccess = item.status >= 200 && item.status < 300;
                  const isError = item.status >= 400 || item.status === 0;

                  return (
                    <div
                      key={item.id}
                      className="history-item"
                      onClick={() => handleOpenHistoryItem(item)}
                      role="button"
                      tabIndex={0}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                        <span
                          className="method-tag"
                          style={{
                            color: METHOD_COLORS[item.request.method]?.text || '#cbd5e1',
                            background: METHOD_COLORS[item.request.method]?.bg || 'rgba(255,255,255,0.05)',
                            borderColor: METHOD_COLORS[item.request.method]?.border || 'transparent',
                          }}
                        >
                          {item.request.method}
                        </span>
                        <span
                          className={`status-chip ${isSuccess ? 'status-2xx' : isError ? 'status-4xx' : 'status-3xx'}`}
                        >
                          {item.status || 'ERR'}
                        </span>
                        <span className="history-time">{item.durationMs}ms</span>
                        <span className="history-timestamp">{item.timestamp}</span>
                      </div>
                      <div className="history-url">{item.request.url}</div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Request & Response Workspace */}
      <div className="api-studio-main panel">
        {/* Top Request Tabs Strip */}
        <div className="request-tabs-strip">
          <div className="tabs-container">
            {tabs.map((tab) => (
              <div
                key={tab.id}
                className={`request-tab ${tab.id === activeTab.id ? 'active' : ''}`}
                onClick={() => setActiveTabId(tab.id)}
              >
                <span
                  className="tab-method"
                  style={{ color: METHOD_COLORS[tab.method]?.text || '#cbd5e1' }}
                >
                  {tab.method}
                </span>
                <span className="tab-name">{tab.name || 'Untitled'}</span>
                {tab.isDirty && <span className="tab-dirty-dot" />}
                <button
                  className="tab-close-btn"
                  onClick={(e) => handleCloseTab(e, tab.id)}
                  title="Close Tab"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>

          <button
            className="new-tab-btn"
            onClick={handleAddNewTab}
            title="Open New Request Tab"
          >
            <Plus size={15} />
          </button>
        </div>

        {/* URL Bar & Primary Action Header */}
        <div className="request-bar-row">
          <div className="request-bar-input-group">
            <select
              value={activeTab.method}
              onChange={(e) => updateActiveTab((p) => ({ ...p, method: e.target.value as HttpMethod, isDirty: true }))}
              className="method-selector"
              style={{
                color: METHOD_COLORS[activeTab.method]?.text || '#ffffff',
                fontWeight: 700,
              }}
            >
              {HTTP_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>

            <input
              value={activeTab.url}
              onChange={(e) => handleUrlChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  handleSendRequest();
                }
              }}
              placeholder="Enter request URL (e.g. https://jsonplaceholder.typicode.com/posts/1 or {{baseUrl}}/posts/1)"
              className="url-input"
            />
          </div>

          <button
            className="send-button-primary"
            onClick={handleSendRequest}
            disabled={activeTab.isSending}
            title="Send Request (Ctrl + Enter)"
          >
            {activeTab.isSending ? (
              <>
                <Loader2 size={15} className="spin" /> Sending...
              </>
            ) : (
              <>
                Send <ArrowUpRight size={15} />
              </>
            )}
          </button>

          <button
            className="secondary-button"
            onClick={handleOpenSaveModal}
            title="Save to Collection"
          >
            Save
          </button>

          <button
            className="secondary-button icon-only"
            onClick={handleCopyCurl}
            title="Copy as cURL command"
          >
            {copiedCurl ? <Check size={14} color="#10b981" /> : <Terminal size={14} />}
          </button>
        </div>

        {/* Request Sub-Tabs Header */}
        <div className="request-subtabs-nav">
          <button
            className={`subtab-btn ${activeRequestTab === 'params' ? 'active' : ''}`}
            onClick={() => setActiveRequestTab('params')}
          >
            Params{' '}
            {activeTab.params.filter((p) => p.enabled && p.key.trim()).length > 0 && (
              <span className="subtab-count">
                {activeTab.params.filter((p) => p.enabled && p.key.trim()).length}
              </span>
            )}
          </button>

          <button
            className={`subtab-btn ${activeRequestTab === 'headers' ? 'active' : ''}`}
            onClick={() => setActiveRequestTab('headers')}
          >
            Headers{' '}
            {activeTab.headers.filter((h) => h.enabled && h.key.trim()).length > 0 && (
              <span className="subtab-count">
                {activeTab.headers.filter((h) => h.enabled && h.key.trim()).length}
              </span>
            )}
          </button>

          <button
            className={`subtab-btn ${activeRequestTab === 'auth' ? 'active' : ''}`}
            onClick={() => setActiveRequestTab('auth')}
          >
            Authorization{' '}
            {activeTab.auth.type !== 'none' && <span className="subtab-dot" />}
          </button>

          <button
            className={`subtab-btn ${activeRequestTab === 'body' ? 'active' : ''}`}
            onClick={() => setActiveRequestTab('body')}
          >
            Body{' '}
            {activeTab.body.type !== 'none' && <span className="subtab-dot" />}
          </button>
        </div>

        {/* Request Sub-Tabs Body */}
        <div className="request-subtab-content">
          {/* Params Tab */}
          {activeRequestTab === 'params' && (
            <div className="kv-editor-table">
              <div className="kv-table-header">
                <div style={{ width: '32px' }} />
                <div style={{ flex: 1 }}>Key</div>
                <div style={{ flex: 1 }}>Value</div>
                <div style={{ flex: 1 }}>Description</div>
                <div style={{ width: '36px' }} />
              </div>

              {activeTab.params.map((param, idx) => (
                <div key={param.id || idx} className="kv-table-row">
                  <input
                    type="checkbox"
                    checked={param.enabled}
                    onChange={(e) => handleParamChange(idx, 'enabled', e.target.checked)}
                    className="kv-checkbox"
                  />
                  <input
                    placeholder="Query parameter key"
                    value={param.key}
                    onChange={(e) => handleParamChange(idx, 'key', e.target.value)}
                    className="kv-input"
                  />
                  <input
                    placeholder="Parameter value"
                    value={param.value}
                    onChange={(e) => handleParamChange(idx, 'value', e.target.value)}
                    className="kv-input"
                  />
                  <input
                    placeholder="Optional description"
                    value={param.description || ''}
                    onChange={(e) => handleParamChange(idx, 'description', e.target.value)}
                    className="kv-input text-muted"
                  />
                  <button
                    className="kv-delete-btn"
                    onClick={() => handleRemoveParam(idx)}
                    title="Remove parameter"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Headers Tab */}
          {activeRequestTab === 'headers' && (
            <div className="kv-editor-table">
              <div className="kv-table-header">
                <div style={{ width: '32px' }} />
                <div style={{ flex: 1 }}>Header Key</div>
                <div style={{ flex: 1 }}>Value</div>
                <div style={{ width: '36px' }} />
              </div>

              {activeTab.headers.map((header, idx) => (
                <div key={header.id || idx} className="kv-table-row">
                  <input
                    type="checkbox"
                    checked={header.enabled}
                    onChange={(e) => handleHeaderChange(idx, 'enabled', e.target.checked)}
                    className="kv-checkbox"
                  />
                  <input
                    placeholder="Header name (e.g. Accept, Authorization)"
                    value={header.key}
                    onChange={(e) => handleHeaderChange(idx, 'key', e.target.value)}
                    className="kv-input"
                  />
                  <input
                    placeholder="Header value"
                    value={header.value}
                    onChange={(e) => handleHeaderChange(idx, 'value', e.target.value)}
                    className="kv-input"
                  />
                  <button
                    className="kv-delete-btn"
                    onClick={() => handleRemoveHeader(idx)}
                    title="Remove header"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Authorization Tab */}
          {activeRequestTab === 'auth' && (
            <div className="auth-tab-content">
              <div className="auth-type-row">
                <label>Auth Type:</label>
                <select
                  value={activeTab.auth.type}
                  onChange={(e) =>
                    updateActiveTab((p) => ({
                      ...p,
                      auth: { ...p.auth, type: e.target.value as AuthType },
                      isDirty: true,
                    }))
                  }
                  className="auth-select"
                >
                  <option value="none">No Auth</option>
                  <option value="bearer">Bearer Token</option>
                  <option value="basic">Basic Auth</option>
                  <option value="apiKey">API Key</option>
                </select>
              </div>

              {activeTab.auth.type === 'bearer' && (
                <div className="auth-fields">
                  <label className="field-label">Bearer Token</label>
                  <input
                    type="password"
                    placeholder="Paste Bearer Token or use {{token}}"
                    value={activeTab.auth.bearerToken || ''}
                    onChange={(e) =>
                      updateActiveTab((p) => ({
                        ...p,
                        auth: { ...p.auth, bearerToken: e.target.value },
                        isDirty: true,
                      }))
                    }
                    className="auth-input"
                    autoComplete="off"
                  />
                  <p className="auth-help-note">
                    <Lock size={12} /> The token is forwarded securely via the <code>Authorization: Bearer</code> header and is never logged on remote servers.
                  </p>
                </div>
              )}

              {activeTab.auth.type === 'basic' && (
                <div className="auth-fields">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div>
                      <label className="field-label">Username</label>
                      <input
                        placeholder="Username"
                        value={activeTab.auth.basicUsername || ''}
                        onChange={(e) =>
                          updateActiveTab((p) => ({
                            ...p,
                            auth: { ...p.auth, basicUsername: e.target.value },
                            isDirty: true,
                          }))
                        }
                        className="auth-input"
                      />
                    </div>
                    <div>
                      <label className="field-label">Password</label>
                      <input
                        type="password"
                        placeholder="Password"
                        value={activeTab.auth.basicPassword || ''}
                        onChange={(e) =>
                          updateActiveTab((p) => ({
                            ...p,
                            auth: { ...p.auth, basicPassword: e.target.value },
                            isDirty: true,
                          }))
                        }
                        className="auth-input"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab.auth.type === 'apiKey' && (
                <div className="auth-fields">
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '10px' }}>
                    <div>
                      <label className="field-label">Key Name</label>
                      <input
                        placeholder="X-API-Key"
                        value={activeTab.auth.apiKeyKey || ''}
                        onChange={(e) =>
                          updateActiveTab((p) => ({
                            ...p,
                            auth: { ...p.auth, apiKeyKey: e.target.value },
                            isDirty: true,
                          }))
                        }
                        className="auth-input"
                      />
                    </div>
                    <div>
                      <label className="field-label">Key Value</label>
                      <input
                        type="password"
                        placeholder="Secret key value"
                        value={activeTab.auth.apiKeyValue || ''}
                        onChange={(e) =>
                          updateActiveTab((p) => ({
                            ...p,
                            auth: { ...p.auth, apiKeyValue: e.target.value },
                            isDirty: true,
                          }))
                        }
                        className="auth-input"
                      />
                    </div>
                    <div>
                      <label className="field-label">Add to</label>
                      <select
                        value={activeTab.auth.apiKeyAddTo || 'header'}
                        onChange={(e) =>
                          updateActiveTab((p) => ({
                            ...p,
                            auth: { ...p.auth, apiKeyAddTo: e.target.value as 'header' | 'query' },
                            isDirty: true,
                          }))
                        }
                        className="auth-select"
                      >
                        <option value="header">Header</option>
                        <option value="query">Query Params</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {activeTab.auth.type === 'none' && (
                <div className="auth-empty">
                  <p>This request does not use any authorization header.</p>
                </div>
              )}
            </div>
          )}

          {/* Body Tab */}
          {activeRequestTab === 'body' && (
            <div className="body-tab-content">
              <div className="body-type-selector">
                {(['none', 'json', 'raw', 'urlencoded'] as BodyType[]).map((type) => (
                  <button
                    key={type}
                    className={`body-type-btn ${activeTab.body.type === type ? 'active' : ''}`}
                    onClick={() =>
                      updateActiveTab((p) => ({
                        ...p,
                        body: { ...p.body, type },
                        isDirty: true,
                      }))
                    }
                  >
                    {type === 'urlencoded' ? 'x-www-form-urlencoded' : type.toUpperCase()}
                  </button>
                ))}

                {activeTab.body.type === 'json' && (
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
                    <button
                      className="icon-button small-btn"
                      onClick={handleBeautifyJson}
                      title="Format JSON indentation"
                    >
                      <Code size={13} /> Beautify JSON
                    </button>
                  </div>
                )}
              </div>

              {activeTab.body.type === 'none' && (
                <div className="auth-empty">
                  <p>This request does not have a body payload.</p>
                </div>
              )}

              {activeTab.body.type === 'json' && (
                <div className="json-editor-container">
                  <textarea
                    value={activeTab.body.jsonText || ''}
                    onChange={(e) =>
                      updateActiveTab((p) => ({
                        ...p,
                        body: { ...p.body, jsonText: e.target.value },
                        isDirty: true,
                      }))
                    }
                    placeholder="Enter raw JSON payload..."
                    rows={8}
                    className="code-textarea"
                    spellCheck={false}
                  />
                </div>
              )}

              {activeTab.body.type === 'raw' && (
                <div className="json-editor-container">
                  <textarea
                    value={activeTab.body.rawText || ''}
                    onChange={(e) =>
                      updateActiveTab((p) => ({
                        ...p,
                        body: { ...p.body, rawText: e.target.value },
                        isDirty: true,
                      }))
                    }
                    placeholder="Enter raw text payload..."
                    rows={8}
                    className="code-textarea"
                    spellCheck={false}
                  />
                </div>
              )}

              {activeTab.body.type === 'urlencoded' && (
                <div className="kv-editor-table">
                  <div className="kv-table-header">
                    <div style={{ width: '32px' }} />
                    <div style={{ flex: 1 }}>Form Key</div>
                    <div style={{ flex: 1 }}>Value</div>
                    <div style={{ width: '36px' }} />
                  </div>
                  {(activeTab.body.urlencoded || []).map((item, idx) => (
                    <div key={item.id || idx} className="kv-table-row">
                      <input
                        type="checkbox"
                        checked={item.enabled}
                        onChange={(e) => {
                          const updated = [...(activeTab.body.urlencoded || [])];
                          updated[idx] = { ...updated[idx], enabled: e.target.checked };
                          updateActiveTab((p) => ({ ...p, body: { ...p.body, urlencoded: updated } }));
                        }}
                        className="kv-checkbox"
                      />
                      <input
                        placeholder="Key"
                        value={item.key}
                        onChange={(e) => {
                          const updated = [...(activeTab.body.urlencoded || [])];
                          updated[idx] = { ...updated[idx], key: e.target.value };
                          if (idx === updated.length - 1 && item.key) {
                            updated.push({ id: `u-${Date.now()}-new`, key: '', value: '', enabled: true });
                          }
                          updateActiveTab((p) => ({ ...p, body: { ...p.body, urlencoded: updated } }));
                        }}
                        className="kv-input"
                      />
                      <input
                        placeholder="Value"
                        value={item.value}
                        onChange={(e) => {
                          const updated = [...(activeTab.body.urlencoded || [])];
                          updated[idx] = { ...updated[idx], value: e.target.value };
                          updateActiveTab((p) => ({ ...p, body: { ...p.body, urlencoded: updated } }));
                        }}
                        className="kv-input"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Error Banner */}
        {activeTab.error && (
          <div className="api-error-banner" style={{ margin: '12px 18px 0' }}>
            <strong>Request Failed:</strong> {activeTab.error}
          </div>
        )}

        {/* Response Panel */}
        <div className="api-response-panel">
          <div className="response-header-bar">
            <div className="response-tabs">
              <button
                className={`response-tab-btn ${activeResponseTab === 'body' ? 'active' : ''}`}
                onClick={() => setActiveResponseTab('body')}
              >
                Response Body
              </button>
              <button
                className={`response-tab-btn ${activeResponseTab === 'headers' ? 'active' : ''}`}
                onClick={() => setActiveResponseTab('headers')}
              >
                Headers{' '}
                {activeTab.response && (
                  <span className="subtab-count">
                    {Object.keys(activeTab.response.headers || {}).length}
                  </span>
                )}
              </button>
              <button
                className={`response-tab-btn ${activeResponseTab === 'details' ? 'active' : ''}`}
                onClick={() => setActiveResponseTab('details')}
              >
                Network Details
              </button>
            </div>

            {activeTab.response ? (
              <div className="response-metrics">
                <span
                  className={`status-badge-lg ${
                    activeTab.response.status >= 200 && activeTab.response.status < 300
                      ? 'status-2xx'
                      : activeTab.response.status >= 400
                      ? 'status-4xx'
                      : 'status-3xx'
                  }`}
                >
                  <span className="status-dot live" />
                  {activeTab.response.status} {activeTab.response.statusText}
                </span>

                <span className="metric-pill">
                  Time: <strong>{activeTab.response.durationMs} ms</strong>
                </span>

                <span className="metric-pill">
                  Size: <strong>{formatBytes(activeTab.response.sizeBytes)}</strong>
                </span>

                <div className="response-actions">
                  <button
                    className="icon-button small-btn"
                    onClick={handleCopyResponse}
                    title="Copy Response Body"
                  >
                    {copiedResponse ? <Check size={13} color="#10b981" /> : <Copy size={13} />}
                    <span>{copiedResponse ? 'Copied' : 'Copy'}</span>
                  </button>

                  <button
                    className="icon-button small-btn"
                    onClick={handleDownloadResponse}
                    title="Download Response JSON"
                  >
                    <Download size={13} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="response-metrics">
                <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>No response sent yet</span>
              </div>
            )}
          </div>

          {/* Response Body View */}
          <div className="response-body-viewport">
            {!activeTab.response ? (
              <div className="response-empty-state">
                <Database size={32} className="empty-icon" />
                <h3>Ready to send request</h3>
                <p>
                  Click <strong>Send</strong> above or press <code>Ctrl + Enter</code> to dispatch through the secure ForgeOS proxy.
                </p>
                <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--muted)' }}>
                  🔒 Private & local RFC1918/loopback targets are blocked by SSRF protection.
                </div>
              </div>
            ) : activeResponseTab === 'body' ? (
              <div className="response-body-container">
                <div className="response-body-toolbar">
                  <div className="mode-toggle">
                    <button
                      className={`mode-btn ${responseViewMode === 'pretty' ? 'active' : ''}`}
                      onClick={() => setResponseViewMode('pretty')}
                    >
                      Pretty JSON
                    </button>
                    <button
                      className={`mode-btn ${responseViewMode === 'raw' ? 'active' : ''}`}
                      onClick={() => setResponseViewMode('raw')}
                    >
                      Raw Text
                    </button>
                  </div>
                </div>

                <pre className="response-code-pre">
                  <code>{formattedResponseText || '(empty response body)'}</code>
                </pre>
              </div>
            ) : activeResponseTab === 'headers' ? (
              <div className="response-headers-table">
                <div className="headers-table-header">
                  <div>Header Name</div>
                  <div>Value</div>
                </div>
                {Object.entries(activeTab.response.headers || {}).map(([k, v]) => (
                  <div key={k} className="headers-table-row">
                    <div className="header-key-cell">{k}</div>
                    <div className="header-val-cell">{Array.isArray(v) ? v.join(', ') : String(v)}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="response-details-view">
                <div className="details-grid">
                  <div className="detail-card">
                    <small>HTTP Status</small>
                    <strong>{activeTab.response.status} {activeTab.response.statusText}</strong>
                  </div>
                  <div className="detail-card">
                    <small>Response Latency</small>
                    <strong>{activeTab.response.durationMs} ms</strong>
                  </div>
                  <div className="detail-card">
                    <small>Payload Size</small>
                    <strong>{formatBytes(activeTab.response.sizeBytes)}</strong>
                  </div>
                  <div className="detail-card">
                    <small>Timestamp</small>
                    <strong>{activeTab.response.timestamp}</strong>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Save Request Modal */}
      {isSaveModalOpen && (
        <div className="api-modal-backdrop">
          <div className="api-modal-panel">
            <div className="modal-header">
              <h3>Save Request</h3>
              <button className="icon-button" onClick={() => setIsSaveModalOpen(false)}>
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              <label className="field-label">Request Name</label>
              <input
                value={saveRequestName}
                onChange={(e) => setSaveRequestName(e.target.value)}
                placeholder="Request Name"
                className="auth-input"
                style={{ marginBottom: '1rem' }}
              />

              <label className="field-label">Target Collection</label>
              <select
                value={saveTargetCollectionId}
                onChange={(e) => setSaveTargetCollectionId(e.target.value)}
                className="auth-select"
                style={{ width: '100%', marginBottom: '1.5rem' }}
              >
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="modal-footer">
              <button className="secondary-button" onClick={() => setIsSaveModalOpen(false)}>
                Cancel
              </button>
              <button className="primary-button" onClick={handleConfirmSave}>
                Save Request
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Environment Variables Manager Modal */}
      {isEnvModalOpen && (
        <div className="api-modal-backdrop">
          <div className="api-modal-panel large">
            <div className="modal-header">
              <h3>Environment Variables Manager</h3>
              <button className="icon-button" onClick={() => setIsEnvModalOpen(false)}>
                <X size={15} />
              </button>
            </div>

            <div className="modal-body">
              <p style={{ fontSize: '0.82rem', color: 'var(--muted)', marginBottom: '1rem' }}>
                Variables can be referenced across URLs, headers, and bodies using double curly braces (e.g.{' '}
                <code>{`{{baseUrl}}`}</code> or <code>{`{{token}}`}</code>).
              </p>

              {environments.map((env) => (
                <div key={env.id} style={{ marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong style={{ color: '#ffffff', fontSize: '0.95rem' }}>{env.name}</strong>
                    <button
                      className="icon-button small-btn"
                      onClick={() => {
                        const updated = environments.map((e) => {
                          if (e.id === env.id) {
                            return {
                              ...e,
                              variables: [...e.variables, { id: `v-${Date.now()}`, key: '', value: '', enabled: true }],
                            };
                          }
                          return e;
                        });
                        updateEnvironments(updated);
                      }}
                    >
                      <Plus size={13} /> Add Variable
                    </button>
                  </div>

                  <div className="kv-editor-table">
                    <div className="kv-table-header">
                      <div style={{ width: '32px' }} />
                      <div style={{ flex: 1 }}>Variable Key</div>
                      <div style={{ flex: 1.5 }}>Initial / Current Value</div>
                      <div style={{ width: '36px' }} />
                    </div>

                    {env.variables.map((v, vIdx) => (
                      <div key={v.id || vIdx} className="kv-table-row">
                        <input
                          type="checkbox"
                          checked={v.enabled}
                          onChange={(e) => {
                            const updated = environments.map((eItem) => {
                              if (eItem.id === env.id) {
                                const newVars = [...eItem.variables];
                                newVars[vIdx] = { ...newVars[vIdx], enabled: e.target.checked };
                                return { ...eItem, variables: newVars };
                              }
                              return eItem;
                            });
                            updateEnvironments(updated);
                          }}
                          className="kv-checkbox"
                        />
                        <input
                          placeholder="Variable key (e.g. baseUrl)"
                          value={v.key}
                          onChange={(e) => {
                            const updated = environments.map((eItem) => {
                              if (eItem.id === env.id) {
                                const newVars = [...eItem.variables];
                                newVars[vIdx] = { ...newVars[vIdx], key: e.target.value };
                                return { ...eItem, variables: newVars };
                              }
                              return eItem;
                            });
                            updateEnvironments(updated);
                          }}
                          className="kv-input"
                        />
                        <input
                          placeholder="Value"
                          value={v.value}
                          onChange={(e) => {
                            const updated = environments.map((eItem) => {
                              if (eItem.id === env.id) {
                                const newVars = [...eItem.variables];
                                newVars[vIdx] = { ...newVars[vIdx], value: e.target.value };
                                return { ...eItem, variables: newVars };
                              }
                              return eItem;
                            });
                            updateEnvironments(updated);
                          }}
                          className="kv-input"
                        />
                        <button
                          className="kv-delete-btn"
                          onClick={() => {
                            const updated = environments.map((eItem) => {
                              if (eItem.id === env.id) {
                                return { ...eItem, variables: eItem.variables.filter((_, i) => i !== vIdx) };
                              }
                              return eItem;
                            });
                            updateEnvironments(updated);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="modal-footer">
              <button className="primary-button" onClick={() => setIsEnvModalOpen(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toast */}
      {toastNotice && (
        <div className="api-toast-notice">
          <Sparkles size={15} />
          {toastNotice}
        </div>
      )}
    </div>
  );
}

function getStatusText(status: number): string {
  const statusMap: Record<number, string> = {
    200: 'OK',
    201: 'Created',
    202: 'Accepted',
    204: 'No Content',
    301: 'Moved Permanently',
    302: 'Found',
    304: 'Not Modified',
    400: 'Bad Request',
    401: 'Unauthorized',
    403: 'Forbidden',
    404: 'Not Found',
    405: 'Method Not Allowed',
    409: 'Conflict',
    422: 'Unprocessable Entity',
    429: 'Too Many Requests',
    500: 'Internal Server Error',
    502: 'Bad Gateway',
    503: 'Service Unavailable',
    504: 'Gateway Timeout',
  };
  return statusMap[status] || '';
}
