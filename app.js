/**
 * SmartPark AI - Hackathon-Winning Edition
 * Implements SPA Router, Firebase Mock Database, Campus Digital Twin Canvas Map,
 * Smart Event Mode, Lost Vehicle Locator, Voice Assistant, AI Recommendation justifications,
 * Emergency response countdowns, and Chart.js dashboards.
 */

// Initialize Lucide Icons
document.addEventListener("DOMContentLoaded", () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});

// ==========================================
// 1. DATABASE & PERSISTENCE LAYER (MOCK FIREBASE)
// ==========================================
class StorageService {
  constructor() {
    this.initDatabase();
  }

  initDatabase() {
    // 1. Initial Slots Seed
    if (!localStorage.getItem('smartpark_slots')) {
      const slots = [];
      
      // Block A: 12 slots (Near Science Block)
      for (let i = 1; i <= 12; i++) {
        slots.push({
          id: `A${String(i).padStart(2, '0')}`,
          block: 'Block A',
          type: i === 4 ? 'ev' : 'normal',
          status: i % 3 === 0 ? 'occupied' : 'available',
          x: 120 + ((i - 1) % 6) * 32,
          y: 160 + (Math.floor((i - 1) / 6)) * 30,
          w: 24,
          h: 24,
          userId: null,
          plate: null,
          duration: null,
          timestamp: null
        });
      }

      // Block B: 12 slots (Near Library)
      for (let i = 1; i <= 12; i++) {
        slots.push({
          id: `B${String(i).padStart(2, '0')}`,
          block: 'Block B',
          type: i === 3 ? 'ev' : 'normal',
          status: i % 2 === 0 ? 'occupied' : 'available',
          x: 500 + ((i - 1) % 6) * 32,
          y: 160 + (Math.floor((i - 1) / 6)) * 30,
          w: 24,
          h: 24,
          userId: null,
          plate: null,
          duration: null,
          timestamp: null
        });
      }

      // Block C: 8 slots (Near Admin Block / Shade)
      for (let i = 1; i <= 8; i++) {
        slots.push({
          id: `C${String(i).padStart(2, '0')}`,
          block: 'Block C',
          type: i === 1 ? 'ev' : 'normal',
          status: i === 3 ? 'reserved' : 'available',
          x: 350 + (i - 1) * 32,
          y: 280,
          w: 24,
          h: 30,
          userId: i === 3 ? 'student_mock' : null,
          plate: i === 3 ? 'STU-992' : null,
          duration: i === 3 ? 2 : null,
          timestamp: i === 3 ? Date.now() : null
        });
      }

      // Zone D: Alternative Overflow Parking (6 slots, disabled by default)
      for (let i = 1; i <= 6; i++) {
        slots.push({
          id: `D${String(i).padStart(2, '0')}`,
          block: 'Zone D',
          type: 'normal',
          status: 'available',
          x: 300 + (i - 1) * 35,
          y: 20,
          w: 26,
          h: 26,
          userId: null,
          plate: null,
          duration: null,
          timestamp: null,
          overflow: true // hides when event mode is inactive
        });
      }

      localStorage.setItem('smartpark_slots', JSON.stringify(slots));
    }

    // 2. Initial Users Seed
    if (!localStorage.getItem('smartpark_users')) {
      const users = [
        { id: 'admin_mock', name: 'System Admin', email: 'admin@smartpark.ai', password: 'admin123', role: 'admin', reservations: 5, ecoLevel: 'Platinum' },
        { id: 'student_mock', name: 'Jane Doe', email: 'jane@university.edu', password: 'student123', role: 'student', reservations: 12, ecoLevel: 'Gold' },
        { id: 'visitor_mock', name: 'Guest User', email: 'visitor@guest.com', password: 'visitor123', role: 'visitor', reservations: 1, ecoLevel: 'Bronze' }
      ];
      localStorage.setItem('smartpark_users', JSON.stringify(users));
    } else {
      const users = JSON.parse(localStorage.getItem('smartpark_users'));
      if (!users.some(u => u.email.toLowerCase() === 'admin@smartpark.ai')) {
        users.push({ id: 'admin_mock', name: 'System Admin', email: 'admin@smartpark.ai', password: 'admin123', role: 'admin', reservations: 5, ecoLevel: 'Platinum' });
        localStorage.setItem('smartpark_users', JSON.stringify(users));
      }
    }

    // 3. Initial Reservations History Seed
    if (!localStorage.getItem('smartpark_reservations')) {
      const pastReservations = [
        { id: 'R-8741', slotId: 'C03', plate: 'STU-992', userEmail: 'jane@university.edu', duration: 2, timestamp: Date.now() - 3600000, status: 'Active' },
        { id: 'R-4512', slotId: 'B04', plate: 'VIS-771', userEmail: 'visitor@guest.com', duration: 1, timestamp: Date.now() - 86400000, status: 'Completed' }
      ];
      localStorage.setItem('smartpark_reservations', JSON.stringify(pastReservations));
    }

    // 4. Initial System Notifications Seed
    if (!localStorage.getItem('smartpark_notifications')) {
      const defaultNotifications = [
        { id: 1, type: 'confirm', title: 'Reservation Confirmed', desc: 'Slot C03 successfully booked for STU-992.', time: '1 hour ago', read: false },
        { id: 2, type: 'warning', title: 'Parking Area C Expiring', desc: 'Your reservation for C03 is expiring in 15 minutes.', time: '10 minutes ago', read: false },
        { id: 3, type: 'congestion', title: 'Peak Usage Detected', desc: 'Science block parking is reaching 95% occupancy.', time: '30 minutes ago', read: true }
      ];
      localStorage.setItem('smartpark_notifications', JSON.stringify(defaultNotifications));
    }

    // 5. Eco Footprint Seed
    if (!localStorage.getItem('smartpark_eco')) {
      localStorage.setItem('smartpark_eco', JSON.stringify({ time: 482, fuel: 34.5, co2: 306 }));
    }
  }

  // Database helper methods
  getSlots() {
    return JSON.parse(localStorage.getItem('smartpark_slots'));
  }

  saveSlots(slots) {
    localStorage.setItem('smartpark_slots', JSON.stringify(slots));
  }

  getUsers() {
    return JSON.parse(localStorage.getItem('smartpark_users'));
  }

  getReservations() {
    return JSON.parse(localStorage.getItem('smartpark_reservations'));
  }

  saveReservations(res) {
    localStorage.setItem('smartpark_reservations', JSON.stringify(res));
  }

  getNotifications() {
    return JSON.parse(localStorage.getItem('smartpark_notifications'));
  }

  saveNotifications(notifs) {
    localStorage.setItem('smartpark_notifications', JSON.stringify(notifs));
  }

  getEco() {
    return JSON.parse(localStorage.getItem('smartpark_eco'));
  }

  saveEco(eco) {
    localStorage.setItem('smartpark_eco', JSON.stringify(eco));
  }
}

const DB = new StorageService();

// ==========================================
// 2. STATE MANAGEMENT & AUTH CONTROLLER
// ==========================================
const AppState = {
  currentUser: { id: 'admin_mock', name: 'System Admin', email: 'admin@smartpark.ai', role: 'admin', reservations: 5, ecoLevel: 'Platinum' },
  activeSection: 'dashboard-section',
  selectedSlot: null,
  voiceListening: false,
  mapMode: 'normal', // 'normal' or 'heatmap'
  
  // Campus Digital Twin State variables
  userLocation: 'gate-1',
  destinationBuilding: null,
  lostVehicleSlot: null,

  // Event Mode Simulator State
  eventModeActive: false,

  // Emergency Priority System variables
  emergencyActive: false,
  emergencyVehicle: null,
  emergencyDest: null,
  emergencyTimer: null,
  emergencySecondsLeft: 0
};

