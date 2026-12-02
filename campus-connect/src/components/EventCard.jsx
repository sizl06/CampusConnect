import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, Users } from 'lucide-react';
export default function EventCard({ event }) {
  const date = new Date(`${event.date}T00:00:00`);
  return <article className="event-card"><div className={`event-art art-${event.category.toLowerCase()}`}><span className="category-pill">{event.category}</span><span className="art-date"><b>{date.toLocaleDateString('en',{day:'2-digit'})}</b>{date.toLocaleDateString('en',{month:'short'})}</span></div><div className="event-body"><p className="eyebrow">{event.club}</p><h3>{event.title}</h3><p className="event-description">{event.description || 'Join the campus community for this event.'}</p><div className="event-meta"><span><MapPin size={14}/>{event.location || 'Campus'}</span><span><Users size={14}/>{event.seats_left ?? event.seats} seats left</span></div><Link className="card-link" to={`/events/${event.id}`}>Explore event <span>↗</span></Link></div></article>;
}
