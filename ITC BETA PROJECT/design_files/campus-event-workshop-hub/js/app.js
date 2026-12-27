// Merged: Team A (discovery, calendar, details, saved) + Team B (tickets, check-in, create, reset)
const $ = (selector) => document.querySelector(selector);
const page = document.body.dataset.page;

const escapeHTML = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

const events = () => Array.isArray(Data.db?.events) ? Data.db.events : [];
const tickets = () => Array.isArray(Data.db?.tickets) ? Data.db.tickets : [];
const findEvent = (id) => events().find((event) => String(event.id) === String(id));
const currentUser = () => Auth.user();

const myTickets = () => {
  const user = currentUser();
  return user ? tickets().filter((ticket) =>
    ticket.email === user.email && ticket.status !== "cancelled"
  ) : [];
};

const savedIds = () => {
  const user = currentUser();
  if (!user) return [];
  Data.db.saved = Data.db.saved || {};
  Data.db.saved[user.email] = Data.db.saved[user.email] || [];
  return Data.db.saved[user.email];
};

const started = (e) => new Date(`${e.date}T${e.time}`) <= new Date();
const nameOf = (email) => Data.db.users.find((u) => u.email === email)?.name || email;
const when = (iso) => (iso ? new Date(iso).toLocaleString() : "");
let doorResult = null;

const categories = {
  ws: "Workshop",
  kn: "Keynote",
  hk: "Hackathon",
  td: "3D & Design"
};

const eventDate = (event) => new Date(`${event.date}T${event.time || "23:59"}:00`);
const isPast = (event) => eventDate(event).getTime() < Date.now();

