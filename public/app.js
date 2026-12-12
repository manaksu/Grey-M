let selectedTopic = null;
let topics = [];
let entries = [];
let weekInfo = null;
let selectedWeek = null;

const API_BASE = '/api';
const REVIEW_AFTER_DAYS = 7;

document.addEventListener('DOMContentLoaded', () => {
  loadTopics();
  loadProgress();
  document.getElementById('addTopicBtn').addEventListener('click', addTopic);
  document.getElementById('newTopicInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTopic();
  });
  document.getElementById('planStart').addEventListener('change', changePlanStart);
});

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dayString(value) {
  return String(value).slice(0, 10);
}

function parseDay(value) {
  const [y, m, d] = dayString(value).split('-').map(Number);
  return new Date(y, m - 1, d);
}

function daysSince(value) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((today - parseDay(value)) / 86400000);
}

function formatDay(value) {
  return parseDay(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function entryCount(n) {
  return `${n} ${n === 1 ? 'entry' : 'entries'}`;
}

// Topics
async function loadTopics() {
  try {
    const response = await fetch(`${API_BASE}/topics`);
    topics = await response.json();
    renderTopics();
  } catch (err) {
    console.error('Error loading topics:', err);
  }
}

function renderTopics() {
  const list = document.getElementById('topicsList');
  list.innerHTML = '';

  topics.forEach(topic => {
    const card = document.createElement('div');
    card.className = `topic-card ${selectedTopic?.id === topic.id ? 'active' : ''}`;
    card.innerHTML = `
      <div class="topic-title">${escapeHtml(topic.name)}</div>
      <div class="topic-stats">
        <div class="topic-stat">
          <span class="topic-stat-value">${topic.entry_count}</span>
          <span>Entries</span>
        </div>
        <div class="topic-stat">
          <span class="topic-stat-value">${topic.total_minutes}</span>
          <span>Minutes</span>
        </div>
        <div class="topic-stat">
          <span class="topic-stat-value">${Number(topic.avg_confidence).toFixed(1)}</span>
          <span>Avg Confidence</span>
        </div>
      </div>
      <button class="topic-delete" onclick="deleteTopic(${topic.id}, event)">Delete</button>
    `;
    card.addEventListener('click', () => selectTopic(topic));
    list.appendChild(card);
  });
}

function selectTopic(topic) {
  selectedTopic = topic;
  loadEntries();
  renderTopics();
}

async function addTopic() {
  const input = document.getElementById('newTopicInput');
  const name = input.value.trim();
  if (!name) return;

  try {
    const response = await fetch(`${API_BASE}/topics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    if (response.ok) {
      input.value = '';
      loadTopics();
    }
  } catch (err) {
    console.error('Error adding topic:', err);
  }
}

async function deleteTopic(topicId, event) {
  event.stopPropagation();
  if (!confirm('Delete this topic and all its entries?')) return;

  try {
    await fetch(`${API_BASE}/topics/${topicId}`, { method: 'DELETE' });
    if (selectedTopic?.id === topicId) {
      selectedTopic = null;
      renderEntries();
    }
    loadTopics();
    loadProgress();
  } catch (err) {
    console.error('Error deleting topic:', err);
  }
}

// Entries for the selected topic
async function loadEntries() {
  if (!selectedTopic) return;

  try {
    const response = await fetch(`${API_BASE}/entries/${selectedTopic.id}`);
    entries = await response.json();
    renderEntries();
  } catch (err) {
    console.error('Error loading entries:', err);
  }
}

function renderEntries() {
  const content = document.getElementById('entriesContent');

  if (!selectedTopic) {
    content.innerHTML = '<div class="placeholder">Select a topic to view or add entries</div>';
    return;
  }

  content.innerHTML = `
    <div class="add-entry-form">
      <form id="entryForm" onsubmit="submitEntry(event)">
        <div class="form-group">
          <label>Type</label>
          <select id="entryType" required>
            <option value="">Select type...</option>
            <option value="note">Note</option>
            <option value="study session">Study Session</option>
            <option value="quiz">Quiz</option>
            <option value="paper">Paper</option>
            <option value="lecture">Lecture</option>
          </select>
        </div>
        <div class="form-group">
          <label>Date</label>
          <input type="date" id="entryDate" required value="${localToday()}" />
        </div>
        <div class="form-group">
          <label>Minutes</label>
          <input type="number" id="entryMinutes" min="1" required />
        </div>
        <div class="form-group">
          <label>Confidence (1-5)</label>
          <select id="entryConfidence" required>
            <option value="">Select...</option>
            <option value="1">1 - Very Low</option>
            <option value="2">2 - Low</option>
            <option value="3">3 - Moderate</option>
            <option value="4">4 - High</option>
            <option value="5">5 - Very High</option>
          </select>
        </div>
        <div class="form-group">
          <label>Notes</label>
          <textarea id="entryBody" required></textarea>
        </div>
        <div class="form-group">
          <label>Source Link (optional)</label>
          <input type="url" id="entrySource" />
        </div>
        <div class="form-buttons">
          <button type="submit" class="btn-submit">Add Entry</button>
          <button type="reset" class="btn-cancel">Clear</button>
        </div>
      </form>
      <div class="file-upload" onclick="document.getElementById('fileInput').click()">
        Upload image (PNG, JPEG, GIF, WebP • max 10 MB)
        <input type="file" id="fileInput" class="file-input" accept=".png,.jpg,.jpeg,.gif,.webp" />
      </div>
    </div>
  `;

  document.getElementById('fileInput').addEventListener('change', uploadImage);

  if (entries.length > 0) {
    const list = document.createElement('div');
    list.style.marginTop = '20px';
    entries.forEach(entry => list.appendChild(buildEntryItem(entry, false)));
    content.appendChild(list);
  }
}

function buildEntryItem(entry, showTopic) {
  const age = daysSince(entry.date);
  const review = age > REVIEW_AFTER_DAYS
    ? `<span class="entry-review">Review · ${age} days old</span>`
    : '';
  const safeLink = /^https?:\/\//i.test(entry.source_link || '') ? escapeHtml(entry.source_link) : '';
  const topic = showTopic ? `<span class="entry-topic">${escapeHtml(entry.topic_name)}</span>` : '';
  const item = document.createElement('div');
  item.className = 'entry-item';
  item.innerHTML = `
    <div class="entry-header">
      <span class="entry-type">${escapeHtml(entry.type)}</span>
      ${topic}
    </div>
    <div class="entry-meta">
      <span>${dayString(entry.date)}</span>
      <span>${entry.minutes} min</span>
      <span>${entry.confidence}/5</span>
      ${review}
    </div>
    <div class="entry-body">${escapeHtml(entry.body)}</div>
    ${safeLink ? `<a class="entry-source" href="${safeLink}" target="_blank" rel="noopener">${safeLink}</a>` : ''}
    <div class="images-list" data-entry-images="${entry.id}"></div>
    <div class="entry-actions">
      <button class="btn-delete" onclick="deleteEntry(${entry.id})">Delete</button>
    </div>
  `;
  loadImages(entry.id, item.querySelector('.images-list'));
  return item;
}

// Study plan weeks
async function loadWeeks() {
  try {
    const response = await fetch(`${API_BASE}/weeks`);
    const data = await response.json();
    const recenter = !weekInfo || weekInfo.plan_start !== data.plan_start;
    weekInfo = { ...data, byWeek: new Map(data.weeks.map(w => [w.week, w])) };

    if (selectedWeek === null) {
      selectedWeek = Math.min(Math.max(data.current_week, 1), data.total_weeks);
    }
    document.getElementById('planStart').value = data.plan_start;

    renderStrip(recenter);
    renderPlanList();
    loadWeekDetail();
  } catch (err) {
    console.error('Error loading weeks:', err);
  }
}

function weekState(n) {
  return {
    current: n === weekInfo.current_week,
    future: n > weekInfo.current_week,
    activity: weekInfo.byWeek.get(n)
  };
}

function weekTooltip(n) {
  const { activity } = weekState(n);
  const title = PLAN_WEEKS[n - 1].title;
  return activity
    ? `Week ${n}: ${title} · ${activity.minutes} min · ${entryCount(activity.entries)}`
    : `Week ${n}: ${title}`;
}

function renderStrip(recenter) {
  const strip = document.getElementById('weekStrip');
  strip.innerHTML = '';

  for (let n = 1; n <= weekInfo.total_weeks; n++) {
    const { current, future, activity } = weekState(n);
    const cell = document.createElement('button');
    cell.type = 'button';
    cell.className = 'week-num';
    cell.dataset.week = n;
    if (current) cell.classList.add('current');
    else if (future) cell.classList.add('future');
    else if (activity) cell.classList.add('studied');
    if (n === selectedWeek) cell.classList.add('selected');
    cell.textContent = n;
    cell.title = weekTooltip(n);
    cell.addEventListener('click', () => selectWeek(n));
    strip.appendChild(cell);
  }

  const anchor = strip.querySelector('.current') || strip.querySelector('.selected');
  if (recenter && anchor) {
    strip.scrollLeft = anchor.offsetLeft - strip.clientWidth / 2;
  }
}

function renderPlanList() {
  const list = document.getElementById('planList');
  list.innerHTML = '';
  let n = 0;

  CURRICULUM.forEach((unit, unitIndex) => {
    const block = document.createElement('div');
    block.className = 'plan-unit';
    block.innerHTML = `<div class="plan-unit-label">Unit ${unitIndex + 1} · ${escapeHtml(unit.unit)}</div>`;

    unit.weeks.forEach(week => {
      n += 1;
      const weekNumber = n;
      const { current, activity } = weekState(weekNumber);
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'plan-week';
      row.dataset.week = weekNumber;
      if (current) row.classList.add('current');
      if (activity) row.classList.add('studied');
      if (weekNumber === selectedWeek) row.classList.add('selected');
      row.title = weekTooltip(weekNumber);
      row.innerHTML = `
        <span class="plan-week-num">${String(weekNumber).padStart(2, '0')}</span>
        <span class="plan-week-title">${escapeHtml(week.title)}</span>
      `;
      row.addEventListener('click', () => selectWeek(weekNumber));
      block.appendChild(row);
    });

    list.appendChild(block);
  });
}

function markSelectedWeek() {
  document.querySelectorAll('.week-num, .plan-week').forEach(el => {
    el.classList.toggle('selected', Number(el.dataset.week) === selectedWeek);
  });
}

function selectWeek(n) {
  selectedWeek = n;
  markSelectedWeek();
  loadWeekDetail();
  document.getElementById('this-week').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function loadWeekDetail() {
  const week = selectedWeek;
  try {
    const response = await fetch(`${API_BASE}/weeks/${week}/entries`);
    const data = await response.json();
    if (week === selectedWeek) renderWeekDetail(data);
  } catch (err) {
    console.error('Error loading week:', err);
  }
}

function renderWeekDetail(data) {
  const n = data.week;
  const plan = PLAN_WEEKS[n - 1];
  const minutes = data.entries.reduce((sum, e) => sum + e.minutes, 0);
  const count = data.entries.length;

  let status = '';
  if (n === weekInfo.current_week) status = ' · This week';
  else if (weekInfo.current_week === 0 && n === 1) status = ` · Starts ${formatDay(data.start_date)}`;

  const detail = document.getElementById('weekDetail');
  detail.innerHTML = `
    <div class="week-detail-nav">
      <div class="week-detail-meta">Week ${n} of ${weekInfo.total_weeks} · Unit ${plan.unitIndex + 1}, ${escapeHtml(plan.unit)}${status}</div>
      <div class="week-step">
        <button type="button" data-step="-1" ${n <= 1 ? 'disabled' : ''}>Previous</button>
        <button type="button" data-step="1" ${n >= weekInfo.total_weeks ? 'disabled' : ''}>Next</button>
      </div>
    </div>
    <h2 class="week-detail-title">${escapeHtml(plan.title)}</h2>
    <div class="week-detail-dates">${formatDay(data.start_date)} – ${formatDay(data.end_date)} · ${minutes} min · ${entryCount(count)}</div>
    <p class="week-detail-focus">${escapeHtml(plan.focus)}</p>
    <div class="week-detail-subhead">Key concepts</div>
    <ul class="concept-list">${plan.concepts.map(c => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
    <div class="week-detail-subhead">Logged this week</div>
  `;

  detail.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => {
      selectedWeek = n + Number(button.dataset.step);
      markSelectedWeek();
      loadWeekDetail();
    });
  });

  if (count === 0) {
    detail.insertAdjacentHTML('beforeend',
      '<div class="placeholder">Nothing logged yet. Pick a topic in the <a href="#log">Log</a> to add an entry.</div>');
    return;
  }
  const list = document.createElement('div');
  data.entries.forEach(entry => list.appendChild(buildEntryItem(entry, true)));
  detail.appendChild(list);
}

async function changePlanStart(event) {
  const plan_start = event.target.value;
  if (!plan_start) return;
  try {
    const response = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan_start })
    });
    if (!response.ok) {
      alert((await response.json()).error);
      return;
    }
    selectedWeek = null;
    loadWeeks();
  } catch (err) {
    console.error('Error saving plan start:', err);
  }
}

// Images
async function loadImages(entryId, container) {
  try {
    const response = await fetch(`${API_BASE}/images/entry/${entryId}`);
    const images = await response.json();

    if (images.length > 0) {
      container.innerHTML = images.map(img => `
        <div class="image-thumbnail">
          <img src="/api/images/${img.id}" alt="${escapeHtml(img.filename)}" />
          <button class="image-delete" onclick="deleteImage(${img.id}, event)">×</button>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading images:', err);
  }
}

async function uploadImage(event) {
  const file = event.target.files[0];
  if (!file) return;

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch(`${API_BASE}/images`, {
      method: 'POST',
      body: formData
    });

    if (response.ok) {
      alert('Image uploaded successfully!');
      event.target.value = '';
    } else {
      const error = await response.json();
      alert(`Upload failed: ${error.error}`);
    }
  } catch (err) {
    console.error('Error uploading image:', err);
    alert('Upload failed');
  }
}

async function deleteImage(imageId, event) {
  event.stopPropagation();
  if (!confirm('Delete this image?')) return;

  try {
    await fetch(`${API_BASE}/images/${imageId}`, { method: 'DELETE' });
    loadEntries();
    loadWeekDetail();
  } catch (err) {
    console.error('Error deleting image:', err);
  }
}

// Entry changes refresh the topic list, stats, strip, plan and week detail
async function submitEntry(event) {
  event.preventDefault();
  if (!selectedTopic) return;

  const entry = {
    topic_id: selectedTopic.id,
    type: document.getElementById('entryType').value,
    date: document.getElementById('entryDate').value,
    minutes: parseInt(document.getElementById('entryMinutes').value),
    confidence: parseInt(document.getElementById('entryConfidence').value),
    body: document.getElementById('entryBody').value,
    source_link: document.getElementById('entrySource').value || null
  };

  try {
    const response = await fetch(`${API_BASE}/entries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });

    if (response.ok) {
      document.getElementById('entryForm').reset();
      loadEntries();
      loadProgress();
      loadTopics();
    }
  } catch (err) {
    console.error('Error submitting entry:', err);
  }
}

async function deleteEntry(entryId) {
  if (!confirm('Delete this entry?')) return;

  try {
    await fetch(`${API_BASE}/entries/${entryId}`, { method: 'DELETE' });
    loadEntries();
    loadProgress();
    loadTopics();
  } catch (err) {
    console.error('Error deleting entry:', err);
  }
}

// Progress
async function loadProgress() {
  try {
    const response = await fetch(`${API_BASE}/progress`);
    const data = await response.json();

    document.getElementById('totalMinutes').textContent = data.total_minutes;
    document.getElementById('entryCount').textContent = data.entry_count;
    document.getElementById('streak').textContent = data.streak;
    document.getElementById('comprehension').textContent =
      data.avg_confidence ? `${Number(data.avg_confidence).toFixed(1)}/5` : '–';

    renderChart(data.chart_data);
  } catch (err) {
    console.error('Error loading progress:', err);
  }
  loadWeeks();
}

function renderChart(data) {
  const chart = document.getElementById('chart');
  chart.innerHTML = '';
  if (!data || data.length === 0) return;

  const maxMinutes = Math.max(...data.map(d => Number(d.minutes)), 1);

  data.forEach(day => {
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    bar.style.height = (Number(day.minutes) / maxMinutes) * 100 + '%';
    bar.title = `${dayString(day.date)}: ${day.minutes} min`;
    chart.appendChild(bar);
  });
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
