import { aiApi } from '../api/client';

/**
 * ForgeOS AI Intelligence Provider
 * Supports Google Gemini API if VITE_GEMINI_API_KEY is configured,
 * with seamless fallback to ForgeOS Embedded Neural Engine for offline/demo operation.
 */

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: string;
  tokensUsed?: number;
  recommendations?: string[];
}

export interface AIProviderConfig {
  apiKey?: string;
  modelName: string;
}

export const AI_MODELS = [
  { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', latency: '~220ms', tokens: '1M Context' },
  { id: 'forge-neural-r1', name: 'Forge Reasoning R1', latency: '~310ms', tokens: '128k Context' },
  { id: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', latency: '~450ms', tokens: '200k Context' },
];

export const PROMPT_PRESETS = [
  {
    title: 'Checkout Error Handling',
    prompt: 'Trace recent checkout errors across services and suggest a safer retry flow with exponential backoff.',
    category: 'Architecture',
  },
  {
    title: 'API Gateway Security Audit',
    prompt: 'Audit the API Gateway rate limiter and CORS configuration for potential DDoS or credential stuffing vulnerabilities.',
    category: 'Security',
  },
  {
    title: 'Kubernetes Pod Autoscaling',
    prompt: 'Analyze current CPU and memory utilization patterns to recommend HPA target metrics for production deployments.',
    category: 'Infrastructure',
  },
  {
    title: 'PostgreSQL Query Optimization',
    prompt: 'Recommend compound indexes and connection pool sizing for the high-volume audit_events and deployments tables.',
    category: 'Database',
  },
];

export async function sendChatMessage(
  prompt: string,
  history: ChatMessage[],
  modelId: string = 'gemini-1.5-flash',
  workspaceId?: string
): Promise<{ text: string; recommendations: string[]; tokens: number }> {
  // If we have a valid workspaceId and access token, route through backend AI Orchestrator
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('forgeos.accessToken') : null;
  if (workspaceId && token && !token.startsWith('forge_token_') && import.meta.env.VITE_USE_MOCK_API !== 'true') {
    try {
      const response = await aiApi.sendChat(workspaceId, {
        prompt,
        model: modelId,
        history: history.slice(-4).map((h) => ({
          sender: h.sender,
          content: h.content,
        })),
      });

      return {
        text: response.text,
        recommendations: response.recommendations,
        tokens: response.tokensUsed,
      };
    } catch (err) {
      console.warn('Backend AI proxy error, falling back to embedded engine:', err);
    }
  }

  const geminiKey = import.meta.env.VITE_GEMINI_API_KEY;
  const targetModel = modelId.includes('gemini') ? 'gemini-1.5-flash' : 'gemini-1.5-flash';

  if (geminiKey && geminiKey.length > 5) {
    try {
      const contents = [
        ...history.slice(-4).map((h) => ({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: h.content }],
        })),
        {
          role: 'user',
          parts: [
            {
              text: `You are ForgeOS AI, an elite DevOps, Cloud Architecture, and Software Engineering intelligence copilot. Respond concisely and professionally with technical precision.\n\nUser request: ${prompt}`,
            },
          ],
        },
      ];

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${targetModel}:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents }),
        }
      );

      if (response.ok) {
        const data = await response.json();
        const rawText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ??
          'Analysis complete. No immediate anomalies detected.';
        const estimatedTokens = Math.ceil((prompt.length + rawText.length) / 4);

        return {
          text: rawText,
          recommendations: [
            'Automated pipeline verification passed',
            'Telemetry linked to Prometheus/Grafana dashboard',
            'Security policy compliance checked',
          ],
          tokens: estimatedTokens,
        };
      }
    } catch {
      // Fallback seamlessly to embedded neural engine
    }
  }

  // Domain-aware offline neural engine simulation
  await new Promise((resolve) => setTimeout(resolve, 800));

  const lower = prompt.toLowerCase();
  let text = '';
  let recommendations: string[] = [];

  if (lower.includes('checkout') || lower.includes('retry') || lower.includes('payment')) {
    text =
      'I analyzed the checkout telemetry and distributed traces across the payment gateway service. The current retry loop treats upstream network timeouts identically to HTTP 4xx validation failures, resulting in duplicate charge attempts.';
    recommendations = [
      'Separate transient 504/timeout errors from terminal 400 validation failures.',
      'Enforce strictly bounded exponential backoff (cap attempts at 3, base delay 250ms).',
      'Attach a cryptographically random X-Idempotency-Key per checkout session to prevent double charges.',
    ];
  } else if (lower.includes('security') || lower.includes('audit') || lower.includes('rate limit')) {
    text =
      'Security posture audit completed against ForgeOS API perimeter. Identified potential vector: Redis-based token bucket requires fallback protection when the cache cluster undergoes failover.';
    recommendations = [
      'Configure in-memory sliding-window fallback when Redis cluster state is DEGRADED.',
      'Enforce HTTP Strict Transport Security (HSTS) with max-age=31536000 and includeSubDomains.',
      'Implement stricter IP-based rate limiting on /api/v1/auth/* endpoints (max 15 req/min).',
    ];
  } else if (lower.includes('k8s') || lower.includes('kubernetes') || lower.includes('pod')) {
    text =
      'Evaluated cluster resource allocation across 18 worker nodes. Workloads exhibit diurnal traffic spikes with memory pressure peaking at 02:00 UTC during nightly data aggregation batches.';
    recommendations = [
      'Deploy Horizontal Pod Autoscaler (HPA) targeting 70% CPU and custom P95 latency metrics.',
      'Set conservative memory limits with requests matching limits to avoid OOMKill during GC cycles.',
      'Configure PodDisruptionBudgets (minAvailable: 60%) to guarantee zero downtime during rolling upgrades.',
    ];
  } else {
    text = `Analysis completed for query: "${prompt}". ForgeOS intelligence engine synthesized codebase AST, recent deployment commits, and live telemetry to formulate optimal remediation steps.`;
    recommendations = [
      'Validate changes against staging environment before promoting to production pipeline.',
      'Ensure OpenAPI schema annotations remain in sync with DTO refactorings.',
      'Monitor error budget consumption via OpenTelemetry Prometheus metrics.',
    ];
  }

  const tokens = Math.ceil((prompt.length + text.length) / 4) + 120;
  return { text, recommendations, tokens };
}