function checkAuthStatus() {
  const headerLoginBtn = document.getElementById('header-login-btn');
  const headerUserBadge = document.getElementById('header-user-badge');
  const avatarCircle = document.getElementById('avatar-circle');
  const appSidebar = document.getElementById('app-sidebar');
  const navAdmin = document.getElementById('nav-admin');

  if (AppState.currentUser) {
    // Logged In
    if (headerLoginBtn) headerLoginBtn.style.display = 'none';
    if (headerUserBadge) headerUserBadge.style.display = 'flex';
    if (avatarCircle) avatarCircle.textContent = AppState.currentUser.name.charAt(0).toUpperCase();
    if (appSidebar) appSidebar.style.display = 'flex';

    // Set Header Username
    const headerUserName = document.getElementById('header-user-name');
    if (headerUserName) {
      headerUserName.textContent = AppState.currentUser.name;
    }

    // Set Sidebar User Details
    const sidebarUsername = document.getElementById('sidebar-username');
    if (sidebarUsername) sidebarUsername.textContent = AppState.currentUser.name;
    
    const sidebarRole = document.getElementById('sidebar-role');
    if (sidebarRole) sidebarRole.textContent = AppState.currentUser.role;
    
    const sidebarAvatar = document.getElementById('sidebar-avatar');
    if (sidebarAvatar) sidebarAvatar.textContent = AppState.currentUser.name.charAt(0).toUpperCase();

    // Show/Hide Admin dashboard option
    if (navAdmin) {
      if (AppState.currentUser.role === 'admin') {
        navAdmin.style.display = 'flex';
      } else {
        navAdmin.style.display = 'none';
      }
    }
    
    // Show Notification Bell
    const bellBtn = document.getElementById('header-bell-btn');
    if (bellBtn) bellBtn.style.display = 'block';
    updateNotificationBadge();
  } else {
    // Logged Out
    if (headerLoginBtn) headerLoginBtn.style.display = 'flex';
    if (headerUserBadge) headerUserBadge.style.display = 'none';
    const headerUserName = document.getElementById('header-user-name');
    if (headerUserName) {
      headerUserName.textContent = '';
    }
    if (appSidebar) appSidebar.style.display = 'none';
    const bellBtn = document.getElementById('header-bell-btn');
    if (bellBtn) bellBtn.style.display = 'none';
  }
}

