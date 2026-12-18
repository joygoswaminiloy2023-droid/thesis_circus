// Concept search: typing "iot" or "ai/ml" also finds work that never uses those exact words,
// by matching related terms in the title, tags and description.
const CONCEPTS = [
  { id: 'iot', label: 'IoT',
    triggers: ['iot', 'internet of things', 'smart home', 'embedded', 'embedded system', 'embedded systems', 'arduino', 'esp32', 'esp8266', 'raspberry pi', 'sensor', 'sensors', 'microcontroller'],
    terms: ['iot', 'internet of things', 'sensor', 'arduino', 'esp32', 'esp8266', 'nodemcu', 'raspberry pi', 'embedded', 'microcontroller', 'smart home', 'smart agriculture', 'smart city', 'mqtt', 'rfid', 'wearable', 'home automation', 'real time monitoring', 'gsm', 'gps tracking'] },
  { id: 'ai-ml', label: 'AI / ML',
    triggers: ['ai', 'ml', 'artificial intelligence', 'machine learning', 'deep learning', 'neural network', 'neural networks', 'nlp', 'natural language processing', 'computer vision', 'llm', 'chatbot'],
    terms: ['ai', 'ml', 'artificial intelligence', 'machine learning', 'deep learning', 'neural network', 'cnn', 'rnn', 'lstm', 'transformer', 'nlp', 'natural language processing', 'computer vision', 'image processing', 'object detection', 'image classification', 'face recognition', 'speech recognition', 'tensorflow', 'pytorch', 'keras', 'scikit learn', 'yolo', 'llm', 'gpt', 'chatbot', 'prediction', 'classification', 'recommendation system', 'sentiment analysis', 'supervised', 'reinforcement learning', 'tts', 'text to speech', 'bangla ocr', 'ocr'] },
  { id: 'web', label: 'Web Apps',
    triggers: ['web', 'website', 'websites', 'web app', 'web apps', 'web application', 'web applications', 'web development', 'web based', 'full stack', 'fullstack', 'mern', 'frontend', 'backend', 'portal'],
    terms: ['web', 'website', 'web application', 'web app', 'web based', 'web portal', 'full stack', 'fullstack', 'mern', 'mean stack', 'react', 'next js', 'nextjs', 'node js', 'nodejs', 'express', 'mongodb', 'frontend', 'backend', 'rest api', 'html', 'css', 'javascript', 'typescript', 'django', 'laravel', 'php', 'tailwind', 'responsive', 'dashboard', 'management system'] },
  { id: 'mobile', label: 'Mobile Apps',
    triggers: ['mobile', 'mobile app', 'mobile apps', 'android', 'ios', 'flutter', 'react native', 'kotlin', 'app development'],
    terms: ['mobile', 'mobile app', 'android', 'ios', 'flutter', 'react native', 'kotlin', 'swift', 'dart', 'firebase', 'play store', 'cross platform'] },
  { id: 'security', label: 'Cybersecurity',
    triggers: ['security', 'cyber security', 'cybersecurity', 'encryption', 'cryptography', 'ethical hacking', 'penetration testing', 'malware', 'phishing', 'vulnerability'],
    terms: ['security', 'cyber security', 'cybersecurity', 'encryption', 'decryption', 'cryptography', 'authentication', 'penetration testing', 'ethical hacking', 'malware', 'phishing', 'vulnerability', 'intrusion detection', 'firewall', 'privacy', 'biometric', 'steganography'] },
  { id: 'blockchain', label: 'Blockchain',
    triggers: ['blockchain', 'crypto', 'cryptocurrency', 'smart contract', 'smart contracts', 'web3', 'ethereum', 'nft'],
    terms: ['blockchain', 'ledger', 'smart contract', 'ethereum', 'solidity', 'web3', 'nft', 'cryptocurrency', 'decentralized', 'dapp', 'bitcoin'] },
  { id: 'data', label: 'Data & Analytics',
    triggers: ['data science', 'data analysis', 'data analytics', 'analytics', 'big data', 'data mining', 'data visualization', 'business intelligence', 'power bi'],
    terms: ['data science', 'data analysis', 'data analytics', 'analytics', 'big data', 'data mining', 'visualization', 'power bi', 'tableau', 'pandas', 'statistics', 'forecasting', 'time series', 'dataset', 'hadoop', 'spark'] },
  { id: 'cloud', label: 'Cloud & DevOps',
    triggers: ['cloud', 'devops', 'docker', 'kubernetes', 'aws', 'serverless', 'microservices'],
    terms: ['cloud', 'devops', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'serverless', 'microservices', 'ci cd', 'virtualization', 'deployment', 'load balancing'] },
  { id: 'robotics', label: 'Robotics',
    triggers: ['robot', 'robots', 'robotics', 'automation', 'drone', 'drones', 'line follower', 'autonomous'],
    terms: ['robot', 'robotics', 'automation', 'drone', 'uav', 'line follower', 'autonomous', 'servo', 'actuator', 'pid control', 'mechatronics', 'obstacle avoidance'] },
  { id: 'game-xr', label: 'Games & AR/VR',
    triggers: ['game', 'games', 'gaming', 'unity', 'unreal', 'ar', 'vr', 'xr', 'augmented reality', 'virtual reality', 'metaverse'],
    terms: ['game', 'gaming', 'unity', 'unreal', 'augmented reality', 'virtual reality', 'ar', 'vr', 'xr', '3d', 'metaverse', 'simulation', 'gamification'] },
  { id: 'network', label: 'Networking',
    triggers: ['network', 'networking', '5g', 'wireless', 'routing', 'sdn'],
    terms: ['network', 'networking', '5g', 'wireless', 'wifi', 'lora', 'bluetooth', 'routing', 'protocol', 'sdn', 'lan', 'wan', 'bandwidth', 'latency', 'antenna'] },
  { id: 'ecommerce', label: 'E-commerce',
    triggers: ['ecommerce', 'e commerce', 'online shop', 'online store', 'marketplace', 'shopping', 'payment'],
    terms: ['ecommerce', 'e commerce', 'online shop', 'online store', 'marketplace', 'shopping', 'cart', 'payment', 'checkout', 'stripe', 'bkash', 'order management', 'inventory'] },
  { id: 'health', label: 'Healthcare',
    triggers: ['health', 'healthcare', 'medical', 'hospital', 'telemedicine', 'disease', 'diagnosis', 'patient'],
    terms: ['health', 'healthcare', 'medical', 'hospital', 'telemedicine', 'disease', 'diagnosis', 'patient', 'doctor', 'appointment', 'diabetes', 'cancer', 'covid', 'ecg', 'blood pressure'] },
  { id: 'edtech', label: 'EdTech',
    triggers: ['education', 'e learning', 'elearning', 'learning management', 'lms', 'student management', 'school', 'quiz'],
    terms: ['education', 'e learning', 'elearning', 'learning management', 'lms', 'student', 'teacher', 'classroom', 'attendance', 'quiz', 'exam', 'course', 'tutoring', 'result management'] },
  { id: 'energy', label: 'Energy & Power',
    triggers: ['energy', 'power', 'solar', 'renewable', 'smart grid', 'battery', 'electric vehicle', 'ev', 'inverter', 'power system'],
    terms: ['energy', 'power', 'solar', 'photovoltaic', 'renewable', 'smart grid', 'battery', 'electric vehicle', 'inverter', 'power system', 'transformer', 'wind', 'load shedding', 'power factor', 'generation', 'transmission'] },
  { id: 'civil', label: 'Civil & Construction',
    triggers: ['civil', 'structure', 'structural', 'bridge', 'concrete', 'construction', 'road', 'geotechnical', 'soil', 'building', 'earthquake', 'drainage'],
    terms: ['civil', 'structure', 'structural', 'bridge', 'concrete', 'construction', 'road', 'pavement', 'geotechnical', 'soil', 'foundation', 'building', 'earthquake', 'seismic', 'drainage', 'water supply', 'sewage', 'flood', 'cement', 'steel', 'surveying', 'highway', 'traffic'] },
  { id: 'textile', label: 'Textile',
    triggers: ['textile', 'fabric', 'yarn', 'garment', 'garments', 'dyeing', 'spinning', 'weaving', 'knitting', 'apparel', 'fashion'],
    terms: ['textile', 'fabric', 'yarn', 'garment', 'dyeing', 'spinning', 'weaving', 'knitting', 'apparel', 'fashion', 'cotton', 'denim', 'finishing', 'printing', 'fiber', 'fibre', 'jute', 'rmg', 'sustainable fashion'] },
  { id: 'pharmacy', label: 'Pharmacy',
    triggers: ['pharmacy', 'pharmaceutical', 'pharmaceuticals', 'drug', 'drugs', 'medicine', 'formulation', 'herbal', 'clinical', 'antibiotic'],
    terms: ['pharmacy', 'pharmaceutical', 'drug', 'medicine', 'formulation', 'herbal', 'clinical', 'antibiotic', 'dosage', 'tablet', 'antimicrobial', 'phytochemical', 'bioavailability', 'pharmacology'] },
  { id: 'business', label: 'Business',
    triggers: ['business', 'marketing', 'finance', 'management', 'hrm', 'entrepreneurship', 'startup', 'banking', 'supply chain', 'accounting'],
    terms: ['business', 'marketing', 'finance', 'management', 'hrm', 'human resource', 'entrepreneurship', 'startup', 'banking', 'supply chain', 'accounting', 'consumer behavior', 'consumer behaviour', 'customer satisfaction', 'brand', 'investment', 'sme', 'strategy'] },
  { id: 'law', label: 'Law',
    triggers: ['law', 'legal', 'rights', 'justice', 'court', 'legislation', 'constitution'],
    terms: ['law', 'legal', 'rights', 'justice', 'court', 'legislation', 'constitution', 'human rights', 'cyber law', 'contract', 'jurisdiction', 'tort', 'criminal', 'property law', 'labour law'] },
  { id: 'environment', label: 'Environment & Public Health',
    triggers: ['environment', 'climate', 'pollution', 'sustainability', 'waste', 'recycling', 'public health', 'sanitation'],
    terms: ['environment', 'climate', 'pollution', 'sustainability', 'waste', 'recycling', 'public health', 'sanitation', 'air quality', 'water quality', 'nutrition', 'epidemiology', 'vaccination', 'hygiene', 'arsenic'] },
];

