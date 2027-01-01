(() => {
  const container = document.getElementById('profiles');
  function element(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  }

  function portrait(person) {
    const frame = element('div', 'member-portrait');
    frame.setAttribute('aria-hidden', 'true');
    const initials = person.initials || person.name.split(' ').map(word => word[0]).join('');
    frame.append(element('span', '', initials));
    if (person.photo) {
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('load', () => frame.replaceChildren(image));
      image.src = person.photo;
    }
    return frame;
  }

  // Accept a handle or a full social profile URL. Only build links to
  // the requested service, leaving off query strings and tracking codes.
  function socialURL(value, platform) {
    let account = String(value || '').trim().split(/[?#]/)[0].replace(/\/+$/, '');
    if (!account) return '';
    const instagram = platform === 'instagram';
    const domain = instagram ? 'instagram.com' : 'linkedin.com';
    const host = instagram ? /^(?:[\w-]+\.)*instagram\.com\//i : /^(?:[\w-]+\.)*linkedin\.com\//i;
    account = account.replace(/^https?:\/\//i, '').replace(/^\/+/, '').replace(host, '');
    if (!account || account.toLowerCase() === domain || account.toLowerCase().endsWith('.' + domain)) return '';
    let path = '';
    if (!instagram) {
      const type = account.match(/^(in|company|school)\//i);
      path = type ? type[0].toLowerCase() : 'in/';
      if (type) account = account.slice(type[0].length);
    }
    try { account = decodeURIComponent(account).replace(/^@/, ''); }
    catch { return ''; }
    if (!account || /[\/\\?#\s:]/.test(account) || /^\.+$/.test(account)) return '';
    return 'https://www.' + domain + '/' + path + encodeURIComponent(account) + '/';
  }

  function addContactLinks(person, panel) {
    const links = element('div', 'member-links');
    links.setAttribute('role', 'group');
    links.setAttribute('aria-label', 'Contact ' + person.name);
    const icons = document.getElementById('member-icons').content;
    const phone = String(person.phone || '').trim().replace(/^tel:/i, '');
    const email = String(person.email || '').trim().replace(/^mailto:/i, '');

    function add(type, href, label, displayName) {
      if (!href) return;
      const link = element('a', 'member-contact');
      link.href = href;
      const icon = element('span', 'member-contact-icon');
      icon.append(icons.querySelector('[data-icon="' + type + '"]').cloneNode(true));
      const text = element('span', 'member-contact-label');
      if (type === 'email') {
        const split = label.lastIndexOf('@') + 1;
        text.append(label.slice(0,split), document.createElement('wbr'), label.slice(split));
        link.setAttribute('aria-label', 'Email ' + person.name + ' at ' + label);
      } else if (type === 'phone') {
        text.textContent = label;
        link.setAttribute('aria-label', 'Call ' + person.name + ' on ' + label);
      } else {
        const name = String(displayName || '').trim() || person.name;
        text.append(label + ' ', element('span', 'member-contact-name', '(' + name + ')'));
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      }
      link.append(icon, text);
      links.append(link);
    }

    const digits = phone.replace(/\D/g, '');
    if (digits) add('phone', 'tel:' + (phone.startsWith('+') ? '+' : '') + digits, phone);
    if (email) add('email', 'mailto:' + email, email);
    add('instagram', socialURL(person.instagram, 'instagram'), 'Instagram', person.instagramName);
    add('linkedin', socialURL(person.linkedin, 'linkedin'), 'LinkedIn', person.linkedinName);
    if (links.childElementCount) panel.append(links);
  }

  for (const person of window.JP_TEAM) {
    const section = element('article', 'member');
    section.id = person.id;
    const info = element('div', 'member-info');
    const name = element('h2', '', person.name);
    name.id = person.id + '-name';
    section.setAttribute('aria-labelledby', name.id);
    const heading = element('div', 'member-name');
    heading.append(element('span', 'kicker', person.role), name);
    info.append(heading);
    if (person.message || person.bio) info.append(element('p', '', person.message || person.bio));
    if (person.quote) info.append(element('blockquote', '', '“' + person.quote + '”'));
    addContactLinks(person, info);
    const stage = element('div', 'member-stage');
    stage.append(portrait(person), info);
    section.append(stage);
    container.append(section);
  }

  // Observe the fixed article, then slide its contents from the portrait side.
  // Keep normal wheel, touch, keyboard and anchor scrolling on every screen.
  const cards = Array.from(container.children);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if ('IntersectionObserver' in window && !motion.matches) {
    // Let the next card enter the viewport before the motion starts.
    const edge = Math.min(156, Math.round(innerHeight * .17));
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = entry.target;
        if (!entry.isIntersecting || entry.intersectionRatio < 0.04) continue;
        observer.unobserve(card);
        card.classList.remove('is-waiting');
        if (motion.matches || card.matches(':focus-within')) continue;
        card.classList.add('is-arriving');
        card.addEventListener('animationend', () => card.classList.remove('is-arriving'), {once:true});
      }
    }, {rootMargin:'0px 0px -' + edge + 'px 0px', threshold:0.04});
    for (const card of cards) {
      card.classList.add('is-waiting');
      observer.observe(card);
    }
    motion.addEventListener?.('change', event => {
      if (!event.matches) return;
      observer.disconnect();
      for (const card of cards) card.classList.remove('is-waiting','is-arriving');
    });
  }

  const requested = document.getElementById(location.hash.slice(1));
  if (requested && container.contains(requested)) requested.scrollIntoView({behavior:'instant', block:'center'});
})();
