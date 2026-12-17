import { initPWA } from "./pwa.js";
import { initTranslate, getCurrentLang } from "./translate.js?v=3";
import { initTheme } from "./theme.js";
import { initMusic } from "./music.js";
import { initSupabase, initCVDownloadCounter } from "./supabase.js";
import { initEmailForm } from "./email.js";
import { 
  initAnimations, 
  initProgressBar, 
  initContributionGraph, 
  initLightbox
} from "./animations.js?v=2";
import { 
  initCursor,
  initParticles,
  init3DTilt,
  initParallax,
  initConfetti
} from "./effects.js";
import { initModal, initFiltersAndPagination, initNewsletter } from "./ui.js";
import { initMenu, initMaisProjetos, initPreloader } from "./utils.js?v=2";
import { initHTMLLoader } from "./loader.js";
import { initAllFeatures, showToast } from "./features.js";
import { initTeaserModal } from "./teaser-modal.js";

async function initApp() {
  if (window.__portfolioAppInitialized) return;
  window.__portfolioAppInitialized = true;

  await initHTMLLoader();
  
  initPreloader();
  initPWA();
  initTranslate();
  initTheme();
  initMusic();
  initProgressBar();
  initContributionGraph();
  initLightbox();
  initAnimations();
  initCursor();
  initParticles();
  init3DTilt();
  initParallax();
  initConfetti();
  initModal();
  initFiltersAndPagination();
  initNewsletter();
  initMenu();
  initMaisProjetos();
  
  // New features
  initAllFeatures();
  initTeaserModal();
  
  initSupabase();
  initCVDownloadCounter();
  
  initEmailForm();
  
  // Show welcome toast after load
  setTimeout(() => {
    showToast(
      getCurrentLang() === "pt" 
        ? "Bem-vindo! Pressione ? para ver atalhos" 
        : "Welcome! Press ? to see shortcuts",
      "info",
      4000
    );
  }, 2000);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

export { getCurrentLang, showToast };
