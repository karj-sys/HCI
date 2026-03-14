/**
 * Application state - Reducing short-term memory load
 */
let selectedTimeElement = null;
let dataStore = {}; 
let currentViewDate = new Date(); 
let selectedDate = new Date().getDate(); 

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/**
 * Offering Informative Feedback & Consistency
 */
function startBooking() {
    const nav = document.getElementById('mainNav');
    nav.classList.add('visible');
    showPage('portal');
}

function showPage(pageId) {
    const nav = document.getElementById('mainNav');
    const pages = document.querySelectorAll('.page');
    
    pages.forEach(p => {
        p.classList.remove('active');
        setTimeout(() => { if(!p.classList.contains('active')) p.style.display = 'none'; }, 600);
    });

    const activePage = document.getElementById(pageId);
    activePage.style.display = 'block';
    
    setTimeout(() => {
        activePage.classList.add('active');
    }, 50);

    if (pageId === 'landing') {
        nav.classList.remove('visible');
    } else {
        nav.classList.add('visible');
        initCalendar();
        refreshScheduleUI();
    }
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
}

/**
 * ISO/IEC 25010: Learnability & Operability
 */
function changeMonth(step) {
    currentViewDate.setMonth(currentViewDate.getMonth() + step);
    initCalendar();
    refreshScheduleUI();
}

function initCalendar() {
    const grid = document.getElementById('calendarGrid');
    const display = document.getElementById('currentMonthDisplay');
    
    const year = currentViewDate.getFullYear();
    const month = currentViewDate.getMonth();
    
    display.innerText = `${months[month]} ${year}`;
    grid.innerHTML = '';

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = new Date();

    for (let e = 0; e < firstDay; e++) {
        const empty = document.createElement('div');
        empty.className = 'day-box empty';
        grid.appendChild(empty);
    }

    for (let i = 1; i <= daysInMonth; i++) {
        const day = document.createElement('div');
        const isToday = today.getDate() === i && today.getMonth() === month && today.getFullYear() === year;
        const isActive = selectedDate === i;

        day.className = `day-box ${isToday ? 'today' : ''} ${isActive ? 'active-date' : ''}`;
        day.innerText = i;
        day.setAttribute('role', 'gridcell');
        day.setAttribute('aria-label', `${months[month]} ${i}, ${year}`);
        
        day.onclick = () => {
            selectedDate = i;
            document.querySelectorAll('.day-box').forEach(db => db.classList.remove('active-date'));
            day.classList.add('active-date');
            refreshScheduleUI();
        };
        grid.appendChild(day);
    }
}

/**
 * Shneiderman Rule: Strive for Consistency
 */
function refreshScheduleUI() {
    const monthName = months[currentViewDate.getMonth()];
    const storageKey = `${monthName}-${selectedDate}-${currentViewDate.getFullYear()}`;
    
    document.getElementById('formTitle').innerText = `Schedule for ${monthName} ${selectedDate}`;
    const picker = document.getElementById('timePicker');
    picker.innerHTML = '';
    
    const now = new Date();
    const dayAppointments = dataStore[storageKey] || [];

    for (let h = 9; h <= 17; h++) {
        const timeStr = `${h > 12 ? h - 12 : h}${h >= 12 ? 'PM' : 'AM'}`;
        const btn = document.createElement('button');
        btn.className = 'slot-btn';
        btn.innerText = timeStr;
        btn.setAttribute('aria-pressed', 'false');

        if (currentViewDate.toDateString() === now.toDateString() && h < now.getHours()) {
            btn.classList.add('past');
            btn.setAttribute('aria-disabled', 'true');
        }

        if (dayAppointments.some(a => a.time === timeStr)) {
            btn.classList.add('disabled');
            btn.setAttribute('aria-disabled', 'true');
        }

        btn.onclick = () => {
            if (btn.classList.contains('disabled') || btn.classList.contains('past')) return;
            if (selectedTimeElement) {
                selectedTimeElement.classList.remove('selected');
                selectedTimeElement.setAttribute('aria-pressed', 'false');
            }
            btn.classList.add('selected');
            btn.setAttribute('aria-pressed', 'true');
            selectedTimeElement = btn;
        };
        picker.appendChild(btn);
    }
    updateQueueAndTimeline();
}

