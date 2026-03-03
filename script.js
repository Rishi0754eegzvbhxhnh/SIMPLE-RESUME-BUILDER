// ── State ──
let state = {
  template: 'modern',
  firstName: '', lastName: '', jobTitle: '',
  email: '', phone: '',
  location: '', website: '',
  summary: '',
  skills: [],
  experience: [],
  education: [],
  projects: [],
  languages: []
};

let zoomLevel = 0.75;
document.getElementById('resume-preview').style.transform = `scale(${zoomLevel})`;

// ── Init ──
window.onload = () => { populateForms(); update(); }

function populateForms() {
  ['firstName', 'lastName', 'jobTitle', 'email', 'phone', 'location', 'website', 'summary'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = state[id] || '';
  });
  renderEntries('experience'); renderEntries('education');
  renderEntries('project'); renderEntries('language');
  renderSkillTags();
}

// ── Tabs ──
function switchTab(tab, el) {
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('tab-editor').style.display = tab === 'editor' ? 'block' : 'none';
  document.getElementById('tab-templates').style.display = tab === 'templates' ? 'block' : 'none';
}

// ── Accordion ──
function toggle(header) {
  const body = header.nextElementSibling;
  const ch = header.querySelector('.chevron');
  if (body.classList.contains('open')) { body.classList.remove('open'); ch.textContent = '▶'; }
  else { body.classList.add('open'); ch.textContent = '▼'; }
}

// ── Template ──
function setTemplate(name, el) {
  state.template = name;
  document.querySelectorAll('.tpl-card').forEach(c => c.classList.remove('active'));
  el.classList.add('active');
  update();
}

// ── Skills ──
function renderSkillTags() {
  const c = document.getElementById('skill-tags');
  c.innerHTML = state.skills.map((s, i) =>
    `<div class="skill-tag">${s}<button onclick="removeSkill(${i})">×</button></div>`
  ).join('');
}
function addSkill() {
  const inp = document.getElementById('skill-input');
  const v = inp.value.trim();
  if (v && !state.skills.includes(v)) { state.skills.push(v); renderSkillTags(); update(); }
  inp.value = '';
}
function removeSkill(i) { state.skills.splice(i, 1); renderSkillTags(); update(); }

// ── Dynamic Entries ──
const entryConfigs = {
  experience: {
    stateKey: 'experience', label: 'Experience', fields: [
      { id: 'title', label: 'Job Title', ph: 'Software Engineer' },
      { id: 'company', label: 'Company', ph: 'Acme Corp' },
      { id: 'date', label: 'Date Range', ph: '2020 – Present' },
      { id: 'desc', label: 'Description', type: 'textarea', ph: 'Key responsibilities and achievements...' }
    ]
  },
  education: {
    stateKey: 'education', label: 'Education', fields: [
      { id: 'title', label: 'Degree', ph: 'B.S. Computer Science' },
      { id: 'institution', label: 'Institution', ph: 'MIT' },
      { id: 'date', label: 'Date Range', ph: '2016 – 2020' },
      { id: 'desc', label: 'Notes', type: 'textarea', ph: 'GPA, honors, activities...' }
    ]
  },
  project: {
    stateKey: 'projects', label: 'Project', fields: [
      { id: 'title', label: 'Project Name', ph: 'My Project' },
      { id: 'subtitle', label: 'Tech Stack', ph: 'React, Node.js' },
      { id: 'desc', label: 'Description', type: 'textarea', ph: 'What it does and your impact...' }
    ]
  },
  language: {
    stateKey: 'languages', label: 'Language', fields: [
      { id: 'name', label: 'Language', ph: 'Spanish' },
      { id: 'level', label: 'Proficiency', ph: 'Fluent / Native / Conversational' }
    ]
  }
};

