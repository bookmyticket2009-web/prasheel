import { useEffect, useRef, useState } from 'react'
import type { Profile } from '../data/profile'
import { SectionHeader } from './SectionHeader'
import { Reveal } from './Reveal'
import {
  ArrowUpRight,
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  MailIcon,
} from './Icons'

interface ContactProps {
  profile: Profile
}

const socialIcons = {
  GitHub: GithubIcon,
  LinkedIn: LinkedinIcon,
  Instagram: InstagramIcon,
}

export function Contact({ profile }: ContactProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const resetTimer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current)
    }
  }, [])

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    if (resetTimer.current) window.clearTimeout(resetTimer.current)
    resetTimer.current = window.setTimeout(() => setCopyState('idle'), 2200)
  }

  return (
    <section className="contact section" id="contact" aria-labelledby="contact-title">
      <div className="contact__horizon" aria-hidden="true" />
      <div className="shell">
        <SectionHeader index="06" label="Contact" aside="Open to internships" />

        <div className="contact__lead">
          <Reveal>
            <h2 className="display contact__title" id="contact-title">
              Let&apos;s build
              <br />
              <span className="contact__title-accent">something together.</span>
            </h2>
          </Reveal>

          <Reveal className="contact__lead-aside" delay={100}>
            <p>
              Got an internship opening or a project idea? I&apos;d love to hear about it. Tell me
              what you are making and I will reply with a straight answer.
            </p>
            <span className="status status--large">
              <span className="status__dot" aria-hidden="true" />
              {profile.availability}
            </span>
          </Reveal>
        </div>

        <Reveal className="contact__email-row">
          <a href={`mailto:${profile.email}`} className="contact__email" data-cursor="link">
            <span>{profile.email}</span>
            <ArrowUpRight />
          </a>
          <button
            type="button"
            className="contact__copy"
            onClick={copyEmail}
            aria-live="polite"
          >
            {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy email'}
          </button>
        </Reveal>

        <div className="contact__socials">
          {profile.socials.map((social, index) => {
            const Icon = socialIcons[social.label as keyof typeof socialIcons] ?? MailIcon
            return (
              <Reveal key={social.label} delay={index * 70}>
                <a
                  className="social-row"
                  href={social.href}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  <span className="social-row__index">{String(index + 1).padStart(2, '0')}</span>
                  <Icon className="social-row__icon" />
                  <span className="social-row__label">{social.label}</span>
                  <span className="social-row__handle">{social.handle}</span>
                  <span className="social-row__arrow" aria-hidden="true">
                    <ArrowUpRight />
                  </span>
                </a>
              </Reveal>
            )
          })}
        </div>

        <Reveal className="contact__foot">
          <p>No forms. No funnels. Just a conversation.</p>
          <a className="button button--acid" href={`mailto:${profile.email}`}>
            <MailIcon className="button__glyph" />
            <span>Email me</span>
            <span className="button__icon" aria-hidden="true">
              <ArrowUpRight />
            </span>
          </a>
        </Reveal>
      </div>
    </section>
  )
}