function updateNotificationBadge() {
  const notifs = DB.getNotifications();
  const unreadCount = notifs.filter(n => !n.read).length;
  const badge = document.getElementById('bell-badge-count');
  
  if (unreadCount > 0) {
    badge.textContent = unreadCount;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast glass-panel`;
  
  let bgGradient = 'linear-gradient(135deg, #8b5cf6, #6d28d9)';
  if (type === 'success') bgGradient = 'linear-gradient(135deg, #10b981, #059669)';
  if (type === 'warning') bgGradient = 'linear-gradient(135deg, #f59e0b, #d97706)';
  if (type === 'error') bgGradient = 'linear-gradient(135deg, #ef4444, #dc2626)';

  toast.style.background = bgGradient;
  toast.style.border = '1px solid rgba(255,255,255,0.2)';
  toast.innerHTML = `<span style="display:flex; align-items:center; gap:8px;"><i data-lucide="info"></i> ${message}</span>`;
  
  container.appendChild(toast);
  if (typeof lucide !== 'undefined') lucide.createIcons();

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

// ==========================================
// 3. SPA ROUTING ENGINE
// ==========================================
function navigateTo(sectionId) {
  // Check auth requirements
  const protectedSections = ['dashboard-section', 'map-section', 'recommendation-section', 'reservation-section', 'traffic-section', 'analytics-section', 'notifications-section', 'admin-section'];
  if (protectedSections.includes(sectionId) && !AppState.currentUser) {
    const users = DB.getUsers();
    AppState.currentUser = users.find(u => u.role === 'admin') || users[0];
    checkAuthStatus();
  }

  // Deactivate all sections
  document.querySelectorAll('.app-section').forEach(sec => {
    sec.classList.remove('active');
  });

  // Activate target
  const targetSec = document.getElementById(sectionId);
  if (targetSec) {
    targetSec.classList.add('active');
    AppState.activeSection = sectionId;
  }

  // Update sidebar active classes
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.getAttribute('data-target') === sectionId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // Trigger Section Initializations
  if (sectionId === 'dashboard-section') {
    initDashboardView();
  } else if (sectionId === 'map-section') {
    initMapView();
  } else if (sectionId === 'reservation-section') {
    initReservationsView();
  } else if (sectionId === 'traffic-section') {
    initTrafficView();
  } else if (sectionId === 'analytics-section') {
    initAnalyticsView();
  } else if (sectionId === 'notifications-section') {
    initNotificationsView();
  } else if (sectionId === 'admin-section') {
    initAdminView();
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Hook up navigation clicks
document.querySelectorAll('.sidebar-link').forEach(link => {
  link.addEventListener('click', (e) => {
    const target = link.getAttribute('data-target');
    navigateTo(target);
  });
});

const headerLoginBtn = document.getElementById('header-login-btn');
if (headerLoginBtn) {
  headerLoginBtn.addEventListener('click', () => navigateTo('login-section'));
}

const landingCtaFind = document.getElementById('landing-cta-find');
if (landingCtaFind) {
  landingCtaFind.addEventListener('click', () => {
    navigateTo('dashboard-section');
  });
}

const landingCtaDemo = document.getElementById('landing-cta-demo');
if (landingCtaDemo) {
  landingCtaDemo.addEventListener('click', () => {
    showToast("Welcome to SmartPark AI. Logging in guest demo account...");
    const users = DB.getUsers();
    const guest = users.find(u => u.role === 'student') || users[0];
    AppState.currentUser = guest;
    localStorage.setItem('smartpark_current_user', JSON.stringify(guest));
    checkAuthStatus();
    navigateTo('dashboard-section');
  });
}

const landingCtaRegister = document.getElementById('landing-cta-register');
if (landingCtaRegister) {
  landingCtaRegister.addEventListener('click', () => {
    navigateTo('dashboard-section');
  });
}

// Logout
const headerLogoutBtn = document.getElementById('header-logout-btn');
if (headerLogoutBtn) {
  headerLogoutBtn.addEventListener('click', () => {
    AppState.currentUser = null;
    localStorage.removeItem('smartpark_current_user');
    checkAuthStatus();
    navigateTo('login-section');
    showToast('Successfully logged out.', 'info');
  });
}

// Form and page link navigation declarations
const formLogin = document.getElementById('login-form');
const formRegister = document.getElementById('register-form');
const linkToLogin = document.getElementById('link-to-login');
const linkToRegister = document.getElementById('link-to-register');

if (linkToLogin) {
  linkToLogin.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('login-section');
  });
}

if (linkToRegister) {
  linkToRegister.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('register-section');
  });
}

// Sign-in processing
if (formLogin) {
  formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const pass = document.getElementById('login-password').value;

    const users = DB.getUsers();
    const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!matchedUser) {
      showToast('Account with this email does not exist. Please register first.', 'error');
      return;
    }

    if (matchedUser.password !== pass) {
      showToast('Invalid email credentials or password.', 'error');
      return;
    }

    // Success login
    AppState.currentUser = matchedUser;
    localStorage.setItem('smartpark_current_user', JSON.stringify(matchedUser));
    checkAuthStatus();
    navigateTo('dashboard-section');
    showToast('Welcome to SmartPark AI', 'success');
    showToast(`Login Successful! Welcome back, ${matchedUser.name}!`, 'success');
    formLogin.reset();
  });
}

// Register processing
if (formRegister) {
  formRegister.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm-password').value;

    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }

    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }

    const users = DB.getUsers();
    const isDuplicate = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (isDuplicate) {
      showToast('Account with this email already exists.', 'error');
      return;
    }

    const newUser = {
      id: 'user_' + Date.now(),
      name,
      email,
      password,
      role: 'student', // default driver role
      reservations: 0,
      ecoLevel: 'Bronze'
    };

    users.push(newUser);
    localStorage.setItem('smartpark_users', JSON.stringify(users));

    showToast('Registration successful! Please login to continue.', 'success');
    formRegister.reset();

    // Redirect to login page
    navigateTo('login-section');
    
    // Pre-fill login email input
    const loginEmailInput = document.getElementById('login-email');
    if (loginEmailInput) loginEmailInput.value = email;
  });
}

// Forgot Password modal
const forgotLink = document.getElementById('forgot-password-link');
const forgotModal = document.getElementById('forgot-password-modal');
const forgotCloseBtn = document.getElementById('forgot-close-btn');
const forgotForm = document.getElementById('forgot-password-form');

if (forgotLink) {
  forgotLink.addEventListener('click', (e) => {
    e.preventDefault();
    if (forgotModal) forgotModal.classList.add('active');
  });
}

if (forgotCloseBtn) {
  forgotCloseBtn.addEventListener('click', () => {
    if (forgotModal) forgotModal.classList.remove('active');
  });
}

if (forgotForm) {
  forgotForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('forgot-email').value;
    showToast(`Password reset link dispatched to ${email}`, 'success');
    if (forgotModal) forgotModal.classList.remove('active');
    forgotForm.reset();
  });
}

// Theme switcher controller
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const iconLight = document.getElementById('theme-icon-light');
const iconDark = document.getElementById('theme-icon-dark');

themeToggleBtn.addEventListener('click', () => {
  const isLight = document.body.classList.toggle('light-theme');
  if (isLight) {
    iconLight.style.display = 'block';
    iconDark.style.display = 'none';
    document.body.classList.remove('dark-theme');
  } else {
    iconLight.style.display = 'none';
    iconDark.style.display = 'block';
    document.body.classList.add('dark-theme');
  }
  // Re-draw map and graphs if visible
  if (AppState.activeSection === 'map-section') initMapView();
  if (AppState.activeSection === 'dashboard-section') initDashboardView();
  if (AppState.activeSection === 'analytics-section') initAnalyticsView();
});

// ==========================================
// 4. SMART PARKING DASHBOARD CONTROLLERS
// ==========================================
let dashboardChartInstance = null;

function initDashboardView() {
  const slots = DB.getSlots();
  
  // Filter overflow slots if Event Mode is inactive
  const activeSlots = slots.filter(s => !s.overflow || AppState.eventModeActive);
  
  const total = activeSlots.length;
  const avail = activeSlots.filter(s => s.status === 'available').length;
  const occupied = activeSlots.filter(s => s.status === 'occupied').length;
  const reserved = activeSlots.filter(s => s.status === 'reserved').length;
  
  document.getElementById('dash-total-slots').textContent = total;
  document.getElementById('dash-avail-slots').textContent = avail;
  document.getElementById('dash-occ-slots').textContent = occupied;
  document.getElementById('dash-res-slots').textContent = reserved;

  const utilizationPct = Math.round(((occupied + reserved) / total) * 100);
  document.getElementById('dash-utilization-pct').textContent = `Utilization: ${utilizationPct}%`;

  // Draw chart
  const ctx = document.getElementById('dashboard-util-chart').getContext('2d');
  if (dashboardChartInstance) dashboardChartInstance.destroy();

  const isDark = !document.body.classList.contains('light-theme');
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  // Peak index spikes if Event Mode is active
  const baseData = AppState.eventModeActive ? [60, 85, 96, 98, 92, 70, 45] : [35, 62, 88, 92, 74, 45, 20];

  dashboardChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
      datasets: [
        {
          label: 'Today Utilization %',
          data: baseData,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          label: 'Average Utilization %',
          data: [40, 58, 75, 80, 70, 50, 30],
          borderColor: '#06b6d4',
          borderDash: [5, 5],
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: textColor } }
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { grid: { color: gridColor }, ticks: { color: textColor }, min: 0, max: 100 }
      }
    }
  });

  // Load Eco Metrics
  const eco = DB.getEco();
  document.getElementById('eco-time-saved').textContent = `${eco.time} Mins`;
  document.getElementById('eco-fuel-saved').textContent = `${eco.fuel.toFixed(1)} Gal`;
  document.getElementById('eco-co2-saved').textContent = `${eco.co2} Kg`;
  
  // Calculate Sustainability Score based on time saved ratio
  const sustainScore = Math.min(Math.round(80 + (eco.fuel / 2)), 99);
  document.getElementById('eco-sustain-score').textContent = sustainScore;

  // Dynamic live predictions
  const pred15 = Math.min(utilizationPct + (AppState.eventModeActive ? 4 : 8), 99);
  const pred30 = Math.min(utilizationPct + (AppState.eventModeActive ? 1 : 15), 99);
  const pred60 = AppState.eventModeActive ? 95 : Math.max(utilizationPct - 12, 15);

  document.getElementById('pred-15m-val').textContent = `${pred15}%`;
  document.getElementById('pred-15m-bar').style.width = `${pred15}%`;
  document.getElementById('pred-30m-val').textContent = `${pred30}%`;
  document.getElementById('pred-30m-bar').style.width = `${pred30}%`;
  document.getElementById('pred-60m-val').textContent = `${pred60}%`;
  document.getElementById('pred-60m-bar').style.width = `${pred60}%`;

  const insight = document.getElementById('ai-predictive-insight');
  if (AppState.eventModeActive) {
    insight.textContent = `CRITICAL: Campus ceremony active. Peak occupancy (98%) predicted for next 2 hours. Alternate Zone D overflow active.`;
    insight.parentElement.style.borderLeftColor = 'var(--color-occupied)';
  } else if (pred30 > 85) {
    insight.textContent = `Science Block will be 92% full within 20 minutes. Pre-book recommended.`;
    insight.parentElement.style.borderLeftColor = 'var(--color-occupied)';
  } else {
    insight.textContent = `Parking capacity predicted to remain stable. Normal congestion levels.`;
    insight.parentElement.style.borderLeftColor = 'var(--color-available)';
  }

  // Ticker Time
  const ticker = document.getElementById('live-time-ticker');
  const now = new Date();
  ticker.textContent = `Live Status: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

  // Update Event mode button text/style
  const eventBtn = document.getElementById('event-mode-toggle-btn');
  if (AppState.eventModeActive) {
    eventBtn.innerHTML = `<i data-lucide="toggle-right"></i> Deactivate Event`;
    eventBtn.style.background = 'linear-gradient(135deg, #f59e0b, #ef4444)';
    eventBtn.style.borderColor = '#ef4444';
  } else {
    eventBtn.innerHTML = `<i data-lucide="toggle-left"></i> Activate Event`;
    eventBtn.style.background = '';
    eventBtn.style.borderColor = '';
  }
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

// Event mode toggle listener
document.getElementById('event-mode-toggle-btn').addEventListener('click', () => {
  AppState.eventModeActive = !AppState.eventModeActive;
  
  // Set slots occupied status to simulate event crowd load!
  const slots = DB.getSlots();
  if (AppState.eventModeActive) {
    // Fill up Block A & B to 90% occupancy
    slots.forEach((s, idx) => {
      if (s.block === 'Block A' || s.block === 'Block B') {
        if (idx % 8 !== 0) s.status = 'occupied';
      }
    });
    document.getElementById('header-event-badge').style.display = 'inline-flex';
    showToast("Smart Event Mode active! Crowd predicted to increase 250%. Zone D overflow open.", "warning");

    // Add alert
    const notifs = DB.getNotifications();
    notifs.unshift({
      id: Date.now(),
      type: 'warning',
      title: 'CAMPUS EVENT ACTIVE',
      desc: 'High demand overflow parking. Rerouting incoming traffic to alternative Zone D.',
      time: 'Just now',
      read: false
    });
    DB.saveNotifications(notifs);
  } else {
    // Restore default
    slots.forEach((s, idx) => {
      if (s.overflow) s.status = 'available';
      else s.status = idx % 3 === 0 ? 'occupied' : 'available';
    });
    document.getElementById('header-event-badge').style.display = 'none';
    showToast("Smart Event Mode deactivated. Normal loads restored.", "success");
  }
  DB.saveSlots(slots);
  initDashboardView();
  updateNotificationBadge();
});

// ==========================================
// 5. CAMPUS DIGITAL TWIN MAP CONTROLLER
// ==========================================
const CampusBuildings = {
  'Library': { x: 580, y: 70, w: 120, h: 80, label: 'University Library Block' },
  'Science Block': { x: 120, y: 70, w: 120, h: 80, label: 'Science Complex' },
  'Administration Block': { x: 340, y: 340, w: 130, h: 80, label: 'Admin Hall & Shade' },
  'Auditorium': { x: 600, y: 340, w: 120, h: 90, label: 'Campus Auditorium' },
  'Hostel': { x: 80, y: 320, w: 110, h: 110, label: 'Dorm Quads' },
  'Cafeteria': { x: 620, y: 200, w: 90, h: 70, label: 'Student Cafeteria' }
};

const MapCanvas = {
  canvas: null,
  ctx: null,
  slots: [],
  selectedSlot: null,
  
  init() {
    this.canvas = document.getElementById('parking-map-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.slots = DB.getSlots();

    // Map Event Listener
    this.canvas.addEventListener('click', (e) => this.handleMapClick(e));

    // Layer buttons
    const btnNormal = document.getElementById('map-layer-normal');
    const btnHeatmap = document.getElementById('map-layer-heatmap');

    btnNormal.addEventListener('click', () => {
      AppState.mapMode = 'normal';
      btnNormal.classList.add('active');
      btnHeatmap.classList.remove('active');
      this.draw();
    });

    btnHeatmap.addEventListener('click', () => {
      AppState.mapMode = 'heatmap';
      btnHeatmap.classList.add('active');
      btnNormal.classList.remove('active');
      this.draw();
    });

    // Destination selector
    const destSelect = document.getElementById('map-select-dest');
    destSelect.addEventListener('change', (e) => {
      AppState.destinationBuilding = e.target.value;
      calculateTargetDestinationRoute(AppState.destinationBuilding);
      this.draw();
    });

    // Location selector
    const locSelect = document.getElementById('map-select-loc');
    locSelect.addEventListener('change', (e) => {
      AppState.userLocation = e.target.value;
      this.draw();
    });

    // Find Vehicle Plate Search button
    document.getElementById('map-btn-find-vehicle').addEventListener('click', () => {
      const plate = document.getElementById('map-search-plate').value.toUpperCase().trim();
      findVehicleOnTwinMap(plate);
    });
  },

  draw() {
    const ctx = this.ctx;
    const isDark = !document.body.classList.contains('light-theme');
    
    // Clear canvas
    ctx.fillStyle = isDark ? '#060813' : '#f8fafc';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw campus lawns / green zones (aesthetics)
    ctx.fillStyle = isDark ? '#0a1a15' : '#e6f4ea';
    ctx.fillRect(50, 50, 700, 400);

    // Draw campus roads / asphalt aisles
    ctx.fillStyle = isDark ? '#141829' : '#e2e8f0';
    // Main circular ring road
    ctx.fillRect(100, 230, 600, 50); // central highway
    ctx.fillRect(380, 50, 50, 400); // vertical crossroad

    // Draw building blocks
    Object.keys(CampusBuildings).forEach(name => {
      const b = CampusBuildings[name];
      const isTarget = AppState.destinationBuilding === name;

      // Draw glass style container for buildings
      ctx.fillStyle = isTarget 
        ? 'rgba(6, 182, 212, 0.25)' 
        : (isDark ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.85)');
      
      ctx.strokeStyle = isTarget ? '#06b6d4' : (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)');
      ctx.lineWidth = isTarget ? 3 : 1;
      
      // Draw building block
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 12);
      ctx.fill();
      ctx.stroke();

      // Label buildings
      ctx.fillStyle = isTarget ? '#06b6d4' : (isDark ? '#e2e8f0' : '#1e293b');
      ctx.font = 'bold 12px Outfit';
      ctx.fillText(name.toUpperCase(), b.x + 12, b.y + 25);
      
      ctx.fillStyle = isDark ? '#94a3b8' : '#64748b';
      ctx.font = '10px Plus Jakarta Sans';
      ctx.fillText(b.label, b.x + 12, b.y + 45);
    });

    // Draw Parking Lot Zones Areas Outline
    ctx.strokeStyle = isDark ? 'rgba(139, 92, 246, 0.2)' : 'rgba(124, 58, 237, 0.2)';
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    // Lot A
    ctx.strokeRect(110, 150, 210, 70);
    // Lot B
    ctx.strokeRect(490, 150, 210, 70);
    // Lot C
    ctx.strokeRect(340, 270, 270, 50);
    ctx.setLineDash([]); // Reset dash

    // Draw parking slot cells
    this.slots = DB.getSlots();
    this.slots.forEach(slot => {
      // Hide Zone D overflow slots if event mode is disabled
      if (slot.overflow && !AppState.eventModeActive) return;

      const isSelected = this.selectedSlot && this.selectedSlot.id === slot.id;
      const isLostVehicle = AppState.lostVehicleSlot === slot.id;

      if (isSelected) {
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(slot.x - 2, slot.y - 2, slot.w + 4, slot.h + 4);
      }

      if (isLostVehicle) {
        // Glowing alert ring for locator search
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.strokeRect(slot.x - 4, slot.y - 4, slot.w + 8, slot.h + 8);
        
        ctx.fillStyle = 'rgba(239, 68, 68, 0.3)';
        ctx.beginPath();
        ctx.arc(slot.x + slot.w/2, slot.y + slot.h/2, 22 + Math.sin(Date.now()/120)*6, 0, 2*Math.PI);
        ctx.fill();
      }

      let slotColor = 'rgba(16, 185, 129, 0.8)'; // Available (green)
      if (slot.status === 'occupied') slotColor = 'rgba(239, 68, 68, 0.8)'; // Occupied (red)
      if (slot.status === 'reserved') slotColor = 'rgba(245, 158, 11, 0.8)'; // Reserved (yellow)
      if (slot.status === 'recommended') slotColor = 'rgba(59, 130, 246, 0.85)'; // Recommended (blue)
      if (slot.status === 'blocked') slotColor = 'rgba(139, 92, 246, 0.85)'; // Emergency blocked (purple)

      ctx.fillStyle = slotColor;
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);

      // Label inside cell
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px Outfit';
      ctx.fillText(slot.id, slot.x + 3, slot.y + slot.h - 5);

      if (slot.type === 'ev') {
        ctx.fillStyle = '#ffffff';
        ctx.font = '8px sans-serif';
        ctx.fillText('⚡', slot.x + 1, slot.y + 8);
      }
    });

    // Draw User location Node
    let userX = 50, userY = 250; // Gate 1
    if (AppState.userLocation === 'gate-2') { userX = 750; userY = 250; }
    if (AppState.userLocation === 'auditorium') { userX = 660; userY = 300; }
    if (AppState.userLocation === 'dorm') { userX = 100; userY = 440; }

    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(userX, userY, 8, 0, 2*Math.PI);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3b82f6';
    ctx.font = 'bold 10px Outfit';
    ctx.fillText('YOU ARE HERE', userX - 30, userY - 14);

    // Draw Heatmap congestion circles
    if (AppState.mapMode === 'heatmap') {
      const grad = ctx.createRadialGradient(200, 250, 10, 200, 250, 80);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.4)');
      grad.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(200, 250, 90, 0, 2*Math.PI);
      ctx.fill();

      // Block B bottleneck
      const gradB = ctx.createRadialGradient(550, 180, 5, 550, 180, 60);
      gradB.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
      gradB.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = gradB;
      ctx.beginPath();
      ctx.arc(550, 180, 70, 0, 2*Math.PI);
      ctx.fill();
    }

    // Draw navigation path overlay (Yellow dotted path to destination)
    if (AppState.destinationBuilding) {
      this.drawWalkingNavigationRoute();
    }

    // Draw emergency override paths if active
    if (AppState.emergencyActive && AppState.emergencyDest) {
      this.drawEmergencyPriorityRoute();
    }
  },

  drawWalkingNavigationRoute() {
    const ctx = this.ctx;
    const slots = DB.getSlots();
    const recommended = slots.find(s => s.status === 'recommended') || slots.find(s => s.status === 'available');
    const targetB = CampusBuildings[AppState.destinationBuilding];

    if (recommended && targetB) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3;
      ctx.setLineDash([4, 4]);

      ctx.beginPath();
      // Start from recommended slot coordinates
      ctx.moveTo(recommended.x + recommended.w/2, recommended.y + recommended.h/2);
      
      // Draw path line to nearest entrance coordinate on building block
      const targetEntranceX = targetB.x + targetB.w/2;
      const targetEntranceY = targetB.y + targetB.h;

      ctx.lineTo(targetEntranceX, targetEntranceY);
      ctx.stroke();
      ctx.setLineDash([]); // Reset line style

      // Draw walking target icon label
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(targetEntranceX, targetEntranceY, 4, 0, 2*Math.PI);
      ctx.fill();
    }
  },

  drawEmergencyPriorityRoute() {
    const ctx = this.ctx;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.setLineDash([6, 6]);

    ctx.beginPath();
    ctx.moveTo(20, 250); // Start Gate 1
    ctx.lineTo(400, 250); // intersection point

    if (AppState.emergencyDest === 'Block A') {
      ctx.lineTo(200, 250);
      ctx.lineTo(200, 180);
    } else if (AppState.emergencyDest === 'Block B') {
      ctx.lineTo(600, 250);
      ctx.lineTo(600, 180);
    } else { // Block C
      ctx.lineTo(400, 280);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Beacon target glow
    let bx = 200, by = 180;
    if (AppState.emergencyDest === 'Block B') { bx = 600; by = 180; }
    if (AppState.emergencyDest === 'Block C') { bx = 400; by = 280; }

    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.beginPath();
    ctx.arc(bx, by, 25 + Math.sin(Date.now() / 150) * 10, 0, 2*Math.PI);
    ctx.fill();
  },

  handleMapClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const clicked = this.slots.find(slot => {
      if (slot.overflow && !AppState.eventModeActive) return false;
      return x >= slot.x && x <= slot.x + slot.w &&
             y >= slot.y && y <= slot.y + slot.h;
    });

    if (clicked) {
      this.selectedSlot = clicked;
      AppState.selectedSlot = clicked;
      // Clear lost vehicle focus upon manual selection
      AppState.lostVehicleSlot = null;
      this.draw();
      this.updateSidebar(clicked);
    }
  },

  updateSidebar(slot) {
    const container = document.getElementById('map-slot-details');
    let badgeClass = 'badge-available';
    if (slot.status === 'occupied') badgeClass = 'badge-occupied';
    if (slot.status === 'reserved') badgeClass = 'badge-reserved';
    if (slot.status === 'recommended') badgeClass = 'badge-recommended';
    if (slot.status === 'blocked') badgeClass = 'badge-occupied'; // Red layout

    let actionButton = '';
    if (slot.status === 'available' || slot.status === 'recommended') {
      actionButton = `
        <button class="glass-button" id="map-btn-reserve-trigger" style="width: 100%; margin-top: 15px;">
          <i data-lucide="bookmark-plus"></i> Reserve Spot
        </button>
      `;
    } else if (slot.status === 'reserved') {
      actionButton = `
        <div style="margin-top: 10px; font-size: 0.8rem; color: var(--text-muted);">
          Reserved for vehicle Plate: <b>${slot.plate || 'STU-992'}</b>
        </div>
      `;
    } else if (slot.status === 'blocked') {
      actionButton = `
        <div style="margin-top: 10px; font-size: 0.8rem; color: var(--color-occupied); font-weight:bold;">
          ⚠️ Emergency Safety Lane Clearance Active.
        </div>
      `;
    }

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 15px;">
        <h4 style="font-size: 1.25rem;">Slot ${slot.id}</h4>
        <span class="slot-status-badge ${badgeClass}">${slot.status}</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px; font-size: 0.85rem;">
        <div><b>Parking Block:</b> ${slot.block}</div>
        <div><b>Slot Type:</b> ${slot.type === 'ev' ? '⚡ EV Charging Cell' : 'Standard Cell'}</div>
        <div><b>Hub Proximity:</b> ${slot.block === 'Block A' ? 'Science Hall' : (slot.block === 'Block B' ? 'Library Quad' : 'Admin Hall')}</div>
      </div>
      ${actionButton}
    `;

    if (typeof lucide !== 'undefined') lucide.createIcons();

    // Hook reserve trigger
    const bookBtn = document.getElementById('map-btn-reserve-trigger');
    if (bookBtn) {
      bookBtn.addEventListener('click', () => {
        navigateTo('reservation-section');
        document.getElementById('res-slot-id').value = slot.id;
      });
    }
  }
};

function initMapView() {
  MapCanvas.init();
  MapCanvas.draw();
}

// Loop map animation to keep emergency route pulsing if active
setInterval(() => {
  if (AppState.activeSection === 'map-section' && (AppState.emergencyActive || AppState.lostVehicleSlot)) {
    MapCanvas.draw();
  }
}, 300);

// ==========================================
// 6. AI SMART RECOMMENDATION JUSTIFICATION ROUTINES
// ==========================================
function calculateTargetDestinationRoute(buildingName) {
  const panel = document.getElementById('map-destination-stats');
  if (!panel) return;
  panel.style.display = 'block';

  // AI recommendations engine calculations
  const slots = DB.getSlots();
  
  // Exclude overflow if inactive, filter available
  let available = slots.filter(s => (s.status === 'available' || s.status === 'recommended') && (!s.overflow || AppState.eventModeActive));

  if (available.length === 0) {
    showToast('All slots occupied. Redirecting to alternate Zone D...', 'warning');
    return;
  }

  // Calculate coordinates of destination building
  const bCoord = CampusBuildings[buildingName];
  if (!bCoord) return;

  available.forEach(s => {
    // Calculate Euclidean distance on canvas layout coordinates
    const dx = s.x - (bCoord.x + bCoord.w/2);
    const dy = s.y - (bCoord.y + bCoord.h/2);
    s.canvasDist = Math.sqrt(dx*dx + dy*dy);
  });

  // Sort by nearest walking proximity
  available.sort((a,b) => a.canvasDist - b.canvasDist);
  const bestSlot = available[0];

  // Update status recommendations tag
  slots.forEach(s => {
    if (s.status === 'recommended') s.status = 'available';
  });
  
  const targetDbSlot = slots.find(s => s.id === bestSlot.id);
  targetDbSlot.status = 'recommended';
  DB.saveSlots(slots);

  // Compute scale conversions (1px = 0.5 meters)
  const realDistance = Math.round(bestSlot.canvasDist * 0.5);
  const walkingTime = (realDistance / 80).toFixed(1); // 80m per min walk rate

  // Calculate dynamic AI confidence score based on parameters
  let confidenceScore = 98;
  let reason = '';
  
  if (bestSlot.block === 'Block A') {
    reason = `AI recommended ${bestSlot.id} due to closest proximity to Science Hall gates, avoiding heavy Gate 2 traffic queues.`;
  } else if (bestSlot.block === 'Block B') {
    reason = `AI recommended ${bestSlot.id} as it provides direct sheltered pathway access to the Library entrance.`;
  } else if (bestSlot.block === 'Block C') {
    reason = `AI recommended C-block ${bestSlot.id} to minimize walking strain and maximize canopy shading benefits.`;
  } else {
    reason = `Suggested event overflow spot ${bestSlot.id} inside Zone D due to core block congestion levels (95%+).`;
    confidenceScore = 85; // slightly lower confidence on overflow allocations
  }

  // Populate UI
  document.getElementById('twin-stat-slot').textContent = bestSlot.id;
  document.getElementById('twin-stat-dist').textContent = `${realDistance} meters`;
  document.getElementById('twin-stat-time').textContent = `${walkingTime} Mins`;
  document.getElementById('twin-stat-confidence').textContent = `${confidenceScore}%`;
  document.getElementById('twin-stat-reason').textContent = reason;

  showToast(`AI recommended Slot: ${bestSlot.id} for your destination.`, 'success');
}

// Click listener for standard optimization calculation on recommendations page
document.getElementById('rec-btn-calculate').addEventListener('click', () => {
  const dest = document.getElementById('rec-pref-distance').value;
  const strategy = document.getElementById('rec-pref-factor').value;
  const evOnly = document.getElementById('rec-pref-ev').checked;

  calculateAIRecommendation(dest, strategy, evOnly);
});

function calculateAIRecommendation(destination, strategy, evOnly) {
  showToast('AI optimization modeling in progress...', 'info');

  setTimeout(() => {
    const slots = DB.getSlots();
    
    // Filter available slots
    let options = slots.filter(s => (s.status === 'available' || s.status === 'recommended') && (!s.overflow || AppState.eventModeActive));

    if (evOnly) {
      options = options.filter(s => s.type === 'ev');
    }

    if (options.length === 0) {
      showToast('No available slots matching requirements.', 'warning');
      return;
    }

    // Weights adjustments
    let targetBlock = 'Block A';
    if (destination === 'building-b') targetBlock = 'Block B';
    if (destination === 'building-c') targetBlock = 'Block C';

    options.forEach(s => {
      let score = 55;

      if (s.block === targetBlock) score += 30;
      if (strategy === 'distance' && s.block === targetBlock) score += 10;
      if (strategy === 'eco' && s.type === 'ev') score += 12;

      s.aiScore = score;
    });

    options.sort((a, b) => b.aiScore - a.aiScore);
    const bestSlot = options[0];

    slots.forEach(s => {
      if (s.status === 'recommended') s.status = 'available';
    });

    const dbSlot = slots.find(s => s.id === bestSlot.id);
    dbSlot.status = 'recommended';
    DB.saveSlots(slots);

    // Update result card
    document.getElementById('rec-slot-output-id').textContent = bestSlot.id;
    document.getElementById('rec-slot-output-block').textContent = `${bestSlot.block} - AI Optimized Choice`;
    
    let walkTime = '2.0 Mins';
    let distance = '120m';
    if (bestSlot.block === 'Block C') { walkTime = '1.0 Min'; distance = '45m'; }
    if (bestSlot.block === 'Block A') { walkTime = '3.0 Mins'; distance = '190m'; }

    document.getElementById('rec-val-time').textContent = walkTime;
    document.getElementById('rec-val-distance').textContent = distance;
    document.getElementById('rec-val-score').textContent = `${bestSlot.aiScore}%`;
    document.getElementById('rec-val-reason').textContent = `Recommended based on strategy parameters, offering ${walkTime} walk to target.`;

    showToast(`Optimal slot recommended: ${bestSlot.id}`, 'success');

    // Hook Reserve button
    document.getElementById('rec-btn-reserve').onclick = () => {
      navigateTo('reservation-section');
      document.getElementById('res-slot-id').value = bestSlot.id;
    };

    // Hook Navigate
    document.getElementById('rec-btn-navigate').onclick = () => {
      navigateTo('map-section');
      MapCanvas.selectedSlot = bestSlot;
      MapCanvas.updateSidebar(bestSlot);
      MapCanvas.draw();
    };

  }, 800);
}

// ==========================================
// 7. LOST VEHICLE FINDER ROUTINES
// ==========================================
function findVehicleOnTwinMap(plate) {
  if (!plate) {
    showToast("Please enter a vehicle license plate number.", "warning");
    return;
  }

  const reservations = DB.getReservations();
  const activeRes = reservations.find(r => r.plate.toLowerCase() === plate.toLowerCase() && r.status === 'Active');

  if (activeRes) {
    AppState.lostVehicleSlot = activeRes.slotId;
    navigateTo('map-section');
    MapCanvas.draw();
    showToast(`Vehicle found! Flashing locate marker on Slot: ${activeRes.slotId}`, 'success');
  } else {
    showToast(`No active parking records found for Plate: ${plate}`, 'error');
  }
}

// ==========================================
// 8. RESERVATION SYSTEM CONTROLLERS
// ==========================================
function initReservationsView() {
  renderReservationsTable();
}

function renderReservationsTable() {
  const tbody = document.getElementById('booking-history-tbody');
  tbody.innerHTML = '';

  const reservations = DB.getReservations();
  
  if (reservations.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--text-muted);">No booking records found.</td></tr>`;
    return;
  }

  reservations.sort((a,b) => {
    if (a.status === 'Active' && b.status !== 'Active') return -1;
    if (a.status !== 'Active' && b.status === 'Active') return 1;
    return b.timestamp - a.timestamp;
  });

  reservations.forEach(res => {
    const dateStr = new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date(res.timestamp).toLocaleDateString();
    
    let statusClass = 'badge-available'; // green
    if (res.status === 'Cancelled') statusClass = 'badge-occupied'; // red
    if (res.status === 'Active') statusClass = 'badge-reserved'; // yellow
    
    let actions = '';
    if (res.status === 'Active') {
      actions = `
        <div style="display:flex; gap:8px;">
          <button class="glass-button" style="padding:4px 8px; font-size:0.75rem; background:var(--primary);" onclick="showTicketQR('${res.id}')" title="Show QR Ticket">QR Pass</button>
          <button class="glass-button" style="padding:4px 8px; font-size:0.75rem; background:var(--color-occupied);" onclick="cancelBooking('${res.id}')">Cancel</button>
          <button class="glass-button secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="extendBooking('${res.id}')">Extend</button>
        </div>
      `;
    } else {
      actions = `<span style="color:var(--text-muted); font-size:0.8rem;">Archive</span>`;
    }

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><b>${res.slotId}</b></td>
      <td>${res.plate}</td>
      <td>${dateStr}</td>
      <td>${res.duration} Hrs</td>
      <td><span class="slot-status-badge ${statusClass}">${res.status}</span></td>
      <td>${actions}</td>
    `;
    tbody.appendChild(tr);
  });
}

// Booking form submission
document.getElementById('reservation-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const slotId = document.getElementById('res-slot-id').value.toUpperCase().trim();
  const duration = parseInt(document.getElementById('res-duration').value);
  const plate = document.getElementById('res-vehicle-plate').value.toUpperCase().trim();

  if (!slotId) {
    showToast('Please select a parking spot first.', 'warning');
    return;
  }

  const slots = DB.getSlots();
  const slotIndex = slots.findIndex(s => s.id === slotId);

  if (slotIndex === -1) {
    showToast('Invalid slot ID.', 'error');
    return;
  }

  const slot = slots[slotIndex];
  if (slot.status === 'occupied' || slot.status === 'reserved') {
    showToast('This spot is already booked or occupied.', 'error');
    return;
  }

  // Update Slot Database
  slots[slotIndex].status = 'reserved';
  slots[slotIndex].userId = AppState.currentUser.id;
  slots[slotIndex].plate = plate;
  slots[slotIndex].duration = duration;
  slots[slotIndex].timestamp = Date.now();
  DB.saveSlots(slots);

  // Add Reservation Entry
  const reservations = DB.getReservations();
  const resId = 'R-' + Math.floor(1000 + Math.random() * 9000);
  reservations.push({
    id: resId,
    slotId,
    plate,
    userEmail: AppState.currentUser.email,
    duration,
    timestamp: Date.now(),
    status: 'Active'
  });
  DB.saveReservations(reservations);

  // Add Notification Log
  const notifications = DB.getNotifications();
  notifications.unshift({
    id: Date.now(),
    type: 'confirm',
    title: 'Booking Confirmed',
    desc: `Slot ${slotId} reserved for vehicle ${plate} (${duration} hrs).`,
    time: 'Just now',
    read: false
  });
  DB.saveNotifications(notifications);

  // Update Eco Score Metric
  const eco = DB.getEco();
  eco.time += 8; // Saved 8 mins searching
  eco.fuel += 0.5; // Saved 0.5 gal
  eco.co2 += 4; // Saved 4 kg CO2
  DB.saveEco(eco);

  showToast(`Slot ${slotId} reserved successfully!`, 'success');
  document.getElementById('reservation-form').reset();
  
  // Show the QR code ticket modal immediately!
  showTicketQR(resId);

  navigateTo('reservation-section');
});

// Cancel Reservation
window.cancelBooking = function(resId) {
  if (!confirm('Are you sure you want to cancel this booking?')) return;

  const reservations = DB.getReservations();
  const res = reservations.find(r => r.id === resId);

  if (res) {
    res.status = 'Cancelled';
    DB.saveReservations(reservations);

    // Vacate slot
    const slots = DB.getSlots();
    const slot = slots.find(s => s.id === res.slotId);
    if (slot) {
      slot.status = 'available';
      slot.userId = null;
      slot.plate = null;
      slot.duration = null;
      slot.timestamp = null;
      DB.saveSlots(slots);
    }

    showToast(`Booking ${resId} cancelled.`, 'info');
    renderReservationsTable();
  }
};

// Extend Reservation
window.extendBooking = function(resId) {
  const hours = prompt('Enter extra hours to extend (1-4):', '1');
  const parsed = parseInt(hours);

  if (isNaN(parsed) || parsed < 1 || parsed > 4) {
    showToast('Invalid hours entered.', 'warning');
    return;
  }

  const reservations = DB.getReservations();
  const res = reservations.find(r => r.id === resId);

  if (res) {
    res.duration += parsed;
    DB.saveReservations(reservations);

    // Update Slot
    const slots = DB.getSlots();
    const slot = slots.find(s => s.id === res.slotId);
    if (slot) {
      slot.duration += parsed;
      DB.saveSlots(slots);
    }

    showToast(`Reservation extended by ${parsed} hour(s).`, 'success');
    renderReservationsTable();
  }
};

// ==========================================
// 9. QR CODE DIGITAL TICKET GENERATOR
// ==========================================
window.showTicketQR = function(resId) {
  const reservations = DB.getReservations();
  const res = reservations.find(r => r.id === resId);

  if (!res) return;

  document.getElementById('qr-modal-slot').textContent = `Slot: ${res.slotId}`;
  document.getElementById('qr-modal-plate').textContent = `Plate: ${res.plate}`;
  
  const expiry = new Date(res.timestamp + res.duration * 3600000);
  document.getElementById('qr-modal-time').textContent = `Valid until: ${expiry.toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}`;

  const canvas = document.getElementById('qr-pass-canvas');
  const ctx = canvas.getContext('2d');
  
  // Render clean procedural grid barcode/QR look
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f172a'; // dark elements
  
  // Seedable mock pseudo-QR block pattern
  const seed = resId.charCodeAt(2) + resId.charCodeAt(3);
  const size = 15;
  const cellSize = canvas.width / size;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const isCorner = 
        (r < 4 && c < 4) || 
        (r < 4 && c >= size - 4) || 
        (r >= size - 4 && c < 4);
      
      if (isCorner) {
        if (r === 0 || r === 3 || c === 0 || c === 3 ||
            r === 0 || r === 3 || c === size - 1 || c === size - 4 ||
            r === size - 1 || r === size - 4 || c === 0 || c === 3) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      } else {
        const val = Math.sin((r * c + seed) * 45) * 1000;
        if (val - Math.floor(val) > 0.5) {
          ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
        }
      }
    }
  }

  // Show Modal
  document.getElementById('qr-modal').classList.add('active');
};

document.getElementById('qr-close-btn').addEventListener('click', () => {
  document.getElementById('qr-modal').classList.remove('active');
});

// ==========================================
// 10. TRAFFIC MONITORING & EMERGENCY ROUTING OVERRIDES
// ==========================================
let trafficChartInstance = null;

function initTrafficView() {
  const ctx = document.getElementById('traffic-flow-chart').getContext('2d');
  if (trafficChartInstance) trafficChartInstance.destroy();

  const isDark = !document.body.classList.contains('light-theme');
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  trafficChartInstance = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Gate 1 (West)', 'Gate 2 (East)', 'Science Ring Rd', 'Library Ave', 'Admin Exit'],
      datasets: [{
        label: 'Traffic Density Index (Cars/Min)',
        data: [42, 78, 95, 23, 14],
        backgroundColor: [
          'rgba(16, 185, 129, 0.65)', 
          'rgba(245, 158, 11, 0.65)',  
          'rgba(239, 68, 68, 0.65)',   
          'rgba(16, 185, 129, 0.65)', 
          'rgba(16, 185, 129, 0.65)'
        ],
        borderColor: [
          '#10b981', '#f59e0b', '#ef4444', '#10b981', '#10b981'
        ],
        borderWidth: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { grid: { color: gridColor }, ticks: { color: textColor }, min: 0, max: 100 }
      }
    }
  });

  renderTrafficAlertsTable();
}

function renderTrafficAlertsTable() {
  const tbody = document.getElementById('traffic-alerts-tbody');
  tbody.innerHTML = `
    <tr>
      <td><span class="slot-status-badge badge-occupied">Congestion</span></td>
      <td>Science Ring Rd</td>
      <td>Heavy (95%)</td>
      <td>10 mins ago</td>
      <td>Reroute arriving vehicles to Block B/C</td>
    </tr>
    <tr>
      <td><span class="slot-status-badge badge-reserved">Bottleneck</span></td>
      <td>Gate 2 Entry</td>
      <td>Medium (78%)</td>
      <td>25 mins ago</td>
      <td>Open auxiliary scanner lanes</td>
    </tr>
  `;
}

// Emergency Overrides simulator trigger
document.getElementById('emergency-simulate-btn').addEventListener('click', () => {
  const vehicle = document.getElementById('emergency-select-vehicle').value;
  const dest = document.getElementById('emergency-select-dest').value;

  triggerEmergency(vehicle, dest);
});

function triggerEmergency(vehicle, destination) {
  AppState.emergencyActive = true;
  AppState.emergencyVehicle = vehicle;
  AppState.emergencyDest = destination;

  // Clear nearby parking slots on emergency activation
  clearEmergencyLanes(destination);

  // Trigger countdown timer (e.g. 5 minutes countdown)
  startEmergencyResponseTimer(300); // 300 seconds = 5 minutes

  // Flash UI indicator
  const label = document.getElementById('emergency-map-indicator');
  if (label) label.style.display = 'inline-flex';
  
  // Set modal text
  const vName = vehicle === 'ambulance' ? 'Campus Ambulance (AMB-78)' : (vehicle === 'fire-truck' ? 'Fire Engine (ENG-12)' : 'Security Patrol (SEC-04)');
  document.getElementById('emergency-modal-desc').innerHTML = `
    Emergency vehicle <b>${vName}</b> is inbound to destination building <b>${destination}</b>.<br>
    SmartPark AI routing overrides are active: nearby safety lanes blocked, traffic signals forced green, and security alerted.
  `;

  // Show emergency full modal
  document.getElementById('emergency-override-modal').classList.add('active');

  // Push emergency alert to Notifications
  const notifs = DB.getNotifications();
  notifs.unshift({
    id: Date.now(),
    type: 'warning',
    title: 'EMERGENCY OVERRIDE',
    desc: `${vName} inbound to ${destination}. Adjacent safety lanes cleared.`,
    time: 'Just now',
    read: false
  });
  DB.saveNotifications(notifs);

  // Play synthesized audio siren beep
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.linearRampToValueAtTime(1000, audioCtx.currentTime + 0.4);
    
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.5);
  } catch (err) {
    console.log("Audio play blocked by browser.");
  }
}

// Clear nearby slots
function clearEmergencyLanes(targetBlock) {
  const slots = DB.getSlots();
  
  // Target adjacent slots for safety clearance:
  // If destination is Science (Block A), block A01, A02, A03.
  // If destination is Library (Block B), block B01, B02, B03.
  // If destination is Admin (Block C), block C01, C02.
  slots.forEach(s => {
    if (targetBlock === 'Block A' && s.block === 'Block A' && (s.id === 'A01' || s.id === 'A02' || s.id === 'A03')) {
      s.status = 'blocked';
    } else if (targetBlock === 'Block B' && s.block === 'Block B' && (s.id === 'B01' || s.id === 'B02' || s.id === 'B03')) {
      s.status = 'blocked';
    } else if (targetBlock === 'Block C' && s.block === 'Block C' && (s.id === 'C01' || s.id === 'C02')) {
      s.status = 'blocked';
    }
  });

  DB.saveSlots(slots);
}

// Countdown timer functions
function startEmergencyResponseTimer(durationSeconds) {
  clearInterval(AppState.emergencyTimer);
  AppState.emergencySecondsLeft = durationSeconds;
  
  const timerDisplay = document.getElementById('emergency-response-timer');
  timerDisplay.style.display = 'block';

  AppState.emergencyTimer = setInterval(() => {
    AppState.emergencySecondsLeft--;
    
    const minutes = Math.floor(AppState.emergencySecondsLeft / 60);
    const seconds = AppState.emergencySecondsLeft % 60;
    
    timerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    if (AppState.emergencySecondsLeft <= 0) {
      clearInterval(AppState.emergencyTimer);
      timerDisplay.style.display = 'none';
      AppState.emergencyActive = false;
      document.getElementById('emergency-map-indicator').style.display = 'none';
      
      // Release blocked slots
      const slots = DB.getSlots();
      slots.forEach(s => {
        if (s.status === 'blocked') s.status = 'available';
      });
      DB.saveSlots(slots);
      showToast("Emergency clearance completed. Safety slots released.", "success");
    }
  }, 1000);
}

// Close emergency modal
document.getElementById('emergency-modal-close').addEventListener('click', () => {
  document.getElementById('emergency-override-modal').classList.remove('active');
});

document.getElementById('emergency-modal-ack').addEventListener('click', () => {
  document.getElementById('emergency-override-modal').classList.remove('active');
  showToast("Priority route open. Safety buffer lanes cleared.", "success");
  navigateTo('map-section');
});

// ==========================================
// 11. HISTORICAL PARKING ANALYTICS
// ==========================================
let analDailyChart = null;
let analWeeklyChart = null;
let analMonthlyChart = null;

function initAnalyticsView() {
  const isDark = !document.body.classList.contains('light-theme');
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#94a3b8' : '#64748b';

  // Range clicks
  document.getElementById('analytics-range-daily').onclick = () => showToast("Daily analysis loaded.");
  document.getElementById('analytics-range-weekly').onclick = () => showToast("Weekly analytics loaded.");
  document.getElementById('analytics-range-monthly').onclick = () => showToast("Monthly analytics loaded.");

  // 1. Daily Chart
  const ctxDaily = document.getElementById('analytics-daily-chart').getContext('2d');
  if (analDailyChart) analDailyChart.destroy();
  analDailyChart = new Chart(ctxDaily, {
    type: 'line',
    data: {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [{
        label: 'Occupancy Rate %',
        data: [72, 85, 91, 88, 79, 30, 15],
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        fill: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { grid: { color: gridColor }, ticks: { color: textColor }, min: 0, max: 100 }
      }
    }
  });

  // 2. Weekly Chart
  const ctxWeekly = document.getElementById('analytics-weekly-chart').getContext('2d');
  if (analWeeklyChart) analWeeklyChart.destroy();
  analWeeklyChart = new Chart(ctxWeekly, {
    type: 'bar',
    data: {
      labels: ['08-10', '10-12', '12-14', '14-16', '16-18', '18-20'],
      datasets: [{
        label: 'Weekly Peak Load Index',
        data: [45, 82, 94, 76, 52, 28],
        backgroundColor: '#8b5cf6'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { grid: { color: gridColor }, ticks: { color: textColor } }
      }
    }
  });

  // 3. Monthly Chart
  const ctxMonthly = document.getElementById('analytics-monthly-chart').getContext('2d');
  if (analMonthlyChart) analMonthlyChart.destroy();
  analMonthlyChart = new Chart(ctxMonthly, {
    type: 'line',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [{
        label: 'Average Parking Efficiency %',
        data: [60, 68, 72, 81, 85, 88],
        borderColor: '#10b981',
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { grid: { color: gridColor }, ticks: { color: textColor } }
      }
    }
  });
}

// ==========================================
// 12. NOTIFICATION CENTER CONTROLLER
// ==========================================
function initNotificationsView() {
  renderNotificationsList();
}

function renderNotificationsList() {
  const list = document.getElementById('notif-center-list');
  list.innerHTML = '';

  const notifs = DB.getNotifications();

  if (notifs.length === 0) {
    list.innerHTML = `<div class="glass-panel" style="padding:20px; text-align:center; color:var(--text-muted);">No notifications found.</div>`;
    return;
  }

  notifs.forEach(notif => {
    let icon = 'info';
    let iconBg = 'var(--primary)';
    
    if (notif.type === 'confirm') {
      icon = 'check';
      iconBg = 'var(--color-available)';
    } else if (notif.type === 'warning') {
      icon = 'alert-triangle';
      iconBg = 'var(--color-reserved)';
    } else if (notif.type === 'congestion') {
      icon = 'activity';
      iconBg = 'var(--color-occupied)';
    }

    const item = document.createElement('div');
    item.className = `notification-item glass-panel ${notif.read ? '' : 'unread'}`;
    item.innerHTML = `
      <div class="notif-icon" style="background:${iconBg}"><i data-lucide="${icon}"></i></div>
      <div class="notif-details">
        <div class="notif-title">${notif.title}</div>
        <div class="notif-desc">${notif.desc}</div>
        <div class="notif-time">${notif.time}</div>
      </div>
    `;
    list.appendChild(item);
  });

  if (typeof lucide !== 'undefined') lucide.createIcons();

  // Mark all as read
  notifs.forEach(n => n.read = true);
  DB.saveNotifications(notifs);
  updateNotificationBadge();
}

document.getElementById('notif-clear-btn').addEventListener('click', () => {
  DB.saveNotifications([]);
  updateNotificationBadge();
  renderNotificationsList();
  showToast('Notifications history cleared.', 'info');
});

// Hook presentation sidebar target routing link
document.getElementById('nav-judging').addEventListener('click', () => {
  navigateTo('judging-section');
});

// ==========================================
// 13. ADMINISTRATOR DASHBOARD
// ==========================================
function initAdminView() {
  renderAdminSlotsGrid();
  renderAdminUsersTable();
}

function renderAdminSlotsGrid() {
  const container = document.getElementById('admin-slots-container');
  container.innerHTML = '';

  const slots = DB.getSlots();

  slots.forEach(slot => {
    const node = document.createElement('div');
    node.className = 'admin-slot-node';
    
    let bg = 'var(--color-available)';
    if (slot.status === 'occupied') bg = 'var(--color-occupied)';
    if (slot.status === 'reserved') bg = 'var(--color-reserved)';
    if (slot.status === 'recommended') bg = 'var(--color-recommended)';

    node.style.background = bg;
    node.textContent = slot.id;
    
    node.addEventListener('click', () => {
      // Toggle Slot availability
      const newStatus = slot.status === 'available' ? 'occupied' : 'available';
      slot.status = newStatus;
      DB.saveSlots(slots);
      renderAdminSlotsGrid();
      showToast(`Slot ${slot.id} status set to ${newStatus}.`, 'info');
    });

    container.appendChild(node);
  });
}

function renderAdminUsersTable() {
  const tbody = document.getElementById('admin-users-tbody');
  tbody.innerHTML = '';

  const users = DB.getUsers();

  users.forEach(u => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><code>${u.id}</code></td>
      <td><b>${u.name}</b></td>
      <td>${u.email}</td>
      <td><span class="slot-status-badge badge-recommended" style="background:rgba(59,130,246,0.1); color:var(--color-recommended); border:1px solid var(--color-recommended);">${u.role}</span></td>
      <td>${u.reservations}</td>
      <td><b style="color:var(--color-available)">${u.ecoLevel}</b></td>
    `;
    tbody.appendChild(tr);
  });
}

