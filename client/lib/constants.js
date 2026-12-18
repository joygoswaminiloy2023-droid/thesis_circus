export const DEPTS = ['CSE', 'EEE', 'Civil Engineering', 'Textile Engineering', 'BBA', 'English', 'Law', 'Pharmacy', 'Public Health', 'Other'];
export const REACTIONS = ['❤️', '👍', '🔥', '😂', '👏', '🙏', '😢'];
export const PASSWORD_RULES = [
  { id: 'len', label: 'At least 7 characters', test: (p) => p.length >= 7 },
  { id: 'up', label: 'An uppercase letter', test: (p) => /[A-Z]/.test(p) },
  { id: 'low', label: 'A lowercase letter', test: (p) => /[a-z]/.test(p) },
  { id: 'num', label: 'A number', test: (p) => /\d/.test(p) },
  { id: 'sp', label: 'A special character', test: (p) => /[^A-Za-z0-9]/.test(p) },
];
export const CHART_COLORS = ['#DE3220', '#3D5AFE', '#FFC72C', '#1FB79A', '#B05CFF', '#FF8A3D', '#2D2A26', '#8A8FA8'];

// Quick concept searches. The server expands each one into related words (see server/utils/concepts.js).
export const CONCEPT_CHIPS = [
  { label: 'IoT', q: 'IoT' },
  { label: 'AI / ML', q: 'AI/ML' },
  { label: 'Web app', q: 'Web application' },
  { label: 'Mobile app', q: 'Mobile app' },
  { label: 'Cybersecurity', q: 'Cybersecurity' },
  { label: 'Data science', q: 'Data science' },
  { label: 'Robotics', q: 'Robotics' },
  { label: 'Blockchain', q: 'Blockchain' },
];
