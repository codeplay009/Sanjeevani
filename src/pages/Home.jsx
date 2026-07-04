import { Link } from 'react-router-dom'
import { siteConfig } from '../config/site.js'
import { SlotPreview } from '../components/SlotCalendar.jsx'
import './Home.css'

export default function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <p className="hero__eyebrow">{siteConfig.clinicName}</p>
        <h1>{siteConfig.doctorName}</h1>
        <p className="hero__subtitle">
          {siteConfig.qualification} | {siteConfig.specialty}
        </p>
        <p className="hero__tagline">{siteConfig.tagline}</p>

        <div className="hero__quick-info" aria-label="Clinic details">
          <span>{siteConfig.clinicAddress}</span>
          <span>
            {siteConfig.timings
              .map((timing) => `${timing.label}: ${timing.value}`)
              .join(' | ')}
          </span>
          <span>{siteConfig.phone}</span>
        </div>

        <div className="hero__actions">
          <Link to="/availability" className="btn btn-primary">
            Check clinic hours
          </Link>
          <Link to="/home-visit" className="btn btn-secondary">
            Request home visit
          </Link>
        </div>
      </section>

      <section className="info-cards">
        <article className="info-card">
          <h2>Clinic visits</h2>
          <p>
            Visit Sanjeevani Clinic during morning or evening hours, then call
            or WhatsApp to confirm your appointment.
          </p>
          <p className="info-card__detail">{siteConfig.clinicAddress}</p>
        </article>

        <article className="info-card">
          <h2>Timings</h2>
          <p>
            {siteConfig.timings
              .map((timing) => `${timing.label}: ${timing.value}`)
              .join(' | ')}
          </p>
          <a className="text-link" href={`tel:${siteConfig.phone.replace(/\s/g, '')}`}>
            Call {siteConfig.phone}
          </a>
        </article>
      </section>

      <SlotPreview />
    </div>
  )
}
