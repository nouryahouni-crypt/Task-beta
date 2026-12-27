function renderNav() {
  const nav = document.querySelector('nav');
  if (!nav) return;

  const root = typeof ROOT === 'string' ? ROOT : (document.body?.dataset?.root || '');
  const u = typeof Auth !== 'undefined' && typeof Auth.user === 'function' ? Auth.user() : null;
  const page = document.body?.dataset?.page || '';

  const links = [
    ['home', 'Discover', 'index.html'],
    ['events', 'Events Calendar', 'pages/events.html'],
    ['tickets', 'My Tickets', 'pages/tickets.html'],
    ['saved', 'Saved', 'pages/saved.html']
  ];

  if (u?.role === 'admin') {
    links.push(
      ['create', 'Create Event', 'pages/create-event.html'],
      ['checkin', 'Check-in', 'pages/check-in.html']
    );
  }

  nav.innerHTML =
    '<div class="f">' +
    links
      .map(([id, name, url]) => `<a class="b ${id === page ? 'red' : ''}" href="${root}${url}">${name}</a>`)
      .join('') +
    '</div>' +
    (u
      ? '<div class="f">' +
        (u.role === 'admin' ? '<button type="button" class="b" data-act="reset">Reset Demo Data (QA)</button>' : '') +
        '<button type="button" class="b" data-act="logout">Log out</button></div>'
      : `<a class="b red" href="${root}pages/login.html">Sign in</a>`);
}