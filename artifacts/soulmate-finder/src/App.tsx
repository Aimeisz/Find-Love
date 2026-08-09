import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Link, Route, Switch, Router as WouterRouter, useLocation } from 'wouter';
import { ArrowLeft, ArrowRight, BookOpen, Camera, Check, ChevronRight, CircleUserRound, Compass, Heart, Home as HomeIcon, Info, LockKeyhole, Moon, RotateCcw, Sparkles, Star, Upload, WandSparkles } from 'lucide-react';
import NotFound from '@/pages/not-found';
import '@/index.css';
import aimeiPhoto from '@assets/{B3366A01-F479-48B0-8A9A-AB736A44A750}_1786193140090.png';

const queryClient = new QueryClient();
const STORAGE = { profile: 'aimei-profile', reading: 'aimei-reading', final: 'aimei-final' };
type FormData = { name: string; age: string; dob: string; zodiac: string; hobbies: string; favorites: string; type: string };
type Profile = { name: string; age: string; zodiac: string; bio: string; photo: string };
type Candidate = { id: number; name: string; sign: string; score: number; tagline: string; traits: string[]; story: string };
const blankForm: FormData = { name: '', age: '', dob: '', zodiac: '', hobbies: '', favorites: '', type: '' };
const defaultProfile: Profile = { name: '', age: '', zodiac: '', bio: '', photo: '' };
const signs = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
const candidateNames = ['Mira', 'Rowan', 'Sage', 'Iris', 'Theo', 'Noa', 'Elio', 'June', 'Ari'];
const candidateVibes = [
  ['the quiet plot twist', 'Tender, curious, and a little moonlit.', ['good listener', 'slow mornings', 'dry wit']],
  ['your favorite kind of familiar', 'Warm hands, bright ideas, and an excellent memory.', ['steady heart', 'big questions', 'shared playlists']],
  ['a spark with somewhere to go', 'The sort of person who makes ordinary Tuesdays feel like stories.', ['soft ambition', 'maker energy', 'golden hour']],
];

function readStorage<T>(key: string, fallback: T): T {
  try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved) as T : fallback; } catch { return fallback; }
}
function initials(name: string) { return name.trim().split(/\s+/).map((x) => x[0]).join('').slice(0, 2).toUpperCase() || '?'; }
function makeCandidates(data: FormData): Candidate[] {
  const seed = data.name.length + data.hobbies.length + data.favorites.length + data.type.length;
  return candidateVibes.map((vibe, index) => ({
    id: index + 1, name: candidateNames[(seed + index * 2) % candidateNames.length],
    sign: signs[(seed + index * 3) % signs.length], score: 76 + ((seed * 3 + index * 7) % 20),
    tagline: vibe[0] as string, traits: vibe[2] as string[],
    story: `${vibe[1]} ${data.name || 'You'} might find an easy rhythm here — one that leaves room for ${data.hobbies || 'small joys'} and conversations that take the scenic route.`,
  }));
}

function Shell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <div className="app-shell"><header className="site-header">
    <Link href="/" className="brand-mark" data-testid="link-brand"><span className="brand-glyph"><Sparkles size={18} /></span><span><span className="brand-word">aimei</span><span className="brand-note">a little love story</span></span></Link>
    <nav className="top-nav" aria-label="Main navigation">
      <Link href="/" aria-current={location === '/' ? 'page' : undefined} data-testid="link-home"><HomeIcon size={14} /><span>Home</span></Link>
      <Link href="/soulmate" aria-current={location === '/soulmate' ? 'page' : undefined} data-testid="link-soulmate"><Heart size={14} /><span>Soulmate</span></Link>
      <Link href="/you" aria-current={location === '/you' ? 'page' : undefined} data-testid="link-you"><CircleUserRound size={14} /><span>You</span></Link>
      <Link href="/about" aria-current={location === '/about' ? 'page' : undefined} data-testid="link-about"><Info size={14} /><span>About</span></Link>
    </nav>
  </header>{children}</div>;
}

function BackLink({ href = '/' }: { href?: string }) { return <Link href={href} className="back-link" data-testid="link-back"><ArrowLeft size={14} /> back to {href === '/' ? 'home' : 'your space'}</Link>; }

