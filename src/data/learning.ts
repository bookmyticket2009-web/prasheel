/**
 * LEARNING DATA — certificates and courses completed by Prasheel Shah,
 * plus the courses still in progress.
 */

export interface Certificate {
  title: string
  type: string
  provider: string
  status: string
  topics: string[]
  verifyUrl: string
}

export interface Course {
  title: string
  provider: string
  status: 'Completed' | 'In progress'
  verifyUrl?: string
}

export interface LearningStep {
  index: string
  label: string
  detail: string
}

export const certificate: Certificate = {
  title: 'Google AI Professional Certificate',
  type: 'Professional Certificate',
  provider: 'Coursera',
  status: 'Completed',
  topics: ['Artificial Intelligence', 'Python', 'Machine Learning'],
  verifyUrl: 'https://coursera.org/verify/professional-cert/7PHZB95F6HNU',
}

export const courses: Course[] = [
  {
    title: 'Google Cybersecurity',
    provider: 'Google',
    status: 'Completed',
    verifyUrl: 'https://coursera.org/verify/professional-cert/02NTNJ0I6TAS',
  },
  { title: 'Introduction to Cybersecurity', provider: 'Cisco Networking Academy', status: 'Completed' },
  { title: 'Python Automation', provider: 'Self-paced', status: 'In progress' },
  { title: 'Networking & VLANs', provider: 'Self-paced', status: 'In progress' },
  { title: 'Cloud & Linux', provider: 'Self-paced', status: 'In progress' },
]

export const learningSteps: LearningStep[] = [
  { index: '01', label: 'Learn', detail: 'Take a course' },
  { index: '02', label: 'Build', detail: 'Make a real project' },
  { index: '03', label: 'Ship', detail: 'Put it online' },
]