import './styles/tokens.css';
import './styles/main.css';
import './styles/overlays.css';

import { createStageEngine } from './three/stageEngine.js';
import { initScrollChoreography } from './ui/scrollChoreography.js';
import { initCommerceController } from './ui/commerceController.js';

function boot() {
  const stage = createStageEngine({
    wavesCanvas: document.getElementById('waves'),
    threeCanvas: document.getElementById('c'),
    fgCanvas: document.getElementById('fg')
  });

  const thumbnails = stage.renderAllThumbnails();

  const scroll = initScrollChoreography({ stage });

  initCommerceController({
    stage,
    scroll,
    thumbnails
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
