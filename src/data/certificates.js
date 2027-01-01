const cert = (id, name, issuer, year) => ({ id, name, issuer, year, src: `/images/certificates/${id}.webp` })

export default [
  cert('belajar-dasar-ai', 'Belajar Dasar AI', 'Dicoding', 2025),
  cert('infographic-design', 'Infographic Design', 'Invention', 2024),
  cert('ai-pentest', 'AI Assistant Tools for Pentest', 'Merdeka Cyber', 2026),
  cert('logic-2026', 'Panitia Pelaksana LOGIC 2026', 'Student Innovation Center', 2026),
  cert('incident-response', '18-Hour Incident Response', 'Merdeka Siber', 2026),
]
