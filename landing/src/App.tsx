import { motion } from 'framer-motion';

const voiceCards = [
  {
    title: 'Cyberpunk Seoul',
    label: 'World seed',
    tone: 'Rain, neon, choir',
    gradient: 'card-blue'
  },
  {
    title: 'Failed prince',
    label: 'Character voice',
    tone: 'Soft rage, holy code',
    gradient: 'card-violet'
  },
  {
    title: 'Sister villain',
    label: 'Canon retcon',
    tone: 'Family wound',
    gradient: 'card-rose'
  }
];

const features = [
  {
    title: 'Speak once. The studio starts.',
    body: 'A full-duplex Director listens, answers, and keeps the creative channel open while agents build in the background.'
  },
  {
    title: 'Panels, voices, canon.',
    body: 'World, scene, character, panel, voice, canon, and safety agents move in parallel without turning the page into a prompt box.'
  },
  {
    title: 'Interrupt the story live.',
    body: 'Retcons are treated as creative direction. The Director commits canon, then affected panels regenerate around the new truth.'
  }
];

const updates = [
  'World engine',
  'Avatar director',
  'Manhwa board',
  'Canon memory'
];

const hudRows = [
  ['World', '146', 'building'],
  ['Characters', '32', 'cast'],
  ['Panels', '04', 'rendering'],
  ['Voices', '12', 'mixing']
];

export default function App() {
  return (
    <main className="page-frame">
      <section className="hero-shell" id="top">
        <Header />
        <div className="hero-grid">
          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="micro-pill">Make a living episode right now</div>
            <h1>Create cinematic worlds with your AI story studio.</h1>
            <p>
              Storyborn turns one spoken idea into a responsive film world. The
              Director talks back while background agents create canon, panels,
              characters, voices, and retcons in parallel.
            </p>
            <div className="hero-actions">
              <a className="primary-btn" href="#studio">
                Enter studio
                <span aria-hidden>{'->'}</span>
              </a>
              <a className="round-btn" href="#demo" aria-label="Watch demo">
                play
              </a>
            </div>
            <div className="audio-chip">
              <div>
                <span>Welcome to the world</span>
                <strong>Dark fantasy Seoul</strong>
              </div>
              <button type="button">Explore</button>
              <i aria-hidden />
              <i aria-hidden />
              <i aria-hidden />
            </div>
          </motion.div>

          <motion.div
            className="product-card"
            initial={{ opacity: 0, y: 34, rotate: 0.5 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="product-toolbar">
              <span>insta</span>
              <span>x</span>
              <span>send</span>
              <button type="button">Search</button>
              <button type="button">Contact us</button>
            </div>
            <DirectorPanel />
          </motion.div>
        </div>
      </section>

      <section className="benefit-section" id="demo">
        <h2>Take advantage of the entire cinematic AI platform.</h2>
        <div className="voice-grid">
          {voiceCards.map((card) => (
            <article className="voice-card" key={card.title}>
              <div className={`voice-art ${card.gradient}`}>
                <button type="button" aria-label={`Play ${card.title}`}>
                  play
                </button>
                <span>{card.title}</span>
              </div>
              <div className="voice-tags">
                <span>{card.label}</span>
                <span>Voice cloning</span>
              </div>
              <h3>{card.tone}</h3>
            </article>
          ))}
        </div>
      </section>

      <section className="split-feature">
        <div className="scene-preview">
          <div className="sun" />
          <div className="tile small-a">Scale worlds without breaking canon</div>
          <div className="tile small-b">Run many creative agents in parallel</div>
        </div>
        <div className="split-copy">
          <div className="micro-pill">Make an episode right now</div>
          <h2>Empowering storytellers and studios worldwide.</h2>
          <p>
            Build a world from voice, then keep shaping it as an audience talks
            back. Every generated artifact carries the context that made it.
          </p>
          <a href="#studio" className="arrow-link" aria-label="Open studio">
            {'->'}
          </a>
        </div>
      </section>

      <section className="studio-section" id="studio">
        <h2>Reimagining story tools with the power of live AI.</h2>
        <div className="studio-grid">
          {features.map((feature, index) => (
            <article className="tool-card" key={feature.title}>
              <div className={`tool-art art-${index + 1}`} />
              <div>
                <span>{index === 0 ? 'Dubbing studio' : index === 1 ? 'Audio native' : 'Canon live'}</span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </div>
              <a href="#top" aria-label={feature.title}>
                {'->'}
              </a>
            </article>
          ))}
        </div>
      </section>

      <section className="updates-section">
        <h2>Latest updates</h2>
        <div className="updates-grid">
          {updates.map((item, index) => (
            <article className={`update-card update-${index + 1}`} key={item}>
              <a href="#top" aria-label={item}>
                {'->'}
              </a>
              <span>{item}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="hud-cta">
        <div className="hud-panel">
          <span className="hud-icon">audio</span>
          <h2>Create with the highest quality AI story engine.</h2>
          <a className="primary-btn" href="#top">
            Get started free
            <span aria-hidden>{'->'}</span>
          </a>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#top">
        <span className="brand-mark" aria-hidden />
        <span>Storyborn</span>
      </a>
      <nav aria-label="Primary navigation">
        <a href="#top">Home</a>
        <a href="#demo">Solutions</a>
        <a href="#studio">Studio</a>
        <a href="#footer">Company</a>
      </nav>
      <div className="header-actions">
        <a href="#demo" aria-label="Search">
          Search
        </a>
        <a href="#studio">Contact us</a>
      </div>
    </header>
  );
}

function DirectorPanel() {
  return (
    <div className="director-panel">
      <div className="notch" />
      <div className="director-face">
        <div className="halo" />
        <div className="avatar-head">
          <span />
          <i />
        </div>
        <div className="avatar-body" />
        <div className="waveform">
          {Array.from({ length: 26 }).map((_, index) => (
            <i key={index} style={{ height: `${18 + ((index * 17) % 46)}px` }} />
          ))}
        </div>
        <div className="orbit">
          <span />
          <span />
          <span />
        </div>
      </div>

      <span className="callout callout-a">Voice direction</span>
      <span className="callout callout-b">Speech to scene</span>
      <span className="callout callout-c">Canon update</span>
      <span className="callout callout-d">Panel render</span>

      <div className="factory-hud">
        <div className="hud-title">HT - Smart Studio</div>
        <div className="hud-dial">
          <strong>146</strong>
          <span>assets live</span>
        </div>
        <div className="hud-list">
          {hudRows.map((row) => (
            <div key={row[0]}>
              <span>{row[0]}</span>
              <strong>{row[1]}</strong>
              <em>{row[2]}</em>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="footer" id="footer">
      <div className="footer-glow" />
      <h2>Storyborn</h2>
      <div className="footer-row">
        <p>Subscribe to the flow research collective newsletter</p>
        <a className="primary-btn" href="#top">
          Get started free
          <span aria-hidden>{'->'}</span>
        </a>
      </div>
      <nav aria-label="Footer navigation">
        <a href="#top">Home</a>
        <a href="#demo">Solutions</a>
        <a href="#studio">Pricing</a>
        <a href="#footer">Company</a>
      </nav>
      <small>2026 Storyborn. All rights reserved.</small>
    </footer>
  );
}
