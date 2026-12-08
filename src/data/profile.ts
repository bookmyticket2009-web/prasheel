/**
 * PROFILE DATA — verified content from prasheelshah.onrender.com.
 * Every identity detail on the site reads from this file.
 */

export const profile = {
  mark: 'P.SHAH',
  name: 'Prasheel Shah',
  shortName: 'Prasheel',
  role: 'Diploma CSE student · LJ Polytechnic',
  roleName: 'Computer Science Engineering',
  college: 'LJ Polytechnic',
  year: '2026',
  educationYear: '2nd Year Diploma',
  email: 'prasheel0106@gmail.com',
  github: 'https://github.com/bookmyticket2009-web',
  availability: 'Open to internships',
  tagline: 'I build things that work.',
  phrase: 'Less reading about tech, more shipping it.',
  bio: "Diploma CSE student at LJ Polytechnic. I love coding and I'm always thinking about the next thing to build. Instead of only reading about technology, I build real things: an on-device AI app, a bakery website, and a full online ordering system for a real street-food stall.",
  philosophy:
    "I'm still exploring which area I enjoy most, so I'm looking for internships where I can learn, contribute and grow.",
  education: {
    institution: 'LJ Polytechnic',
    program: 'Diploma in Computer Science Engineering',
    year: '2nd Year',
  },
  stats: [
    { value: '03', label: 'projects shipped' },
    { value: '02', label: 'year of diploma' },
    { value: '01', label: 'real business' },
  ],
  socials: [
    {
      label: 'GitHub',
      href: 'https://github.com/bookmyticket2009-web',
      handle: '@bookmyticket2009-web',
    },
    {
      label: 'Email',
      href: 'mailto:prasheel0106@gmail.com',
      handle: 'prasheel0106@gmail.com',
    },
  ],
  interests: [
    'On-device AI',
    'Mobile applications',
    'Full-stack development',
    'Local LLMs',
    'Real-time systems',
  ],
} as const

export type Profile = typeof profile
