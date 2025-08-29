`script.js`
javascript
// Utility: query helpers
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));

// Mobile nav toggle
const menuBtn = $('#menuBtn');
const nav = $('#nav');
menuBtn.addEventListener('click', () => {
    const open = nav.style.display === 'flex';
    nav.style.display = open ? 'none' : 'flex';
    menuBtn.setAttribute('aria-expanded', String(!open));
});
$$('nav a').forEach(a => a.addEventListener('click', () => { if (innerWidth < 860) nav.style.display = 'none'; }));

// Hero slideshow
const slides = $$('.hero .slides img');
let slideIndex = 0;
function showSlide(i) { slides.forEach((img, idx) => img.classList.toggle('active', idx === i)); }
function rotateSlides() { slideIndex = (slideIndex + 1) % slides.length; showSlide(slideIndex); }
showSlide(0); setInterval(rotateSlides, 4500);

// Established: 2 years before today
(function setEstablished() {
    const now = new Date();
    const est = new Date(now);
    est.setFullYear(now.getFullYear() - 2);
    const opts = { year: 'numeric', month: 'long', day: 'numeric' };
    $('#established').textContent = `Established ${est.toLocaleDateString(undefined, opts)}`;
})();

// Footer year
$('#year').textContent = new Date().getFullYear();

// Tabs
const tabs = $$('.tab');
const panels = $$('.tab-panel');
const modal = $('#modal');
const modalBody = $('#modalBody');
const modalClose = $('#modalClose');

function activateTab(name) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    panels.forEach(p => p.classList.toggle('active', p.id === `tab-${name}`));
}

tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        activateTab(tab.dataset.tab);
        // open quick details in modal for extra "interactive" pop
        modalBody.innerHTML = $(`#tab-${tab.dataset.tab}`).innerHTML;
        modal.showModal();
    });
});
modalClose.addEventListener('click', () => modal.close());

// Gallery Zoom (simple modal reuse)
$$('#gallery .masonry img').forEach(img => {
    img.addEventListener('click', () => {
        modalBody.innerHTML = `<img src="${img.src}" alt="${img.alt}" style="width:100%">`;
        modal.showModal();
    });
});

// Toast helper
const toast = $('#toast');
function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2600);
}

// Booking form with localStorage + simple validation
const bookingForm = $('#bookingForm');
const bookingList = $('#bookingList');
const bookingsCard = $('#bookingsCard');

function loadBookings() {
    const list = JSON.parse(localStorage.getItem('dream_oasis_bookings') || '[]');
    if (list.length) {
        bookingsCard.hidden = false;
        bookingList.innerHTML = list.map((b, i) => `
      <div class="card">
        <div class="flex between center-v">
          <div>
            <strong>${b.name}</strong> · <em>${b.service}</em><br/>
            <small>${b.date} at ${b.time} • ${b.duration} • ${b.therapist}</small>
          </div>
          <button class="icon-btn" data-i="${i}">Delete</button>
        </div>
        ${b.notes ? `<p style="margin:.5rem 0 0;color:#cfd3e1">${b.notes}</p>` : ''}
      </div>
    `).join('');
        // bind delete
        $$('#bookingList .icon-btn').forEach(btn => btn.addEventListener('click', () => deleteBooking(+btn.dataset.i)));
    } else {
        bookingsCard.hidden = true;
        bookingList.innerHTML = '';
    }
}

function saveBooking(b) {
    const list = JSON.parse(localStorage.getItem('dream_oasis_bookings') || '[]');
    list.push(b);
    localStorage.setItem('dream_oasis_bookings', JSON.stringify(list));
    loadBookings();
}

function deleteBooking(i) {
    const list = JSON.parse(localStorage.getItem('dream_oasis_bookings') || '[]');
    list.splice(i, 1);
    localStorage.setItem('dream_oasis_bookings', JSON.stringify(list));
    loadBookings();
    showToast('Booking deleted');
}

bookingForm.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(bookingForm);
    // Opening hours check 07:00–22:00
    const time = fd.get('time');
    if (time < '07:00' || time > '22:00') {
        showToast('We are open 07:00–22:00. Please pick a time within hours.');
        return;
    }
    const booking = Object.fromEntries(fd.entries());
    saveBooking(booking);
    showToast('Your booking is confirmed!');
    bookingForm.reset();
});

loadBookings();
