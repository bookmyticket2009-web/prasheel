/**
 * PROJECT DATA — Three real projects built by Prasheel Shah.
 */

export type ProjectVisual =
  | 'device'
  | 'bakery'
  | 'signal'

export interface Project {
  id: string
  index: string
  title: string
  category: string
  year: string
  summary: string
  description: string
  tech: string[]
  features: string[]
  visual: ProjectVisual
  demoUrl?: string
  codeUrl: string
}

export const projects: Project[] = [
  {
    id: 'edith',
    index: '01',
    title: 'EDITH',
    category: 'Mobile App · On-device AI',
    year: 'Built',
    summary: 'A mobile app that runs a local LLM right on the phone, handling everyday tasks without cloud dependency.',
    description: 'An on-device AI assistant that runs language models locally, offering private, always-available AI capabilities. Built to operate without internet connectivity, EDITH handles planning, learning, and daily tasks directly on the user\'s device.',
    tech: ['Python', 'Flask', 'JavaScript', 'Mobile Apps', 'Local LLMs'],
    features: [
      'Runs language models locally on device',
      'Handles day-to-day tasks from one app',
      'Private, always-available AI without cloud',
      'Built around offline-first architecture'
    ],
    visual: 'device',
    codeUrl: 'https://github.com/bookmyticket2009-web/proofbox-ai',
  },
  {
    id: 'little-hearthe',
    index: '02',
    title: 'Little Hearthe',
    category: 'Website · Small Business',
    year: 'Built',
    summary: 'A responsive bakery website with clean product showcase and easy customer contact features.',
    description: 'Little Hearthe is a small bakery website designed to showcase products attractively and provide customers with an easy way to browse, follow their favorite bakery items, and get in touch. Built for real customers of a local bakery.',
    tech: ['HTML & CSS', 'JavaScript', 'Responsive Design'],
    features: [
      'Clean product showcase for bakery items',
      'Easy browsing and contact options for customers',
      'Fully responsive design',
      'Mobile-friendly interface'
    ],
    visual: 'bakery',
    demoUrl: 'https://littlehearthe.com',
    codeUrl: 'https://github.com/bookmyticket2009-web/bakery-web-app',
  },
  {
    id: 'steam-squad',
    index: '03',
    title: 'Steam Squad Momos',
    category: 'Full-stack · Real Business',
    year: 'Live',
    summary: 'Full online ordering system for a real street-food mom stall with payments, tokens, and admin dashboard.',
    description: 'A complete ordering system for Prasheel\'s momo stall. It\'s a real system with real customers, built to take ordering off the counter. Features include online payments, pickup tokens, refund windows, and admin management.',
    tech: ['Flask', 'Razorpay', 'Admin Dashboard'],
    features: [
      'Online payments with Razorpay',
      'Pickup tokens for every order (e.g., SS-001)',
      '5-minute refund window after ordering',
      'Admin dashboard to manage all orders',
      'Real customer orders and payments'
    ],
    visual: 'signal',
    codeUrl: 'https://github.com/bookmyticket2009-web/steam-squad',
  },
] as const

export type ProjectsList = typeof projects