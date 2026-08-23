// Demo Blockchain Voting System - Frontend Simulation
// No real wallet connection, no real blockchain transactions.

const state = {
  admin: '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC',
  accounts: [
    '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC', // Admin
    '0x90F79bf6EB2c4f870365E785982E1f101E93b906', // Voter A
    '0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65', // Voter B
    '0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc', // Voter C
    '0x976EA74026E726554dB657fA54763abd0C3a0aa9'  // Unregistered
  ],
  electionName: 'Student Council Election 2026',
  status: 'NOT_STARTED',
  connected: null,
  candidates: [],
  registeredVoters: [],
  hasVoted: {},
  totalVotes: 0,
  startTime: null,
  endTime: null,
  logs: []
};

let barChart = null;
let pieChart = null;

const accountSelect = document.getElementById('accountSelect');
const voterAddressSelect = document.getElementById('voterAddressSelect');

// Initialize dummy accounts in selects
function initAccounts() {
  state.accounts.forEach(addr => {
    const opt1 = document.createElement('option');
    opt1.value = addr;
    opt1.textContent = shortAddress(addr);
    accountSelect.appendChild(opt1);

    if (addr !== state.admin) {
      const opt2 = document.createElement('option');
      opt2.value = addr;
      opt2.textContent = shortAddress(addr);
      voterAddressSelect.appendChild(opt2);
    }
  });
}

function shortAddress(addr) {
  return addr.length > 12 ? addr.slice(0, 8) + '...' + addr.slice(-6) : addr;
}

function addLog(type, message) {
  const now = new Date();
  state.logs.unshift({
    time: now.toLocaleTimeString(),
    type,
    message
  });
  renderEventLog();
}

function connectWallet(address) {
  state.connected = address;
  document.getElementById('connectedAddress').textContent = shortAddress(address);
  document.getElementById('voterConnectedAddress').textContent = shortAddress(address);
  addLog('CONNECT', `Demo wallet connected: ${shortAddress(address)}`);
  renderAll();
}

function showError(message) {
  const voteMessage = document.getElementById('voteMessage');
  if (voteMessage) {
    voteMessage.textContent = message;
    voteMessage.className = 'vote-message error';
  }
}

function showSuccess(message) {
  const voteMessage = document.getElementById('voteMessage');
  if (voteMessage) {
    voteMessage.textContent = message;
    voteMessage.className = 'vote-message success';
  }
}

// Admin functions
function addCandidate() {
  if (state.status !== 'NOT_STARTED') {
    showError('Cannot add candidate after election has started.');
    return;
  }
  const name = document.getElementById('candidateName').value.trim();
  const party = document.getElementById('candidateParty').value.trim();
  if (!name) {
    showError('Candidate name cannot be empty.');
    return;
  }
  const newCandidate = {
    id: state.candidates.length,
    name,
    party: party || 'Independent',
    votes: 0
  };
  state.candidates.push(newCandidate);
  document.getElementById('candidateName').value = '';
  document.getElementById('candidateParty').value = '';
  addLog('CANDIDATE_ADDED', `Candidate "${name}" (${newCandidate.party}) added with ID ${newCandidate.id}`);
  renderAll();
}

function registerVoter() {
  if (state.status !== 'NOT_STARTED') {
    showError('Cannot register voter after election has started.');
    return;
  }
  const address = voterAddressSelect.value;
  if (!address) {
    showError('Please select a voter address.');
    return;
  }
  if (state.registeredVoters.includes(address)) {
    showError('Voter already registered.');
    return;
  }
  state.registeredVoters.push(address);
  state.hasVoted[address] = false;
  addLog('VOTER_REGISTERED', `Voter ${shortAddress(address)} registered.`);
  renderAll();
}

function startElection() {
  if (state.status !== 'NOT_STARTED') {
    showError('Election has already started or ended.');
    return;
  }
  const duration = parseInt(document.getElementById('durationMinutes').value, 10);
  if (!duration || duration < 1) {
    showError('Duration must be at least 1 minute.');
    return;
  }
  state.status = 'ACTIVE';
  state.startTime = new Date();
  state.endTime = new Date(Date.now() + duration * 60000);
  addLog('ELECTION_STARTED', `Election started for ${duration} minute(s).`);
  renderAll();
}

function endElection() {
  if (state.status !== 'ACTIVE') {
    showError('Election is not active.');
    return;
  }
  state.status = 'ENDED';
  state.endTime = new Date();
  addLog('ELECTION_ENDED', 'Election ended by admin.');
  renderAll();
}

// Voter functions
function vote(candidateId) {
  if (!state.connected) {
    showError('Please connect a demo wallet first.');
    return;
  }
  if (state.connected !== state.admin && state.status !== 'ACTIVE') {
    showError('Election is not active.');
    return;
  }
  if (state.connected === state.admin) {
    showError('Admin cannot vote in this demo.');
    return;
  }
  if (!state.registeredVoters.includes(state.connected)) {
    showError('Voter is not registered.');
    return;
  }
  if (state.hasVoted[state.connected]) {
    showError('Voter has already voted.');
    return;
  }
  const candidate = state.candidates.find(c => c.id === candidateId);
  if (!candidate) {
    showError('Invalid candidate ID.');
    return;
  }
  candidate.votes++;
  state.totalVotes++;
  state.hasVoted[state.connected] = true;
  addLog('VOTE_CAST', `Vote recorded from ${shortAddress(state.connected)} (candidate hidden for privacy)`);
  renderAll();
  showSuccess('Vote successfully recorded.');
}

