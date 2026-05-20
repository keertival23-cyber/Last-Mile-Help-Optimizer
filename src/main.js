import './style.css';

// State
let requests = [];
let helpers = [];
let matchesCount = 0;

// DOM Elements
const requestForm = document.getElementById('request-form');
const helperForm = document.getElementById('helper-form');

const totalRequestsEl = document.getElementById('total-requests');
const totalHelpersEl = document.getElementById('total-helpers');
const totalMatchesEl = document.getElementById('total-matches');

const requestsListEl = document.getElementById('requests-list');
const emptyRequestsEl = document.getElementById('empty-requests');

const helpersListEl = document.getElementById('helpers-list');
const emptyHelpersEl = document.getElementById('empty-helpers');
const seedDemoBtn = document.getElementById('seed-demo');

// Utility to generate random ID
const generateId = () => Math.random().toString(36).substr(2, 9);

// Pre-defined city coordinates for accurate distance calculations
const cityCoordinates = {
  'belagavi': { lat: 15.8497, lon: 74.4977 },
  'belgaum': { lat: 15.8497, lon: 74.4977 },
  'dharwad': { lat: 15.4589, lon: 75.0078 },
  'hubli': { lat: 15.3647, lon: 75.1240 },
  'bangalore': { lat: 12.9716, lon: 77.5946 },
  'bengaluru': { lat: 12.9716, lon: 77.5946 },
  'mysore': { lat: 12.2958, lon: 76.6394 },
  'mangalore': { lat: 12.9141, lon: 74.8560 }
};

// Haversine formula for actual geographic distance
function getDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return R * c; 
}

function calculateDistance(loc1, loc2) {
  const l1 = loc1.toLowerCase().trim();
  const l2 = loc2.toLowerCase().trim();
  
  if (l1 === l2) return 0;
  
  if (cityCoordinates[l1] && cityCoordinates[l2]) {
    return getDistance(
      cityCoordinates[l1].lat, cityCoordinates[l1].lon,
      cityCoordinates[l2].lat, cityCoordinates[l2].lon
    );
  }
  
  // Fallback distance if city is not in our database
  return Math.floor(Math.random() * 50) + 50; 
}

// Add Request
requestForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = document.getElementById('req-name').value;
  const type = document.getElementById('req-type').value;
  const location = document.getElementById('req-location').value;
  
  const newRequest = {
    id: generateId(),
    name,
    type,
    location,
    status: 'Pending',
    matchResult: null
  };
  
  requests.push(newRequest);
  
  // Reset form
  requestForm.reset();
  
  // Update UI
  updateDashboard();
  renderRequests();
});

// Add Helper
helperForm.addEventListener('submit', (e) => {
  e.preventDefault();
  
  const name = document.getElementById('help-name').value;
  const type = document.getElementById('help-type').value;
  const location = document.getElementById('help-location').value;
  
  const newHelper = {
    id: generateId(),
    name,
    type,
    location,
    assigned: false // tracks if helper is already assigned
  };
  
  helpers.push(newHelper);
  
  // Reset form
  helperForm.reset();
  
  // Update UI
  updateDashboard();
  renderHelpers();
});

// Seed demo data for quick presentations
function seedDemo() {
  // reset state
  requests = [];
  helpers = [];
  matchesCount = 0;

  // sample helpers
  helpers.push(
    { id: generateId(), name: 'Aisha', type: 'Blood', location: 'Bengaluru', assigned: false },
    { id: generateId(), name: 'Rahul', type: 'Transport', location: 'Belagavi', assigned: false },
    { id: generateId(), name: 'Maya', type: 'Medicine', location: 'Mysore', assigned: false },
    { id: generateId(), name: 'Vikram', type: 'Blood', location: 'Belgaum', assigned: false }
  );

  // sample requests
  requests.push(
    { id: generateId(), name: 'Ravi', type: 'Blood', location: 'Bengaluru', status: 'Pending', matchResult: null },
    { id: generateId(), name: 'Sita', type: 'Transport', location: 'Belagavi', status: 'Pending', matchResult: null },
    { id: generateId(), name: 'Leena', type: 'Medicine', location: 'Mysore', status: 'Pending', matchResult: null }
  );

  updateDashboard();
  renderHelpers();
  renderRequests();
}

