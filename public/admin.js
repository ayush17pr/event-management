const socket = io('http://localhost:3000');

const totalRegistrationsSpan = document.getElementById('totalRegistrations');
const todayRegistrationsSpan = document.getElementById('todayRegistrations');
const popularEventSpan = document.getElementById('popularEvent');
const registrationTable = document.getElementById('registrationTable');
const searchInput = document.getElementById('searchInput');
const toastEl = document.getElementById('toast');
const toastBody = document.getElementById('toastBody');
const bsToast = new bootstrap.Toast(toastEl);
const ctx = document.getElementById('registrationChart').getContext('2d');

let chart;
let allRegistrations = [];

// Load registrations and stats
async function loadRegistrations() {
    const res = await fetch('/events/registrations');
    const data = await res.json();
    allRegistrations = data;

    updateTable(data);

    totalRegistrationsSpan.textContent = data.length;

    const today = new Date().toISOString().split('T')[0];
    const todayCount = data.filter(r => r.registered_at.startsWith(today)).length;
    todayRegistrationsSpan.textContent = todayCount;

    const eventCounts = {};
    data.forEach(r => {
        eventCounts[r.event_name] = (eventCounts[r.event_name] || 0) + 1;
    });

    let maxEvent = "-";
    if (Object.keys(eventCounts).length > 0) {
        maxEvent = Object.keys(eventCounts).reduce((a, b) => eventCounts[a] > eventCounts[b] ? a : b);
    }
    popularEventSpan.textContent = maxEvent;

    const labels = Object.keys(eventCounts);
    const counts = Object.values(eventCounts);

    if(chart) chart.destroy();
    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Registrations per Event',
                data: counts,
                backgroundColor: 'rgba(255, 99, 132, 0.7)'
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } }
        }
    });
}

// Update table with search filter
function updateTable(data) {
    const query = searchInput.value.toLowerCase();
    const filtered = data.filter(r => r.name.toLowerCase().includes(query) || r.email.toLowerCase().includes(query) || r.event_name.toLowerCase().includes(query));
    registrationTable.innerHTML = '';
    filtered.forEach(r => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${r.id}</td>
            <td>${r.name}</td>
            <td>${r.email}</td>
            <td>${r.event_name}</td>
            <td>${new Date(r.registered_at).toLocaleString()}</td>
        `;
        registrationTable.appendChild(row);
    });
}

// Initial load
loadRegistrations();

// Search input event
searchInput.addEventListener('input', () => updateTable(allRegistrations));

// Real-time registration update
socket.on('registrationCount', () => {
    loadRegistrations();
    toastBody.textContent = "New Registration!";
    bsToast.show();
});
