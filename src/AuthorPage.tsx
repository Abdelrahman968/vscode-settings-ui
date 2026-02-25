import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';

const AUTHOR = {
  name: 'Abdelrahman Ayman',
  handle: '@Abdelrahman968',
  role: 'MERN Stack Developer',
  email: 'se.abdelrahman968@gmail.com',
  linkedin: 'https://www.linkedin.com/in/abdelrahman968/',
  github: 'https://github.com/Abdelrahman968',
  project: 'https://github.com/Abdelrahman968/vscode-settings-ui',
  bio: "Full-stack developer specializing in the MERN stack. Passionate about developer tooling, clean code, and building interfaces that make developers' lives easier.",
  stack: [
    'React',
    'TypeScript',
    'Node.js',
    'Express',
    'MongoDB',
    'Tailwind CSS',
    'Next.js',
    'HeroUI',
  ],
  stats: [
    { label: 'Settings Covered', value: '80+' },
    { label: 'Categories', value: '12' },
    { label: 'Features', value: '15+' },
    { label: 'Lines of Code', value: '600+' },
  ],
};

// Animated code lines for background
const CODE_LINES = [
  `import { useState } from "react"`,
  `const [settings, setSettings] = useState({})`,
  `interface SettingDefinition {`,
  `  key: string; type: SettingType`,
  `  default: boolean | number | string`,
  `}`,
  `export default function VSConfig() {`,
  `  return <SettingsEditor />`,
  `}`,
  `const CATEGORIES = [`,
  `  "editor", "workbench", "git"`,
  `  "typescript", "prettier"`,
  `]`,
  `type ActiveTab = "settings" | "json"`,
  `function generateJSON(values, keys) {`,
  `  return JSON.stringify(output, null, 2)`,
  `}`,
  `// MERN Stack Preset`,
  `"editor.formatOnSave": true`,
  `"typescript.tsserver.maxMemory": 4096`,
  `"git.autofetch": true`,
];