function renderEntries(type) {
  const cfg = entryConfigs[type];
  const items = state[cfg.stateKey];
  const containerId = type === 'experience' ? 'experiences' : type === 'education' ? 'education' : type === 'project' ? 'projects' : 'languages';
  const c = document.getElementById(containerId);
  c.innerHTML = items.map((item, i) => {
    const fieldHtml = cfg.fields.map(f => `
      <div class="field">
        <label>${f.label}</label>
        ${f.type === 'textarea'
        ? `<textarea placeholder="${f.ph}" oninput="updateEntry('${type}',${i},'${f.id}',this.value)">${item[f.id] || ''}</textarea>`
        : `<input placeholder="${f.ph}" value="${item[f.id] || ''}" oninput="updateEntry('${type}',${i},'${f.id}',this.value)">`
      }
      </div>`).join('');
    return `<div class="entry-card">
      <div class="entry-card-header">
        <span class="entry-card-title">${cfg.label} ${i + 1}</span>
        <button class="btn-icon" onclick="removeEntry('${type}',${i})">🗑</button>
      </div>
      ${fieldHtml}
    </div>`;
  }).join('');
}

function addEntry(type) {
  const cfg = entryConfigs[type];
  const newItem = {};
  cfg.fields.forEach(f => newItem[f.id] = '');
  state[cfg.stateKey].push(newItem);
  renderEntries(type); update();
}

function removeEntry(type, i) {
  const cfg = entryConfigs[type];
  state[cfg.stateKey].splice(i, 1);
  renderEntries(type); update();
}

function updateEntry(type, i, field, value) {
  const cfg = entryConfigs[type];
  state[cfg.stateKey][i][field] = value;
  update();
}

// ── Read form ──
function update() {
  ['firstName', 'lastName', 'jobTitle', 'email', 'phone', 'location', 'website', 'summary'].forEach(id => {
    const el = document.getElementById(id);
    if (el) state[id] = el.value;
  });
  renderResume();
}

