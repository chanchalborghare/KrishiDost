// krishidost — Modern App JS
// Theme toggle, sidebar collapse, hamburger menu, localStorage persistence

(function() {
  'use strict';

  // ===== THEME MANAGEMENT =====
  function initTheme() {
    const htmlEl = document.documentElement;
    const themeToggle = document.getElementById('themeToggle');
    
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('kd-theme') || 'light';
    if (savedTheme === 'dark') {
      htmlEl.setAttribute('data-theme', 'dark');
      updateThemeIcon();
    }

    // Theme toggle button
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        const isDark = htmlEl.getAttribute('data-theme') === 'dark';
        const newTheme = isDark ? 'light' : 'dark';
        htmlEl.setAttribute('data-theme', newTheme);
        localStorage.setItem('kd-theme', newTheme);
        updateThemeIcon();
      });
    }
  }

  function updateThemeIcon() {
    const themeToggle = document.getElementById('themeToggle');
    if (!themeToggle) return;
    
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const icon = themeToggle.querySelector('i');
    if (icon) {
      icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
    }
  }

  // ===== SIDEBAR MANAGEMENT =====
  function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggleSidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const hamburger = document.getElementById('hamburger');
    const htmlEl = document.documentElement;

    if (!sidebar) return;

    // Load sidebar state from localStorage
    const isSidebarCollapsed = localStorage.getItem('kd-sidebar') === 'collapsed';
    const isMobile = window.innerWidth <= 768;

    if (isSidebarCollapsed && !isMobile) {
      sidebar.classList.remove('expanded');
      sidebar.classList.add('collapsed');
    }

    // Desktop: Toggle collapse button
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const isCollapsed = sidebar.classList.toggle('collapsed');
        sidebar.classList.toggle('expanded', !isCollapsed);
        localStorage.setItem('kd-sidebar', isCollapsed ? 'collapsed' : 'expanded');
        
        // Rotate chevron icon
        const icon = toggleBtn.querySelector('i');
        if (icon) {
          icon.style.transform = isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)';
        }
      });
    }

    // Mobile: Hamburger menu
    if (hamburger) {
      hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        sidebar.classList.toggle('expanded');
        backdrop.classList.toggle('visible');
        hamburger.setAttribute('aria-expanded', 
          sidebar.classList.contains('expanded') ? 'true' : 'false');
      });
    }

    // Mobile: Backdrop close
    if (backdrop) {
      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('expanded');
        backdrop.classList.remove('visible');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    }

    // Close menu on link click (mobile)
    sidebar.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 768) {
          sidebar.classList.remove('expanded');
          backdrop.classList.remove('visible');
          hamburger.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
        }
      });
    });
  }

  // ===== NAV LINK HIGHLIGHTING =====
  function highlightActiveNav() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    // Navbar links
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      if (href && href.endsWith(currentPage)) {
        link.classList.add('active');
      } else {
        link.classList.remove('active');
      }
    });

    // Sidebar menu
    document.querySelectorAll('.menu-item a').forEach(link => {
      const href = link.getAttribute('href');
      if (href && href.endsWith(currentPage)) {
        link.parentElement.classList.add('active');
      } else {
        link.parentElement.classList.remove('active');
      }
    });
  }

  // ===== WINDOW RESIZE HANDLER =====
  function handleResize() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    const hamburger = document.getElementById('hamburger');

    if (window.innerWidth > 768) {
      // Switch to desktop mode
      sidebar.classList.remove('expanded');
      backdrop.classList.remove('visible');
      if (hamburger) hamburger.classList.remove('active');
      hamburger?.setAttribute('aria-expanded', 'false');
    }
  }

  // ===== LOGOUT =====
  window.logout = function() {
    if (confirm('Are you sure you want to logout?')) {
      localStorage.removeItem('kd-user');
      window.location.href = 'index.html';
    }
  };

  // ===== INIT =====
  document.addEventListener('DOMContentLoaded', () => {
    console.log('krishidost: initializing...');
    initTheme();
    initSidebar();
    highlightActiveNav();
    
    // Resize listener
    window.addEventListener('resize', handleResize);
  });

  // Expose some functions globally if needed
  window.krishidost = {
    toggleTheme: () => document.getElementById('themeToggle').click(),
    toggleSidebar: () => document.getElementById('toggleSidebar').click(),
  };
})();