// Admin simulator actions
document.getElementById('admin-toggle-out').addEventListener('click', () => {
  const slots = DB.getSlots();
  const a01 = slots.find(s => s.id === 'A01');
  if (a01) {
    a01.status = 'occupied';
    DB.saveSlots(slots);
    showToast('A01 forced to Occupied/Maintenance.', 'warning');
    initAdminView();
  }
});

document.getElementById('admin-toggle-clear').addEventListener('click', () => {
  const slots = DB.getSlots();
  slots.forEach(s => {
    if (s.status === 'occupied') s.status = 'available';
  });
  DB.saveSlots(slots);
  showToast('Forced all slots to Available.', 'success');
  initAdminView();
});

document.getElementById('admin-sim-shortage').addEventListener('click', () => {
  const notifs = DB.getNotifications();
  notifs.unshift({
    id: Date.now(),
    type: 'warning',
    title: 'Space Shortage Threat',
    desc: 'SmartPark AI predicts campus parking will be entirely full in 15 minutes.',
    time: 'Just now',
    read: false
  });
  DB.saveNotifications(notifs);
  updateNotificationBadge();
  showToast('Simulated shortage alert pushed.', 'warning');
});

document.getElementById('admin-sim-traffic').addEventListener('click', () => {
  const notifs = DB.getNotifications();
  notifs.unshift({
    id: Date.now(),
    type: 'congestion',
    title: 'Traffic Gridlock Warning',
    desc: 'Heavy congestion blocking campus Gate 2 scanner entrance.',
    time: 'Just now',
    read: false
  });
  DB.saveNotifications(notifs);
  updateNotificationBadge();
  showToast('Simulated congestion warning pushed.', 'error');
});

