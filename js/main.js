/* ============================================
   RECALLITHM AI - MAIN UTILITY MODULE
   Core UI functionality, routing, and helpers
   ============================================ */

// ============================================
// UI UTILITIES
// ============================================

class UIManager {
  // Show notification
  static showNotification(message, type = 'info', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <span>${message}</span>
        <button style="background: none; border: none; color: inherit; font-size: 1.2rem; cursor: pointer;" onclick="this.parentElement.parentElement.remove();">&times;</button>
      </div>
    `;
    document.body.appendChild(notification);

    // Auto remove
    setTimeout(() => {
      notification.remove();
    }, duration);
  }

  // Show loader
  static showLoader(text = 'Recallithm AI Booting...') {
    const loader = document.getElementById('loader-container');
    if (loader) {
      loader.classList.remove('hidden');
      const loaderText = loader.querySelector('.loader-text');
      if (loaderText) loaderText.textContent = text;
    }
  }

  // Hide loader
  static hideLoader() {
    const loader = document.getElementById('loader-container');
    if (loader) {
      loader.classList.add('hidden');
    }
  }

  // Show modal
  static showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
    }
  }

  // Close modal
  static closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // Update active nav link
  static updateActiveNavLink(href) {
    const navLinks = document.querySelectorAll('.navbar-menu a, .sidebar-menu a');
    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === href) {
        link.classList.add('active');
      }
    });
  }

  // Toggle sidebar on mobile
  static toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
      sidebar.classList.toggle('mobile-open');
    }
  }

  // Format date
  static formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  }

  // Format time
  static formatTime(dateString) {
    const options = { hour: '2-digit', minute: '2-digit' };
    return new Date(dateString).toLocaleTimeString('en-US', options);
  }

  // Format datetime
  static formatDateTime(dateString) {
    return `${this.formatDate(dateString)} at ${this.formatTime(dateString)}`;
  }

  // Get emotion color
  static getEmotionColor(emotion) {
    const colors = {
      happy: '#10B981',
      sad: '#3B82F6',
      productive: '#A855F7',
      anxious: '#EF4444',
      creative: '#F59E0B',
      excited: '#10B981',
      calm: '#3B82F6',
      tired: '#AFC3D1',
      angry: '#EF4444',
      neutral: '#00C6FF'
    };
    return colors[emotion] || '#00C6FF';
  }

  // Get emotion icon
  static getEmotionIcon(emotion) {
    const icons = {
      happy: '😊',
      sad: '😢',
      productive: '💪',
      anxious: '😰',
      creative: '🎨',
      excited: '🎉',
      calm: '🧘',
      tired: '😴',
      angry: '😠',
      neutral: '😐'
    };
    return icons[emotion] || '😊';
  }

  // Redirect to page
  static redirectTo(page) {
    if (page.startsWith('http')) {
      window.location.href = page;
    } else {
      window.location.href = `/pages/${page}.html`;
    }
  }

  // Check if user logged in
  static isUserLoggedIn() {
    return authManager.isLoggedIn();
  }

  // Get current user
  static getCurrentUser() {
    return authManager.getCurrentUser();
  }

  // Validate form inputs
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Copy to clipboard
  static copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
      this.showNotification('Copied to clipboard!', 'success');
    }).catch(() => {
      this.showNotification('Failed to copy', 'error');
    });
  }

  // Play sound effect
  static playSound(type = 'click') {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    const sounds = {
      click: { frequency: 800, duration: 0.1 },
      success: { frequency: 1000, duration: 0.15 },
      error: { frequency: 400, duration: 0.2 },
      notify: { frequency: 600, duration: 0.12 }
    };

    const sound = sounds[type] || sounds.click;
    oscillator.frequency.value = sound.frequency;

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + sound.duration);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + sound.duration);
  }

  // Generate random ID
  static generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substring(7);
  }

  // Debounce function
  static debounce(func, delay) {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  }

  // Throttle function
  static throttle(func, limit) {
    let inThrottle;
    return (...args) => {
      if (!inThrottle) {
        func(...args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }
}

// ============================================
// PAGE INITIALIZATION
// ============================================

class PageManager {
  static init() {
    this.setupNavigation();
    this.setupFormHandlers();
    this.setupLogoutButtons();
    this.checkAuthRequired();
    this.updateUserDisplay();
  }

  static setupNavigation() {
    const navLinks = document.querySelectorAll('.navbar-menu a, .sidebar-menu a');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && !href.startsWith('http')) {
          e.preventDefault();
          UIManager.updateActiveNavLink(href);
          UIManager.redirectTo(href.replace('/pages/', '').replace('.html', ''));
        }
      });
    });

    // Mobile menu toggle
    const menuToggle = document.querySelector('.menu-toggle');
    if (menuToggle) {
      menuToggle.addEventListener('click', () => UIManager.toggleSidebar());
    }
  }

  static setupFormHandlers() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        const submitBtn = form.querySelector('[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          setTimeout(() => (submitBtn.disabled = false), 1500);
        }
      });
    });
  }

  static setupLogoutButtons() {
    const logoutBtn = document.querySelector('[data-logout]');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        authManager.logout();
        UIManager.showNotification('Logged out successfully!', 'success');
        setTimeout(() => {
          window.location.href = '/index.html';
        }, 1000);
      });
    }
  }

  static checkAuthRequired() {
    const requiresAuth = document.body.dataset.requiresAuth === 'true';
    if (requiresAuth && !authManager.isLoggedIn()) {
      UIManager.showNotification('Please log in first', 'info');
      setTimeout(() => {
        window.location.href = '/pages/login.html';
      }, 1500);
    }
  }

  static updateUserDisplay() {
    const user = authManager.getCurrentUser();
    if (user) {
      const userNameEl = document.querySelector('[data-user-name]');
      const userAvatarEl = document.querySelector('[data-user-avatar]');
      const userEmailEl = document.querySelector('[data-user-email]');

      if (userNameEl) userNameEl.textContent = user.fullName;
      if (userAvatarEl) userAvatarEl.textContent = user.avatar;
      if (userEmailEl) userEmailEl.textContent = user.email;
    }
  }
}

// ============================================
// FORM VALIDATION HELPERS
// ============================================

class FormValidator {
  static validateRequired(value, fieldName) {
    if (!value || !value.trim()) {
      return `${fieldName} is required.`;
    }
    return null;
  }

  static validateEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
      return 'Please enter a valid email address.';
    }
    return null;
  }

  static validatePassword(password) {
    if (password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return null;
  }

  static validatePasswordMatch(password, confirmPassword) {
    if (password !== confirmPassword) {
      return 'Passwords do not match.';
    }
    return null;
  }

  static validateMinLength(value, length, fieldName) {
    if (value.length < length) {
      return `${fieldName} must be at least ${length} characters.`;
    }
    return null;
  }

  static validateMaxLength(value, length, fieldName) {
    if (value.length > length) {
      return `${fieldName} must not exceed ${length} characters.`;
    }
    return null;
  }

  static displayError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = message;
      element.style.display = 'block';
    }
  }

  static clearError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = '';
      element.style.display = 'none';
    }
  }
}

// ============================================
// DATA DISPLAY HELPERS
// ============================================

class DataDisplay {
  static renderMemoryCard(memory) {
    return `
      <div class="card fade-in" data-memory-id="${memory.id}">
        <div style="display: flex; justify-content: space-between; align-items: start; gap: 1rem;">
          <div style="flex: 1;">
            <h3 class="card-title">${this.escapeHtml(memory.title)}</h3>
            <p style="color: var(--text-secondary); margin-bottom: 0.5rem;">
              ${this.escapeHtml(memory.description.substring(0, 100))}${memory.description.length > 100 ? '...' : ''}
            </p>
            <div style="margin-bottom: 0.5rem;">
              <span class="emotion-tag emotion-${memory.emotion}">
                ${UIManager.getEmotionIcon(memory.emotion)} ${memory.emotion}
              </span>
              ${memory.isPrivate ? '<span class="badge">🔒 Private</span>' : ''}
            </div>
            <p style="font-size: 0.85rem; color: var(--primary-glow);">
              ${UIManager.formatDate(memory.date)}
            </p>
          </div>
          <div style="display: flex; gap: 0.5rem; flex-direction: column;">
            <button class="btn btn-small btn-secondary" onclick="goToMemory('${memory.id}')">View</button>
            <button class="btn btn-small btn-secondary" onclick="goToEditMemory('${memory.id}')">Edit</button>
            <button class="btn btn-small btn-danger" onclick="deleteMemoryConfirm('${memory.id}')">Delete</button>
          </div>
        </div>
      </div>
    `;
  }

  static renderStatCard(label, value, unit = '') {
    return `
      <div class="stat-card">
        <div class="stat-number">${value}</div>
        <div class="stat-label">${label}${unit ? ' (' + unit + ')' : ''}</div>
      </div>
    `;
  }

  static renderInsightCard(insight) {
    return `
      <div class="card fade-in" style="border-left: 4px solid ${insight.color};">
        <h4 style="color: ${insight.color}; margin-bottom: 0.5rem;">${insight.category}</h4>
        <p style="margin-bottom: 1rem;">${insight.content}</p>
        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
          ${insight.actionItems.map(item => `<span class="badge">${item}</span>`).join('')}
        </div>
      </div>
    `;
  }

  static renderEmotionTag(emotion) {
    return `<span class="emotion-tag emotion-${emotion}">${UIManager.getEmotionIcon(emotion)} ${emotion}</span>`;
  }

  static escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// ============================================
// INITIALIZATION ON PAGE LOAD
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  // Hide loader after 1 second
  setTimeout(() => {
    UIManager.hideLoader();
  }, 1000);

  // Initialize page
  PageManager.init();

  // Setup responsive sidebar
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
      const sidebar = document.querySelector('.sidebar');
      if (sidebar) {
        sidebar.classList.remove('mobile-open');
      }
    }
  });
});

// ============================================
// HELPER FUNCTIONS (Global)
// ============================================

function goToMemory(memoryId) {
  sessionStorage.setItem('selected-memory-id', memoryId);
  window.location.href = '/pages/memory-detail.html';
}

function goToEditMemory(memoryId) {
  sessionStorage.setItem('selected-memory-id', memoryId);
  window.location.href = '/pages/edit-memory.html';
}

function deleteMemoryConfirm(memoryId) {
  if (confirm('Are you sure you want to delete this memory?')) {
    const result = memoryManager.deleteMemory(memoryId);
    if (result.success) {
      UIManager.showNotification(result.message, 'success');
      UIManager.playSound('success');
      setTimeout(() => {
        location.reload();
      }, 1000);
    } else {
      UIManager.showNotification(result.message, 'error');
    }
  }
}

function logout() {
  if (confirm('Are you sure you want to log out?')) {
    authManager.logout();
    UIManager.showNotification('Logged out successfully!', 'success');
    UIManager.playSound('success');
    setTimeout(() => {
      window.location.href = '/index.html';
    }, 1000);
  }
}

// Export for use in other files
window.UIManager = UIManager;
window.FormValidator = FormValidator;
window.DataDisplay = DataDisplay;
