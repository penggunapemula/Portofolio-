const cert = (id, name, issuer, year, date, role, event = null) => ({
  id, name, issuer, year, date, role, event, src: `/images/certificates/${id}.webp`,
})
const participant = { id: 'Peserta', en: 'Participant' }

export default [
  cert('belajar-dasar-ai', 'Belajar Dasar AI', 'Dicoding Indonesia', 2025,
    { id: '3 Desember 2025', en: '3 December 2025' }, { id: 'Lulus kelas', en: 'Course passed' }),
  cert('infographic-design', 'Infographic Design', 'HMIF Universitas Udayana', 2024,
    { id: '3 November 2024', en: '3 November 2024' }, participant, 'Informatics Festival and Competition 2024'),
  cert('ai-pentest', 'How to Build Your AI Assistant Tools for Pentest', 'Merdeka Siber', 2026,
    { id: '12 April 2026', en: '12 April 2026' }, participant),
  cert('logik-2026', 'Learn and Boost Gelatik (LOGIK) 2026', 'Student Innovation Centre, Informatika FMIPA Universitas Udayana', 2026,
    { id: '7 Maret – 22 Mei 2026', en: '7 March – 22 May 2026' }, participant, 'Learn and Boost Gelatik (LOGIK)'),
  cert('incident-response', '18-Hour Incident Response', 'Merdeka Siber', 2026,
    { id: '13 Desember 2026', en: '13 December 2026' }, participant),
]
