import { useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  Database,
  FolderGit2,
  MoreHorizontal,
  Plus,
  Search,
  TerminalSquare,
} from 'lucide-react';

export function ApiStudioPage() {
  const [method, setMethod] = useState('GET');

  return (
    <div className="api-page">
      <div className="api-collections panel">
        <div className="panel-title">
          <div>
            <Database size={16} />
            <strong>Collections</strong>
          </div>

          <button className="icon-button">
            <Plus size={16} />
          </button>
        </div>

        <div className="api-search inline-search">
          <Search size={14} />
          <input placeholder="Find request" />
        </div>

        <div className="collection-section">
          <div className="collection-heading">
            <ChevronDown size={14} />
            <FolderGit2 size={15} />
            Forge APIs
            <MoreHorizontal size={14} />
          </div>

          {['List projects', 'Get project health', 'Create deployment'].map(
            (request) => (
              <button
                className={`request-item ${
                  request === 'List projects' ? 'selected' : ''
                }`}
                key={request}
              >
                <span
                  className={`method-dot ${
                    request.includes('Create') ? 'post' : 'get'
                  }`}
                />
                {request}
              </button>
            )
          )}
        </div>

        <button className="new-collection">
          <Plus size={14} />
          New collection
        </button>
      </div>

      <div className="api-editor panel">
        <div className="api-top">
          <div>
            <span className="eyebrow">
              <TerminalSquare size={13} />
              Request editor
            </span>

            <h2>List projects</h2>
          </div>

          <span className="dev-badge">
            <span className="status-dot" />
            Mock response
          </span>
        </div>

        <div className="request-bar">
          <select
            value={method}
            onChange={(event) => setMethod(event.target.value)}
            aria-label="HTTP method"
          >
            <option>GET</option>
            <option>POST</option>
            <option>PATCH</option>
          </select>

          <input
            value="https://api.forgeos.dev/api/v1/projects"
            readOnly
            aria-label="Request URL"
          />

          <button className="primary-button">
            Send
            <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="editor-tabs">
          <button className="active">
            Params <span>2</span>
          </button>

          <button>
            Headers <span>4</span>
          </button>

          <button>Authorization</button>
          <button>Body</button>
          <button>Scripts</button>
        </div>

        <div className="params-table">
          <div className="param-row param-head">
            <span>Enabled</span>
            <span>Key</span>
            <span>Value</span>
            <span>Description</span>
          </div>

          <div className="param-row">
            <span>
              <input type="checkbox" defaultChecked />
            </span>
            <span className="mono">workspace</span>
            <span className="mono">velorix-prod</span>
            <span>Workspace slug</span>
          </div>

          <div className="param-row">
            <span>
              <input type="checkbox" defaultChecked />
            </span>
            <span className="mono">status</span>
            <span className="mono">active</span>
            <span>Filter by status</span>
          </div>
        </div>

        <div className="response-header">
          <strong>Response</strong>

          <span className="response-status">
            <span className="status-dot live" />
            200 OK
            <span>142 ms</span>
          </span>
        </div>

        <pre className="code-block">
          <span className="code-muted">{'{'}</span>
          {'\n'}  <span className="code-key">"data"</span>: [
          {'\n'}    {'{'}
          {'\n'}      <span className="code-key">"name"</span>:{' '}
          <span className="code-string">"Forge Web"</span>,
          {'\n'}      <span className="code-key">"status"</span>:{' '}
          <span className="code-string">"healthy"</span>,
          {'\n'}      <span className="code-key">"repositories"</span>:{' '}
          <span className="code-number">4</span>
          {'\n'}    {'}'}
          {'\n'}  ]
          {'\n'}
          <span className="code-muted">{'}'}</span>
        </pre>
      </div>
    </div>
  );
}