/* ==========================================================================
   AI Mastery サイト - Main JavaScript
   ========================================================================== */

// Progress bar based on scroll position
(function setupProgressBar() {
  const bar = document.querySelector('.progress-bar');
  if (!bar) return;

  const updateProgress = () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = window.scrollY;
    const progress = docHeight > 0 ? (scrolled / docHeight) * 100 : 0;
    bar.style.width = progress + '%';
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
})();

// Scroll reveal
(function setupScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length === 0) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  reveals.forEach((el) => observer.observe(el));
})();

// Number counter animation
(function setupCounters() {
  const counters = document.querySelectorAll('.counter');
  if (counters.length === 0) return;

  const animate = (el) => {
    const target = parseFloat(el.dataset.target || el.textContent);
    const duration = 1500;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const value = target * easeOut;

      if (Number.isInteger(target)) {
        el.textContent = Math.floor(value).toLocaleString();
      } else {
        el.textContent = value.toFixed(1);
      }

      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = Number.isInteger(target) ? target.toLocaleString() : target.toFixed(1);
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animate(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => observer.observe(el));
})();

// Mark active nav item based on current page
(function highlightActiveNav() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.sidebar-nav a, .site-nav a');
  navLinks.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    if (currentPath.endsWith(href) || (href.includes('index') && currentPath.endsWith('/'))) {
      link.classList.add('active');
    }
  });
})();

// Track lesson completion in localStorage
const LessonTracker = {
  STORAGE_KEY: 'ai-mastery-progress',

  getProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  },

  markComplete(lessonId) {
    const progress = this.getProgress();
    progress[lessonId] = { completed: true, timestamp: Date.now() };
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(progress));
  },

  isComplete(lessonId) {
    return !!this.getProgress()[lessonId]?.completed;
  },

  getCompletedCount() {
    return Object.values(this.getProgress()).filter((p) => p.completed).length;
  },
};

// Update completion UI on page load
(function updateCompletionUI() {
  const completedCount = LessonTracker.getCompletedCount();
  const countEl = document.querySelector('[data-completed-count]');
  if (countEl) countEl.textContent = completedCount;

  // Mark individual lesson items as complete
  document.querySelectorAll('[data-lesson-id]').forEach((el) => {
    const id = el.dataset.lessonId;
    if (LessonTracker.isComplete(id)) {
      el.classList.add('completed');
    }
  });
})();

// Accordion toggle
(function setupAccordions() {
  const triggers = document.querySelectorAll('.accordion-trigger');
  if (triggers.length === 0) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.accordion-item');
      if (!item) return;
      item.classList.toggle('is-open');
    });
  });
})();

// Handle "mark complete" button on lesson pages
(function setupCompleteButton() {
  const btn = document.querySelector('[data-complete-btn]');
  if (!btn) return;

  const lessonId = btn.dataset.completeBtn;
  if (LessonTracker.isComplete(lessonId)) {
    btn.textContent = '✓ 完了済み';
    btn.classList.add('completed');
  }

  btn.addEventListener('click', () => {
    LessonTracker.markComplete(lessonId);
    btn.textContent = '✓ 完了済み';
    btn.classList.add('completed');
  });
})();