if (seedDemoBtn) seedDemoBtn.addEventListener('click', seedDemo);

// Find Best Match Algorithm
window.findMatch = (requestId) => {
  const request = requests.find(r => r.id === requestId);
  if (!request) return;

  // Filter available helpers by type
  const availableHelpers = helpers.filter(h => h.type === request.type && !h.assigned);
  
  if (availableHelpers.length === 0) {
    request.status = 'No Match';
    request.matchResult = {
      message: 'No Match Found',
      details: `No available helpers found for type: ${request.type}`
    };
    renderRequests();
    return;
  }

  // Calculate scores based on distance/location
  let bestMatch = null;
  let minDistance = Infinity;
  let simulatedDistance = "";

  availableHelpers.forEach(helper => {
    const distance = calculateDistance(request.location, helper.location);

    if (distance < minDistance) {
      minDistance = distance;
      bestMatch = helper;
    }
  });

  // Format distance string for display
  if (minDistance === 0) {
    simulatedDistance = "< 1 km away";
  } else {
    simulatedDistance = `${minDistance.toFixed(1)} km away`;
  }

  // Execute Match
  if (bestMatch) {
    bestMatch.assigned = true;
    request.status = 'Matched';
    request.matchResult = {
      helperName: bestMatch.name,
      distance: simulatedDistance
    };
    matchesCount++;
    
    updateDashboard();
    renderRequests();
    renderHelpers(); // re-render to potentially show assigned status or hide them
  }
};

// Render Functions
function updateDashboard() {
  totalRequestsEl.textContent = requests.length;
  totalHelpersEl.textContent = helpers.length;
  totalMatchesEl.textContent = matchesCount;
}

function renderRequests() {
  if (requests.length === 0) {
    emptyRequestsEl.style.display = 'block';
    requestsListEl.innerHTML = '';
    return;
  }
  
  emptyRequestsEl.style.display = 'none';
  requestsListEl.innerHTML = '';
  
  // Render requests in reverse chronological order (newest first)
  [...requests].reverse().forEach(req => {
    const item = document.createElement('div');
    item.className = 'request-item';
    
    let statusClass = 'status-pending';
    if (req.status === 'Matched') statusClass = 'status-matched';
    if (req.status === 'No Match') statusClass = 'status-nomatch';

    let matchResultHtml = '';
    
    if (req.status === 'Matched' && req.matchResult) {
      matchResultHtml = `
        <div class="match-result-card success">
          <strong>✅ Matched!</strong>
          Helper: ${req.matchResult.helperName}<br>
          Distance: ${req.matchResult.distance}
        </div>
      `;
    } else if (req.status === 'No Match' && req.matchResult) {
      matchResultHtml = `
        <div class="match-result-card error">
          <strong>❌ ${req.matchResult.message}</strong>
          ${req.matchResult.details}
        </div>
      `;
    }

    item.innerHTML = `
      <div class="item-header">
        <div class="item-title">${req.name}</div>
        <div class="item-type">${req.type}</div>
      </div>
      <div class="item-location">📍 ${req.location}</div>
      <div class="status-badge ${statusClass}">${req.status}</div>
      
      ${matchResultHtml}
      
      ${req.status === 'Pending' || req.status === 'No Match' ? 
        `<button class="btn btn-match" onclick="findMatch('${req.id}')">Find Best Match</button>` 
        : ''}
    `;
    
    requestsListEl.appendChild(item);
  });
}

function renderHelpers() {
  if (helpers.length === 0) {
    emptyHelpersEl.style.display = 'block';
    helpersListEl.innerHTML = '';
    return;
  }
  
  emptyHelpersEl.style.display = 'none';
  helpersListEl.innerHTML = '';
  
  [...helpers].reverse().forEach(helper => {
    const item = document.createElement('div');
    item.className = 'helper-item';
    item.style.opacity = helper.assigned ? '0.6' : '1';
    
    item.innerHTML = `
      <div class="item-header">
        <div class="item-title">${helper.name} ${helper.assigned ? '(Assigned)' : ''}</div>
        <div class="item-type">${helper.type}</div>
      </div>
      <div class="item-location">📍 ${helper.location}</div>
    `;
    
    helpersListEl.appendChild(item);
  });
}