/**
 * Rule: Error Prevention & Informative Feedback
 */
function bookAppointment() {
    const nameInput = document.getElementById('patientName');
    const reasonInput = document.getElementById('visitReason');
    const name = nameInput.value.trim();
    const reason = reasonInput.value;
    const monthName = months[currentViewDate.getMonth()];
    const storageKey = `${monthName}-${selectedDate}-${currentViewDate.getFullYear()}`;

    // Error Prevention
    if (!name || !reason || !selectedTimeElement) {
        alert("Action Required: Please provide the pet's name, reason for visit, and select a time slot.");
        return;
    }

    const time = selectedTimeElement.innerText;
    if (!dataStore[storageKey]) dataStore[storageKey] = [];
    
    const appt = { 
        name, 
        reason, 
        time, 
        id: Date.now(), 
        dateString: `${monthName} ${selectedDate}` 
    };
    
    dataStore[storageKey].push(appt);
    
    // Feedback
    updateQueueAndTimeline();
    openModal(appt);
    
    // Reset state
    nameInput.value = '';
    reasonInput.selectedIndex = 0;
    selectedTimeElement = null;
    refreshScheduleUI();
}

function updateQueueAndTimeline() {
    const qList = document.getElementById('queueList');
    const tList = document.getElementById('timelineList');
    qList.innerHTML = '';
    tList.innerHTML = '';
    
    const monthName = months[currentViewDate.getMonth()];
    const storageKey = `${monthName}-${selectedDate}-${currentViewDate.getFullYear()}`;
    const dayAppointments = (dataStore[storageKey] || []).sort((a, b) => a.time.localeCompare(b.time));

    dayAppointments.forEach((appt, index) => {
        const div = document.createElement('div');
        div.className = 'queue-item';
        div.innerHTML = `<div><strong>${appt.time} | ${appt.dateString}</strong><br>${appt.name}<small>Reason: ${appt.reason}</small></div>
                         <button class="btn-cancel" onclick="cancelAppt(${appt.id})" aria-label="Cancel appointment for ${appt.name}">Cancel</button>`;
        qList.appendChild(div);

        const dot = document.createElement('div');
        dot.className = 'dot';
        dot.style.top = `${(index * 95) + 10}px`; 
        tList.appendChild(dot);

        const label = document.createElement('div');
        label.style.padding = '0 0 35px 0';
        label.innerHTML = `<small>${appt.time} - ${appt.dateString}</small><br><strong>${appt.name}</strong><br><span style="font-size:0.8rem; color:var(--teal-dark)">Plan: ${appt.reason}</span>`;
        tList.appendChild(label);
    });
}

/**
 * Rule: Permit Easy Reversal of Actions
 */
function cancelAppt(id) {
    if(confirm("Are you sure you want to cancel this appointment?")) {
        const monthName = months[currentViewDate.getMonth()];
        const storageKey = `${monthName}-${selectedDate}-${currentViewDate.getFullYear()}`;
        dataStore[storageKey] = dataStore[storageKey].filter(a => a.id !== id);
        refreshScheduleUI();
    }
}

function openModal(appt) {
    document.getElementById('modalDetails').innerText = `Appointment confirmed for ${appt.name} (${appt.reason}) on ${appt.dateString} at ${appt.time}.`;
    document.getElementById('modalOverlay').style.display = 'flex';
}

function closeModal() {
    document.getElementById('modalOverlay').style.display = 'none';
}

// Initializing the application (Operability)
initCalendar();
refreshScheduleUI();