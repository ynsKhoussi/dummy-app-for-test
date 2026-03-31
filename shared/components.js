// ═══════════════════════════════════════════════════════
// REUSABLE COMPONENTS
// ═══════════════════════════════════════════════════════

// ─── Modal System ────────────────────────────────────

window.openModal = function(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add('modal-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';

  var focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
  if (focusable.length) focusable[0].focus();

  var handler = function(e) {
    if (e.key === 'Escape') {
      window.closeModal(id);
      document.removeEventListener('keydown', handler);
    }
  };
  document.addEventListener('keydown', handler);
  modal._escHandler = handler;
};

window.closeModal = function(id) {
  var modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove('modal-open');
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  if (modal._escHandler) {
    document.removeEventListener('keydown', modal._escHandler);
  }
};

window.showConfirmModal = function(message, onConfirm) {
  var existing = document.getElementById('confirm-modal');
  if (existing) existing.remove();

  var modal = document.createElement('div');
  modal.id = 'confirm-modal';
  modal.className = 'modal-overlay';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Confirmation');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML =
    '<div class="modal-content" style="max-width:420px">' +
      '<div class="modal-header"><h3>Confirm</h3>' +
        '<button class="modal-close" data-testid="confirm-modal-close" aria-label="Close" onclick="closeModal(\'confirm-modal\')">&times;</button>' +
      '</div>' +
      '<div class="modal-body"><p>' + message + '</p></div>' +
      '<div class="modal-footer">' +
        '<button class="btn btn-outline" data-testid="confirm-cancel" onclick="closeModal(\'confirm-modal\')">Cancel</button>' +
        '<button class="btn btn-primary" data-testid="confirm-ok" id="confirm-modal-ok">Confirm</button>' +
      '</div>' +
    '</div>';

  document.body.appendChild(modal);
  window.openModal('confirm-modal');

  document.getElementById('confirm-modal-ok').addEventListener('click', function() {
    window.closeModal('confirm-modal');
    if (typeof onConfirm === 'function') onConfirm();
  });

  modal.addEventListener('click', function(e) {
    if (e.target === modal) window.closeModal('confirm-modal');
  });
};

window.openLightbox = function(imageSrc) {
  var existing = document.getElementById('lightbox-modal');
  if (existing) existing.remove();

  var modal = document.createElement('div');
  modal.id = 'lightbox-modal';
  modal.className = 'modal-overlay';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-label', 'Image preview');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML =
    '<div class="modal-content" style="max-width:800px;background:transparent;box-shadow:none;text-align:center">' +
      '<button class="modal-close" data-testid="lightbox-close" aria-label="Close" style="background:rgba(0,0,0,0.5);color:#fff;top:8px;right:8px" onclick="closeModal(\'lightbox-modal\')">&times;</button>' +
      '<img src="' + imageSrc + '" alt="Preview" style="max-width:100%;max-height:80vh;border-radius:var(--radius-lg);object-fit:contain" />' +
    '</div>';

  document.body.appendChild(modal);
  window.openModal('lightbox-modal');

  modal.addEventListener('click', function(e) {
    if (e.target === modal) window.closeModal('lightbox-modal');
  });
};

window.showAlert = function(message, type) {
  type = type || 'info';
  var existing = document.getElementById('alert-modal');
  if (existing) existing.remove();

  var colors = { success: 'var(--success)', error: 'var(--error)', warning: 'var(--warning)', info: 'var(--info)' };
  var icons = { success: '&#10003;', error: '&#10007;', warning: '&#9888;', info: '&#8505;' };

  var modal = document.createElement('div');
  modal.id = 'alert-modal';
  modal.className = 'modal-overlay';
  modal.setAttribute('role', 'alertdialog');
  modal.setAttribute('aria-hidden', 'true');
  modal.innerHTML =
    '<div class="modal-content" style="max-width:400px;text-align:center;padding:40px">' +
      '<div style="font-size:3rem;color:' + (colors[type] || colors.info) + ';margin-bottom:16px">' + (icons[type] || icons.info) + '</div>' +
      '<p style="margin-bottom:24px;font-size:1.05rem">' + message + '</p>' +
      '<button class="btn btn-primary" data-testid="alert-ok" onclick="closeModal(\'alert-modal\')">OK</button>' +
    '</div>';

  document.body.appendChild(modal);
  window.openModal('alert-modal');

  modal.addEventListener('click', function(e) {
    if (e.target === modal) window.closeModal('alert-modal');
  });
};

// ─── Toast Notifications ─────────────────────────────

var _toastContainer = null;
var MAX_VISIBLE_TOASTS = 3;

function ensureToastContainer() {
  if (!_toastContainer || !document.body.contains(_toastContainer)) {
    _toastContainer = document.createElement('div');
    _toastContainer.id = 'component-toast-container';
    _toastContainer.setAttribute('aria-live', 'polite');
    _toastContainer.style.cssText = 'position:fixed;top:80px;right:20px;z-index:10000;display:flex;flex-direction:column;gap:8px;pointer-events:none;';
    document.body.appendChild(_toastContainer);
  }
  return _toastContainer;
}

window.showToast = function(message, type) {
  type = type || 'info';
  var container = ensureToastContainer();

  // Limit visible toasts
  var existing = container.querySelectorAll('.toast');
  if (existing.length >= MAX_VISIBLE_TOASTS) {
    existing[0].remove();
  }

  var icons = { success: '&#10003;', error: '&#10007;', warning: '&#9888;', info: '&#8505;' };

  var toast = document.createElement('div');
  toast.className = 'toast toast-' + type;
  toast.setAttribute('role', 'alert');
  toast.setAttribute('data-testid', 'toast-' + type);
  toast.style.pointerEvents = 'auto';
  toast.innerHTML =
    '<span class="toast-icon">' + (icons[type] || icons.info) + '</span>' +
    '<span class="toast-message">' + message + '</span>' +
    '<button class="toast-close" data-testid="toast-close" aria-label="Close notification" onclick="this.parentElement.remove()">&times;</button>';

  container.appendChild(toast);
  requestAnimationFrame(function() { toast.classList.add('toast-show'); });

  setTimeout(function() {
    toast.classList.remove('toast-show');
    toast.classList.add('toast-hide');
    setTimeout(function() { toast.remove(); }, 300);
  }, 3000);
};

// ─── Dropdown Menus ──────────────────────────────────

window.initDropdowns = function() {
  var dropdowns = document.querySelectorAll('[data-dropdown]');

  dropdowns.forEach(function(dropdown) {
    var trigger = dropdown.querySelector('[data-dropdown-trigger]');
    var menu = dropdown.querySelector('[data-dropdown-menu]');
    if (!trigger || !menu) return;

    trigger.addEventListener('click', function(e) {
      e.stopPropagation();
      var isOpen = dropdown.classList.contains('dropdown-open');

      // Close all other dropdowns
      document.querySelectorAll('[data-dropdown].dropdown-open').forEach(function(d) {
        d.classList.remove('dropdown-open');
      });

      if (!isOpen) {
        dropdown.classList.add('dropdown-open');
      }
    });
  });

  // Close on outside click
  document.addEventListener('click', function() {
    document.querySelectorAll('[data-dropdown].dropdown-open').forEach(function(d) {
      d.classList.remove('dropdown-open');
    });
  });

  // Close on Escape
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      document.querySelectorAll('[data-dropdown].dropdown-open').forEach(function(d) {
        d.classList.remove('dropdown-open');
      });
    }
  });
};

// ─── Init All Components ─────────────────────────────

window.initComponents = function() {
  window.initDropdowns();
};

// Auto-init on DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
  window.initComponents();
});