// ── Helpers ──
const esc = s => (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icon = { email: '✉', phone: '📞', location: '📍', website: '🔗' };

function contactItems() {
  return [
    state.email && `<div class="r-contact-item">${icon.email} ${esc(state.email)}</div>`,
    state.phone && `<div class="r-contact-item">${icon.phone} ${esc(state.phone)}</div>`,
    state.location && `<div class="r-contact-item">${icon.location} ${esc(state.location)}</div>`,
    state.website && `<div class="r-contact-item">${icon.website} ${esc(state.website)}</div>`
  ].filter(Boolean).join('');
}

function skillPct(i, total) { return Math.round(65 + ((total - i) / total) * 30); }

// ── Render Resume ──
function renderResume() {
  const name = `${esc(state.firstName)} ${esc(state.lastName)}`;
  const t = state.template;
  let html = '';

  if (t === 'modern') {
    html = `<div class="tpl-modern-resume">
      <div class="r-header">
        <div class="r-name">${name}</div>
        <div class="r-title">${esc(state.jobTitle)}</div>
        <div class="r-contact">${contactItems()}</div>
      </div>
      <div class="r-body">
        <div class="r-main">
          ${state.summary ? `<div class="r-section"><div class="r-sec-title">About</div><div class="r-summary">${esc(state.summary)}</div></div>` : ''}
          ${state.experience.length ? `<div class="r-section"><div class="r-sec-title">Experience</div>${state.experience.map(e => `
            <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
            <div class="r-entry-sub">${esc(e.company)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
          ${state.education.length ? `<div class="r-section"><div class="r-sec-title">Education</div>${state.education.map(e => `
            <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
            <div class="r-entry-sub">${esc(e.institution)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
          ${state.projects.length ? `<div class="r-section"><div class="r-sec-title">Projects</div>${state.projects.map(p => `
            <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(p.title)}</span></div>
            <div class="r-entry-sub">${esc(p.subtitle)}</div><div class="r-entry-desc">${esc(p.desc)}</div></div>`).join('')}</div>` : ''}
        </div>
        <div class="r-side">
          ${state.skills.length ? `<div class="r-side-sec"><div class="r-side-title">Skills</div>${state.skills.map((s, i) => `
            <div class="r-skill-item"><div class="r-skill-name"><span>${esc(s)}</span></div>
            <div class="r-skill-bar"><div class="r-skill-fill" style="width:${skillPct(i, state.skills.length)}%"></div></div></div>`).join('')}</div>` : ''}
          ${state.languages.length ? `<div class="r-side-sec"><div class="r-side-title">Languages</div>${state.languages.map(l => `
            <div class="r-lang"><span>${esc(l.name)}</span><span>${esc(l.level)}</span></div>`).join('')}</div>` : ''}
        </div>
      </div></div>`;
  }

  else if (t === 'classic') {
    html = `<div class="tpl-classic-resume">
      <div class="r-header">
        <div class="r-name">${name}</div>
        <div class="r-title">${esc(state.jobTitle)}</div>
        <div class="r-contact">${contactItems()}</div>
      </div>
      ${state.summary ? `<div class="r-section"><div class="r-sec-title">Professional Summary</div><div class="r-summary">${esc(state.summary)}</div></div>` : ''}
      ${state.experience.length ? `<div class="r-section"><div class="r-sec-title">Professional Experience</div>${state.experience.map(e => `
        <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
        <div class="r-entry-sub">${esc(e.company)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
      ${state.education.length ? `<div class="r-section"><div class="r-sec-title">Education</div>${state.education.map(e => `
        <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
        <div class="r-entry-sub">${esc(e.institution)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
      <div class="r-two-col">
        ${state.skills.length ? `<div class="r-section" style="margin:0"><div class="r-sec-title">Skills</div><div class="r-tags">${state.skills.map(s => `<span class="r-tag">${esc(s)}</span>`).join('')}</div></div>` : ''}
        ${state.languages.length ? `<div class="r-section" style="margin:0"><div class="r-sec-title">Languages</div>${state.languages.map(l => `<div class="r-entry-desc" style="margin-bottom:4px"><strong>${esc(l.name)}</strong> — ${esc(l.level)}</div>`).join('')}</div>` : ''}
      </div>
      ${state.projects.length ? `<div class="r-section" style="margin-top:16px"><div class="r-sec-title">Projects</div>${state.projects.map(p => `
        <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(p.title)}</span></div>
        <div class="r-entry-sub">${esc(p.subtitle)}</div><div class="r-entry-desc">${esc(p.desc)}</div></div>`).join('')}</div>` : ''}
    </div>`;
  }

  else if (t === 'creative') {
    const initials = ((state.firstName || '?')[0] + (state.lastName || '?')[0]).toUpperCase();
    html = `<div class="tpl-creative-resume">
      <div class="r-side">
        <div class="r-avatar">${initials}</div>
        <div class="r-name">${name}</div>
        <div class="r-title">${esc(state.jobTitle)}</div>
        <div class="r-side-sec"><div class="r-side-title">Contact</div>
          ${[state.email, state.phone, state.location, state.website].filter(Boolean).map(v => `<div class="r-contact-item">${esc(v)}</div>`).join('')}
        </div>
        ${state.skills.length ? `<div class="r-side-sec"><div class="r-side-title">Skills</div>${state.skills.map((s, i) => `
          <div class="r-skill-item"><div class="r-skill-name">${esc(s)}</div>
          <div class="r-skill-bar"><div class="r-skill-fill" style="width:${skillPct(i, state.skills.length)}%"></div></div></div>`).join('')}</div>` : ''}
        ${state.languages.length ? `<div class="r-side-sec"><div class="r-side-title">Languages</div>${state.languages.map(l => `<div class="r-contact-item"><strong>${esc(l.name)}</strong> · ${esc(l.level)}</div>`).join('')}</div>` : ''}
      </div>
      <div class="r-main">
        ${state.summary ? `<div class="r-section"><div class="r-sec-title">Profile</div><div class="r-summary">${esc(state.summary)}</div></div>` : ''}
        ${state.experience.length ? `<div class="r-section"><div class="r-sec-title">Experience</div>${state.experience.map(e => `
          <div class="r-entry"><div class="r-entry-title">${esc(e.title)}</div>
          <div class="r-entry-sub">${esc(e.company)}</div><div class="r-entry-date">${esc(e.date)}</div>
          <div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
        ${state.education.length ? `<div class="r-section"><div class="r-sec-title">Education</div>${state.education.map(e => `
          <div class="r-entry"><div class="r-entry-title">${esc(e.title)}</div>
          <div class="r-entry-sub">${esc(e.institution)}</div><div class="r-entry-date">${esc(e.date)}</div>
          <div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
        ${state.projects.length ? `<div class="r-section"><div class="r-sec-title">Projects</div>${state.projects.map(p => `
          <div class="r-entry"><div class="r-entry-title">${esc(p.title)}</div>
          <div class="r-entry-sub">${esc(p.subtitle)}</div>
          <div class="r-entry-desc">${esc(p.desc)}</div></div>`).join('')}</div>` : ''}
      </div></div>`;
  }

  else if (t === 'minimal') {
    html = `<div class="tpl-minimal-resume">
      <div class="r-name">${name}</div>
      <div class="r-title">${esc(state.jobTitle)}</div>
      <div class="r-contact">${[state.email, state.phone, state.location, state.website].filter(Boolean).map(v => `<span class="r-contact-item">${esc(v)}</span>`).join('')}</div>
      <hr class="r-divider">
      ${state.summary ? `<div class="r-section"><div class="r-sec-title">Summary</div><div><div class="r-summary">${esc(state.summary)}</div></div></div>` : ''}
      ${state.experience.length ? `<div class="r-section"><div class="r-sec-title">Experience</div><div>${state.experience.map(e => `
        <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
        <div class="r-entry-sub">${esc(e.company)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div></div>` : ''}
      ${state.education.length ? `<div class="r-section"><div class="r-sec-title">Education</div><div>${state.education.map(e => `
        <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
        <div class="r-entry-sub">${esc(e.institution)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div></div>` : ''}
      ${state.skills.length ? `<div class="r-section"><div class="r-sec-title">Skills</div><div><div class="r-tags">${state.skills.map(s => `<span class="r-tag">${esc(s)}</span>`).join('')}</div></div></div>` : ''}
      ${state.projects.length ? `<div class="r-section"><div class="r-sec-title">Projects</div><div>${state.projects.map(p => `
        <div class="r-entry"><div class="r-entry-title">${esc(p.title)}</div>
        <div class="r-entry-sub">${esc(p.subtitle)}</div><div class="r-entry-desc">${esc(p.desc)}</div></div>`).join('')}</div></div>` : ''}
    </div>`;
  }

  else if (t === 'elegant') {
    html = `<div class="tpl-elegant-resume">
      <div class="r-header">
        <div class="r-name">${name}</div>
        <div class="r-title">${esc(state.jobTitle)}</div>
        <div class="r-contact">${contactItems()}</div>
      </div>
      <div class="r-body">
        ${state.summary ? `<div class="r-section"><div class="r-sec-title">Profile</div><div class="r-summary">${esc(state.summary)}</div></div>` : ''}
        ${state.experience.length ? `<div class="r-section"><div class="r-sec-title">Experience</div>${state.experience.map(e => `
          <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
          <div class="r-entry-sub">${esc(e.company)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
        ${state.education.length ? `<div class="r-section"><div class="r-sec-title">Education</div>${state.education.map(e => `
          <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
          <div class="r-entry-sub">${esc(e.institution)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
        <div class="r-two-col">
          ${state.skills.length ? `<div class="r-section" style="margin:0"><div class="r-sec-title">Skills</div><div>${state.skills.map(s => `<span class="r-tag">${esc(s)}</span>`).join('')}</div></div>` : ''}
          ${state.languages.length ? `<div class="r-section" style="margin:0"><div class="r-sec-title">Languages</div>${state.languages.map(l => `<div style="font-size:.82rem;color:#aaa;margin-bottom:6px"><span style="color:#c9a84c">${esc(l.name)}</span> — ${esc(l.level)}</div>`).join('')}</div>` : ''}
        </div>
        ${state.projects.length ? `<div class="r-section"><div class="r-sec-title">Projects</div>${state.projects.map(p => `
          <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(p.title)}</span></div>
          <div class="r-entry-sub">${esc(p.subtitle)}</div><div class="r-entry-desc">${esc(p.desc)}</div></div>`).join('')}</div>` : ''}
      </div></div>`;
  }

  else if (t === 'tech') {
    html = `<div class="tpl-tech-resume">
      <div class="r-header">
        <div class="r-name">${name}</div>
        <div class="r-title">${esc(state.jobTitle)}</div>
        <div class="r-contact">${contactItems()}</div>
      </div>
      <div class="r-body">
        ${state.summary ? `<div class="r-section"><div class="r-sec-title">About</div><div class="r-summary">${esc(state.summary)}</div></div>` : ''}
        ${state.experience.length ? `<div class="r-section"><div class="r-sec-title">Experience</div>${state.experience.map(e => `
          <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(e.title)}</span><span class="r-entry-date">${esc(e.date)}</span></div>
          <div class="r-entry-sub">@ ${esc(e.company)}</div><div class="r-entry-desc">${esc(e.desc)}</div></div>`).join('')}</div>` : ''}
        ${state.projects.length ? `<div class="r-section"><div class="r-sec-title">Projects</div>${state.projects.map(p => `
          <div class="r-entry"><div class="r-entry-head"><span class="r-entry-title">${esc(p.title)}</span></div>
          <div class="r-entry-sub">${esc(p.subtitle)}</div><div class="r-entry-desc">${esc(p.desc)}</div></div>`).join('')}</div>` : ''}
        <div class="r-two-col">
          ${state.skills.length ? `<div class="r-section" style="margin:0"><div class="r-sec-title">Tech Stack</div>${state.skills.map((s, i) => `
            <div class="r-skill-item"><div class="r-skill-name"><span>${esc(s)}</span></div>
            <div class="r-skill-bar"><div class="r-skill-fill" style="width:${skillPct(i, state.skills.length)}%"></div></div></div>`).join('')}</div>` : ''}
          <div>
            ${state.education.length ? `<div class="r-section" style="margin:0"><div class="r-sec-title">Education</div>${state.education.map(e => `
              <div class="r-entry"><div class="r-entry-title">${esc(e.title)}</div>
              <div class="r-entry-sub">${esc(e.institution)}</div><div style="font-size:.75rem;color:#8b949e;margin-top:2px;font-family:monospace">${esc(e.date)}</div></div>`).join('')}</div>` : ''}
            ${state.languages.length ? `<div class="r-section"><div class="r-sec-title">Languages</div><div>${state.languages.map(l => `<span class="r-tag">${esc(l.name)} · ${esc(l.level)}</span>`).join('')}</div></div>` : ''}
          </div>
        </div>
      </div></div>`;
  }

  document.getElementById('resume-preview').innerHTML = html;
}

// ── Zoom ──
function zoom(delta) {
  zoomLevel = Math.max(0.4, Math.min(1.4, zoomLevel + delta));
  document.getElementById('resume-preview').style.transform = `scale(${zoomLevel})`;
  const el = document.getElementById('resume-preview');
  el.parentElement.style.minHeight = (1123 * zoomLevel + 80) + 'px';
}
function zoomFit() {
  const w = document.getElementById('preview-area').clientWidth;
  zoomLevel = Math.min(0.95, (w - 60) / 794);
  document.getElementById('resume-preview').style.transform = `scale(${zoomLevel})`;
}

// ── Download ──
function downloadPDF() {
  const el = document.getElementById('resume-preview');
  const savedTransform = el.style.transform;
  el.style.transform = 'scale(1)';
  const opt = {
    margin: 0,
    filename: `${state.firstName}_${state.lastName}_Resume.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
    jsPDF: { unit: 'px', format: [794, 1123], orientation: 'portrait' }
  };
  html2pdf().set(opt).from(el).save().then(() => {
    el.style.transform = savedTransform;
    showToast('✅ Resume downloaded!');
  });
}

// ── Toggle Preview (mobile) ──
function togglePreview() {
  const p = document.getElementById('preview-area');
  p.style.display = p.style.display === 'none' ? 'flex' : 'none';
}

// ── Toast ──
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

// initial zoom fit after load
setTimeout(zoomFit, 100);

