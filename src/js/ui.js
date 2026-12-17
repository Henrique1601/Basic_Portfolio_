import { getCurrentLang } from "./translate.js";
import { launchConfetti } from "./effects.js";
import { showToast } from "./features.js";

export function initModal() {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "modalTitle");
  modal.innerHTML = `
    <div class="modal__content">
      <button class="modal__close" aria-label="Fechar">&times;</button>
      <img class="modal__image" src="" alt="" id="modalMainImage">
      <div class="gallery" id="modalGallery"></div>
      <div class="modal__body">
        <h2 class="modal__title" id="modalTitle"></h2>
        <p class="modal__description"></p>
        <div class="modal__case"></div>
        <div class="modal__techs"></div>
        <div class="modal__links"></div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  let lastFocusedElement = null;

  const closeModal = () => {
    modal.classList.remove("active");
    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  };

  const modalClose = modal.querySelector(".modal__close");
  modalClose.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("active")) {
      closeModal();
    }
  });

  document.querySelectorAll(".project").forEach(project => {
    project.setAttribute("tabindex", "0");
    project.setAttribute("role", "button");
    const pTitle = project.querySelector("h3, h4")?.textContent?.trim() || "Projeto";
    project.setAttribute("aria-label", `Ver detalhes do projeto ${pTitle}`);

    const handleOpen = (e) => {
      if (e.target.closest(".links a")) return;

      lastFocusedElement = project;

      const title = project.querySelector("h3, h4")?.textContent?.trim() || "";
      const desc = project.querySelector(".project__description p:first-of-type")?.textContent?.trim() || "";
      const techs = Array.from(project.querySelectorAll(".tag")).map(tag => tag.textContent.trim());
      const imgEl = project.querySelector("img");
      const imgSrc = imgEl ? imgEl.src : "";
      const repoLink = project.querySelector('.links a[href*="github"]')?.href || "#";
      const demoLink = Array.from(project.querySelectorAll('.links a')).find(a => a.textContent.trim().toLowerCase() === "demo")?.href || "#";
      const problem = project.getAttribute("data-problem") || "";
      const solution = project.getAttribute("data-solution") || "";

      modal.querySelector(".modal__title").textContent = title;
      modal.querySelector(".modal__description").textContent = desc;

      const modalImage = modal.querySelector(".modal__image");
      if (imgSrc) {
        modalImage.src = imgSrc;
        modalImage.alt = title;
        modalImage.style.display = "block";
      } else {
        modalImage.src = "";
        modalImage.alt = "";
        modalImage.style.display = "none";
      }

      const caseContainer = modal.querySelector(".modal__case");
      if (problem || solution) {
        const isPt = getCurrentLang() === "pt";
        caseContainer.innerHTML = `
          <h3 class="modal__case-title">${isPt ? "Problema" : "Problem"}</h3>
          <p class="modal__case-text">${problem}</p>
          <h3 class="modal__case-title">${isPt ? "Solução" : "Solution"}</h3>
          <p class="modal__case-text">${solution}</p>
        `;
        caseContainer.style.display = "";
      } else {
        caseContainer.style.display = "none";
      }

      const techsContainer = modal.querySelector(".modal__techs");
      techsContainer.innerHTML = techs.map(tech => `<span class="modal__tech">${tech}</span>`).join("");

      const linksContainer = modal.querySelector(".modal__links");
      const repoText = getCurrentLang() === "pt" ? "Repositório" : "Repository";
      const demoText = "Demo";
      linksContainer.innerHTML = `
        <a href="${repoLink}" target="_blank" rel="noopener noreferrer" class="modal__link">${repoText}</a>
        ${demoLink !== "#" ? `<a href="${demoLink}" target="_blank" rel="noopener noreferrer" class="modal__link">${demoText}</a>` : ""}
      `;

      modal.classList.add("active");
      modalClose.focus();
    };

    project.addEventListener("click", handleOpen);
    project.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (!e.target.closest(".links a")) {
          e.preventDefault();
          handleOpen(e);
        }
      }
    });
  });
}

export function initFiltersAndPagination() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projects = document.querySelectorAll(".project");
  const pagination = document.getElementById("pagination");
  const searchInput = document.getElementById("projectSearch");
  const projectsContainer = document.getElementById("projectsContainer");
  const projectsPerPage = 6;
  let currentPage = 1;
  let activeFilter = "all";
  let searchQuery = "";

  function updateEmptyState(visibleCount) {
    if (!projectsContainer) return;
    let emptyEl = document.getElementById("projectsEmpty");
    if (visibleCount === 0) {
      if (!emptyEl) {
        emptyEl = document.createElement("p");
        emptyEl.id = "projectsEmpty";
        emptyEl.className = "projects__empty";
        projectsContainer.appendChild(emptyEl);
      }
      emptyEl.textContent = getCurrentLang() === "pt"
        ? "Nenhum projeto encontrado para essa busca ou categoria."
        : "No projects found for this search or category.";
      emptyEl.style.display = "block";
    } else if (emptyEl) {
      emptyEl.style.display = "none";
    }
  }

  function changePage(page) {
    const visibleProjects = Array.from(projects).filter(p => !p.classList.contains("hidden"));
    const totalPages = Math.ceil(visibleProjects.length / projectsPerPage);
    
    updateEmptyState(visibleProjects.length);

    if (visibleProjects.length === 0) {
      projects.forEach(p => { p.style.display = "none"; });
      updatePagination();
      return;
    }

    if (page < 1 || page > totalPages) return;
    
    currentPage = page;
    
    const startIndex = (page - 1) * projectsPerPage;
    const endIndex = startIndex + projectsPerPage;
    
    visibleProjects.forEach((project, index) => {
      if (index >= startIndex && index < endIndex) {
        project.style.display = "flex";
      } else {
        project.style.display = "none";
      }
    });
    
    updatePagination();
  }

  function updatePagination() {
    const visibleProjects = Array.from(projects).filter(p => !p.classList.contains("hidden"));
    const totalPages = Math.ceil(visibleProjects.length / projectsPerPage);
    
    if (totalPages <= 1 || !pagination) {
      if (pagination) pagination.innerHTML = "";
      return;
    }

    const prevText = getCurrentLang() === "pt" ? "← Anterior" : "← Previous";
    const nextText = getCurrentLang() === "pt" ? "Próxima →" : "Next →";

    let paginationHTML = "";

    const prevLabel = getCurrentLang() === "pt" ? "Página anterior" : "Previous page";
    const nextLabel = getCurrentLang() === "pt" ? "Próxima página" : "Next page";
    const pageLabel = getCurrentLang() === "pt" ? "Página" : "Page";

    paginationHTML += `<button class="pagination__btn" data-page="${currentPage - 1}" ${currentPage === 1 ? "disabled" : ""} aria-label="${prevLabel}">
      ${prevText}
    </button>`;

    for (let i = 1; i <= totalPages; i++) {
      paginationHTML += `<button class="pagination__btn ${i === currentPage ? "active" : ""}" data-page="${i}" aria-label="${pageLabel} ${i}">
        ${i}
      </button>`;
    }

    paginationHTML += `<button class="pagination__btn" data-page="${currentPage + 1}" ${currentPage === totalPages ? "disabled" : ""} aria-label="${nextLabel}">
      ${nextText}
    </button>`;

    pagination.innerHTML = paginationHTML;
  }

  pagination?.addEventListener("click", (e) => {
    const btn = e.target.closest(".pagination__btn");
    if (btn && !btn.disabled) {
      const page = parseInt(btn.getAttribute("data-page"));
      if (!isNaN(page)) changePage(page);
    }
  });

  function applyProjectFilters() {
    currentPage = 1;
    const query = searchQuery.trim().toLowerCase();

    projects.forEach(project => {
      const categories = project.getAttribute("data-category") || "";
      const matchesCategory = activeFilter === "all" || categories.includes(activeFilter);
      const matchesSearch = !query || project.textContent.toLowerCase().includes(query);

      if (matchesCategory && matchesSearch) {
        project.classList.remove("hidden");
      } else {
        project.classList.add("hidden");
        project.style.display = "none";
      }
    });

    changePage(1);
  }

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.getAttribute("data-filter") || "all";
      applyProjectFilters();
    });
  });

  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value || "";
    applyProjectFilters();
  });

  window.addEventListener("languagechange", () => {
    updatePagination();
    const visibleProjects = Array.from(projects).filter(p => !p.classList.contains("hidden"));
    updateEmptyState(visibleProjects.length);
  });

  applyProjectFilters();
}

export function initNewsletter() {
  const popup = document.getElementById("newsletterPopup");
  const popupClose = document.getElementById("popupClose");
  const newsletterForm = document.getElementById("newsletterForm");
  
  if (!popup) return;
  
  const popupShown = sessionStorage.getItem("popupShown");
  if (!popupShown) {
    setTimeout(() => {
      popup.classList.add("active");
      sessionStorage.setItem("popupShown", "true");
    }, 5000);
  }
  
  popupClose?.addEventListener("click", () => {
    popup.classList.remove("active");
  });
  
  popup.addEventListener("click", (e) => {
    if (e.target === popup) {
      popup.classList.remove("active");
    }
  });
  
  newsletterForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector("input[type=email]")?.value;
    if (email) {
      localStorage.setItem("newsletter_email", email);
      showToast(getCurrentLang() === "pt" ? "Inscrição realizada com sucesso!" : "Successfully subscribed!", "success");
    }
    launchConfetti();
    popup.classList.remove("active");
    newsletterForm.reset();
  });
}
