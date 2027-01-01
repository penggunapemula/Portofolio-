import projects from './projects.js'

// Nama teknologi yang sama tetapi ditulis berbeda digabung di sini.
const alias = { 'React.js': 'React', 'React 18': 'React' }
export const canonical = (t) => alias[t] ?? t

export const projectsUsing = (names) =>
  projects.filter((p) => p.tech.some((t) => names.includes(canonical(t))))

// Level 1–5 persis dari website lama.
export const frontend = [
  { name: 'HTML5', level: 5, match: ['HTML'], note: { id: 'Semantik, aksesibel, SEO-friendly', en: 'Semantic, accessible, SEO-friendly' } },
  { name: 'CSS3 / Tailwind', level: 5, match: ['CSS', 'Tailwind CSS'], note: { id: 'Responsive, animasi, design systems', en: 'Responsive, animation, design systems' } },
  { name: 'JavaScript (ES6+)', level: 4, match: ['JavaScript'], note: { id: 'DOM, async/await, integrasi API', en: 'DOM, async/await, API integration' } },
  { name: 'React', level: 4, match: ['React'], note: { id: 'Hooks, Context API, Next.js dasar', en: 'Hooks, Context API, basic Next.js' } },
  { name: 'Git & GitHub', level: 4, match: [], note: { id: 'Version control, CI/CD dasar', en: 'Version control, basic CI/CD' } },
]

export const backendLevel = {
  name: 'PHP & Laravel', level: 3, match: ['PHP', 'Laravel'],
  note: { id: 'MVC, REST API, Eloquent ORM, integrasi database', en: 'MVC, REST API, Eloquent ORM, database integration' },
}

const backendTech = ['Python', 'Flask', 'FastAPI', 'Java', 'Spring Boot 3', 'MySQL', 'REST API', 'JWT', 'PyTorch', 'Scikit-learn', 'XGBoost', 'LightGBM', 'MLP', 'Hugging Face']

export const techCounts = () => {
  const counts = new Map()
  for (const p of projects) for (const t of new Set(p.tech.map(canonical))) counts.set(t, (counts.get(t) ?? 0) + 1)
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

export const backendCounts = () => techCounts().filter((t) => backendTech.includes(t.name))

export const workflow = ['Riset', 'Wireframe', 'Prototype', 'Development', 'Testing']
export const workflowEn = ['Research', 'Wireframe', 'Prototype', 'Development', 'Testing']
