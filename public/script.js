const socket = io('http://localhost:3000');
const eventsDiv = document.getElementById('events');
const totalRegistrationsSpan = document.getElementById('totalRegistrations');
const toastEl = document.getElementById('toast');
const toastBody = document.getElementById('toastBody');
const bsToast = new bootstrap.Toast(toastEl);

socket.on('eventsUpdate', (data) => {
    eventsDiv.innerHTML = '';
    data.forEach(event => {
        const card = document.createElement('div');
        card.className = 'col-md-4';
        card.innerHTML = `
            <div class="card shadow-sm border-danger p-3">
                <h5 class="card-title">${event.name}</h5>
                <p class="card-text">${event.description}</p>
                <p class="card-text"><small>Date: ${event.date}</small></p>
            </div>
        `;
        eventsDiv.appendChild(card);
    });
});

socket.on('registrationCount', (count) => {
    totalRegistrationsSpan.textContent = count;
    toastBody.textContent = `Total Registrations: ${count}`;
    bsToast.show();
});

// Registration form
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const event_id = document.getElementById('eventId').value;
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;

    await fetch('/events/register', {
        method: 'POST',
        headers: {'Content-Type':'application/json'},
        body: JSON.stringify({event_id, name, email})
    });

    e.target.reset();
});