const GENERIC = new Set(['the', 'and', 'for', 'with', 'using', 'based', 'system', 'systems', 'project', 'projects', 'thesis', 'application', 'applications', 'design', 'development', 'study', 'analysis', 'of', 'in', 'on', 'to', 'a', 'an', 'by', 'from', 'about', 'new']);

const escapeRx = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const normalize = (s) => ` ${String(s).toLowerCase().replace(/[^a-z0-9+#\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;

// whole-word match that also tolerates a plural "s" / "es" on longer words
const termSource = (t) => {
  const body = escapeRx(t).replace(/\s+/g, '[\\s\\-_/]+');
  const plural = t.length > 3 && /[a-z]$/.test(t) ? '(?:s|es)?' : '';
  return `(?<![a-z0-9])${body}${plural}(?![a-z0-9])`;
};

function buildSearch(q) {
  const raw = String(q || '').trim();
  const norm = normalize(raw);
  const matched = CONCEPTS.filter((c) => c.triggers.some((t) => norm.includes(` ${t} `)));

  const direct = new Set();
  for (const tok of norm.trim().split(' ')) {
    if (tok.length >= 2 && !GENERIC.has(tok) && !(tok.length < 3 && !/^(ai|ml|ar|vr|xr|ev|ui|ux|pc|os|db)$/.test(tok))) direct.add(tok);
  }
  const related = new Set();
  for (const c of matched) for (const t of c.terms) if (!direct.has(t)) related.add(t);

  const directTerms = [...direct];
  const relatedTerms = [...related];
  const allTerms = [...directTerms, ...relatedTerms];

  const phraseRx = new RegExp(escapeRx(raw), 'i');
  const termsRx = allTerms.length ? new RegExp(allTerms.map(termSource).join('|'), 'i') : null;

  const fields = ['title', 'description', 'authorName', 'tags', 'supervisor', 'authorDept'];
  const or = fields.map((f) => ({ [f]: phraseRx }));
  if (termsRx) for (const f of ['title', 'description', 'tags', 'supervisor', 'authorDept']) or.push({ [f]: termsRx });

  const rxCache = new Map();
  const rx = (t) => rxCache.get(t) || (rxCache.set(t, new RegExp(termSource(t), 'gi')), rxCache.get(t));
  const count = (text, t) => { const r = rx(t); r.lastIndex = 0; return (String(text || '').match(r) || []).length; };

  // How well does one project match? Titles and tags count most, concept terms count a bit less.
  function relevance(p) {
    const tags = (p.tags || []).join(' ');
    let s = 0;
    if (phraseRx.test(p.title || '')) s += 30;
    if (phraseRx.test(tags)) s += 20;
    if (phraseRx.test(p.description || '')) s += 10;
    const add = (list, w) => {
      for (const t of list) {
        if (count(p.title, t)) s += 6 * w;
        if (count(tags, t)) s += 5 * w;
        s += Math.min(3, count(p.description, t)) * 2 * w;
        if (count(p.supervisor, t) || count(p.authorDept, t)) s += 3 * w;
      }
    };
    add(directTerms, 1);
    add(relatedTerms, 0.5);
    return s;
  }

  return { or, matched: matched.map((c) => c.label), related: relatedTerms.slice(0, 10), relevance };
}

module.exports = { buildSearch, CONCEPTS };
