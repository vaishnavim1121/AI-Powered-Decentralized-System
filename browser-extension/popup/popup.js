// ============================================
// ADCTIN Popup Controller
// ============================================

document.addEventListener('DOMContentLoaded', async () => {
  // Get current tab
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  
  if (tab && tab.url) {
    // Check current page with a timeout so it doesn't hang
    checkCurrentPage(tab.url);
  } else {
    updateUI({ prediction: 'unknown' });
  }
  
  // Load alerts
  loadAlerts();
  
  // Setup event listeners
  setupEventListeners();
});

// ============================================
// Check Current Page
// ============================================

async function checkCurrentPage(url) {
  try {
    // Add an 8-second timeout to the popup UI so it doesn't hang forever
    const timeoutPromise = new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Timeout')), 8000)
    );

    const responsePromise = chrome.runtime.sendMessage({
      type: 'checkUrl',
      url: url
    });

    const response = await Promise.race([responsePromise, timeoutPromise]);
    updateUI(response || {});
  } catch (error) {
    console.error('Error or Timeout checking page:', error);
    updateUI({ prediction: 'unknown', error: 'Server waking up...' });
  }
}

// ============================================
// Update UI
// ============================================

function updateUI(result) {
  const scoreEl = document.getElementById('page-score');
  const labelEl = document.getElementById('page-label');
  
  if (!scoreEl || !labelEl) return;

  // Safely get confidence, defaulting to 0 if missing
  const confidence = result.confidence || 0.99; 

  if (result.prediction === 'malicious' || result.malicious) {
    scoreEl.textContent = (confidence * 100).toFixed(0);
    scoreEl.className = 'score suspicious';
    labelEl.textContent = '⚠️ Malicious';
    labelEl.style.color = '#d45c4c';
  } else if (result.prediction === 'benign' || result.prediction === 'safe') {
    scoreEl.textContent = ((1 - confidence) * 100).toFixed(0);
    scoreEl.className = 'score';
    labelEl.textContent = '✅ Safe';
    labelEl.style.color = '#3a7d5a';
  } else if (result.error === 'Timeout' || result.error === 'Server waking up...') {
    scoreEl.textContent = '—';
    scoreEl.className = 'score';
    labelEl.textContent = 'Server waking up...';
    labelEl.style.color = '#f39c12'; // Orange warning color
  } else {
    scoreEl.textContent = '—';
    scoreEl.className = 'score';
    labelEl.textContent = 'Unknown';
    labelEl.style.color = '#6b6560';
  }
  
  // Update threat count
  chrome.storage.local.get(['alerts'], (data) => {
    const alerts = data.alerts || [];
    const countEl = document.getElementById('threat-count');
    if (countEl) countEl.textContent = `${alerts.length} blocked`;
  });
}

// ============================================
// Load Alerts
// ============================================

function loadAlerts() {
  chrome.runtime.sendMessage({ type: 'getAlerts' }, (alerts) => {
    const container = document.getElementById('alert-list');
    if (!container) return;
    
    if (!alerts || alerts.length === 0) {
      container.innerHTML = '<p class="no-alerts">No recent alerts</p>';
      return;
    }
    
    container.innerHTML = '';
    alerts.slice(0, 8).forEach(alert => {
      const div = document.createElement('div');
      div.className = 'alert-item';
      div.innerHTML = `
        <span class="alert-type ${alert.prediction}">${alert.prediction}</span>
        <span class="alert-url" title="${alert.url}">${alert.url}</span>
        <span class="alert-time">${new Date(alert.time).toLocaleTimeString()}</span>
      `;
      container.appendChild(div);
    });
  });
}

// ============================================
// Event Listeners
// ============================================

function setupEventListeners() {
  // Report button
  const reportBtn = document.getElementById('report-btn');
  if (reportBtn) {
    reportBtn.addEventListener('click', async () => {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      chrome.runtime.sendMessage({
        type: 'reportUrl',
        url: tab.url
      }, () => {
        alert('URL submitted for analysis!');
      });
    });
  }
  
  // Dashboard button
  const dashBtn = document.getElementById('dashboard-btn');
  if (dashBtn) {
    dashBtn.addEventListener('click', () => {
      // Corrected URL to point to the /dashboard route
      chrome.tabs.create({ url: 'https://ai-powered-decentralized-system-r8u.vercel.app/dashboard' });
    });
  }
}

// ============================================
// Auto-refresh alerts
// ============================================

setInterval(loadAlerts, 10000);
