// Demo only: real authentication must be checked by a server.
const Auth = {
  user() {
    const users = Data.db?.users;
    const me = localStorage.getItem('me');
    if (!Array.isArray(users) || !me) return null;
    return users.find(u => u.email.toLowerCase() === me.toLowerCase()) || null;
  },
  login(email, password) {
    const users = Data.db?.users || [];
    const norm = String(email || '').trim().toLowerCase();
    const u = users.find(x => x.email.toLowerCase() === norm && x.password === password);
    if (!u) return null;
    localStorage.setItem('me', u.email);
    return u;
  },
  register(email, password) {
    const norm = String(email || '').trim().toLowerCase();
    if (!Data.db || !norm || !password) return null;
    Data.db.users = Data.db.users || [];
    if (Data.db.users.some(u => u.email.toLowerCase() === norm)) return null;
    const user = { name: norm.split('@')[0], email: norm, password, role: 'student' };
    Data.db.users.push(user);
    Data.db.saved = Data.db.saved || {};
    Data.db.saved[norm] = Data.db.saved[norm] || [];
    Data.save();
    return this.login(norm, password);
  },
  logout() {
    localStorage.removeItem('me');
    location.href = ROOT + 'index.html';
  }
};
