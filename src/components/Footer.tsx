import type { Profile } from '../data/profile'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { ArrowUpRight } from './Icons'

interface FooterProps {
  profile: Profile
}

export function Footer({ profile }: FooterProps) {
  const { scrollTo } = useSmoothScroll()

  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__top">
          <span>
            © {new Date().getFullYear()} {profile.mark} — {profile.role}
          </span>
          <span>No cookies. No tracking. No noise.</span>
          <button type="button" className="footer__top-link" onClick={() => scrollTo('#home')}>
            Back to top
            <ArrowUpRight />
          </button>
        </div>

        <div className="footer__mark-wrap" aria-hidden="true">
          <span className="footer__mark">
            PRASHEEL<span>.SHAH</span>
          </span>
          <span className="footer__mark-rule" />
          <span className="footer__mark-meta">Portfolio / {profile.year}</span>
        </div>

        <div className="footer__bottom">
          <span>Built with React, Three.js and a lot of curiosity.</span>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <span>Open to internships · India</span>
        </div>
      </div>
    </footer>
  )
}
