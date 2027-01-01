// Ikon (lokal, dari simple-icons) dan kategori untuk setiap teknologi yang muncul di data.
import {
  siReact, siVite, siSpringboot, siMysql, siPython, siFlask, siFastapi, siPytorch, siScikitlearn, siLaravel, siPhp,
  siHtml5, siCss, siJavascript, siTailwindcss, siFigma, siHuggingface, siReactrouter, siLucide, siOpenjdk, siGit,
  siJsonwebtokens,
} from 'simple-icons'
import { backendLevel, canonical, frontend, projectsUsing, techCounts } from './skills.js'

const icons = {
  React: siReact, Vite: siVite, 'Spring Boot 3': siSpringboot, MySQL: siMysql, Python: siPython, Flask: siFlask,
  FastAPI: siFastapi, PyTorch: siPytorch, 'Scikit-learn': siScikitlearn, Laravel: siLaravel, PHP: siPhp, HTML: siHtml5,
  CSS: siCss, JavaScript: siJavascript, 'Tailwind CSS': siTailwindcss, Figma: siFigma, 'Hugging Face': siHuggingface,
  'React Router': siReactrouter, 'Lucide React': siLucide, Java: siOpenjdk, 'Git & GitHub': siGit, JWT: siJsonwebtokens,
}

const groups = {
  frontend: ['React', 'Vite', 'HTML', 'CSS', 'JavaScript', 'Tailwind CSS', 'React Router', 'LocalStorage', 'Lucide React', 'Recharts', 'Blade', 'Git & GitHub'],
  backend: ['Spring Boot 3', 'REST API', 'JWT', 'Flask', 'FastAPI', 'Laravel', 'PHP', 'Java', 'Python', 'pytest'],
  language: ['Java', 'Python', 'JavaScript', 'PHP', 'HTML', 'CSS'],
  database: ['MySQL', 'LocalStorage'],
  ai: ['PyTorch', 'Scikit-learn', 'XGBoost', 'LightGBM', 'MLP', 'Hugging Face'],
  design: ['Figma', 'UI/UX', 'Landing Page', 'Dashboard', 'Design System'],
}
export const groupIds = Object.keys(groups)

// Level 1–5 dari data lama, dipetakan ke nama teknologi.
const levels = new Map([...frontend, backendLevel].flatMap((s) => (s.match.length ? s.match : [s.name]).map((m) => [canonical(m), s.level])))

const counts = techCounts()
export const stack = [...counts, { name: 'Git & GitHub', count: 0 }].map(({ name, count }) => ({
  name,
  count,
  ratio: count / counts[0].count,
  level: levels.get(name),
  icon: icons[name],
  projects: projectsUsing([name]).map((p) => p.title),
  groups: groupIds.filter((g) => groups[g].includes(name)),
}))
