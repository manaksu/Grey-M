let selectedTopic = null;
let topics = [];
let entries = [];

const API_BASE = '/api';

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('startBtn').addEventListener('click', showApp);
  document.getElementById('backBtn').addEventListener('click', showInfo);

  loadTopics();
  loadProgress();
  document.getElementById('addTopicBtn').addEventListener('click', addTopic);
  document.getElementById('newTopicInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTopic();
  });
});

const REVIEW_AFTER_DAYS = 7;

function showInfo() {
  document.getElementById('infoView').style.display = 'block';
  document.getElementById('appView').style.display = 'none';
  window.scrollTo(0, 0);
}

function showApp() {
  document.getElementById('infoView').style.display = 'none';
  document.getElementById('appView').style.display = 'block';
  window.scrollTo(0, 0);
}

function localToday() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function dayString(value) {
  return String(value).slice(0, 10);
}

function daysSince(value) {
  const [y, m, d] = dayString(value).split('-').map(Number);
  const then = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((today - then) / 86400000);
}

// Load all topics
async function loadTopics() {
  try {
    const response = await fetch(`${API_BASE}/topics`);
    topics = await response.json();
    renderTopics();
  } catch (err) {
    console.error('Error loading topics:', err);
  }
}

// Render topics list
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

// Select a topic
function selectTopic(topic) {
  selectedTopic = topic;
  selectedWeek = null;
  markSelectedWeek();
  loadEntries();
  renderTopics();
}

// Add new topic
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

// Delete topic
async function deleteTopic(topicId, event) {
  event.stopPropagation();
  if (!confirm('Delete this topic and all its entries?')) return;

  try {
    await fetch(`${API_BASE}/topics/${topicId}`, { method: 'DELETE' });
    if (selectedTopic?.id === topicId) {
      selectedTopic = null;
      document.getElementById('entriesContent').innerHTML = '<p class="placeholder">Select a topic to view or add entries</p>';
    }
    loadTopics();
  } catch (err) {
    console.error('Error deleting topic:', err);
  }
}

// Load entries for selected topic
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

