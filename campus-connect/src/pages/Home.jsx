import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Search, CalendarDays, Users, Sparkles, MoveUpRight } from 'lucide-react';
import { getEvents } from '../api';
import EventCard from '../components/EventCard';

const categories = ['All', 'Tech', 'Cultural', 'Sports'];
export default function Home() {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getEvents({ search, category, limit: 30 })
      .then(d => { if (alive) setEvents(d.events); })
      .catch(e => { if (alive) setError(e.message); })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [search, category]);

  return <>
    <section className="hero">
      <div className="hero-topline"><span><i className="live-dot"/> THE CAMPUS COMMUNITY PLATFORM</span><span>VOL. 01 — YOUR YEAR, YOUR PEOPLE</span></div>
      <div className="hero-main">
        <div className="hero-copy">
          <p className="overline">GOOD THINGS HAPPEN IRL <span>✳</span></p>
          <h1>Your campus.<br/>Your <em>kind</em> of<br/><span className="hero-lastline">chaos<span className="hero-period">.</span></span></h1>
          <div className="hero-bottomline"><p>Find the rooms, people and little moments that make college feel like <em>your place.</em></p><a className="hero-cta" href="#discover"><span>Explore what’s on</span><span className="round-arrow"><ArrowDownRight size={19}/></span></a></div>
        </div>
        <div className="hero-art" aria-label="Abstract campus community artwork">
          <div className="art-sticker sticker-top">MAKE<br/>MEMORIES<span>↗</span></div>
          <div className="art-sun"/><div className="art-ring ring-one"/><div className="art-ring ring-two"/>
          <div className="art-type">OUT<br/><i>THERE.</i></div>
          <div className="art-orbit-dot dot-one"/><div className="art-orbit-dot dot-two"/>
          <div className="art-sticker sticker-bottom"><Sparkles size={17}/> SHOW UP<br/>AS YOU ARE</div>
          <span className="art-index">CC—026 / 001</span>
        </div>
      </div>
      <div className="hero-foot"><span>SCROLL TO FIND YOUR PEOPLE</span><span>↓</span><span>BUILT FOR THE IN-BETWEEN MOMENTS</span></div>
    </section>

    <section className="ticker" aria-label="CampusConnect tagline"><div className="ticker-track"><span>FIND YOUR PEOPLE</span><b>✳</b><span>TRY SOMETHING NEW</span><b>✳</b><span>MAKE IT A STORY</span><b>✳</b><span>FIND YOUR PEOPLE</span><b>✳</b><span>TRY SOMETHING NEW</span><b>✳</b></div></section>

    <section className="stats-strip">
      <div className="stats-intro"><span className="eyebrow">THE FORMULA</span><strong>Good campus<br/>energy, simplified.</strong></div>
      <div className="stat-item"><span className="stat-number">01</span><CalendarDays/><strong>Discover</strong><span>Stuff worth leaving<br/>your room for.</span></div>
      <div className="stat-item"><span className="stat-number">02</span><Users/><strong>Connect</strong><span>Your people are<br/>probably here.</span></div>
      <div className="stat-item"><span className="stat-number">03</span><Sparkles/><strong>Experience</strong><span>Less maybe. More<br/>"that was fun".</span></div>
    </section>

    <section className="discover section" id="discover">
      <div className="section-heading"><div><p className="eyebrow">01 / THE GOOD STUFF</p><h2>What's <em>happening?</em></h2><p className="muted">A fresh list of reasons to get out there.</p></div><div className="event-count"><span className="count-big">{events.length.toString().padStart(2, '0')}</span><span>THINGS TO DO ↘</span></div></div>
      <div className="filters"><label className="search-box"><Search size={17}/><input aria-label="Search events" placeholder="Search events, clubs, interests..." value={search} onChange={e => setSearch(e.target.value)}/><span>↵</span></label><div className="category-filters">{categories.map(c => <button key={c} className={category === c ? 'filter active' : 'filter'} onClick={() => setCategory(c)}>{c}</button>)}</div></div>
      {error && <p className="alert">{error}</p>}
      {loading ? <div className="empty-state">Loading the good stuff<span className="loading-dots">···</span></div> : events.length ? <div className="event-grid">{events.map((e, i) => <EventCard key={e.id} event={e} index={i}/>)}</div> : <div className="empty-state">Nothing on this list just yet. Try another search or category.</div>}
      <div className="section-end"><span>THAT'S THE LINEUP — FOR NOW</span><span>{events.length} EVENTS <MoveUpRight size={14}/></span></div>
    </section>

    <section className="cta-band"><div className="cta-orbit">✳</div><div className="cta-copy"><p className="eyebrow">02 / YOUR MOVE</p><h2>Don't just hear<br/>about it <em>later.</em></h2><p>Be the person who makes the group chat say, “we should actually go”.</p></div><a className="cta-link" href="#discover">Find your next thing <span><ArrowUpRight size={20}/></span></a></section>
  </>;
}
