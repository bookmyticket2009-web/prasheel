/**
 * SKILLS DATA — Technologies and tools Prasheel is proficient in.
 */

export interface Skill {
  name: string
  short: string
  category: 'Interface' | 'Creative' | 'Systems' | 'Tooling'
  description: string
  /** Position inside the constellation, in percentages. */
  x: number
  y: number
}

export const skills: Skill[] = [
  {
    name: 'Python',
    short: 'Py',
    category: 'Systems',
    description: 'Core language for AI development, API services, scripting and machine-learning workflows.',
    x: 20,
    y: 65,
  },
  {
    name: 'Flask',
    short: 'Flask',
    category: 'Systems',
    description: 'Python web framework for building APIs, backend services and full-stack applications.',
    x: 35,
    y: 55,
  },
  {
    name: 'HTML',
    short: 'HTML',
    category: 'Interface',
    description: 'Semantic structure, accessible document outlines and web foundations.',
    x: 15,
    y: 40,
  },
  {
    name: 'CSS',
    short: 'CSS',
    category: 'Interface',
    description: 'Styling, layout systems and responsive design.',
    x: 25,
    y: 50,
  },
  {
    name: 'JavaScript',
    short: 'JS',
    category: 'Interface',
    description: 'Interactivity, animation loops, browser APIs and frontend logic.',
    x: 55,
    y: 45,
  },
  {
    name: 'Local LLMs',
    short: 'Local AI',
    category: 'Creative',
    description: 'Running language models on-device for privacy, speed and offline capabilities.',
    x: 15,
    y: 25,
  },
  {
    name: 'Mobile Apps',
    short: 'Apps',
    category: 'Creative',
    description: 'Building cross-platform mobile applications that work everywhere.',
    x: 65,
    y: 65,
  },
  {
    name: 'Git & GitHub',
    short: 'Git',
    category: 'Tooling',
    description: 'Version control, collaborative workflows and project history management.',
    x: 85,
    y: 35,
  },
  {
    name: 'Razorpay',
    short: 'Razorpay',
    category: 'Systems',
    description: 'Online payment integration and financial processing for real transactions.',
    x: 45,
    y: 70,
  },
  {
    name: 'AI & Machine Learning',
    short: 'AI/ML',
    category: 'Creative',
    description: 'Integration of AI APIs, prompt systems and generative features.',
    x: 75,
    y: 20,
  },
] as const

export type SkillsList = typeof skills