const prettyDate = (event) => {
  const date = new Date(`${event.date}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? escapeHTML(event.date)
    : date.toLocaleDateString("en", { day: "numeric", month: "short", year: "numeric" });
};

const heading = (title, content) =>
  `<h1 style="margin:28px 0 18px">${escapeHTML(title)}</h1>${content}`;

const actionButton = (action, id, label, primary = false, disabled = false) =>
  `<button type="button" class="b ${primary ? "red" : ""}"
    data-act="${action}" data-id="${escapeHTML(id)}"
    ${disabled ? "disabled" : ""}>${label}</button>`;

function eventCard(event) {
  const saved = savedIds().includes(event.id);
  const searchable = [
    event.title, event.speaker, event.venue, categories[event.type]
  ].join(" ").toLowerCase();

  return `
    <article class="box card" data-event-card
      data-category="${escapeHTML(event.type)}"
      data-text="${escapeHTML(searchable)}">
      <div class="pic ${escapeHTML(event.image || "img-1")}"
        role="img" aria-label="${escapeHTML(event.title)} poster"></div>
      <div>
        <span class="badge">${escapeHTML(categories[event.type] || "Event")}</span>
        <h3>${escapeHTML(event.title)}</h3>
        <small>${prettyDate(event)} · ${escapeHTML(event.time || "")}</small>
        <small>${escapeHTML(event.venue || "Venue TBA")} · ${escapeHTML(event.speaker || "Speaker TBA")}</small>
        <small>${Number(event.seats) > 0 ? `${Number(event.seats)} seats left` : "Sold out"}</small>
        <div class="f" style="margin-top:14px">
          ${actionButton("save", event.id, saved ? "♥ Saved" : "♡ Save")}
          <a class="b red" href="${ROOT}pages/event.html?id=${encodeURIComponent(event.id)}">Details</a>
        </div>
      </div>
    </article>`;
}

function emptyState(message, link = "") {
  return `<div class="box" style="margin:18px 0">
    <p>${escapeHTML(message)}</p>${link}
  </div>`;
}

function eventGrid(list) {
  return `<div class="g g3" id="event-grid">
    ${list.map(eventCard).join("")}
  </div>`;
}

// HOME: update the featured event, stats, event cards, search and pass from Data.db.
function renderHome() {
  const allEvents = events();
  const upcoming = allEvents
    .filter((event) => !isPast(event))
    .sort((a, b) => eventDate(a) - eventDate(b));
  const featured = upcoming[0];

  const feature = $(".feature");
  if (feature && featured) {
    feature.classList.remove("img-hero", "img-1", "img-2", "img-3", "img-4");
    feature.classList.add(featured.image || "img-1");

    const tag = feature.querySelector(".tag");
    if (tag) tag.textContent = `🕒 ${prettyDate(featured)} · ${featured.time || ""}`;

    const title = feature.querySelector("h3");
    if (title) title.textContent = featured.title;

    const details = feature.querySelector("small");
    if (details) details.textContent =
      `${featured.venue || "Venue TBA"} · ${featured.speaker || "Speaker TBA"}`;

    const seats = feature.querySelector(".tag.green");
    if (seats) {
      seats.textContent = Number(featured.seats) > 0
        ? `${featured.seats} SEATS LEFT` : "SOLD OUT";
      seats.classList.toggle("red", Number(featured.seats) <= 0);
    }

    const link = feature.querySelector(".info a");
    if (link) {
      link.href = `${ROOT}pages/event.html?id=${encodeURIComponent(featured.id)}`;
      link.textContent = Number(featured.seats) > 0 ? "View event →" : "View details →";
    }
  } else if (feature) {
    feature.innerHTML = `<div class="info glass"><h3>No upcoming events</h3>
      <p>Check the calendar again soon.</p></div>`;
  }

  const stats = document.querySelectorAll(".stats b");
  const endOfWeek = new Date();
  endOfWeek.setDate(endOfWeek.getDate() + 7);
  const thisWeek = upcoming.filter((event) => eventDate(event) <= endOfWeek);
  if (stats[0]) stats[0].textContent = String(thisWeek.length);
  if (stats[1]) stats[1].textContent = String((Data.db?.venues || []).length);

  const list = $("#list");
  if (list) {
    list.innerHTML = thisWeek.length
      ? thisWeek.map(eventCard).join("")
      : emptyState("No events this week. See the calendar for later dates.");
  }

  const user = currentUser();
  const ticket = user
    ? myTickets().find((item) => item.status === "valid")
    : null;
  const ticketEvent = ticket ? findEvent(ticket.event) : null;
  const pass = $(".ticket");
  if (pass) {
    const passTitle = pass.querySelector("h3");
    const passCode = pass.querySelectorAll(".row b")[0];
    const passVenue = pass.querySelectorAll(".row b")[1];
    const passStatus = pass.querySelector(".tag");
    if (passTitle) passTitle.textContent =
      ticketEvent?.title || (user ? "No active pass yet" : "Sign in to view your pass");
    if (passCode) passCode.textContent = ticket?.code || "—";
    if (passVenue) passVenue.textContent = ticketEvent?.venue || "—";
    if (passStatus) {
      passStatus.textContent = ticket ? "VALID" : "NO PASS";
      passStatus.classList.toggle("green", Boolean(ticket));
      passStatus.classList.toggle("amber", !ticket);
    }
  }
}

function renderEventsPage() {
  const controls = `
    <div class="box" style="margin:18px 0">
      <label class="l" for="calendar-search">Search by title, speaker or venue</label>
      <input id="calendar-search" type="search"
        placeholder="Search events..." data-calendar-search>
      <div class="f" style="margin-top:14px">
        <button class="b red" type="button" data-filter="all" aria-pressed="true">All</button>
        ${Object.entries(categories).map(([key, name]) =>
          `<button class="b" type="button" data-filter="${key}" aria-pressed="false">${name}</button>`
        ).join("")}
      </div>
    </div>
    <p id="event-results" class="m" aria-live="polite"></p>`;

  return heading("Events Calendar", controls + eventGrid(events()));
}

function renderEventDetails() {
  const id = new URLSearchParams(location.search).get("id");
  const event = id ? findEvent(id) : null;

  // Do not silently show the first event if the requested ID is missing.
  if (!event) {
    return heading("Event Not Found", emptyState(
      id ? "We could not find this event. It may have been removed."
         : "No event was selected. Choose an event from the calendar.",
      `<a class="b red" href="${ROOT}pages/events.html">Back to Events</a>`
    ));
  }

  const soldOut = Number(event.seats) <= 0;
  const past = isPast(event);
  const alreadyBooked = myTickets().some((ticket) =>
    ticket.event === event.id && ticket.status !== "cancelled"
  );
  const bookingLabel = past ? "Booking Closed"
    : soldOut ? "Sold Out"
    : alreadyBooked ? "Already Booked" : "Get Ticket";
  const bookingDisabled = past || soldOut || alreadyBooked;

  return heading(event.title, `
    <div class="g side">
      <div class="box">
        <div class="pic ${escapeHTML(event.image || "img-1")}"
          role="img" aria-label="${escapeHTML(event.title)} poster"
          style="height:320px;border-radius:12px"></div>
        <p style="margin-top:18px">${escapeHTML(event.description || "Join this campus event and learn with the community.")}</p>
      </div>
      <aside class="box">
        <span class="badge">${escapeHTML(categories[event.type] || "Event")}</span>
        <h2 style="margin:12px 0">${escapeHTML(event.title)}</h2>
        <p>${prettyDate(event)} · ${escapeHTML(event.time || "")}</p>
        <p>Venue: ${escapeHTML(event.venue || "Venue TBA")}</p>
        <p>Speaker: ${escapeHTML(event.speaker || "Speaker TBA")}</p>
        <p>${soldOut ? "Sold out" : `${Number(event.seats)} seats left`}</p>
        ${past ? '<p class="badge amber">Past event · booking closed</p>' : ""}
        ${actionButton("book", event.id, bookingLabel, true, bookingDisabled)}
        ${actionButton("save", event.id,
          savedIds().includes(event.id) ? "♥ Saved" : "♡ Save Event")}
        <p id="event-message" class="m" aria-live="polite" style="margin-top:12px"></p>
      </aside>
    </div>`);
}

function renderSavedPage() {
  const ids = savedIds();
  const list = events().filter((event) => ids.includes(event.id));
  return heading("Saved Events", list.length
    ? eventGrid(list)
    : emptyState("You have not saved any events yet.",
      `<a class="b red" href="${ROOT}pages/events.html">Discover events</a>`));
}

const views = {
  home: renderHome,
  events: renderEventsPage,
  event: renderEventDetails,
  saved: renderSavedPage,
  tickets() {
    const isUpcoming = t => t.status === 'valid' && findEvent(t.event) && !started(findEvent(t.event));
    const all = (Data.db.tickets || []).filter(t => t.email === currentUser().email);
    const box = t => {
      const ev = findEvent(t.event);
      const color = t.status === 'valid' ? 'ok' : t.status === 'used' ? 'amber' : 'no';
      return `<div class="box">
        <span class="t ${color}">${escapeHTML(t.status)}</span>
        <h3>${escapeHTML(ev ? ev.title : t.event)}</h3>
        <small>${ev ? escapeHTML(`${ev.date} · ${ev.time} · ${ev.venue}`) : ''}</small>
        <small>${escapeHTML(t.code)}</small>
        ${t.usedAt ? `<small>Checked in: ${escapeHTML(when(t.usedAt))}</small>` : ''}
        <div class="pic i-q" style="width:100px;height:100px"></div>
        ${isUpcoming(t) ? actionButton('cancel', t.code, 'Cancel') : ''}
      </div>`;
    };
    const section = (title, list) =>
      `<h2>${title}</h2><div class="g g2">${list.map(box).join('') || '<p>No tickets here.</p>'}</div>`;
    return heading('My Tickets',
      section('Upcoming', all.filter(isUpcoming)) +
      section('Past &amp; Cancelled', all.filter(t => !isUpcoming(t))));
  },
  create() {
    const field = (name, label, type) =>
      `<label class="l">${label}<input name="${name}" type="${type}" required></label>`;
    const venues = Data.db?.venues || [];
    return heading("Create Campus Event", `<form class="box">
      ${field("title", "Event Title", "text")}
      <label class="l">Category<select name="type">
        <option value="ws">Workshop</option><option value="kn">Keynote</option>
        <option value="hk">Hackathon</option><option value="td">3D &amp; Design</option>
      </select></label>
      ${field("date", "Date", "date")}${field("time", "Start Time", "time")}
      <label class="l">Venue<select name="venue">
        ${venues.map((venue) => `<option value="${escapeHTML(venue.name)}">${escapeHTML(venue.name)} (max ${venue.capacity})</option>`).join("")}
      </select></label>
      ${field("seats", "Seat Capacity", "number")}
      ${field("speaker", "Speaker Name", "text")}
      <button type="submit" class="b red">Publish Event</button>
    </form>`);
  },
  checkin() {
    const tickets = Data.db.tickets || [];
    const used = tickets.filter(t => t.status === 'used').length;
    const total = tickets.filter(t => t.status !== 'cancelled').length;
    const rows = tickets
      .map(t => {
        const title = findEvent(t.event)?.title || t.event;
        const name = nameOf(t.email);
        const text = `${name} ${t.email} ${t.code} ${title}`.toLowerCase();
        return `<tr data-text="${escapeHTML(text)}">
          <td>${escapeHTML(name)}</td>
          <td>${escapeHTML(title)}</td>
          <td>${escapeHTML(t.code)}</td>
          <td>${t.status === 'valid' ? actionButton('checkin', t.code, 'Check In', true) : escapeHTML(`${t.status} ${when(t.usedAt)}`)}</td>
        </tr>`;
      })
      .join('');
    return heading('Check-in', `<p><b>${used} / ${total}</b> checked in (all events)</p>
      <form id="door" class="box">
        <label class="l">Ticket code<input name="code" placeholder="ITC-..." autocomplete="off" required></label><br>
        <button type="submit" class="b red">Validate</button>
        <p role="status">${doorResult ? `<span class="t ${doorResult[0]}">${escapeHTML(doorResult[1])}</span>` : ''}</p>
      </form><br>
      <input type="search" placeholder="Search name, email or ticket code"><br><br>
      <div class="box scroll">
        <table>
          <tr><th>Attendee</th><th>Event</th><th>Code</th><th>Status</th></tr>
          ${rows}
        </table>
      </div>`);
  }
};

function checkIn(code) {
  const t = Data.db.tickets.find(x => x.code.toUpperCase() === code.trim().toUpperCase());
  if (!t) return ['no', 'Unknown code'];
  if (t.status === 'cancelled') return ['no', 'Rejected: ticket was cancelled'];
  if (t.status === 'used') return ['amber', `Already checked in ${when(t.usedAt)}`];
  if (t.status !== 'valid') return ['no', 'Rejected: invalid ticket'];
  t.status = 'used';
  t.usedAt = new Date().toISOString();
  Data.save();
  return ['ok', `Valid: ${nameOf(t.email)} checked in`];
}

function applyCalendarFilters() {
  const query = $("[data-calendar-search]")?.value.trim().toLowerCase() || "";
  const selected = document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter || "all";
  let count = 0;

  document.querySelectorAll("[data-event-card]").forEach((card) => {
    const categoryMatches = selected === "all" || card.dataset.category === selected;
    const searchMatches = (card.dataset.text || "").includes(query);
    const visible = categoryMatches && searchMatches;
    card.hidden = !visible;
    if (visible) count++;
  });

  const result = $("#event-results");
  if (result) result.textContent = count
    ? `${count} event${count === 1 ? "" : "s"} found`
    : "No events match. Try another search or category.";
}

function render() {
  if (typeof renderNav === "function") renderNav();

  const user = currentUser();
  const privatePages = ["tickets", "saved", "create", "checkin"];
  if (privatePages.includes(page) && !user) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.replace(`${ROOT}pages/login.html?next=${next}`);
    return;
  }

  if (["create", "checkin"].includes(page) && user.role !== "admin") {
    const app = $("#app");
    if (app) app.innerHTML = heading("Access Denied", "<p>Admin role required.</p>");
    return;
  }

  const query = $("input[type=search]")?.value || "";
  const filter = $('[data-filter][aria-pressed="true"]')?.dataset.filter;
  const content = views[page]?.();
  const app = $("#app");
  if (typeof content === "string" && app) app.innerHTML = content;
  if (filter) $(`[data-filter="${filter}"]`)?.click();
  const search = $("input[type=search]");
  if (search && query) {
    search.value = query;
    search.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (page === "events") applyCalendarFilters();
}

document.addEventListener("click", (event) => {
  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    document.querySelectorAll("[data-filter]").forEach((button) => {
      const active = button === filterButton;
      button.setAttribute("aria-pressed", String(active));
      button.classList.toggle("red", active);
    });
    applyCalendarFilters();
    return;
  }

  const button = event.target.closest("[data-act]");
  if (!button) return;
  const { act, id } = button.dataset;

  if (act === "logout") return Auth.logout();

  if (act === "reset") {
    if (!confirm("Delete all demo changes (tickets, events, saved, new accounts)?")) return;
    Data.reset();
    return location.reload();
  }
  Data.refresh();

  const user = currentUser();
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    location.href = `${ROOT}pages/login.html?next=${next}`;
    return;
  }

  if (act === "save") {
    Data.db.saved = Data.db.saved || {};
    const current = savedIds();
    Data.db.saved[user.email] = current.includes(id)
      ? current.filter((savedId) => savedId !== id)
      : [...current, id];
  }

  if (act === "book") {
    const eventToBook = findEvent(id);
    if (!eventToBook) return alert("This event could not be found.");
    if (isPast(eventToBook)) return alert("Booking is closed for past events.");
    if (Number(eventToBook.seats) <= 0) return alert("This event is sold out.");
    if (myTickets().some((ticket) => ticket.event === id)) {
      return alert("You have already booked this event.");
    }

    // Change seat count and create the ticket in the same operation.
    eventToBook.seats = Number(eventToBook.seats) - 1;
    Data.db.tickets = tickets();
    Data.db.tickets.push({
      code: `ITC-${id.replace("EV-", "")}-${Date.now().toString().slice(-6)}`,
      event: id,
      email: user.email,
      status: "valid"
    });
  }

  if (act === "cancel") {
    const ticket = tickets().find((item) => item.code === id);
    if (ticket && ticket.email === user.email && ticket.status === "valid" && confirm("Cancel this ticket?")) {
      const eventToFree = findEvent(ticket.event);
      if (eventToFree && started(eventToFree)) return;
      ticket.status = "cancelled";
      if (eventToFree) eventToFree.seats = Number(eventToFree.seats || 0) + 1;
    }
  }

  if (act === "checkin") {
    const ticket = tickets().find((item) => item.code === id);
    if (user.role === "admin" && ticket) doorResult = checkIn(ticket.code);
  }

  Data.save();
  render();
});

document.addEventListener("input", (event) => {
  if (event.target.matches("[data-calendar-search]")) {
    applyCalendarFilters();
    return;
  }

  if (event.target.type === "search") {
    const query = event.target.value.trim().toLowerCase();
    document.querySelectorAll("[data-text]").forEach((item) => {
      item.hidden = !(item.dataset.text || "").includes(query);
    });
  }
});

document.addEventListener('submit', e => {
  if (page !== 'create' && page !== 'checkin') return;
  e.preventDefault();
  Data.refresh();
  if (currentUser()?.role !== 'admin') return render();
  const v = Object.fromEntries(new FormData(e.target));
  Object.keys(v).forEach(k => { v[k] = v[k].trim(); });

  if (page === 'checkin') {
    doorResult = checkIn(v.code);
    return render();
  }

  if (['title', 'type', 'date', 'time', 'venue', 'speaker', 'seats'].some(k => !v[k])) {
    return alert('Fill in every field.');
  }
  const venue = Data.db.venues.find(x => x.name === v.venue);
  if (!venue) return alert('Choose a venue.');
  const seats = Number(v.seats);
  if (!Number.isInteger(seats) || seats < 1 || seats > venue.capacity) {
    return alert(`Seats must be a whole number from 1 to ${venue.capacity}.`);
  }
  if (started(v)) return alert('Choose a future date and time.');
  const last = Math.max(100, ...Data.db.events.map(x => Number(x.id.replace('EV-', '')) || 0));
  Data.db.events.push({ ...v, seats, id: `EV-${last + 1}`, image: 'img-2' });
  Data.save();
  location.href = ROOT + 'pages/events.html';
});

// Keep open pages up to date. The create form is left alone so typing is not lost.
function sync() {
  if (!Data.db || page === 'create') return;
  const q = $('input[type=search]')?.value || '';
  const filter = document.querySelector('[data-filter][aria-pressed="true"]')?.dataset.filter;
  Data.refresh();
  render();
  if (filter) document.querySelector(`[data-filter="${filter}"]`)?.click();
  const box = $('input[type=search]');
  if (box && q) {
    box.value = q;
    box.dispatchEvent(new Event('input', { bubbles: true }));
  }
}
window.addEventListener('storage', sync);
window.addEventListener('pageshow', e => { if (e.persisted) sync(); });

Data.load()
  .then(render)
  .catch((error) => {
    console.error("Unable to load Campus Event Hub data:", error);
    const app = $("#app");
    if (app) app.innerHTML = '<div class="box">Could not load data. Please refresh the page.</div>';
  });