// Render functions
function renderElectionStatus() {
  document.getElementById('electionName').textContent = state.electionName;
  document.getElementById('electionStatusBadge').textContent = state.status;
  const badge = document.getElementById('electionStatusBadge');
  badge.className = 'badge';
  if (state.status === 'ACTIVE') badge.classList.add('active');
  if (state.status === 'ENDED') badge.classList.add('ended');

  document.getElementById('startTime').textContent = state.startTime ? state.startTime.toLocaleString() : '—';
  document.getElementById('endTime').textContent = state.endTime ? state.endTime.toLocaleString() : '—';
  document.getElementById('totalVotesAdmin').textContent = state.totalVotes;
  document.getElementById('voterElectionStatus').textContent = state.status;
}

function renderAdminCandidateTable() {
  const tbody = document.querySelector('#adminCandidateTable tbody');
  tbody.innerHTML = '';
  state.candidates.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.id}</td><td>${c.name}</td><td>${c.party}</td><td>${c.votes}</td>`;
    tbody.appendChild(tr);
  });
}

function renderVoterCandidates() {
  const tbody = document.querySelector('#voterCandidateTable tbody');
  tbody.innerHTML = '';
  state.candidates.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.id}</td><td>${c.name}</td><td>${c.party}</td>
      <td><button class="btn btn-primary" onclick="vote(${c.id})">Vote</button></td>`;
    tbody.appendChild(tr);
  });

  const elig = document.getElementById('eligibilityStatus');
  if (!state.connected) {
    elig.textContent = 'Unknown';
  } else if (state.registeredVoters.includes(state.connected)) {
    elig.textContent = 'Registered ✅';
  } else {
    elig.textContent = 'Not Registered ❌';
  }

  if (state.hasVoted[state.connected]) {
    showSuccess('You have already voted.');
  }
}

function renderRegisteredVoters() {
  const list = document.getElementById('registeredVotersList');
  list.innerHTML = '';
  state.registeredVoters.forEach(addr => {
    const li = document.createElement('li');
    li.textContent = `${shortAddress(addr)} ${state.hasVoted[addr] ? '✅ voted' : '⏳ pending'}`;
    list.appendChild(li);
  });
}

function renderResultsTable() {
  const tbody = document.querySelector('#resultsTable tbody');
  tbody.innerHTML = '';
  state.candidates.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.id}</td><td>${c.name}</td><td>${c.party}</td><td>${c.votes}</td>`;
    tbody.appendChild(tr);
  });
}

function renderWinner() {
  const winnerDiv = document.getElementById('winnerDisplay');
  if (state.status !== 'ENDED' || state.candidates.length === 0) {
    winnerDiv.textContent = 'Winner will be displayed after election ends.';
    return;
  }
  const maxVotes = Math.max(...state.candidates.map(c => c.votes));
  const winners = state.candidates.filter(c => c.votes === maxVotes);
  if (winners.length > 1) {
    winnerDiv.textContent = `⚠️ Tie between: ${winners.map(w => w.name).join(', ')} (${maxVotes} votes each)`;
  } else {
    winnerDiv.textContent = `🏆 Winner: ${winners[0].name} (${maxVotes} votes)`;
  }
}

function renderCharts() {
  if (typeof Chart === 'undefined') return;

  const candidates = state.candidates;
  const names = candidates.map(c => c.name);
  const votes = candidates.map(c => c.votes);

  if (barChart) barChart.destroy();
  if (pieChart) pieChart.destroy();

  const barCtx = document.getElementById('resultsBarChart').getContext('2d');
  barChart = new Chart(barCtx, {
    type: 'bar',
    data: {
      labels: names,
      datasets: [{
        label: 'Vote Count',
        data: votes,
        backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
        borderRadius: 8
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Candidate Vote Counts' }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { stepSize: 1 }
        }
      }
    }
  });

  const pieCtx = document.getElementById('resultsPieChart').getContext('2d');
  pieChart = new Chart(pieCtx, {
    type: 'pie',
    data: {
      labels: names,
      datasets: [{
        label: 'Vote Distribution',
        data: votes,
        backgroundColor: ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']
      }]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: 'Vote Distribution' }
      }
    }
  });
}

function renderEventLog() {
  const tbody = document.querySelector('#eventLogTable tbody');
  tbody.innerHTML = '';
  state.logs.slice(0, 50).forEach(log => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${log.time}</td><td>${log.type}</td><td>${log.message}</td>`;
    tbody.appendChild(tr);
  });
}

function renderAll() {
  renderElectionStatus();
  renderAdminCandidateTable();
  renderVoterCandidates();
  renderRegisteredVoters();
  renderResultsTable();
  renderWinner();
  renderCharts();
  renderEventLog();
}

// Event listeners
document.getElementById('connectWalletBtn').addEventListener('click', () => {
  const selected = accountSelect.value;
  if (!selected) {
    showError('Please select a demo wallet.');
    return;
  }
  connectWallet(selected);
});

document.getElementById('addCandidateBtn').addEventListener('click', addCandidate);
document.getElementById('registerVoterBtn').addEventListener('click', registerVoter);
document.getElementById('startElectionBtn').addEventListener('click', startElection);
document.getElementById('endElectionBtn').addEventListener('click', endElection);

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', function() {
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    const tabId = this.dataset.tab;
    document.getElementById(tabId).classList.add('active');
    this.classList.add('active');
    renderAll();
  });
});

// Initialize
initAccounts();
renderAll();