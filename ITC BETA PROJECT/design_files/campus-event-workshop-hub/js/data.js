// Reads data/*.json on a server; uses SEED when opened as a local file.
const SEED_VERSION = '2026-12-26-v3';

const SEED = {
  events: [
    {
      id: 'EV-101',
      title: 'Spatial UI & Dark Glass Summit',
      type: 'kn',
      date: '2026-12-28',
      time: '18:00',
      venue: 'Amphitheater A',
      speaker: 'Dr. Nadia Mansouri',
      seats: 14,
      image: 'img-hero'
    },
    {
      id: 'EV-204',
      title: 'React & Vite Architecture Lab',
      type: 'ws',
      date: '2026-12-29',
      time: '14:00',
      venue: 'Lab 204',
      speaker: 'Yacine K.',
      seats: 18,
      image: 'img-1'
    },
    {
      id: 'EV-205',
      title: 'Spatial Glass Exhibition',
      type: 'td',
      date: '2026-12-30',
      time: '10:00',
      venue: 'Gallery Hall',
      speaker: 'Lina Benali',
      seats: 9,
      image: 'img-2'
    },
    {
      id: 'EV-206',
      title: 'Midnight Hardware & AI Sprint',
      type: 'hk',
      date: '2026-12-30',
      time: '20:00',
      venue: 'Innovation Hub',
      speaker: 'Samir Haddad',
      seats: 4,
      image: 'img-3'
    },
    {
      id: 'EV-207',
      title: '3D Ticket Shaders & Three.js Stage',
      type: 'kn',
      date: '2027-01-02',
      time: '17:30',
      venue: 'Studio B',
      speaker: 'Karim T.',
      seats: 0,
      image: 'img-4'
    },
    {
      id: 'EV-099',
      title: 'Linux CLI Kickoff',
      type: 'ws',
      date: '2026-11-10',
      time: '10:00',
      venue: 'Lab 204',
      speaker: 'Karim M.',
      seats: 0,
      image: 'img-1'
    }
  ],
  venues: [
    { name: 'Amphitheater A', capacity: 120 },
    { name: 'Lab 204', capacity: 30 },
    { name: 'Gallery Hall', capacity: 60 },
    { name: 'Innovation Hub', capacity: 75 },
    { name: 'Studio B', capacity: 40 },
    { name: 'Design Lab B2', capacity: 40 }
  ],
  users: [
    { name: 'Lina B.', email: 'lina@campus.edu', password: 'demo123', role: 'student' },
    { name: 'Admin', email: 'admin@campus.edu', password: 'demo123', role: 'admin' }
  ],
  tickets: [
    { code: 'ITC-204-8821', event: 'EV-204', email: 'lina@campus.edu', status: 'valid' },
    { code: 'ITC-099-1104', event: 'EV-099', email: 'lina@campus.edu', status: 'used' }
  ]
};

const ROOT = document.body.dataset.root || '';
const STORAGE_KEY = 'hub';
const VERSION_KEY = 'hub_version';

// Returns the stored database, or null if it is missing, outdated or broken.
function readStored() {
  try {
    if (localStorage.getItem(VERSION_KEY) !== SEED_VERSION) return null;
    const db = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const ok = db && Object.keys(SEED).every(k =>
      Array.isArray(db[k]) && db[k].every(x => x && typeof x === 'object'));
    return ok ? db : null;
  } catch {
    return null;
  }
}

function clean(db) {
  db.saved = db.saved || {};
  db.events.forEach(e => { e.seats = Math.max(0, Math.floor(Number(e.seats)) || 0); });
  return db;
}

const Data = {
  db: null,
  async load() {
    if (this.refresh()) return;
    const db = {};
    for (const k of Object.keys(SEED)) {
      try {
        const res = await fetch(`${ROOT}data/${k}.json`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        db[k] = await res.json();
      } catch {
        db[k] = JSON.parse(JSON.stringify(SEED[k]));
      }
    }
    this.db = clean(db);
    this.save();
  },
  // Picks up changes made by another tab or before going "back".
  refresh() {
    const db = readStored();
    if (db) this.db = clean(db);
    return Boolean(db);
  },
  save() {
    localStorage.setItem(VERSION_KEY, SEED_VERSION);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
  },
  reset() {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(VERSION_KEY);
  }
};
