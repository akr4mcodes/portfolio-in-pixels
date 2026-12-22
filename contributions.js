/**
 * GitHub contribution table for one year.
 * Numbers come from https://github.com/akr4mcodes (public contributions).
 * To update: change `updated` and add the new days to `days`.
 */
(() => {
  const YEAR = 2026;
  const updated = '12-22';
  const steps = [1, 6, 14, 18]; // smallest count for each colour, same as GitHub's
  const days = { // month-day: contributions
    '08-08': 1, '08-13': 1, '08-14': 1, '08-19': 1, '08-22': 1, '08-25': 2,
    '09-04': 6, '09-06': 1, '09-08': 2, '09-13': 14, '09-14': 1, '09-20': 3, '09-23': 3, '09-24': 6,
    '09-25': 2, '09-26': 6, '09-27': 2, '09-28': 1, '09-29': 1,
    '10-01': 1, '10-07': 1, '10-16': 1, '10-20': 2, '10-21': 2, '10-22': 3, '10-24': 4, '10-28': 1,
    '10-31': 3,
    '11-02': 1, '11-04': 2, '11-06': 2, '11-09': 2, '11-18': 1, '11-19': 1, '11-24': 1, '11-28': 2,
    '11-29': 1,
    '12-01': 2, '12-02': 2, '12-03': 1, '12-04': 1, '12-06': 4, '12-07': 8, '12-08': 1, '12-11': 2,
    '12-12': 1, '12-13': 4, '12-14': 16, '12-15': 22, '12-16': 18, '12-17': 21, '12-18': 16, '12-19': 2,
    '12-21': 23, '12-22': 5
  };

  const table = document.getElementById('contribTable');
  const readout = document.getElementById('contribReadout');
  const DAY = 86400000;
  const start = Date.UTC(YEAR, 0, 1);
  const total = (Date.UTC(YEAR + 1, 0, 1) - start) / DAY;
  const offset = new Date(start).getUTCDay(); // weeks start on Sunday
  const weeks = Math.ceil((total + offset) / 7);
  const format = (date, options) => date.toLocaleDateString('en-GB', { timeZone: 'UTC', ...options });
  const make = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  // Month names sit above the week that holds their first day
  const months = make('tr');
  months.append(make('td'));
  const starts = Array.from({ length: 12 }, (_, m) => Math.floor(((Date.UTC(YEAR, m, 1) - start) / DAY + offset) / 7));
  starts.forEach((week, m) => {
    months.append(make('th', {
      scope: 'colgroup',
      colSpan: (starts[m + 1] ?? weeks) - week,
      textContent: format(new Date(Date.UTC(YEAR, m, 1)), { month: 'short' }).slice(0, 3)
    }));
  });
  const head = make('thead');
  head.append(months);

  const body = make('tbody');
  const rows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((name, i) => {
    const row = make('tr');
    const label = make('th', { scope: 'row', textContent: name });
    if (i % 2 === 0) label.className = 'quiet'; // every other label, as there is little room
    row.append(label);
    body.append(row);
    return row;
  });

  let sum = 0;
  let active = 0;
  let streak = 0;
  let longest = 0;
  let best = { count: 0, date: null };

  for (let slot = 0; slot < weeks * 7; slot++) {
    const n = slot - offset;
    const cell = make('td');
    if (n >= 0 && n < total) {
      const date = new Date(start + n * DAY);
      const key = date.toISOString().slice(5, 10);
      const count = days[key] || 0;
      const text = format(date, { weekday: 'long', day: 'numeric', month: 'long' });
      const box = make('i');
      if (key > updated) {
        box.className = 'later';
        cell.dataset.text = `${text}: still to come`;
      } else {
        box.className = `level-${steps.filter((s) => count >= s).length}`;
        cell.dataset.text = `${text}: ${count || 'no'} contribution${count === 1 ? '' : 's'}`;
        sum += count;
        streak = count ? streak + 1 : 0;
        if (count) active++;
        longest = Math.max(longest, streak);
        if (count > best.count) best = { count, date };
      }
      box.style.setProperty('--w', Math.floor(slot / 7));
      box.append(make('span', { className: 'sr-only', textContent: cell.dataset.text }));
      cell.append(box);
    }
    rows[slot % 7].append(cell);
  }
  table.append(head, body);

  const stats = document.getElementById('contribStats');
  [
    [sum, 'contributions'],
    [active, 'active days'],
    [longest, 'days in a row, longest streak'],
    [best.count, `on the best day, ${format(best.date, { day: 'numeric', month: 'long' })}`]
  ].forEach(([value, label]) => {
    const item = make('li');
    item.append(make('strong', { textContent: value }), ` ${label}`);
    stats.append(item);
  });

  // Point at a day, or tap it, to read it out
  const rest = `Updated ${format(new Date(`${YEAR}-${updated}T00:00:00Z`), { day: 'numeric', month: 'long', year: 'numeric' })}`;
  readout.textContent = rest;
  const read = (e) => { readout.textContent = e.target.closest('td')?.dataset.text || rest; };
  table.addEventListener('pointerover', read);
  table.addEventListener('click', read);
  table.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') readout.textContent = rest; });

  // Phones scroll sideways: begin at the most recent weeks
  const scroller = table.parentElement;
  scroller.scrollLeft = scroller.scrollWidth;

  // Fill in week by week when the table comes into view
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    table.classList.add('waiting');
    new IntersectionObserver((entries, observer) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      table.classList.remove('waiting');
      observer.disconnect();
    }, { threshold: 0.25 }).observe(table);
  }
})();
