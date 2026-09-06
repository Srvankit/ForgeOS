import { useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BriefcaseBusiness,
  Check,
  Copy,
  FolderGit2,
  GitBranch,
  MessageSquare,
  MoreHorizontal,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';

export function AiWorkspacePage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="ai-page">
      <div className="ai-sidebar panel">
        <div className="ai-sidebar-head">
          <div>
            <div className="eyebrow">
              <Sparkles size={13} />
              Intelligence layer
            </div>
            <h2>AI Workspace</h2>
          </div>

          <button className="icon-button">
            <SlidersHorizontal size={15} />
          </button>
        </div>

        <button
          className="primary-button full-button"
          onClick={() => setSent(false)}
        >
          <Plus size={15} />
          New conversation
        </button>

        <div className="conversation-label">Today</div>

        {[
          'Improve checkout error handling',
          'Review API gateway changes',
          'Plan Q3 platform migration',
        ].map((name, i) => (
          <button
            className={`conversation ${i === 0 ? 'selected' : ''}`}
            key={name}
          >
            <MessageSquare size={15} />

            <span>
              {name}
              <small>{i === 0 ? 'Just now' : `${i + 1}d ago`}</small>
            </span>
          </button>
        ))}
      </div>

      <div className="conversation-main panel">
        <div className="conversation-top">
          <div>
            <span className="context-badge">
              <span className="status-dot live" />
              Forge AI · Development preview
            </span>

            <h2>Improve checkout error handling</h2>
          </div>

          <div className="conversation-actions">
            <button className="secondary-button">
              <Copy size={14} />
              Share
            </button>

            <button className="icon-button">
              <MoreHorizontal size={17} />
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

          <button className="context-add">
            <Plus size={13} />
            Add context
          </button>
        </div>

        <div className="message-scroll">
          <div className="message user-message">
            <span className="avatar small-avatar">MC</span>

            <div>
              <span className="message-label">You</span>

              <p>
                Can you trace the recent checkout errors and suggest a safer
                retry flow?
              </p>
            </div>
          </div>

          <div className="message ai-message">
            <span className="ai-avatar">
              <Sparkles size={15} />
            </span>

            <div>
              <span className="message-label">
                Forge AI <span className="model-pill">Reasoning</span>
              </span>

              <p>
                I found a pattern across the checkout service logs and recent
                commits. The retry loop is currently treating payment-provider
                timeouts the same as validation failures.
              </p>

              <div className="insight-card">
                <div className="insight-head">
                  <AlertCircle size={15} />
                  <strong>Suggested approach</strong>
                  <span className="insight-tag">3 findings</span>
                </div>

                <div className="insight-item">
                  <span>01</span>

                  <div>
                    <strong>Separate failure classes</strong>
                    <small>
                      Retry transient provider timeouts, but surface
                      validation errors immediately.
                    </small>
                  </div>
                </div>

                <div className="insight-item">
                  <span>02</span>

                  <div>
                    <strong>Use bounded exponential backoff</strong>
                    <small>
                      Cap attempts at 3 and preserve the idempotency key per
                      checkout.
                    </small>
                  </div>
                </div>

                <div className="insight-item">
                  <span>03</span>

                  <div>
                    <strong>Improve customer feedback</strong>
                    <small>
                      Show a recovery state without losing cart and payment
                      context.
                    </small>
                  </div>
                </div>
              </div>

              {sent && (
                <div className="ai-followup">
                  <Check size={14} />
                  Follow-up queued in this preview
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="composer">
          <div className="composer-input">
            <textarea
              placeholder="Ask Forge AI about your codebase..."
              rows={2}
            />

            <div className="composer-bottom">
              <div>
                <button className="composer-tool">
                  <Plus size={15} />
                </button>

                <span className="composer-context">3 contexts</span>
              </div>

              <button
                className="send-button"
                onClick={() => setSent(true)}
                aria-label="Send message"
              >
                <ArrowUpRight size={17} />
              </button>
            </div>
          </div>

          <div className="composer-note">
            <span>
              <ShieldCheck size={12} />
              AI output should be reviewed before use
            </span>

            <span className="mono">8.2k / 32k tokens</span>
          </div>
        </div>
      </div>
    </div>
  );
}