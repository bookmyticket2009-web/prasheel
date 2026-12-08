/**
 * DESIGN PRINCIPLES — Guiding philosophy for Prasheel Shah's work.
 */

export interface Principle {
  index: string
  title: string
  summary: string
  detail: string
  icon?: string
}

export const principles: Principle[] = [
  {
    index: '01',
    title: 'Build to learn',
    summary: 'Every project is a lesson, whether it ships or not.',
    detail:
      'I\'m a diploma student exploring what I love most. Every project teaches me something—architecture choices, user flow problems, or technical limitations. Rather than waiting for the perfect idea, I ship small and iterate. Real learning comes from shipping, not just reading.',
  },
  {
    index: '02',
    title: 'Private by default',
    summary: 'AI runs locally to keep data yours.',
    detail:
      'EDITH demonstrates my belief that powerful technology should be private. Running language models on-device means users don\'t have to share their data with the cloud. In an age of surveillance and data misuse, my work prioritizes user privacy while still delivering real value.',
  },
  {
    index: '03',
    title: 'Real systems matter',
    summary: 'Blogs are nice, but businesses need working tools.',
    detail:
      'Steam Squad Momos isn\'t a hobby project—it processes real orders, real payments, from real customers. When I build, I aim for things that solve actual problems. Whether it\'s a bakery showcasing its products or a mom stall handling orders, real-world feedback makes me better.',
  },
] as const

export type PrinciplesList = typeof principles
