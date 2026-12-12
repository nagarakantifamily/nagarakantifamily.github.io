'use strict';
const byId = id => document.getElementById(id);
const canvas = byId('canvas'), lines = byId('lines'), dialog = byId('profile');
const narrow = matchMedia('(max-width:700px)');
const groups = [];
let profiles = {}, frame = 0, count = 0, generationCount = 0;

function element(tag, style, text) {
    const node = document.createElement(tag);
    if (style) node.className = style;
    if (text) node.textContent = text;
    return node;
}
function avatar(person) {
    const badge = element('span', 'avatar', person.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join(''));
    badge.setAttribute('aria-hidden', 'true');
    const photo = profiles[person.id]?.photo;
    if (photo && /^assets\/photos\/[\w.-]+\.(?:jpe?g|png|webp)$/i.test(photo)) {
        const img = element('img');
        img.alt = ''; img.addEventListener('error', () => img.remove()); img.src = photo;
        badge.append(img);
    }
    return badge;
}
const calendarFormat = new Intl.DateTimeFormat('en-GB', { day:'numeric', month:'long', year:'numeric' });
function calendarDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y,m,d] = value.split('-').map(Number);
    const date = new Date(y, m-1, d, 12);
    return date.getFullYear() === y && date.getMonth() === m-1 && date.getDate() === d ? date : null;
}
function completedYears(start, today = new Date()) {
    if (!start) return null;
    const before = today.getMonth() < start.getMonth() || (today.getMonth() === start.getMonth() && today.getDate() < start.getDate());
    const years = today.getFullYear() - start.getFullYear() - Number(before);
    return years < 0 ? null : years;
}
function yearText(years) { return `${years} ${years === 1 ? 'year' : 'years'}`; }
function addDate(label, date) {
    if (date) byId('dates').append(element('dt', '', label), element('dd', '', calendarFormat.format(date)));
}
function showSocialLinks(links) {
    const list = byId('social-links');
    list.replaceChildren();
    if (links && typeof links === 'object' && !Array.isArray(links)) {
        for (const [label, value] of Object.entries(links)) {
            if (!label.trim() || typeof value !== 'string' || !value.trim()) continue;
            let url;
            try { url = new URL(value.trim()); } catch { continue; }
            if (!['https:', 'http:'].includes(url.protocol)) continue;
            const link = element('a', '', label.trim());
            link.href = url.href; link.target = '_blank'; link.rel = 'noopener noreferrer';
            link.setAttribute('aria-label', `${label.trim()} (opens in a new tab)`);
            list.append(link);
        }
    }
    byId('social').hidden = !list.childElementCount;
}
function showProfile(person, level, anniversary) {
    const profile = profiles[person.id] || {};
    byId('portrait').replaceChildren(avatar(person));
    byId('profile-name').textContent = person.name;
    dialog.querySelector('.eyebrow').textContent = 'Family profile';
    byId('relation').textContent = [`Generation ${level}`, person.role].filter(Boolean).join(' · ');
    byId('bio').textContent = profile.description || person.description || '';
    byId('dates').replaceChildren();
    addDate('Birthday', calendarDate(profile.dateOfBirth));
    addDate('Anniversary', calendarDate(anniversary));
    showSocialLinks(profile.socialLinks);
    dialog.showModal();
}
function coupleHeart(person) {
    const heart = element('button', 'couple-heart', '♥');
    const names = `${person.name} and ${person.spouse.name}`;
    const wedding = calendarDate(person.anniversary);
    heart.title = wedding ? `Anniversary: ${calendarFormat.format(wedding)}` : 'Partners';
    heart.setAttribute('aria-label', `${names}: ${heart.title}`);
    heart.addEventListener('click', () => {
        dialog.querySelector('.eyebrow').textContent = 'Couple profile';
        byId('portrait').replaceChildren(avatar(person), avatar(person.spouse));
        byId('profile-name').textContent = names;
        const years = completedYears(wedding);
        byId('relation').textContent = years === null ? 'Partners' : `Married for ${yearText(years)}`;
        byId('bio').textContent = '';
        byId('dates').replaceChildren(); addDate('Anniversary', wedding);
        showSocialLinks();
        dialog.showModal();
    });
    return heart;
}
function card(person, level, anniversary) {
    count++;
    const btn = element('button', 'card');
    btn.dataset.person = person.id;
    btn.append(avatar(person), element('strong', '', person.name));
    if (person.role) btn.append(element('small', '', person.role));
    const dob = calendarDate(profiles[person.id]?.dateOfBirth);
    if (dob) {
        const age = element('small', 'age');
        age.dataset.dob = profiles[person.id].dateOfBirth;
        btn.append(age); updateAge(age);
    }
    btn.addEventListener('click', () => showProfile(person, level, anniversary));
    return btn;
}
function setOpen(group, open) {
    if (!group.toggle) return;
    group.list.hidden = !open;
    group.toggle.setAttribute('aria-expanded', String(open));
    group.toggle.textContent = `${open ? 'Hide' : 'Show'} ${group.kids.length === 1 ? '1 child' : group.kids.length + ' children'}`;
    scheduleLines();
}
function build(person, level) {
    generationCount = Math.max(level, generationCount);
    const node = element('div', 'node'), unit = element('div', 'unit');
    const primary = card(person, level, person.anniversary);
    const partner = person.spouse && card(person.spouse, level, person.anniversary);
    unit.append(primary); if (partner) unit.append(partner, coupleHeart(person));
    node.append(unit);
    const group = { node, primary, partner, level, kids: [] };
    groups.push(group);
    if (person.children?.length) {
        group.list = element('div', 'children');
        group.list.id = `children-${person.id}`;
        group.toggle = element('button', 'branch');
        group.toggle.setAttribute('aria-controls', group.list.id);
        group.toggle.addEventListener('click', () => setOpen(group, group.list.hidden));
        for (const child of person.children) {
            const branch = build(child, level + 1);
            group.kids.push(branch); group.list.append(branch.node);
        }
        node.append(group.toggle, group.list);
        setOpen(group, level === 1);
    }
    return group;
}
function updateAge(badge) {
    const age = completedYears(calendarDate(badge.dataset.dob));
    badge.hidden = age === null;
    badge.textContent = age === null ? '' : `${yearText(age)} old`;
}
function refreshAges() { document.querySelectorAll('.age').forEach(updateAge); }
function nextDay() {
    refreshAges();
    const midnight = new Date(); midnight.setHours(24, 0, 0, 0);
    setTimeout(nextDay, Math.max(100, midnight.getTime() - Date.now()));
}
function scheduleLines() {
    if (!frame) frame = requestAnimationFrame(drawLines);
}
function drawLines() {
    frame = 0;
    const origin = canvas.getBoundingClientRect(), paths = [];
    function box(el) {
        const b = el.getBoundingClientRect();
        return { x:b.left-origin.left, y:b.top-origin.top, right:b.right-origin.left,
            bottom:b.bottom-origin.top, cx:b.left+b.width/2-origin.left, cy:b.top+b.height/2-origin.top };
    }
    for (const g of groups) {
        if (!g.primary.getClientRects().length) continue;
        const a = box(g.primary);
        let x = a.cx, y = a.bottom;
        if (g.partner) {
            const b = box(g.partner);
            paths.push(`M${a.right} ${a.cy} H${b.x}`);
            x = (a.right+b.x)/2; y = a.cy;
        }
        if (!g.list || g.list.hidden) continue;
        const kids = g.kids.map(child => box(child.primary));
        if (narrow.matches) {
            const gutter = kids[0].x-7;
            paths.push(`M${x} ${y} V${a.bottom+4} H${gutter} V${kids[kids.length-1].cy}`);
            for (const k of kids) paths.push(`M${gutter} ${k.cy} H${k.x}`);
        } else {
            const bus = kids[0].y-18;
            paths.push(`M${x} ${y} V${bus}`);
            const xs = [x, ...kids.map(k => k.cx)];
            paths.push(`M${Math.min(...xs)} ${bus} H${Math.max(...xs)}`);
            for (const k of kids) paths.push(`M${k.cx} ${bus} V${k.y}`);
        }
    }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', paths.join(' ')); lines.replaceChildren(path);
}
async function load(url) {
    const response = await fetch(url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load ${url}`);
    return response.json();
}
async function start() {
    const family = await load('./family-data.json');
    let warning = '';
    try { profiles = await load('./data/profiles.json'); }
    catch { warning = ' · Optional profiles unavailable'; }
    document.title = byId('title').textContent = `${family.familyName} family tree`;
    const root = build(family.familyTree, 1);
    byId('tree').append(root.node);
    byId('status').textContent = `${count} people · ${generationCount} generations${warning}`;
    function centerRoot() {
        const view = byId('viewport');
        view.scrollLeft = narrow.matches ? 0 : (view.scrollWidth-view.clientWidth)/2;
    }
    byId('overview').onclick = () => { groups.forEach(g => setOpen(g, g.level === 1)); centerRoot(); };
    byId('expand').onclick = () => groups.forEach(g => setOpen(g, true));
    byId('overview').disabled = byId('expand').disabled = false;
    const observer = new ResizeObserver(scheduleLines);
    observer.observe(canvas); groups.forEach(g => observer.observe(g.primary.parentElement));
    window.addEventListener('resize', scheduleLines);
    narrow.addEventListener('change', () => { centerRoot(); scheduleLines(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshAges(); });
    nextDay(); centerRoot(); scheduleLines();
}
start().catch(error => {
    byId('status').textContent = location.protocol === 'file:' ? 'Open the local HTTP preview, not the HTML file directly. See README.md.' : 'The tree could not be loaded. Check family-data.json and refresh.';
    console.error(error);
});