export default function AuthorPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hoveredStat, setHoveredStat] = useState<number | null>(null);

  useEffect(() => {
    setTimeout(() => setVisible(true), 100);
  }, []);

  // Particle + grid canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let frame = 0;
    let raf: number;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    const W = () => canvas.offsetWidth;
    const H = () => canvas.offsetHeight;

    // Particles
    const particles = Array.from({ length: 55 }, () => ({
      x: Math.random() * W(),
      y: Math.random() * H(),
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 1.8 + 0.4,
      color: ['#4FC1FF', '#C586C0', '#4EC9B0', '#DCDCAA', '#F7BA3E'][
        Math.floor(Math.random() * 5)
      ],
      pulse: Math.random() * Math.PI * 2,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, W(), H());

      // Grid
      ctx.strokeStyle = '#ffffff06';
      ctx.lineWidth = 1;
      const gs = 40;
      for (let x = 0; x < W(); x += gs) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H());
        ctx.stroke();
      }
      for (let y = 0; y < H(); y += gs) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W(), y);
        ctx.stroke();
      }

      // Connections
      particles.forEach((p, i) => {
        particles.slice(i + 1).forEach(q => {
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(79,193,255,${0.06 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      // Particles
      particles.forEach(p => {
        const pulse = Math.sin(frame * 0.02 + p.pulse) * 0.5 + 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * (0.7 + pulse * 0.5), 0, Math.PI * 2);
        ctx.fillStyle = p.color + '99';
        ctx.fill();

        // Glow
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
        grad.addColorStop(0, p.color + '33');
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();

        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > W()) p.vx *= -1;
        if (p.y < 0 || p.y > H()) p.vy *= -1;
      });

      frame++;
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const copyEmail = () => {
    navigator.clipboard.writeText(AUTHOR.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const fadeUp = (delay: number) => ({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(24px)',
    transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
  });

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#0a0d13',
        fontFamily: "'Fira Code', monospace",
        color: '#e6edf3',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Canvas background */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      {/* Deep aurora blobs */}
      {[
        {
          left: '-10%',
          top: '-5%',
          w: 500,
          h: 500,
          color: '#4FC1FF',
          opacity: 0.07,
        },
        {
          right: '-10%',
          top: '30%',
          w: 400,
          h: 400,
          color: '#C586C0',
          opacity: 0.06,
        },
        {
          left: '30%',
          bottom: '-10%',
          w: 450,
          h: 450,
          color: '#3178C6',
          opacity: 0.07,
        },
      ].map((b, i) => (
        <div
          key={i}
          style={{
            position: 'fixed',
            borderRadius: '50%',
            width: b.w,
            height: b.h,
            background: `radial-gradient(circle, ${b.color} 0%, transparent 70%)`,
            opacity: b.opacity,
            filter: 'blur(60px)',
            pointerEvents: 'none',
            zIndex: 0,
            left: b.left,
            right: b.right,
            top: b.top,
            bottom: b.bottom,
          }}
        />
      ))}

      {/* Scrolling code lines background */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        {CODE_LINES.map((line, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: `${(i / CODE_LINES.length) * 100}%`,
              left: i % 2 === 0 ? '-5%' : '55%',
              fontSize: 11,
              color: '#ffffff06',
              fontFamily: "'Fira Code', monospace",
              whiteSpace: 'nowrap',
              animation: `drift${i % 2} ${18 + i * 2}s linear infinite`,
              animationDelay: `${i * -1.2}s`,
            }}
          >
            {line}
          </div>
        ))}
      </div>

      {/* Top accent */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          zIndex: 10,
          background:
            'linear-gradient(90deg, #4FC1FF, #C586C0, #3178C6, #4EC9B0)',
        }}
      />

      {/* MAIN CONTENT */}
      <main
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '60px 24px',
        }}
      >
        {/* ── HERO CARD ── */}
        <div
          style={{
            ...fadeUp(0),
            maxWidth: 680,
            width: '100%',
            background: 'linear-gradient(135deg, #161b2299 0%, #0d111299 100%)',
            border: '1px solid #21262d',
            borderRadius: 28,
            padding: '48px 48px 40px',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 32px 80px #00000066, 0 0 0 1px #ffffff08 inset',
            marginBottom: 20,
          }}
        >
          {/* Header row */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 28,
              marginBottom: 36,
            }}
          >
            {/* Avatar */}
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <div
                style={{
                  width: 90,
                  height: 90,
                  borderRadius: 24,
                  background:
                    'linear-gradient(135deg, #4FC1FF22, #C586C022, #4EC9B022)',
                  border: '1px solid #4FC1FF33',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 36,
                  boxShadow: '0 0 40px #4FC1FF22',
                }}
              >
                👨‍💻
              </div>
              {/* Online dot */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 4,
                  right: 4,
                  width: 14,
                  height: 14,
                  borderRadius: '50%',
                  background: '#4EC9B0',
                  border: '2px solid #0a0d13',
                  boxShadow: '0 0 8px #4EC9B0',
                }}
              />
            </div>

            {/* Name + role */}
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontSize: 10,
                  color: '#4FC1FF',
                  letterSpacing: 4,
                  textTransform: 'uppercase',
                  marginBottom: 6,
                }}
              >
                // Author
              </div>
              <h1
                style={{
                  margin: 0,
                  fontSize: 30,
                  fontWeight: 700,
                  letterSpacing: -0.5,
                  lineHeight: 1.1,
                }}
              >
                {AUTHOR.name}
              </h1>
              <div
                style={{
                  fontSize: 13,
                  color: '#8b949e',
                  marginTop: 6,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span style={{ color: '#C586C0' }}>{AUTHOR.handle}</span>
                <span style={{ color: '#21262d' }}>·</span>
                <span style={{ color: '#4EC9B0' }}>{AUTHOR.role}</span>
              </div>

              {/* Social links */}
              <div
                style={{
                  display: 'flex',
                  gap: 8,
                  marginTop: 14,
                  flexWrap: 'wrap',
                }}
              >
                {[
                  {
                    href: AUTHOR.github,
                    label: 'GitHub',
                    icon: '⎇',
                    color: '#e6edf3',
                  },
                  {
                    href: AUTHOR.linkedin,
                    label: 'LinkedIn',
                    icon: 'in',
                    color: '#0A66C2',
                  },
                  {
                    href: AUTHOR.project,
                    label: 'This Project',
                    icon: '⚙',
                    color: '#4FC1FF',
                  },
                ].map(link => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: '6px 14px',
                      borderRadius: 10,
                      fontSize: 12,
                      fontWeight: 500,
                      background: link.color + '11',
                      border: `1px solid ${link.color}33`,
                      color: link.color,
                      textDecoration: 'none',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.background =
                        link.color + '22';
                      (e.currentTarget as HTMLElement).style.transform =
                        'translateY(-1px)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.background =
                        link.color + '11';
                      (e.currentTarget as HTMLElement).style.transform =
                        'translateY(0)';
                    }}
                  >
                    <span style={{ fontSize: 11, fontWeight: 700 }}>
                      {link.icon}
                    </span>
                    {link.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Bio */}
          <p
            style={{
              margin: '0 0 28px',
              fontSize: 13.5,
              color: '#8b949e',
              lineHeight: 1.8,
              borderLeft: '2px solid #4FC1FF33',
              paddingLeft: 16,
            }}
          >
            {AUTHOR.bio}
          </p>

          {/* Email */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 28,
            }}
          >
            <div
              style={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 16px',
                borderRadius: 12,
                background: '#0d1117',
                border: '1px solid #21262d',
              }}
            >
              <span style={{ fontSize: 14 }}>✉</span>
              <span
                style={{
                  fontSize: 12,
                  color: '#8b949e',
                  fontFamily: "'Fira Code', monospace",
                }}
              >
                {AUTHOR.email}
              </span>
            </div>
            <button
              onClick={copyEmail}
              style={{
                padding: '10px 18px',
                borderRadius: 12,
                fontSize: 12,
                fontWeight: 600,
                background: copiedEmail ? '#238636' : '#4FC1FF22',
                color: copiedEmail ? '#3fb950' : '#4FC1FF',
                border: `1px solid ${copiedEmail ? '#2ea043' : '#4FC1FF44'}`,
                cursor: 'pointer',
                transition: 'all 0.2s',
                boxShadow: copiedEmail ? '0 0 12px #23863644' : 'none',
              }}
            >
              {copiedEmail ? '✓ Copied!' : 'Copy'}
            </button>
          </div>

          {/* Stack */}
          <div>
            <div
              style={{
                fontSize: 10,
                color: '#484f58',
                letterSpacing: 3,
                textTransform: 'uppercase',
                marginBottom: 10,
              }}
            >
              Tech Stack
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {AUTHOR.stack.map(tech => (
                <span
                  key={tech}
                  style={{
                    padding: '4px 12px',
                    borderRadius: 8,
                    fontSize: 11,
                    fontWeight: 500,
                    background: '#21262d',
                    border: '1px solid #30363d',
                    color: '#8b949e',
                  }}
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── STATS ROW ── */}
        <div
          style={{
            ...fadeUp(150),
            maxWidth: 680,
            width: '100%',
            display: 'grid',
            gridTemplateColumns: 'repeat(4,1fr)',
            gap: 12,
            marginBottom: 20,
          }}
        >
          {AUTHOR.stats.map((s, i) => (
            <div
              key={i}
              onMouseEnter={() => setHoveredStat(i)}
              onMouseLeave={() => setHoveredStat(null)}
              style={{
                padding: '20px 16px',
                borderRadius: 16,
                textAlign: 'center',
                background: hoveredStat === i ? '#161b22' : '#0d111299',
                border: `1px solid ${hoveredStat === i ? '#4FC1FF44' : '#21262d'}`,
                backdropFilter: 'blur(12px)',
                cursor: 'default',
                transition: 'all 0.2s',
                boxShadow: hoveredStat === i ? '0 0 20px #4FC1FF11' : 'none',
              }}
            >
              <div
                style={{
                  fontSize: 26,
                  fontWeight: 700,
                  color: '#4FC1FF',
                  letterSpacing: -1,
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontSize: 10,
                  color: '#484f58',
                  marginTop: 4,
                  letterSpacing: 0.5,
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* ── PROJECT CARD ── */}
        <div className="flex flex-col  gap-4 mt-6">
          <div
            style={{ ...fadeUp(300), maxWidth: 680, width: '100%' }}
            className="text-center"
          >
            <Link to="/" style={{ textDecoration: 'none' }}>
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #4FC1FF08, #C586C008)',
                  border: '1px solid #4FC1FF22',
                  backdropFilter: 'blur(12px)',
                  cursor: 'pointer',
                  transition: 'all 0.25s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform =
                    'translateY(-2px)';
                  (e.currentTarget as HTMLElement).style.borderColor =
                    '#4FC1FF44';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform =
                    'translateY(0)';
                  (e.currentTarget as HTMLElement).style.borderColor =
                    '#4FC1FF22';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#e6edf3',
                      }}
                    >
                      Home PAGE
                    </div>
                    <div
                      style={{ fontSize: 12, color: '#8b949e', marginTop: 3 }}
                    >
                      Go back to the home page and explore the VSConfig editor
                      with all its features and settings categories.
                    </div>
                  </div>
                  <div style={{ fontSize: 20, color: '#4FC1FF44' }}>→</div>
                </div>
              </div>
            </Link>
          </div>
          <div style={{ ...fadeUp(300), maxWidth: 680, width: '100%' }}>
            <a
              href={AUTHOR.project}
              target="_blank"
              rel="noopener noreferrer"
              style={{ textDecoration: 'none' }}
            >
              <div
                style={{
                  padding: '24px 28px',
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #4FC1FF08, #C586C008)',
                  border: '1px solid #4FC1FF22',
                  backdropFilter: 'blur(12px)',
                  cursor: 'pointer',
                  transition: 'all 0.25s',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.transform =
                    'translateY(-2px)';
                  (e.currentTarget as HTMLElement).style.borderColor =
                    '#4FC1FF44';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.transform =
                    'translateY(0)';
                  (e.currentTarget as HTMLElement).style.borderColor =
                    '#4FC1FF22';
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ fontSize: 28 }}>⚙</div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontSize: 10,
                        color: '#4FC1FF',
                        letterSpacing: 3,
                        textTransform: 'uppercase',
                        marginBottom: 4,
                      }}
                    >
                      Open Source Project
                    </div>
                    <div
                      style={{
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#e6edf3',
                      }}
                    >
                      vscode-settings-ui
                    </div>
                    <div
                      style={{ fontSize: 12, color: '#8b949e', marginTop: 3 }}
                    >
                      Visual editor for VS Code settings.json — built with
                      TypeScript, React & Tailwind
                    </div>
                  </div>
                  <div style={{ fontSize: 20, color: '#4FC1FF44' }}>→</div>
                </div>
              </div>
            </a>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            ...fadeUp(450),
            marginTop: 40,
            fontSize: 11,
            color: '#30363d',
            textAlign: 'center',
          }}
        >
          Built with ❤ by Abdelrahman Ayman · VSConfig v2.0
        </div>
      </main>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes drift0 { from { transform: translateX(-100px); } to { transform: translateX(100vw); } }
        @keyframes drift1 { from { transform: translateX(100px); } to { transform: translateX(-100vw); } }
      `}</style>
    </div>
  );
}