function Home() {
  const [, setLocation] = useLocation();
  const [form, setForm] = useState<FormData>(() => readStorage('aimei-form', blankForm));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const update = (key: keyof FormData) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((old) => ({ ...old, [key]: event.target.value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.age || !form.dob || !form.zodiac || !form.hobbies.trim() || !form.type.trim()) { setError('A few little details are still waiting for you. Please fill in every starred field.'); return; }
    setError(''); setBusy(true);
    window.setTimeout(() => { localStorage.setItem('aimei-form', JSON.stringify(form)); localStorage.setItem(STORAGE.profile, JSON.stringify({ ...readStorage(STORAGE.profile, defaultProfile), name: form.name, age: form.age, zodiac: form.zodiac })); localStorage.setItem(STORAGE.reading, JSON.stringify(makeCandidates(form))); setBusy(false); setLocation('/soulmate'); }, 800);
  };
  return <main className="page-wrap"><section className="hero-grid">
    <div className="hero-copy"><div className="section-kicker">a keepsake for the curious heart</div><h1 className="display-title">Find the person who feels like <em>home.</em></h1><p className="body-copy">Tell us a few true things about yourself. We’ll look between the lines and return three possible little love stories.</p><div className="hero-actions"><a href="#begin" className="primary-button" data-testid="button-begin">Begin your reading <ArrowRight size={16} /></a><Link href="/about" className="outline-button" data-testid="link-learn">Meet Aimei</Link></div><div className="tiny-proof"><span className="proof-dot" /> made for daydreamers, not data points</div></div>
    <div className="orbit-scene" aria-label="A constellation illustration"><div className="orbit-glow" /><div className="orbit-core"><Moon size={58} /></div><span className="orbit-label one">your story</span><span className="orbit-label two">the right questions</span><span className="orbit-label three">a little magic</span></div>
  </section><section id="begin" className="paper-card home-form-card">
    <div className="form-header"><div><div className="section-kicker">01 — open the envelope</div><h2>Start with the small things.</h2></div><p>There are no wrong answers here. Only details that make you, you.</p></div>
    <form onSubmit={submit} noValidate><div className="form-grid">
      <div><label className="field-label" htmlFor="name">Your name *</label><input id="name" className="field-input" value={form.name} onChange={update('name')} placeholder="What should we call you?" data-testid="input-name" /></div>
      <div><label className="field-label" htmlFor="age">Your age *</label><input id="age" type="number" min="18" className="field-input" value={form.age} onChange={update('age')} placeholder="18+" data-testid="input-age" /></div>
      <div><label className="field-label" htmlFor="dob">Date of birth *</label><input id="dob" type="date" className="field-input" value={form.dob} onChange={update('dob')} data-testid="input-dob" /></div>
      <div><label className="field-label" htmlFor="zodiac">Your star sign *</label><select id="zodiac" className="field-input" value={form.zodiac} onChange={update('zodiac')} data-testid="select-zodiac"><option value="">Choose your constellation</option>{signs.map((sign) => <option value={sign} key={sign}>{sign}</option>)}</select></div>
      <div><label className="field-label" htmlFor="hobbies">Little joys *</label><input id="hobbies" className="field-input" value={form.hobbies} onChange={update('hobbies')} placeholder="Ceramics, long walks, chess..." data-testid="input-hobbies" /></div>
      <div><label className="field-label" htmlFor="favorites">Current favorites</label><input id="favorites" className="field-input" value={form.favorites} onChange={update('favorites')} placeholder="A song, snack, or tiny obsession" data-testid="input-favorites" /></div>
      <div className="full"><label className="field-label" htmlFor="type">What kind of person are you hoping to meet? *</label><textarea id="type" className="field-input" value={form.type} onChange={update('type')} placeholder="Someone kind, playful, and willing to get lost with me..." data-testid="input-type" /></div>
    </div>{error && <p className="input-error" data-testid="status-form-error">{error}</p>}<div className="form-footer"><span className="form-hint"><LockKeyhole size={12} style={{ verticalAlign: 'middle', marginRight: 5 }} />saved only on this device</span><button type="submit" className="primary-button" disabled={busy} data-testid="button-submit-reading">{busy ? 'Reading your stars...' : 'Reveal my possibilities'} <WandSparkles size={16} /></button></div></form>
  </section></main>;
}

function Soulmates() {
  const [, setLocation] = useLocation();
  const [candidates, setCandidates] = useState<Candidate[]>(() => readStorage(STORAGE.reading, []));
  const [final, setFinal] = useState<Candidate | null>(() => readStorage(STORAGE.final, null));
  const [choosing, setChoosing] = useState(false);
  const profile = readStorage<Profile>(STORAGE.profile, defaultProfile);
  const choose = () => { if (!candidates.length) return; setChoosing(true); window.setTimeout(() => { const chosen = candidates[Math.floor(Math.random() * candidates.length)]; setFinal(chosen); localStorage.setItem(STORAGE.final, JSON.stringify(chosen)); setChoosing(false); }, 650); };
  const reset = () => { localStorage.removeItem(STORAGE.reading); localStorage.removeItem(STORAGE.final); setCandidates([]); setFinal(null); setLocation('/'); };
  if (!candidates.length) return <main className="page-wrap"><div style={{ paddingTop: 37 }}><BackLink /></div><section className="empty-reading"><div className="empty-icon"><BookOpen size={30} /></div><div className="section-kicker">your envelope is empty</div><h1>There’s a story<br />waiting to be written.</h1><p className="body-copy">Share a few pieces of yourself first, and we’ll make you a reading worth keeping.</p><Link href="/" className="primary-button" data-testid="button-start-empty">Begin your reading <ChevronRight size={16} /></Link></section></main>;
  return <main className="page-wrap"><div style={{ paddingTop: 37 }}><BackLink /></div><section className="reading-hero"><div><div className="section-kicker">02 — your possibilities</div><h1 className="display-title">For {profile.name || 'you'},<br />with a little wonder.</h1></div><div className="reading-meta"><span data-testid="text-reading-zodiac">{profile.zodiac || 'your constellation'}</span><br />a private reading, kept locally<br /><Star size={12} fill="currentColor" style={{ verticalAlign: 'middle' }} /> three possible sparks</div></section><div className="candidate-grid">{candidates.map((candidate) => <article className="paper-card candidate-card" key={candidate.id} data-testid={`card-candidate-${candidate.id}`}><div className="candidate-number">POSSIBILITY 0{candidate.id}</div><div className="candidate-avatar">{initials(candidate.name)}</div><h2 data-testid={`text-candidate-name-${candidate.id}`}>{candidate.name}</h2><div className="candidate-sign">{candidate.sign} · the {candidate.id === 1 ? 'moon' : candidate.id === 2 ? 'sun' : 'rising'} sign</div><div className="candidate-tagline">“{candidate.tagline}”</div><div className="match-row"><span>quietly compatible</span><strong>{candidate.score}%</strong></div><div className="match-track"><span style={{ width: `${candidate.score}%` }} /></div><div className="trait-list">{candidate.traits.map((trait) => <span className="trait" key={trait}>{trait}</span>)}</div><p className="candidate-story">{candidate.story}</p></article>)}</div><section className="reading-footer">{!final && <><p>One of these names may make your heart do a small, surprised thing.</p><button onClick={choose} className="primary-button" disabled={choosing} data-testid="button-final-soulmate"><Heart size={16} /> {choosing ? 'Following the thread...' : 'Choose my final soulmate'}</button></>}{final && <div className="final-card"><div className="section-kicker">the name in the envelope</div><h2 data-testid="text-final-name">{final.name}</h2><p>{final.story}</p><div className="final-actions"><button onClick={reset} className="primary-button" data-testid="button-find-again"><RotateCcw size={15} /> Find again</button><Link href="/you" className="quiet-button" data-testid="link-final-profile">Visit your space</Link></div></div>}</section></main>;
}

function You() {
  const [profile, setProfile] = useState<Profile>(() => readStorage(STORAGE.profile, defaultProfile));
  const [draft, setDraft] = useState(profile); const [editing, setEditing] = useState(false); const [saved, setSaved] = useState(false);
  const update = (key: keyof Profile) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setDraft((old) => ({ ...old, [key]: event.target.value }));
  const upload = (event: ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setDraft((old) => ({ ...old, photo: String(reader.result) })); reader.readAsDataURL(file); };
  const save = (event: FormEvent) => { event.preventDefault(); setProfile(draft); localStorage.setItem(STORAGE.profile, JSON.stringify(draft)); setEditing(false); setSaved(true); window.setTimeout(() => setSaved(false), 2600); };
  const cancel = () => { setDraft(profile); setEditing(false); };
  return <main className="page-wrap"><div style={{ paddingTop: 37 }}><BackLink href={readStorage(STORAGE.reading, []).length ? '/soulmate' : '/'} /></div><section className="profile-layout"><div className="profile-intro"><div className="section-kicker">03 — your space</div><h1 className="display-title">A page<br />just for you.</h1><p className="body-copy">Keep the details that make your reading feel like yours. This little corner belongs to you.</p></div><form className="paper-card profile-card" onSubmit={save}><div className="profile-photo-zone"><div className="profile-photo">{draft.photo ? <img src={draft.photo} alt="Your uploaded portrait" data-testid="img-profile-preview" /> : initials(draft.name)}</div><div><div className="field-label">Your portrait</div><label className="upload-label" data-testid="label-upload-photo"><Upload size={14} /> {draft.photo ? 'Change photo' : 'Upload a photo'}<input type="file" accept="image/*" onChange={upload} disabled={!editing} data-testid="input-photo" /></label><p style={{ marginTop: 8, color: 'hsl(var(--card-foreground) / .5)', fontSize: '.7rem' }}>A photo is optional and stays on this device.</p></div></div><div className="form-grid"><div><label className="field-label" htmlFor="profile-name">Name</label><input id="profile-name" className="field-input" value={draft.name} onChange={update('name')} disabled={!editing} data-testid="input-profile-name" /></div><div><label className="field-label" htmlFor="profile-age">Age</label><input id="profile-age" className="field-input" value={draft.age} onChange={update('age')} disabled={!editing} data-testid="input-profile-age" /></div><div className="full"><label className="field-label" htmlFor="profile-zodiac">Star sign</label><select id="profile-zodiac" className="field-input" value={draft.zodiac} onChange={update('zodiac')} disabled={!editing} data-testid="select-profile-zodiac"><option value="">Choose your constellation</option>{signs.map((sign) => <option key={sign} value={sign}>{sign}</option>)}</select></div><div className="full"><label className="field-label" htmlFor="profile-bio">A few words about you</label><textarea id="profile-bio" className="field-input" value={draft.bio} onChange={update('bio')} disabled={!editing} placeholder="The things you hope your person notices..." data-testid="input-profile-bio" /></div></div><div className="profile-form-actions">{saved && <span className="saved-note" data-testid="status-profile-saved"><Check size={14} /> saved</span>}{editing ? <><button type="button" className="quiet-button" onClick={cancel} data-testid="button-cancel-profile">Cancel</button><button type="submit" className="primary-button" data-testid="button-save-profile">Save my page <Check size={15} /></button></> : <button type="button" className="primary-button" onClick={() => setEditing(true)} data-testid="button-edit-profile">Edit my page <ArrowRight size={15} /></button>}</div></form></section></main>;
}

function About() {
  return <main className="page-wrap"><div style={{ paddingTop: 37 }}><BackLink /></div><section className="about-layout"><div className="about-photo-frame"><img src={aimeiPhoto} alt="Aimei, the creator of soulmate finder" data-testid="img-aimei" /><div className="photo-caption">A work in progress, like all good love stories.</div></div><div className="about-copy"><div className="section-kicker">a note from the maker</div><h1 className="display-title">Hi, I’m<br /><em>Aimei.</em></h1><p className="body-copy">I’m a newbie programmer who believes the internet can still feel personal, playful, and a little bit magical. I made this tiny soulmate finder as a place to pause, share the small stuff, and wonder what might be waiting around the corner.</p><span className="about-signature">— Aimei</span><div className="about-fact"><Sparkles size={17} /><span>Everything you write here stays in your browser. No accounts, no algorithms peeking over your shoulder — just a charming little reading for you.</span></div><Link href="/" className="primary-button" style={{ marginTop: 27 }} data-testid="button-about-start">Make my reading <ArrowRight size={16} /></Link></div></section></main>;
}

function Router() { return <Shell><Switch><Route path="/" component={Home} /><Route path="/soulmate" component={Soulmates} /><Route path="/you" component={You} /><Route path="/about" component={About} /><Route component={NotFound} /></Switch></Shell>; }
function App() { return <QueryClientProvider client={queryClient}><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter></QueryClientProvider>; }
export default App;