document.getElementById('admin-sim-peak').addEventListener('click', () => {
  showToast('Forcasted peak parking hours recalculated by AI engine.', 'success');
});

// ==========================================
// 14. VOICE ASSISTANT ENGINE (SPEECH RECOGNITION)
// ==========================================
const VoiceAssistant = {
  recognition: null,
  listening: false,
  btn: null,
  statusTxt: null,

  init() {
    this.btn = document.getElementById('voice-mic-btn');
    this.statusTxt = document.getElementById('voice-status-transcript');

    // Toggle assistant panel close/open
    document.getElementById('voice-close-btn').addEventListener('click', () => {
      document.getElementById('voice-assistant-panel').style.display = 'none';
    });

    // Keyboard Fallback typing execution
    document.getElementById('voice-keyboard-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const text = e.target.value;
        this.processCommand(text);
        e.target.value = '';
      }
    });

    document.getElementById('voice-suggest-btn').addEventListener('click', () => {
      this.processCommand('find nearest parking');
    });

    // Web Speech API check
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.lang = 'en-US';
      this.recognition.interimResults = false;

      this.recognition.onstart = () => {
        this.listening = true;
        this.btn.classList.add('listening');
        this.statusTxt.textContent = "Listening... Speak now.";
      };

      this.recognition.onend = () => {
        this.listening = false;
        this.btn.classList.remove('listening');
      };

      this.recognition.onerror = (e) => {
        this.statusTxt.textContent = "Error listening. Use textbox.";
        console.error("Speech Error:", e);
      };

      this.recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        this.statusTxt.textContent = `You said: "${transcript}"`;
        this.processCommand(transcript);
      };

      this.btn.addEventListener('click', () => {
        if (this.listening) {
          this.recognition.stop();
        } else {
          this.recognition.start();
        }
      });
    } else {
      this.statusTxt.textContent = "Voice API unsupported. Type commands below.";
      this.btn.addEventListener('click', () => {
        showToast("Voice speech engine unavailable in browser. Typing fallback only.", "warning");
      });
    }
  },

  processCommand(cmdText) {
    const cmd = cmdText.toLowerCase().trim();
    
    // Command 1: Find Vehicle
    if (cmd.includes('find my vehicle') || cmd.includes('where is my car') || cmd.includes('find vehicle')) {
      const parts = cmd.split(' ');
      // Search plate string inside parts or default STU-992
      let plate = 'STU-992';
      if (parts.length > 2) {
        plate = parts[parts.length - 1].toUpperCase();
      }
      this.speak(`Locating vehicle with license plate ${plate}`);
      findVehicleOnTwinMap(plate);
    }
    // Command 2: Find Parking
    else if (cmd.includes('find') || cmd.includes('nearest') || cmd.includes('recommend') || cmd.includes('suggest')) {
      this.speak("Triggering AI parking model search for nearest slot.");
      navigateTo('recommendation-section');
      document.getElementById('rec-btn-calculate').click();
    } 
    // Command 3: Show Traffic
    else if (cmd.includes('traffic') || cmd.includes('congestion')) {
      this.speak("Opening traffic flow analytics dashboard.");
      navigateTo('traffic-section');
    }
    // Command 4: Show Map / Digital Twin
    else if (cmd.includes('show') || cmd.includes('slots') || cmd.includes('map') || cmd.includes('twin')) {
      this.speak("Navigating to campus digital twin map.");
      navigateTo('map-section');
    } 
    // Command 5: Reserve Slot
    else if (cmd.includes('reserve') || cmd.includes('book')) {
      const slots = DB.getSlots();
      const rec = slots.find(s => s.status === 'recommended') || slots.find(s => s.status === 'available');
      if (rec) {
        this.speak(`Reserving slot ${rec.id}.`);
        navigateTo('reservation-section');
        document.getElementById('res-slot-id').value = rec.id;
        document.getElementById('res-vehicle-plate').value = 'VOICE-PASS';
        setTimeout(() => {
          document.querySelector('#reservation-form button[type="submit"]').click();
        }, 500);
      } else {
        this.speak("No available slot found to reserve.");
      }
    } 
    // Command 6: Go to Dashboard
    else if (cmd.includes('dashboard') || cmd.includes('status')) {
      this.speak("Opening campus dashboard.");
      navigateTo('dashboard-section');
    } 
    else {
      this.statusTxt.textContent = `Command unrecognized: "${cmdText}". Try: "find my vehicle"`;
    }
  },

  speak(responseMsg) {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(responseMsg);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
    showToast(responseMsg, 'info');
  }
};

VoiceAssistant.init();

// ==========================================
// 15. INITIALIZE APP STATE
// ==========================================
// Add click listener to logo to return to landing or dashboard
const logoBlock = document.getElementById('logo-block');
if (logoBlock) {
  logoBlock.addEventListener('click', () => {
    if (AppState.currentUser) {
      navigateTo('dashboard-section');
    } else {
      navigateTo('landing-section');
    }
  });
}

checkAuthStatus();
navigateTo('dashboard-section');
