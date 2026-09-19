import { useState } from 'react';
import { ArrowUpRight, Database, Search, TerminalSquare } from 'lucide-react';
import { apiClient } from '../../services/api/client';

type ExecuteResponse = {
  status: number;
  headers: Record<string, string[]>;
  body: string;
  durationMs: number;
};

const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

export function ApiStudioPage() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('https://api.forgeos.dev/api/v1/projects');
  const [headers, setHeaders] = useState('{\n  "Accept": "application/json"\n}');
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<ExecuteResponse | null>(null);
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function sendRequest() {
    setIsSending(true);
    setError('');
    try {
      const parsedHeaders = headers.trim() ? JSON.parse(headers) : {};
      if (!parsedHeaders || Array.isArray(parsedHeaders) || typeof parsedHeaders !== 'object') {
        throw new Error('Headers must be a JSON object');
      }
      const result = await apiClient.post<ExecuteResponse>('/api-studio/execute', {
        url,
        method,
        headers: parsedHeaders,
        body: body || undefined,
      });
      setResponse(result);
    } catch (requestError) {
      setResponse(null);
      setError(requestError instanceof Error ? requestError.message : 'Request failed');
    } finally {
      setIsSending(false);
    }
  }

  const formattedResponse = response?.body
    ? (() => {
        try {
          return JSON.stringify(JSON.parse(response.body), null, 2);
        } catch {
          return response.body;
        }
      })()
    : '';

  return (
    <div className="api-page">
      <div className="api-collections panel">
        <div className="panel-title">
          <div><Database size={16} /><strong>API Studio</strong></div>
        </div>
        <div className="api-search inline-search">
          <Search size={14} />
          <input placeholder="Find request" aria-label="Find request" />
        </div>
        <p className="table-empty">Send requests through the secure ForgeOS proxy. Private and local network targets are blocked.</p>
      </div>

      <div className="api-editor panel">
        <div className="api-top">
          <div>
            <span className="eyebrow"><TerminalSquare size={13} />Request editor</span>
            <h2>HTTP request</h2>
          </div>
          <span className="dev-badge"><span className="status-dot" />Live request</span>
        </div>

        <div className="request-bar">
          <select value={method} onChange={(event) => setMethod(event.target.value)} aria-label="HTTP method">
            {methods.map((item) => <option key={item}>{item}</option>)}
          </select>
          <input value={url} onChange={(event) => setUrl(event.target.value)} aria-label="Request URL" />
          <button className="primary-button" onClick={sendRequest} disabled={isSending}>
            {isSending ? 'Sending…' : 'Send'} <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="editor-tabs"><strong>Headers</strong><strong>Body</strong></div>
        <label className="api-field">Headers (JSON)
          <textarea value={headers} onChange={(event) => setHeaders(event.target.value)} rows={5} spellCheck={false} />
        </label>
        <label className="api-field">Request body
          <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} placeholder="Optional request body" spellCheck={false} />
        </label>

        <div className="response-header">
          <strong>Response</strong>
          {response && <span className="response-status"><span className="status-dot live" />{response.status}<span>{response.durationMs} ms</span></span>}
        </div>
        {error && <p className="form-error">{error}</p>}
        {response ? (
          <>
            <div className="response-header"><strong>Response headers</strong></div>
            <pre className="code-block api-response-headers">
              {JSON.stringify(response.headers, null, 2)}
            </pre>
            <pre className="code-block">{formattedResponse || '(empty response)'}</pre>
          </>
        ) : <p className="table-empty">Run a request to inspect its status, headers, body, and timing.</p>}
      </div>
    </div>
  );
}
