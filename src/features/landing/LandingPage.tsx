import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  Database,
  Cpu,
  Rocket,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  Terminal,
  Activity,
  Globe,
  Lock,
  ExternalLink,
  ChevronRight,
  Zap,
  Play,
  Pause,
  RotateCcw,
  Radio,
} from 'lucide-react';
import { ROUTES } from '../../constants/routes';

export function LandingPage() {
  const navigate = useNavigate();
  const [copiedCli, setCopiedCli] = useState(false);
  const [activeTab, setActiveTab] = useState<'copilot' | 'pipelines' | 'supabase' | 'telemetry'>('copilot');
  const [selectedPromptIndex, setSelectedPromptIndex] = useState(0);
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');
  const [videoOnePlaying, setVideoOnePlaying] = useState(true);
  const [videoTwoPlaying, setVideoTwoPlaying] = useState(true);
  const [videoThreePlaying, setVideoThreePlaying] = useState(true);
  const [gyroSpeed, setGyroSpeed] = useState<'1x' | '2x' | '3x'>('1x');
  const [signalBurst, setSignalBurst] = useState(0);
  const [showCopilotDetails, setShowCopilotDetails] = useState(false);

  const cliCommand = 'npx forgeos@latest init velorix-cloud';

  const handleCopyCli = () => {
    navigator.clipboard.writeText(cliCommand);
    setCopiedCli(true);
    setTimeout(() => setCopiedCli(false), 2000);
  };

  const handleLaunchApp = () => {
    const token = localStorage.getItem('forgeos.accessToken');
    if (token && !token.startsWith('forge_demo_token')) {
      navigate(ROUTES.dashboard);
    } else {
      navigate(ROUTES.signIn);
    }
  };

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.pushState(null, '', `#${id}`);
    }
  };

  const samplePrompts = [
    {
      title: 'Generate Reactive Supabase Microservice',
      tag: 'Backend & DB',
      description: 'Scaffold Spring Boot reactive service with Supabase PostgreSQL connection pool & RLS.',
      agents: [
        { name: 'Architect Agent', status: 'Generated schema & Flyway migrations', time: '0.4s' },
        { name: 'Security Agent', status: 'Configured Supabase JWKS & Row Level Security', time: '0.2s' },
        { name: 'Coder Agent', status: 'Synthesized non-blocking R2DBC repository', time: '0.8s' },
      ],
      code: `// Generated ForgeOS Reactive Supabase Repository
@Repository
public interface ProjectRepository extends R2dbcRepository<Project, UUID> {
    @Query("SELECT * FROM projects WHERE workspace_id = :wsId AND deleted_at IS NULL")
    Flux<Project> findActiveByWorkspaceId(@Param("wsId") UUID wsId);

    @Modifying
    @Query("UPDATE projects SET status = :status, updated_at = NOW() WHERE id = :id")
    Mono<Integer> updateStatus(@Param("id") UUID id, @Param("status") String status);
}`,
    },
    {
      title: 'Diagnose Kubernetes Latency & Apply Hotfix',
      tag: 'Observability & SRE',
      description: 'Analyze p99 latency spikes in production container pods and autotune pool size.',
      agents: [
        { name: 'Telemetry Agent', status: 'Identified connection exhaustion on port 5432', time: '0.3s' },
        { name: 'SRE Agent', status: 'Configured Supabase Session Pooler on port 5432', time: '0.5s' },
        { name: 'Verification Agent', status: 'Validated latency drop from 182ms to 3.8ms', time: '0.4s' },
      ],
      code: `// Autotuned Connection Pool Configuration
hikari:
  maximum-pool-size: 20
  minimum-idle: 5
  idle-timeout: 30000
  max-lifetime: 1800000
  connection-timeout: 10000
  pool-name: ForgeOS-Supabase-Pooler`,
    },
    {
      title: 'Synthesize Next.js & Supabase Auth Bridge',
      tag: 'Fullstack & Auth',
      description: 'Integrate client-side JWT authorization with Supabase session storage and RBAC.',
      agents: [
        { name: 'Auth Agent', status: 'Connected Supabase Auth with OAuth & magic links', time: '0.3s' },
        { name: 'Type Agent', status: 'Generated strict TypeScript models for public schema', time: '0.2s' },
        { name: 'Test Agent', status: 'Executed 14 unit test assertions: all passed', time: '0.6s' },
      ],
      code: `export async function verifyUserSession(token: string) {
  const { data: user, error } = await supabase.auth.getUser(token);
  if (error || !user) {
    throw new UnauthorizedError('Invalid Supabase authentication token');
  }
  return { id: user.id, email: user.email, role: user.app_metadata.role };
}`,
    },
  ];

  const currentPrompt = samplePrompts[selectedPromptIndex];

  return (
    <div className="landing-page">
      <div className="landing-grid-bg" />
      <div className="ambient-backlight" />

      {/* Navigation Bar */}
      <header className="landing-nav-wrap">
        <div className="landing-nav-container">
          <Link to={ROUTES.home} className="landing-brand">
            <img src="/forgeos-icon.png" alt="ForgeOS" className="w-9 h-9 rounded-xl object-contain shadow-md shadow-blue-500/25" />
            <div className="landing-brand-text">
              <span className="landing-brand-title">
                Forge<span>OS</span>
              </span>
              <span className="landing-brand-tag">Velorix Cloud Platform</span>
            </div>
          </Link>

          <nav className="hidden md:flex">
            <ul className="landing-nav-links">
              <li><a href="#live-demos" onClick={(e) => scrollToSection(e, 'live-demos')}>Live Demos</a></li>
              <li><a href="#features" onClick={(e) => scrollToSection(e, 'features')}>Features</a></li>
              <li><a href="#showcase" onClick={(e) => scrollToSection(e, 'showcase')}>Platform</a></li>
              <li><a href="#architecture" onClick={(e) => scrollToSection(e, 'architecture')}>Architecture</a></li>
              <li><a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')}>Pricing</a></li>
            </ul>
          </nav>

          <div className="landing-nav-actions">
            <div className="supabase-live-indicator hidden sm:inline-flex">
              <span className="pulse-dot" />
              <span>Supabase Cloud: Live</span>
            </div>

            <Link to={ROUTES.signIn} className="btn-glass">
              Sign In
            </Link>

            <button type="button" onClick={handleLaunchApp} className="btn-primary-glow">
              Launch Console <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section with Polished Staggered Motion & Ambient Video Animation */}
      <section className="hero-section">
        {/* Ambient Video Animation Behind Hero Texts (Official Neon.com Style) */}
        <div className="hero-video-bg-container" aria-hidden="true">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="hero-video-bg"
          >
            <source src="/videos/postgres-database.mp4" type="video/mp4" />
          </video>
          <div className="hero-video-overlay" />
        </div>

        <div className="hero-pill hero-reveal-pill">
          <span className="hero-pill-badge">Live</span>
          <span>ForgeOS 2.5 • Autonomous Swarms & Supabase Cloud Integration</span>
          <Sparkles size={14} className="text-emerald-400" />
        </div>

        <h1 className="hero-title hero-reveal-title">
          The backend for apps and agents,<br />
          <span className="hero-title-gradient">built to scale on Lakebase Postgres.</span>
        </h1>

        <p className="hero-subtitle hero-reveal-subtitle">
          Orchestrate multi-agent AI swarms to design, code, deploy, and monitor scalable software.
          Powered by real-time <strong>Supabase PostgreSQL</strong> persistence, automated CI/CD pipelines,
          and deep obsidian observability.
        </p>

        <div className="hero-actions hero-reveal-actions">
          <Link to={ROUTES.signIn} className="btn-primary-glow btn-hero-lg">
            Start Free Trial <ArrowRight size={17} />
          </Link>

          <button type="button" onClick={handleLaunchApp} className="btn-neon-outline">
            <Sparkles size={17} className="text-emerald-400" />
            Explore Live Workspace
          </button>
        </div>

        <div className="cli-quickstart hero-reveal-actions">
          <span className="cli-prompt text-emerald-400">$</span>
          <span>{cliCommand}</span>
          <button
            type="button"
            onClick={handleCopyCli}
            className="cli-copy-btn"
            title="Copy command to clipboard"
          >
            {copiedCli ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
            <span>{copiedCli ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Partner Trust Strip */}
        <div className="trust-strip hero-reveal-trust">
          <div className="trust-heading">Powering mission-critical infrastructure across</div>
          <div className="trust-logos">
            <div className="trust-logo-item">
              <Database size={20} className="text-emerald-400" />
              <span>SUPABASE</span>
            </div>
            <div className="trust-logo-item">
              <Globe size={20} className="text-blue-400" />
              <span>VERCEL</span>
            </div>
            <div className="trust-logo-item">
              <Lock size={20} className="text-purple-400" />
              <span>GITHUB</span>
            </div>
            <div className="trust-logo-item">
              <Cpu size={20} className="text-amber-400" />
              <span>AWS CLOUD</span>
            </div>
            <div className="trust-logo-item">
              <Activity size={20} className="text-rose-400" />
              <span>CLOUDFLARE</span>
            </div>
          </div>
        </div>

        {/* Neon 5-Column Feature Video Row (Matching Neon.com Homepage) */}
        <div className="neon-video-grid hero-reveal-actions">
          {/* Tile 1: Serverless Postgres */}
          <div className="neon-video-card">
            <div className="neon-video-text">
              <strong>Lakebase Postgres.</strong>
              Serverless database that autoscales and branches with your app.
            </div>
            <div className="neon-video-box">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="neon-video-media"
              >
                <source src="/videos/postgres-database.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          {/* Tile 2: Managed Auth & Security */}
          <div className="neon-video-card">
            <div className="neon-video-text">
              <strong>Managed Better Auth.</strong>
              Authentication with users and sessions stored in Postgres.
            </div>
            <div className="neon-video-box">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="neon-video-media"
              >
                <source src="/videos/authentication.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          {/* Tile 3: Serverless Compute */}
          <div className="neon-video-card">
            <div className="neon-video-text">
              <strong>Serverless Compute.</strong>
              Reactive compute engine executing tasks right next to your data.
            </div>
            <div className="neon-video-box">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="neon-video-media"
              >
                <source src="/videos/compute.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          {/* Tile 4: Storage & Branching */}
          <div className="neon-video-card">
            <div className="neon-video-text">
              <strong>Instant Branching.</strong>
              Zero-copy point-in-time database branching for instant CI/CD tests.
            </div>
            <div className="neon-video-box">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="neon-video-media"
              >
                <source src="/videos/storage.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          {/* Tile 5: AI Swarm Gateway */}
          <div className="neon-video-card">
            <div className="neon-video-text">
              <strong>AI Swarm Gateway.</strong>
              One API for frontier models and autonomous multi-agent coding.
            </div>
            <div className="neon-video-box">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="neon-video-media"
              >
                <source src="/videos/ai-gateway.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      </section>

      {/* Live Autonomous Engine & Video Demonstrations Section */}
      <section id="live-demos" className="video-showcase-section">
        <div className="section-header">
          <span className="section-eyebrow">
          <Radio size={14} className="text-rose-400 animate-pulse" aria-hidden="true" /> Live autonomous runtime engine
          </span>
          <h2 className="section-title">Continuous Real-Time Operations in Motion</h2>
          <p className="section-subtitle">
            Experience the reactive core engine rotating continuously live, orchestrating AI code generation,
            zero-downtime container rollouts, and persistent Supabase PostgreSQL database streams.
          </p>
        </div>

        {/* Featured Live Rotating Orbital Gyroscope Core (User's Image Widget) */}
        <div className="landing-orbit-card mb-10">
          <div className="gyro-grid-bg" />
          
          <div className="flex flex-wrap items-center justify-between w-full max-w-4xl px-2 sm:px-4 mb-4 z-10 gap-3">
            <div className="flex items-center gap-3">
              <span className="video-live-tag">
                <span className="video-live-dot" /> LIVE ENGINE
              </span>
              <span className="text-xs font-mono text-indigo-300 font-semibold">
                QUANTUM SWARM CORE • ALWAYS ACTIVE
              </span>
            </div>

            {/* Gyro Speed Controls */}
            <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-700/60 rounded-lg p-1 shadow-inner">
              <span className="text-[11px] text-slate-400 font-medium px-2">Rotation Speed:</span>
              <button
                type="button"
                className={`text-xs px-2.5 py-1 rounded font-mono transition-all ${
                  gyroSpeed === '1x' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                onClick={() => setGyroSpeed('1x')}
              >
                1x Normal
              </button>
              <button
                type="button"
                className={`text-xs px-2.5 py-1 rounded font-mono transition-all ${
                  gyroSpeed === '2x' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                onClick={() => setGyroSpeed('2x')}
              >
                2x Overdrive
              </button>
              <button
                type="button"
                className={`text-xs px-2.5 py-1 rounded font-mono transition-all ${
                  gyroSpeed === '3x' ? 'bg-indigo-600 text-white font-bold shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                onClick={() => setGyroSpeed('3x')}
              >
                ⚡ Hyperspeed
              </button>
            </div>
          </div>

          {/* Continuous Live Rotating Gyroscope Stage */}
          <div className="landing-gyro-stage">
            <div 
              className="banner-orbit"
              style={{
                filter: gyroSpeed === '3x' ? 'drop-shadow(0 0 25px rgba(99, 102, 241, 0.85))' : undefined,
              }}
            >
              <div 
                className="orbit-ring orbit-one"
                style={{
                  animationDuration: gyroSpeed === '3x' ? '4s' : gyroSpeed === '2x' ? '7s' : '14s',
                }}
              >
                <span className="orbit-satellite" />
              </div>
              <div 
                className="orbit-ring orbit-two"
                style={{
                  animationDuration: gyroSpeed === '3x' ? '5s' : gyroSpeed === '2x' ? '9s' : '18s',
                }}
              >
                <span className="orbit-satellite-purple" />
              </div>
              <div 
                className="orbit-ring orbit-three"
                style={{
                  animationDuration: gyroSpeed === '3x' ? '7s' : gyroSpeed === '2x' ? '12s' : '24s',
                }}
              />
              <div className="orbit-core">
                <Zap size={22} className="animate-pulse" />
              </div>
            </div>
          </div>

          {/* Real-time Gyroscope Telemetry Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-3xl mt-4 pt-4 border-t border-slate-800/80 z-10 text-left">
            <div>
              <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Rotational State</div>
              <div className="text-sm font-mono font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                360° Counter-Sync
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Swarm Velocity</div>
              <div className="text-sm font-mono font-bold text-indigo-300 mt-0.5">
                {gyroSpeed === '3x' ? '12.4 rad/s (Boost)' : gyroSpeed === '2x' ? '7.8 rad/s (High)' : '4.8 rad/s (Nominal)'}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Core Stability</div>
              <div className="text-sm font-mono font-bold text-cyan-400 mt-0.5">99.998% Optimal</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">Supabase Bus</div>
              <div className="text-sm font-mono font-bold text-violet-400 mt-0.5">3.8 ms Latency</div>
            </div>
          </div>
        </div>

        {/* Multiple Video Animation Demonstration Cards Grid */}
        <div className="video-showcase-grid">
          {/* Video Player 1: AI Code Synthesis Stream */}
          <div className="video-player-card">
            <div className="video-player-bar">
              <div className="flex items-center gap-2">
                <span className="video-live-tag">
                  <span className="video-live-dot" /> LIVE STREAM
                </span>
                <span className="font-mono text-xs text-slate-200">ai-synthesis.mp4</span>
              </div>
              <span className="video-badge-pill">1080p 60FPS</span>
            </div>

            <div className="video-screen-viewport">
              <div className="scanner-scanline" />
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-[11px] text-slate-400 mb-2">
                <span className="flex items-center gap-1 text-indigo-400 font-semibold">
                  <Terminal size={13} /> Multi-Agent Coder Swarm
                </span>
                <span className="font-mono text-emerald-400">STATUS: GENERATING</span>
              </div>

              <div className="space-y-1">
                <div className="code-stream-line">
                  <span className="code-line-num">01</span>
                  <span className="text-purple-400">@Repository</span>
                </div>
                <div className="code-stream-line">
                  <span className="code-line-num">02</span>
                  <span className="text-blue-400">public interface</span>
                  <span className="text-yellow-300"> ProjectRepo </span>
                  <span className="text-slate-300">extends</span>
                  <span className="text-emerald-300"> R2dbcRepository</span>
                </div>
                <div className="code-stream-line">
                  <span className="code-line-num">03</span>
                  <span className="text-purple-400">  @Query</span>
                  <span className="text-slate-400">(</span>
                  <span className="text-emerald-300">"SELECT * FROM projects"</span>
                  <span className="text-slate-400">)</span>
                </div>
                <div className="code-stream-line">
                  <span className="code-line-num">04</span>
                  <span className="text-slate-300">  Flux&lt;Project&gt;</span>
                  <span className="text-sky-300"> findActive</span>
                  <span className="text-slate-300">();</span>
                </div>
                <div className="code-stream-line">
                  <span className="code-line-num">05</span>
                  <span className="text-slate-500">// Real-time Supabase RLS security filter attached</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
                <div className="text-emerald-400">✔ [13:08:12] AST compiled: 0 syntax errors</div>
                <div className="text-indigo-400">★ [13:08:13] Supabase JWKS token policy verified</div>
              </div>
            </div>

            <div className="video-timeline">
              <button
                type="button"
                className="video-control-btn"
                onClick={() => setVideoOnePlaying(!videoOnePlaying)}
                title={videoOnePlaying ? 'Pause live stream' : 'Play live stream'}
              >
                {videoOnePlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <span className="font-mono text-xs">00:24 / 00:45</span>
              <div className="video-scrubber-track">
                <div
                  className="video-scrubber-progress"
                  style={{ animationPlayState: videoOnePlaying ? 'running' : 'paused' }}
                />
              </div>
              <span className="video-badge-pill">H.264 HD</span>
            </div>
          </div>

          {/* Video Player 2: Real-time Supabase Cloud Data Stream */}
          <div className="video-player-card">
            <div className="video-player-bar">
              <div className="flex items-center gap-2">
                <span className="video-live-tag">
                  <span className="video-live-dot" /> LIVE STREAM
                </span>
                <span className="font-mono text-xs text-slate-200">supabase-signal.mp4</span>
              </div>
              <span className="video-badge-pill text-emerald-400 border-emerald-500/30">PostgreSQL 17.6</span>
            </div>

            <div className="video-screen-viewport">
              <div className="scanner-scanline" />
              
              {/* Dynamic Topology Flow SVG */}
              <div className="mb-3 p-3 bg-slate-950/60 rounded-xl border border-slate-800 flex items-center justify-between">
                <div className="text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Client Edge</div>
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/40 flex items-center justify-center text-blue-400 mx-auto mt-1">
                    <Globe size={16} />
                  </div>
                </div>

                <div className="flex-1 mx-3">
                  <svg className="w-full h-4" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <line x1="0" y1="5" x2="100" y2="5" stroke="rgba(99, 102, 241, 0.4)" strokeWidth="2" />
                    <line
                      x1="0"
                      y1="5"
                      x2="100"
                      y2="5"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      className="signal-flowing-line"
                    />
                  </svg>
                  <div className="text-[9px] text-center text-slate-500 font-mono">3.8ms roundtrip</div>
                </div>

                <div className="text-center">
                  <div className="text-[10px] text-slate-400 uppercase font-mono">Supabase DB</div>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto mt-1 packet-node">
                    <Database size={16} />
                  </div>
                </div>
              </div>

              {/* Streaming Query Logs */}
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-emerald-400">● [TX 8491] SELECT * FROM projects</span>
                  <span className="text-slate-500">3.2ms</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-indigo-400">● [TX 8492] UPDATE pipelines SET status = 'LIVE'</span>
                  <span className="text-slate-500">4.1ms</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-cyan-400">● [WS 8493] LISTEN "public.deployments"</span>
                  <span className="text-emerald-400">CONNECTED</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">Session Pool: 20/20 Healthy</span>
                <button
                  type="button"
                  onClick={() => setSignalBurst((b) => b + 1)}
                  className="text-[11px] text-indigo-400 hover:text-indigo-300 font-mono flex items-center gap-1 bg-indigo-950/60 px-2 py-1 rounded border border-indigo-800/60 transition-colors"
                >
                  <RotateCcw size={11} /> Ping ({signalBurst})
                </button>
              </div>
            </div>

            <div className="video-timeline">
              <button
                type="button"
                className="video-control-btn"
                onClick={() => setVideoTwoPlaying(!videoTwoPlaying)}
                title={videoTwoPlaying ? 'Pause live stream' : 'Play live stream'}
              >
                {videoTwoPlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <span className="font-mono text-xs">01:04 / 02:00</span>
              <div className="video-scrubber-track">
                <div
                  className="video-scrubber-progress"
                  style={{ animationPlayState: videoTwoPlaying ? 'running' : 'paused' }}
                />
              </div>
              <span className="video-badge-pill">RLS ACTIVE</span>
            </div>
          </div>

          {/* Video Player 3: Autonomous Zero-Downtime Pipeline Rollout */}
          <div className="video-player-card">
            <div className="video-player-bar">
              <div className="flex items-center gap-2">
                <span className="video-live-tag">
                  <span className="video-live-dot" /> LIVE STREAM
                </span>
                <span className="font-mono text-xs text-slate-200">k8s-rollout.mp4</span>
              </div>
              <span className="video-badge-pill text-indigo-400 border-indigo-500/30">Zero Downtime</span>
            </div>

            <div className="video-screen-viewport">
              <div className="scanner-scanline" />
              
              {/* Traffic Shift Bar */}
              <div className="mb-3">
                <div className="flex items-center justify-between text-[11px] font-mono mb-1">
                  <span className="text-slate-300">Canary Traffic Shift</span>
                  <span className="text-emerald-400 font-bold">100% on v2.5.0-GA</span>
                </div>
                <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="traffic-bar-animated w-full" />
                </div>
              </div>

              {/* Pod Cluster Matrix */}
              <div className="grid grid-cols-2 gap-2 my-2 text-[11px] font-mono">
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">pod-auth</span>
                  <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                    <CheckCircle2 size={10} /> 200 OK
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">pod-database</span>
                  <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                    <CheckCircle2 size={10} /> 200 OK
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">pod-copilot</span>
                  <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                    <CheckCircle2 size={10} /> 200 OK
                  </span>
                </div>
                <div className="p-2 rounded bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300">pod-telemetry</span>
                  <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                    <CheckCircle2 size={10} /> 200 OK
                  </span>
                </div>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-800 text-[11px] text-slate-400 font-mono space-y-1">
                <div className="text-emerald-400">✔ Container sha256:4a819b deployed</div>
                <div className="text-indigo-300">★ Health probe: 0 dropped packets</div>
              </div>
            </div>

            <div className="video-timeline">
              <button
                type="button"
                className="video-control-btn"
                onClick={() => setVideoThreePlaying(!videoThreePlaying)}
                title={videoThreePlaying ? 'Pause live stream' : 'Play live stream'}
              >
                {videoThreePlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <span className="font-mono text-xs">00:32 / 01:15</span>
              <div className="video-scrubber-track">
                <div
                  className="video-scrubber-progress"
                  style={{ animationPlayState: videoThreePlaying ? 'running' : 'paused' }}
                />
              </div>
              <span className="video-badge-pill">SLA 99.99%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Platform Showcase Window */}
      <section id="showcase" className="showcase-section">
        {/* Ambient Video Backdrop Behind Showcase Window */}
        <div className="showcase-video-backdrop-container" aria-hidden="true">
          <video autoPlay loop muted playsInline className="showcase-video-backdrop">
            <source src="/videos/compute.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="showcase-window">
          {/* Header Bar */}
          <div className="showcase-header">
            <div className="window-dots">
              <span className="window-dot dot-red" />
              <span className="window-dot dot-yellow" />
              <span className="window-dot dot-green" />
            </div>

            <div className="showcase-tabs" role="tablist" aria-label="ForgeOS platform capabilities">
              <button
                id="showcase-tab-copilot"
                role="tab"
                aria-selected={activeTab === 'copilot'}
                aria-controls="showcase-panel-copilot"
                className={`showcase-tab ${activeTab === 'copilot' ? 'active' : ''}`}
                onClick={() => setActiveTab('copilot')}
              >
                <Sparkles size={15} /> AI Multi-Agent Swarm
              </button>
              <button
                id="showcase-tab-pipelines"
                role="tab"
                aria-selected={activeTab === 'pipelines'}
                aria-controls="showcase-panel-pipelines"
                className={`showcase-tab ${activeTab === 'pipelines' ? 'active' : ''}`}
                onClick={() => setActiveTab('pipelines')}
              >
                <Rocket size={15} /> CI/CD Rollouts
              </button>
              <button
                id="showcase-tab-supabase"
                role="tab"
                aria-selected={activeTab === 'supabase'}
                aria-controls="showcase-panel-supabase"
                className={`showcase-tab ${activeTab === 'supabase' ? 'active' : ''}`}
                onClick={() => setActiveTab('supabase')}
              >
                <Database size={15} /> Supabase Cloud Sync
              </button>
              <button
                id="showcase-tab-telemetry"
                role="tab"
                aria-selected={activeTab === 'telemetry'}
                aria-controls="showcase-panel-telemetry"
                className={`showcase-tab ${activeTab === 'telemetry' ? 'active' : ''}`}
                onClick={() => setActiveTab('telemetry')}
              >
                <Activity size={15} /> Telemetry & SRE
              </button>
            </div>

            <div className="showcase-badge">
              <span>status:</span>
              <span className="text-emerald-400 font-semibold">ONLINE (200 OK)</span>
            </div>
          </div>

          {/* Tab Contents */}
          <div className="showcase-content">
            {activeTab === 'copilot' && (
              <div id="showcase-panel-copilot" role="tabpanel" aria-labelledby="showcase-tab-copilot" className="copilot-grid">
                <div className="prompt-simulator-card">
                  <div className="prompt-chips-label">Simulate Engineering Prompts</div>
                  <div className="prompt-chips-row">
                    {samplePrompts.map((p, idx) => (
                      <button
                        key={p.title}
                        type="button"
                        className={`prompt-chip ${selectedPromptIndex === idx ? 'active' : ''}`}
                        onClick={() => setSelectedPromptIndex(idx)}
                      >
                        <div>
                          <div className="font-semibold text-sm">{p.title}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{p.tag}</div>
                        </div>
                        <ChevronRight size={16} className={selectedPromptIndex === idx ? 'text-indigo-400' : 'text-slate-500'} />
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    Select any scenario above to watch the autonomous agent swarm execute in parallel.
                  </p>
                </div>

                <div className="agent-orchestration-card">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="text-indigo-400 font-semibold flex items-center gap-2">
                      <Terminal size={14} /> Agent Swarm Telemetry
                    </span>
                    <span className="text-xs text-slate-500">Auto-tuned in 1.4s</span>
                  </div>

                  <div className="space-y-2">
                    {currentPrompt.agents.map((agent) => (
                      <div key={agent.name} className="agent-step success">
                        <CheckCircle2 size={15} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-200">{agent.name}</span>
                            <span className="text-xs text-slate-500">{agent.time}</span>
                          </div>
                          <div className="text-xs text-slate-400">{agent.status}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="showcase-details-toggle"
                    aria-expanded={showCopilotDetails}
                    onClick={() => setShowCopilotDetails((visible) => !visible)}
                  >
                    {showCopilotDetails ? 'Hide generated code' : 'View generated code'}
                  </button>
                  {showCopilotDetails && (
                    <div className="code-snippet-box">
                      <pre><code>{currentPrompt.code}</code></pre>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'pipelines' && (
              <div id="showcase-panel-pipelines" role="tabpanel" aria-labelledby="showcase-tab-pipelines" className="pipeline-flow">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">Active Production Pipeline #forge-9182</h3>
                    <p className="text-sm text-slate-400">Main branch ➔ Production Cluster ap-south-1 (Mumbai)</p>
                  </div>
                  <span className="supabase-live-indicator">
                    <span className="pulse-dot" /> All Checks Passed
                  </span>
                </div>

                <div className="pipeline-stage-row">
                  <div className="pipeline-stage-box passed">
                    <div className="text-xs font-semibold text-slate-400">Stage 01</div>
                    <div className="font-bold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 size={16} /> Static Code Analysis
                    </div>
                    <div className="text-xs text-slate-400">Zero vulnerabilities found in 42 files</div>
                    <div className="text-xs text-slate-500 font-mono mt-1">Duration: 1.2s</div>
                  </div>

                  <div className="pipeline-stage-box passed">
                    <div className="text-xs font-semibold text-slate-400">Stage 02</div>
                    <div className="font-bold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 size={16} /> Reactive Compilation
                    </div>
                    <div className="text-xs text-slate-400">Spring Boot Native image compiled</div>
                    <div className="text-xs text-slate-500 font-mono mt-1">Duration: 2.4s</div>
                  </div>

                  <div className="pipeline-stage-box passed">
                    <div className="text-xs font-semibold text-slate-400">Stage 03</div>
                    <div className="font-bold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 size={16} /> Supabase Migration
                    </div>
                    <div className="text-xs text-slate-400">PostgreSQL tables verified on Supabase</div>
                    <div className="text-xs text-slate-500 font-mono mt-1">Duration: 0.8s</div>
                  </div>

                  <div className="pipeline-stage-box passed">
                    <div className="text-xs font-semibold text-slate-400">Stage 04</div>
                    <div className="font-bold text-emerald-400 flex items-center gap-2">
                      <CheckCircle2 size={16} /> Edge Rollout
                    </div>
                    <div className="text-xs text-slate-400">Traffic shifted to 100% healthy pods</div>
                    <div className="text-xs text-slate-500 font-mono mt-1">Duration: 0.5s</div>
                  </div>
                </div>

                <div className="bg-black/40 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300">
                  <div className="text-slate-500 mb-1">// Deployment stream log:</div>
                  <div className="text-emerald-400">✔ [09:12:01] Container built successfully: sha256:8f01b312...</div>
                  <div className="text-emerald-400">✔ [09:12:02] Cloud database connected: aws-0-ap-south-1.pooler.supabase.com:5432</div>
                  <div className="text-emerald-400">✔ [09:12:03] Health check verified on /actuator/health: UP</div>
                  <div className="text-indigo-400">★ [09:12:04] Live deployment completed with zero downtime.</div>
                </div>
              </div>
            )}

            {activeTab === 'supabase' && (
              <div id="showcase-panel-supabase" role="tabpanel" aria-labelledby="showcase-tab-supabase" className="supabase-live-card">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                      <Database size={22} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">Supabase Cloud Database Cluster</h4>
                      <p className="text-xs text-slate-400">Dedicated PostgreSQL 17.6 in Mumbai Region</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="db-metric-box">
                      <span className="text-xs text-slate-400 font-medium">Query Latency</span>
                      <span className="db-metric-value">3.8 ms</span>
                      <span className="text-xs text-emerald-400">Via Session Pooler</span>
                    </div>

                    <div className="db-metric-box">
                      <span className="text-xs text-slate-400 font-medium">Pool Health</span>
                      <span className="db-metric-value">100%</span>
                      <span className="text-xs text-emerald-400">Zero connection drops</span>
                    </div>

                    <div className="db-metric-box">
                      <span className="text-xs text-slate-400 font-medium">Security (RLS)</span>
                      <span className="db-metric-value">Active</span>
                      <span className="text-xs text-indigo-400">JWKS RSA-256</span>
                    </div>

                    <div className="db-metric-box">
                      <span className="text-xs text-slate-400 font-medium">Auto-Backups</span>
                      <span className="db-metric-value">Hourly</span>
                      <span className="text-xs text-slate-400">Point-in-time recovery</span>
                    </div>
                  </div>
                </div>

                <div className="bg-black/50 border border-slate-800 rounded-xl p-4 font-mono text-xs text-slate-300 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-slate-400 font-bold border-b border-slate-800 pb-2 flex items-center justify-between">
                      <span>SUPABASE CONFIGURATION</span>
                      <span className="text-emerald-400 text-xs">CONNECTED</span>
                    </div>
                    <div className="text-slate-400">Host: <span className="text-slate-200">aws-0-ap-south-1.pooler.supabase.com</span></div>
                    <div className="text-slate-400">Port: <span className="text-slate-200">5432 (Session Pooler)</span></div>
                    <div className="text-slate-400">Database: <span className="text-slate-200">postgres</span></div>
                    <div className="text-slate-400">Project Ref: <span className="text-slate-200">alglxfmceqcjohgajptp</span></div>
                    <div className="text-slate-400">Region: <span className="text-slate-200">ap-south-1 (Mumbai, AWS)</span></div>
                  </div>

                  <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-400 flex items-center justify-between">
                    <span>Live data sync enabled</span>
                    <a
                      href="https://supabase.com/dashboard/project/alglxfmceqcjohgajptp"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      Supabase Console <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'telemetry' && (
              <div id="showcase-panel-telemetry" role="tabpanel" aria-labelledby="showcase-tab-telemetry" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="db-metric-box">
                    <span className="text-xs text-slate-400">Total Requests / 24h</span>
                    <span className="db-metric-value">2.4M</span>
                    <span className="text-xs text-emerald-400">↑ 14% vs yesterday</span>
                  </div>
                  <div className="db-metric-box">
                    <span className="text-xs text-slate-400">p99 Response Time</span>
                    <span className="db-metric-value text-indigo-400">18 ms</span>
                    <span className="text-xs text-slate-400">Global edge CDN</span>
                  </div>
                  <div className="db-metric-box">
                    <span className="text-xs text-slate-400">Error Rate</span>
                    <span className="db-metric-value text-emerald-400">0.001%</span>
                    <span className="text-xs text-emerald-400">SLA 99.99% Met</span>
                  </div>
                  <div className="db-metric-box">
                    <span className="text-xs text-slate-400">Memory Utilization</span>
                    <span className="db-metric-value text-amber-400">34%</span>
                    <span className="text-xs text-slate-400">Autoscaling ready</span>
                  </div>
                </div>

                <div className="bg-black/40 border border-slate-800 rounded-xl p-5">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-white">Live Telemetry Histogram</span>
                    <span className="text-xs text-slate-400">Real-time sampling every 100ms</span>
                  </div>
                  <div className="h-28 flex items-end gap-1.5 pt-2">
                    {[35, 42, 58, 48, 62, 54, 75, 45, 68, 80, 52, 60, 48, 70, 85, 64, 52, 45, 62, 78, 92, 55, 60, 72, 84, 65, 48, 59, 74, 88].map((val, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-indigo-600/40 to-indigo-400 rounded-t transition-all hover:bg-indigo-300"
                        style={{ height: `${val}%` }}
                        title={`Sample ${i}: ${val} ops/sec`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Bento Grid Feature Matrix */}
      <section id="features" className="features-section">
        <div className="section-header">
          <span className="section-eyebrow">Enterprise Capabilities</span>
          <h2 className="section-title">Everything You Need to Build at Production Grade</h2>
          <p className="section-subtitle">
            Engineered from first principles for software teams who refuse to choose between speed and reliability.
          </p>
        </div>

        <div className="bento-grid">
          {/* Card 1: Large Bento with Live Video Backdrop */}
          <div className="bento-card bento-card-large">
            <div className="bento-video-bg-container" aria-hidden="true">
              <video autoPlay loop muted playsInline className="bento-video-bg">
                <source src="/videos/postgres-database.mp4" type="video/mp4" />
              </video>
              <div className="bento-video-overlay" />
            </div>

            <div>
              <div className="bento-icon emerald">
                <Database size={24} />
              </div>
              <h3>Dual-Engine Cloud Persistence with Supabase</h3>
              <p>
                Native integration with Supabase PostgreSQL 17.6. Enjoy automatic schema migrations,
                connection pooler optimization, Row-Level Security (RLS), and real-time subscription channels
                without writing boilerplate connection code.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <CheckCircle2 size={14} /> Production Verified on AWS ap-south-1
              </span>
              <span>PostgreSQL 17.6</span>
            </div>
          </div>

          {/* Card 2: AI Swarm with Video Animation */}
          <div className="bento-card">
            <div>
              <div className="bento-icon indigo">
                <Cpu size={24} />
              </div>
              <h3>Multi-Agent AI Swarm</h3>
              <p>
                Deploy parallel agents specialized in planning, architecture, security auditing, and test generation.
                They collaborate seamlessly to deliver zero-defect code.
              </p>
              <div className="bento-mini-video-box">
                <video autoPlay loop muted playsInline className="bento-mini-video">
                  <source src="/videos/ai-gateway.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-emerald-400 flex items-center gap-1">
              <span>Concurrent Swarm Orchestration</span> <ArrowRight size={13} />
            </div>
          </div>

          {/* Card 3: Sub-Second Rollouts with Video Animation */}
          <div className="bento-card">
            <div>
              <div className="bento-icon purple">
                <Rocket size={24} />
              </div>
              <h3>Sub-Second Zero-Downtime Rollouts</h3>
              <p>
                Continuous deployment engine with automated health checking, canary traffic shifting,
                and instant rollback if errors spike.
              </p>
              <div className="bento-mini-video-box">
                <video autoPlay loop muted playsInline className="bento-mini-video">
                  <source src="/videos/compute.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-emerald-400 flex items-center gap-1">
              <span>Automated Edge CDN Rollout</span> <ArrowRight size={13} />
            </div>
          </div>

          {/* Card 4: Obsidian Telemetry with Video Animation */}
          <div className="bento-card">
            <div>
              <div className="bento-icon amber">
                <Activity size={24} />
              </div>
              <h3>Obsidian Telemetry & Metrics</h3>
              <p>
                Deep tracing across every microservice. Track p99 latency, distributed spans, JVM memory pools,
                and error rates in one unified HUD.
              </p>
              <div className="bento-mini-video-box">
                <video autoPlay loop muted playsInline className="bento-mini-video">
                  <source src="/videos/storage.mp4" type="video/mp4" />
                </video>
              </div>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-emerald-400 flex items-center gap-1">
              <span>Live Distributed Tracing</span> <ArrowRight size={13} />
            </div>
          </div>

          {/* Card 5 */}
          <div className="bento-card">
            <div>
              <div className="bento-icon blue">
                <ShieldCheck size={24} />
              </div>
              <h3>Enterprise Security & RBAC</h3>
              <p>
                Built-in role-based access control, cryptographic KMS token signing, audit logging,
                and Supabase JWKS verification for enterprise compliance.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800/80 text-xs text-blue-400 flex items-center gap-1">
              <span>SOC2 & ISO 27001 Ready</span> <ArrowRight size={13} />
            </div>
          </div>
        </div>
      </section>

      {/* Architecture Pipeline Flow */}
      <section id="architecture" className="arch-section">
        {/* Architecture Ambient Video Flow */}
        <div className="arch-video-bg-container" aria-hidden="true">
          <video autoPlay loop muted playsInline className="arch-video-bg">
            <source src="/videos/compute.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="section-header">
          <span className="section-eyebrow">Cloud Architecture</span>
          <h2 className="section-title">How ForgeOS Connects Your Entire Stack</h2>
          <p className="section-subtitle">
            From client browser to cloud database: a hardened, high-throughput reactive topology.
          </p>
        </div>

        <div className="arch-flow-container">
          <div className="arch-nodes-grid">
            <div className="arch-node">
              <div className="arch-node-num">1</div>
              <h3 className="font-bold text-white text-base mb-2">Browser & CLI</h3>
              <p className="text-xs text-slate-400">
                Single-page React 18 interface and interactive CLI communicating via secure HTTPS and WebSockets.
              </p>
            </div>

            <div className="arch-node">
              <div className="arch-node-num">2</div>
              <h3 className="font-bold text-white text-base mb-2">AI Orchestrator</h3>
              <p className="text-xs text-slate-400">
                Multi-agent planning layer decomposing engineering tasks into executable code modules.
              </p>
            </div>

            <div className="arch-node">
              <div className="arch-node-num">3</div>
              <h3 className="font-bold text-white text-base mb-2">Spring Boot Core</h3>
              <p className="text-xs text-slate-400">
                Reactive backend service running Java 21 with HikariCP connection pooling and REST API endpoints.
              </p>
            </div>

            <div className="arch-node">
              <div className="arch-node-num">4</div>
              <h3 className="font-bold text-emerald-400 text-base mb-2">Supabase Cloud</h3>
              <p className="text-xs text-slate-400">
                Managed PostgreSQL 17.6 with session pooler, SSL encryption, and automated multi-zone backups.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="pricing-section">
        <div className="section-header">
          <span className="section-eyebrow">Predictable Pricing</span>
          <h2 className="section-title">Transparent Plans for Teams of All Sizes</h2>
          <p className="section-subtitle">
            Start free with our Community tier or upgrade to unleash unlimited agent swarms.
          </p>
        </div>

        <div className="pricing-toggle-wrap">
          <span className={`text-sm font-semibold ${billingCycle === 'monthly' ? 'text-white' : 'text-slate-400'}`}>
            Monthly Billing
          </span>
          <div className="pricing-toggle-btn">
            <button
              type="button"
              className={`toggle-option ${billingCycle === 'monthly' ? 'active' : ''}`}
              onClick={() => setBillingCycle('monthly')}
            >
              Monthly
            </button>
            <button
              type="button"
              className={`toggle-option ${billingCycle === 'annual' ? 'active' : ''}`}
              onClick={() => setBillingCycle('annual')}
            >
              Annual
            </button>
          </div>
          <span className={`text-sm font-semibold ${billingCycle === 'annual' ? 'text-white' : 'text-slate-400'}`}>
            Annual Billing
          </span>
          <span className="save-pill">Save 20%</span>
        </div>

        <div className="pricing-cards-grid">
          {/* Community Free */}
          <div className="pricing-card">
            <div>
              <div className="pricing-plan-name">Community</div>
              <div className="pricing-plan-desc">Perfect for indie developers and open-source experiments.</div>
              <div className="pricing-price-wrap">
                <span className="pricing-amount">$0</span>
                <span className="pricing-freq">/ month forever</span>
              </div>
              <ul className="pricing-features-list">
                <li className="pricing-feature-item"><Check size={16} /> 3 Active Workspaces</li>
                <li className="pricing-feature-item"><Check size={16} /> 5 Parallel AI Agent Runs</li>
                <li className="pricing-feature-item"><Check size={16} /> Supabase PostgreSQL Sandbox</li>
                <li className="pricing-feature-item"><Check size={16} /> Community Discord Support</li>
              </ul>
            </div>
            <Link to={ROUTES.signIn} className="btn-glass w-full justify-center">
              Start Free
            </Link>
          </div>

          {/* Pro (Featured with Ambient Video Glow) */}
          <div className="pricing-card featured">
            <div className="pricing-card-video-bg" aria-hidden="true">
              <video autoPlay loop muted playsInline className="pricing-video-media">
                <source src="/videos/authentication.mp4" type="video/mp4" />
              </video>
            </div>
            <div className="featured-badge">Most Popular</div>
            <div>
              <div className="pricing-plan-name">Pro Engineer</div>
              <div className="pricing-plan-desc">For fast-moving teams building production microservices.</div>
              <div className="pricing-price-wrap">
                <span className="pricing-amount">{billingCycle === 'annual' ? '$23' : '$29'}</span>
                <span className="pricing-freq">/ user / month</span>
              </div>
              <ul className="pricing-features-list">
                <li className="pricing-feature-item"><Check size={16} /> Unlimited Workspaces & Projects</li>
                <li className="pricing-feature-item"><Check size={16} /> 50 Concurrent AI Agent Swarms</li>
                <li className="pricing-feature-item"><Check size={16} /> Dedicated Supabase Production Cluster</li>
                <li className="pricing-feature-item"><Check size={16} /> Realtime Obsidian Telemetry</li>
                <li className="pricing-feature-item"><Check size={16} /> Priority 24/7 Email & Slack Support</li>
              </ul>
            </div>
            <Link to={ROUTES.signIn} className="btn-primary-glow w-full justify-center">
              Start 14-Day Free Trial
            </Link>
          </div>

          {/* Enterprise */}
          <div className="pricing-card">
            <div>
              <div className="pricing-plan-name">Enterprise</div>
              <div className="pricing-plan-desc">Custom security, compliance, and dedicated VPC infrastructure.</div>
              <div className="pricing-price-wrap">
                <span className="pricing-amount">Custom</span>
                <span className="pricing-freq">contact us</span>
              </div>
              <ul className="pricing-features-list">
                <li className="pricing-feature-item"><Check size={16} /> Custom LLM Swarm Tuning</li>
                <li className="pricing-feature-item"><Check size={16} /> Dedicated Supabase VPC in Any Region</li>
                <li className="pricing-feature-item"><Check size={16} /> 99.99% Guaranteed SLA</li>
                <li className="pricing-feature-item"><Check size={16} /> SSO / SAML & Custom RBAC</li>
                <li className="pricing-feature-item"><Check size={16} /> Dedicated Solutions Architect</li>
              </ul>
            </div>
            <a
              href="mailto:sales@velorix.com?subject=ForgeOS%20Enterprise%20Plan%20Inquiry"
              className="btn-glass w-full justify-center text-center"
            >
              Talk to Sales
            </a>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="section-header">
          <span className="section-eyebrow">Loved by Builders</span>
          <h2 className="section-title">What Engineering Leaders Are Saying</h2>
        </div>

        <div className="testimonials-grid">
          <div className="testimonial-card">
            <p className="testimonial-quote">
              "ForgeOS completely transformed how we ship microservices. What used to take our platform team 3 days
              of boilerplate setup now happens in under 4 minutes with instant Supabase connectivity."
            </p>
            <div className="testimonial-author">
              <div className="testimonial-avatar">AL</div>
              <div>
                <div className="testimonial-name">Alexandre Laurent</div>
                <div className="testimonial-role">VP of Engineering at CloudScale</div>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <p className="testimonial-quote">
              "The multi-agent swarm architecture is mind-blowing. It didn't just generate the code—it audited the
              database schema, configured connection pools, and generated the test suites automatically."
            </p>
            <div className="testimonial-author">
              <div className="testimonial-avatar">SN</div>
              <div>
                <div className="testimonial-name">Sarah Novak</div>
                <div className="testimonial-role">Chief Architect at HyperFlow</div>
              </div>
            </div>
          </div>

          <div className="testimonial-card">
            <p className="testimonial-quote">
              "Having our live PostgreSQL data on Supabase sync directly into ForgeOS's obsidian telemetry
              gives us unprecedented confidence during high-traffic launches."
            </p>
            <div className="testimonial-author">
              <div className="testimonial-avatar">RK</div>
              <div>
                <div className="testimonial-name">Rohan Kapoor</div>
                <div className="testimonial-role">Founder & CTO at Velorix Technologies</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner with Ambient Video Animation */}
      <section className="cta-banner-section">
        <div className="cta-banner-card">
          {/* Live Ambient Video Animation Behind CTA Texts */}
          <div className="cta-video-bg-container" aria-hidden="true">
            <video autoPlay loop muted playsInline className="cta-video-bg">
              <source src="/videos/postgres-database.mp4" type="video/mp4" />
            </video>
            <div className="cta-video-overlay" />
          </div>

          <h2 className="cta-banner-title">
            Ready to Forge Better Software?
          </h2>
          <p className="cta-banner-desc">
            Join thousands of forward-thinking engineering teams building resilient cloud software
            with ForgeOS and Supabase today.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link to={ROUTES.signIn} className="btn-neon-primary">
              Get Started for Free <ArrowRight size={18} />
            </Link>
            <button type="button" onClick={handleLaunchApp} className="btn-neon-outline">
              Explore Live Workspace
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-container">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <img src="/forgeos-icon.png" alt="ForgeOS" className="w-8 h-8 rounded-xl object-contain shadow-md shadow-blue-500/25" />
              <span className="font-bold text-white text-lg tracking-tight">ForgeOS</span>
            </div>
            <p className="text-xs text-slate-400 max-width-[280px] leading-relaxed mb-4">
              The autonomous engineering platform empowering teams to build, deploy, and monitor modern cloud
              microservices at unprecedented velocity.
            </p>
            <div className="supabase-live-indicator">
              <span className="pulse-dot" />
              <span>All Systems Operational</span>
            </div>
          </div>

          <div>
            <div className="footer-col-title">Product</div>
            <ul className="footer-col-links">
              <li><a href="#showcase">AI Copilot</a></li>
              <li><a href="#showcase">CI/CD Pipelines</a></li>
              <li><a href="#architecture">Supabase Cloud</a></li>
              <li><a href="#showcase">Telemetry HUD</a></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Resources</div>
            <ul className="footer-col-links">
              <li><Link to={ROUTES.documentation}>Documentation</Link></li>
              <li><Link to={ROUTES.apiStudio}>API Studio & Reference</Link></li>
              <li><a href="#architecture">Architecture Flow</a></li>
              <li><Link to={ROUTES.monitoring}>Live Telemetry</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Company</div>
            <ul className="footer-col-links">
              <li><a href="#pricing">Pricing Plans</a></li>
              <li><Link to={ROUTES.workspaces}>Workspaces</Link></li>
              <li><Link to={ROUTES.monitoring}>Security & Status</Link></li>
              <li><Link to={ROUTES.settings}>Developer Settings</Link></li>
            </ul>
          </div>

          <div>
            <div className="footer-col-title">Account</div>
            <ul className="footer-col-links">
              <li><Link to={ROUTES.signIn}>Sign In</Link></li>
              <li><button type="button" onClick={handleLaunchApp} className="text-left text-sm text-slate-400 hover:text-indigo-400 transition-colors">Demo Console</button></li>
              <li><Link to={ROUTES.billing}>Billing & Subscriptions</Link></li>
              <li><Link to={ROUTES.administration}>Administration</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <div>© {new Date().getFullYear()} Velorix Technologies Inc. All rights reserved.</div>
          <div className="flex items-center gap-6">
            <span className="text-xs text-slate-500">PostgreSQL 17.6 on Supabase</span>
            <span className="text-xs text-slate-500">Built with React 18 & Spring Boot</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
