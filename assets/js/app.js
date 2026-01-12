(() => {
  const viewer = document.getElementById('viewer');
  const progressBar = document.getElementById('progressBar');

  const welcomeOverlay = document.getElementById('welcomeOverlay');
  const startBtn = document.getElementById('startBtn');
  const skipBtn = document.getElementById('skipBtn');

  const btnRotation = document.getElementById('btnRotation');
  const btnReset = document.getElementById('btnReset');
  const btnFullscreen = document.getElementById('btnFullscreen');
  const btnHelp = document.getElementById('btnHelp');

  const btnViews = document.getElementById('btnViews');
  const viewsMenu = document.getElementById('viewsMenu');

  const rotationStatus = document.getElementById('rotationStatus');
  const loadStatus = document.getElementById('loadStatus');
  const viewMode = document.getElementById('viewMode');

  const infoPanel = document.getElementById('infoPanel');
  const toggleInfoBtn = document.getElementById('toggleInfoBtn');
  const closeInfoBtn = document.getElementById('closeInfoBtn');

  const helpOverlay = document.getElementById('helpOverlay');

  const errorBox = document.getElementById('errorBox');
  const retryBtn = document.getElementById('retryBtn');

  const year = document.getElementById('year');
  year.textContent = new Date().getFullYear();

  const VIEWS = {
    default: { orbit: '0deg 75deg 4m', target: '0m 1.5m 0m', fov: '60deg', label: 'Navigation libre' },
    front:   { orbit: '0deg 85deg 2.8m', target: '0m 1.55m 0m', fov: '55deg', label: 'Vue rapprochée' },
    wide:    { orbit: '30deg 72deg 6.2m', target: '0m 1.5m 0m', fov: '62deg', label: 'Vue large' },
    top:     { orbit: '0deg 25deg 7m', target: '0m 1.5m 0m', fov: '65deg', label: 'Vue haute' }
  };

  function setInfoOpen(isOpen) {
    infoPanel.setAttribute('aria-hidden', String(!isOpen));
    toggleInfoBtn.setAttribute('aria-expanded', String(isOpen));
  }

  function updateRotationUI() {
    const isOn = !!viewer.autoRotate;
    rotationStatus.textContent = isOn ? 'Activée' : 'Désactivée';
    btnRotation.classList.toggle('chip--active', isOn);
  }

  function hideWelcome() {
    welcomeOverlay.classList.add('is-hidden');
    welcomeOverlay.setAttribute('aria-hidden', 'true');
  }

  function showHelp() {
    helpOverlay.classList.add('is-open');
    helpOverlay.setAttribute('aria-hidden', 'false');
  }

  function hideHelp() {
    helpOverlay.classList.remove('is-open');
    helpOverlay.setAttribute('aria-hidden', 'true');
  }

  function toggleHelp() {
    const open = helpOverlay.classList.contains('is-open');
    open ? hideHelp() : showHelp();
  }

  function closeViewsMenu() {
    viewsMenu.classList.remove('is-open');
    btnViews.setAttribute('aria-expanded', 'false');
  }

  function toggleViewsMenu() {
    const open = viewsMenu.classList.contains('is-open');
    if (open) closeViewsMenu();
    else {
      viewsMenu.classList.add('is-open');
      btnViews.setAttribute('aria-expanded', 'true');
    }
  }

  function applyView(key) {
    const v = VIEWS[key] || VIEWS.default;
    viewer.cameraOrbit = v.orbit;
    viewer.cameraTarget = v.target;
    viewer.fieldOfView = v.fov;
    viewMode.textContent = v.label;
  }

  function toggleFullscreen() {
    const el = document.getElementById('experience');
    if (!document.fullscreenElement) {
      el.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  function showError() {
    errorBox.style.display = 'grid';
    loadStatus.textContent = 'Erreur de chargement';
  }

  function hideError() {
    errorBox.style.display = 'none';
  }

  function retryLoad() {
    hideError();
    loadStatus.textContent = 'Rechargement…';

    // Force reload: on réapplique src (utile si fichier déplacé / serveur relancé)
    const src = viewer.getAttribute('src');
    viewer.setAttribute('src', '');
    requestAnimationFrame(() => viewer.setAttribute('src', src));
  }

  // Welcome actions
  startBtn.addEventListener('click', hideWelcome);
  skipBtn.addEventListener('click', hideWelcome);

  // Controls
  btnRotation.addEventListener('click', () => {
    viewer.autoRotate = !viewer.autoRotate;
    updateRotationUI();
  });

  btnReset.addEventListener('click', () => {
    applyView('default');
  });

  btnFullscreen.addEventListener('click', toggleFullscreen);

  btnHelp.addEventListener('click', toggleHelp);

  btnViews.addEventListener('click', toggleViewsMenu);

  viewsMenu.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-view]');
    if (!btn) return;
    applyView(btn.dataset.view);
    closeViewsMenu();
  });

  // Close menu if click outside
  document.addEventListener('click', (e) => {
    const isIn = e.target.closest('.chip-select');
    if (!isIn) closeViewsMenu();
  });

  // Info panel toggles
  toggleInfoBtn.addEventListener('click', () => {
    const open = toggleInfoBtn.getAttribute('aria-expanded') === 'true';
    setInfoOpen(!open);
  });
  closeInfoBtn.addEventListener('click', () => setInfoOpen(false));

  // Help hotkey + ESC
  document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'h') toggleHelp();
    if (e.key === 'Escape') {
      // ESC ferme overlay welcome si visible + aide + menu
      if (!welcomeOverlay.classList.contains('is-hidden')) hideWelcome();
      hideHelp();
      closeViewsMenu();
    }
  });

  helpOverlay.addEventListener('click', (e) => {
    // click dehors ferme l’aide
    if (e.target === helpOverlay) hideHelp();
  });

  retryBtn.addEventListener('click', retryLoad);

  // Progress
  viewer.addEventListener('progress', (event) => {
    const p = Math.round((event.detail.totalProgress || 0) * 100);
    progressBar.style.width = `${p}%`;
    loadStatus.textContent = p >= 100 ? 'Chargé' : `Chargement… ${p}%`;
    if (p >= 100) {
      setTimeout(() => {
        // le slot est géré par model-viewer, mais on “vide” au cas où
        progressBar.style.width = '100%';
      }, 200);
    }
  });

  // Loaded
  viewer.addEventListener('load', () => {
    hideError();
    loadStatus.textContent = 'Chargé';
    updateRotationUI();
    applyView('default');
  });

  // Error
  viewer.addEventListener('error', () => {
    console.error('model-viewer: erreur de chargement (vérifie assets/models/salle.glb et l’onglet Network)');
    showError();
  });

  // Init
  setInfoOpen(true);
  updateRotationUI();
  applyView('default');
})();