// Render entries
function renderEntries() {
  const content = document.getElementById('entriesContent');

  if (!selectedTopic) {
    content.innerHTML = '<p class="placeholder">Select a topic to view or add entries</p>';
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
    <div id="images-${entry.id}" class="images-list"></div>
    <div class="entry-actions">
      <button class="btn-delete" onclick="deleteEntry(${entry.id})">Delete</button>
    </div>
  `;
  loadImages(entry.id);
  return item;
}

// Week filter
let selectedWeek = null;

async function selectWeek(week) {
  if (selectedWeek === week) {
    clearWeek();
    return;
  }
  selectedWeek = week;
  selectedTopic = null;
  showApp();
  renderTopics();
  markSelectedWeek();
  await loadWeekEntries();
}

function clearWeek() {
  selectedWeek = null;
  markSelectedWeek();
  renderEntries();
}

function markSelectedWeek() {
  document.querySelectorAll('.week-num').forEach(cell => {
    cell.classList.toggle('selected', Number(cell.dataset.week) === selectedWeek);
  });
}

function formatDay(value) {
  const [y, m, d] = dayString(value).split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

async function loadWeekEntries() {
  try {
    const response = await fetch(`${API_BASE}/weeks/${selectedWeek}/entries`);
    renderWeekEntries(await response.json());
  } catch (err) {
    console.error('Error loading week entries:', err);
  }
}

function renderWeekEntries(data) {
  const content = document.getElementById('entriesContent');
  const minutes = data.entries.reduce((sum, e) => sum + e.minutes, 0);
  const count = data.entries.length;

  content.innerHTML = `
    <div class="week-view-header">
      <div>
        <div class="week-view-title">Week ${data.week}</div>
        <div class="week-view-meta">${formatDay(data.start_date)} – ${formatDay(data.end_date)} · ${minutes} min · ${count} ${count === 1 ? 'entry' : 'entries'}</div>
      </div>
      <button class="week-view-clear" onclick="clearWeek()">Clear</button>
    </div>
  `;

  if (count === 0) {
    content.insertAdjacentHTML('beforeend', '<div class="placeholder">No study logged this week</div>');
    return;
  }
  const list = document.createElement('div');
  data.entries.forEach(entry => list.appendChild(buildEntryItem(entry, true)));
  content.appendChild(list);
}

function refreshEntries() {
  if (selectedWeek) loadWeekEntries();
  else loadEntries();
}

// Load images for an entry
async function loadImages(entryId) {
  try {
    const response = await fetch(`${API_BASE}/images/entry/${entryId}`);
    const images = await response.json();
    const container = document.getElementById(`images-${entryId}`);

    if (images.length > 0) {
      container.innerHTML = images.map(img => `
        <div class="image-thumbnail">
          <img src="/api/images/${img.id}" alt="${img.filename}" />
          <button class="image-delete" onclick="deleteImage(${img.id}, event)">×</button>
        </div>
      `).join('');
    }
  } catch (err) {
    console.error('Error loading images:', err);
  }
}

// Upload image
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

// Delete image
async function deleteImage(imageId, event) {
  event.stopPropagation();
  if (!confirm('Delete this image?')) return;

  try {
    await fetch(`${API_BASE}/images/${imageId}`, { method: 'DELETE' });
    refreshEntries();
  } catch (err) {
    console.error('Error deleting image:', err);
  }
}

// Submit entry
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

// Delete entry
async function deleteEntry(entryId) {
  if (!confirm('Delete this entry?')) return;

  try {
    await fetch(`${API_BASE}/entries/${entryId}`, { method: 'DELETE' });
    refreshEntries();
    loadProgress();
    loadTopics();
  } catch (err) {
    console.error('Error deleting entry:', err);
  }
}

// Load progress stats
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

async function loadWeeks() {
  try {
    const response = await fetch(`${API_BASE}/weeks`);
    const data = await response.json();
    const byWeek = new Map(data.weeks.map(w => [w.week, w]));
    const strip = document.getElementById('weekStrip');
    const firstRender = strip.childElementCount === 0;
    strip.innerHTML = '';

    for (let n = 1; n <= data.total_weeks; n++) {
      const cell = document.createElement('button');
      const activity = byWeek.get(n);
      cell.type = 'button';
      cell.className = 'week-num';
      cell.dataset.week = n;
      if (n === data.current_week) cell.classList.add('current');
      else if (n > data.current_week) cell.classList.add('future');
      else if (activity) cell.classList.add('studied');
      cell.disabled = n > data.current_week;
      cell.textContent = n;
      cell.title = activity
        ? `Week ${n} · ${activity.minutes} min · ${activity.entries} ${activity.entries === 1 ? 'entry' : 'entries'}`
        : `Week ${n} · no study logged`;
      cell.addEventListener('click', () => selectWeek(n));
      strip.appendChild(cell);
    }
    markSelectedWeek();

    const current = strip.querySelector('.current');
    if (firstRender && current) {
      strip.scrollLeft = current.offsetLeft - strip.clientWidth / 2;
    }
  } catch (err) {
    console.error('Error loading weeks:', err);
  }
}

// Render 14-day chart
function renderChart(data) {
  const chart = document.getElementById('chart');
  chart.innerHTML = '';

  if (!data || data.length === 0) return;

  const maxMinutes = Math.max(...data.map(d => Number(d.minutes)), 1);

  data.forEach(day => {
    const bar = document.createElement('div');
    bar.className = 'chart-bar';
    const height = (Number(day.minutes) / maxMinutes) * 100;
    bar.style.height = height + '%';
    bar.title = `${dayString(day.date)}: ${day.minutes} min`;
    chart.appendChild(bar);
  });
}

// Utility function
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
