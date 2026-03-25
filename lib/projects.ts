export type Project = {
  id: number
  title: string
  category: string
  description: string
  url: string
  color: string
  accent: string
  year: string
  tags: string[]
}

// Single source of truth for the Projects grid, command palette,
// showroom, and case-study pages.
export const projects: Project[] = [
  {
    id: 1,
    title: 'Steve Portfolio',
    category: 'Portfolio',
    description: 'Personal brand showcase with immersive UI and live project demos.',
    url: 'https://steve-portfolio-flame.vercel.app/',
    color: '#00FF00',
    accent: '#001800',
    year: '2025',
    tags: ['React', 'Vercel', 'Brand'],
  },
  {
    id: 2,
    title: 'Saseka Holdings',
    category: 'Corporate Web',
    description: 'Premium corporate identity platform for an emerging investment firm.',
    url: 'https://tory-cyan-2kxwuiasql.edgeone.app',
    color: '#C77DFF',
    accent: '#0E0018',
    year: '2024',
    tags: ['Next.js', 'EdgeOne', 'Finance'],
  },
  {
    id: 3,
    title: "Patient's Dashboard",
    category: 'Health Tech',
    description: 'Clinical dashboard for patient data, appointments and health metrics.',
    url: 'https://patient-dashboard.tiiny.site/',
    color: '#38BDF8',
    accent: '#00101A',
    year: '2024',
    tags: ['Dashboard', 'HealthTech', 'UI'],
  },
  {
    id: 4,
    title: 'Kings Barber',
    category: 'Local Business',
    description: 'Sleek barbershop brand site with booking and service showcase.',
    url: 'http://stevemediaco.unaux.com',
    color: '#FFB347',
    accent: '#1A0E00',
    year: '2024',
    tags: ['Branding', 'Booking', 'Web'],
  },
  {
    id: 5,
    title: 'Steve Media Co.',
    category: 'Agency',
    description: 'Full-service digital agency landing page with portfolio integration.',
    url: 'https://stevemediaco.zya.me',
    color: '#FF6B6B',
    accent: '#1A0000',
    year: '2024',
    tags: ['Agency', 'Media', 'Creative'],
  },
  {
    id: 6,
    title: 'C4 DesignHub',
    category: 'Design Platform',
    description: 'Collaborative design hub for creatives — tools, assets, and community.',
    url: 'http://c4desighub.gt.tc/',
    color: '#F9CA24',
    accent: '#1A1400',
    year: '2023',
    tags: ['Design', 'Community', 'Platform'],
  },
  {
    id: 7,
    title: 'Portfolio Classic',
    category: 'Portfolio',
    description: 'Original developer portfolio with case studies and creative work.',
    url: 'http://steveportfolio.ct.ws',
    color: '#A8FF78',
    accent: '#0A1A00',
    year: '2023',
    tags: ['HTML', 'CSS', 'JavaScript'],
  },
]

export function getProjectById(id: number | string) {
  const numericId = typeof id === 'string' ? Number(id) : id
  return projects.find(p => p.id === numericId) ?? null
}