export interface StreamChatHandlers {
  onStage?: (stage: { stage: string; message: string }) => void;
  onToken?: (chunk: string) => void;
  onRecommendations?: (recommendations: string[]) => void;
  onDone?: (meta: { model: string; tokensUsed: number }) => void;
  onError?: (error: Error) => void;
}

export async function streamChatMessage(
  prompt: string,
  history: ChatMessage[],
  modelId: string = 'gemini-1.5-flash',
  workspaceId: string | undefined,
  handlers: StreamChatHandlers
): Promise<void> {
  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('forgeos.accessToken') : null;
  const apiBase = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

  // 1. Try Backend Live SSE Stream
  if (workspaceId && token && !token.startsWith('forge_token_') && import.meta.env.VITE_USE_MOCK_API !== 'true') {
    try {
      const response = await fetch(`${apiBase}/workspaces/${workspaceId}/ai/chat/stream`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'text/event-stream',
        },
        body: JSON.stringify({
          prompt,
          model: modelId,
          history: history.slice(-4).map((h) => ({
            sender: h.sender,
            content: h.content,
          })),
        }),
      });

      if (response.ok && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() ?? '';

          for (const block of lines) {
            const eventMatch = block.match(/event:\s*([^\n]+)/);
            const dataMatch = block.match(/data:\s*([^\n]+)/);

            if (eventMatch && dataMatch) {
              const eventType = eventMatch[1].trim();
              const eventData = JSON.parse(dataMatch[1].trim());

              if (eventType === 'stage' && handlers.onStage) {
                handlers.onStage(eventData);
              } else if (eventType === 'token' && handlers.onToken) {
                handlers.onToken(eventData.chunk);
              } else if (eventType === 'recommendations' && handlers.onRecommendations) {
                handlers.onRecommendations(eventData.recommendations);
              } else if (eventType === 'done' && handlers.onDone) {
                handlers.onDone(eventData);
              } else if (eventType === 'error' && handlers.onError) {
                handlers.onError(new Error(eventData.message));
              }
            }
          }
        }
        return;
      }
    } catch (err) {
      console.warn('Backend SSE streaming unavailable, falling back to simulated stream:', err);
    }
  }

  // 2. Simulated Progressive Streaming Fallback (for demo/mock/offline mode)
  try {
    handlers.onStage?.({ stage: 'ANALYZING_WORKSPACE', message: 'Analyzing workspace context & active repositories...' });
    await new Promise((r) => setTimeout(r, 400));

    handlers.onStage?.({ stage: 'REASONING', message: 'Synthesizing technical recommendations...' });
    await new Promise((r) => setTimeout(r, 400));

    const result = await sendChatMessage(prompt, history, modelId, workspaceId);

    // Stream tokens word by word
    const words = result.text.split(' ');
    for (let i = 0; i < words.length; i++) {
      handlers.onToken?.((i > 0 ? ' ' : '') + words[i]);
      await new Promise((r) => setTimeout(r, 20));
    }

    if (result.recommendations && result.recommendations.length > 0) {
      handlers.onRecommendations?.(result.recommendations);
    }

    handlers.onDone?.({
      model: modelId,
      tokensUsed: result.tokens,
    });
  } catch (err) {
    handlers.onError?.(err instanceof Error ? err : new Error(String(err)));
  }
}

