"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const documentElement = document.documentElement;

  const sections = Array.from(document.querySelectorAll(".document-section"));

  const tableOfContents = document.getElementById("table-of-contents");
  const menuButton = document.getElementById("menuButton");
  const scrollTopButton = document.getElementById("scrollTopButton");

  /* ==================================================
     Вспомогательные функции
     ================================================== */

  function getHashId(value) {
    if (!value || !value.startsWith("#") || value === "#") {
      return "";
    }

    try {
      return decodeURIComponent(value.slice(1));
    } catch {
      return value.slice(1);
    }
  }

  function scrollToElement(element, behavior = "smooth") {
    if (!element) {
      return;
    }

    window.requestAnimationFrame(() => {
      element.scrollIntoView({
        behavior,
        block: "start",
      });
    });
  }

  /* ==================================================
     Индикатор прогресса чтения
     ================================================== */

  const readingProgress = document.createElement("div");
  readingProgress.className = "reading-progress";
  readingProgress.setAttribute("aria-hidden", "true");

  const readingProgressValue = document.createElement("div");
  readingProgressValue.className = "reading-progress__value";

  readingProgress.append(readingProgressValue);
  body.prepend(readingProgress);

  function updateReadingProgress() {
    const availableHeight = documentElement.scrollHeight - window.innerHeight;

    const progress =
      availableHeight > 0
        ? Math.min(1, Math.max(0, window.scrollY / availableHeight))
        : 0;

    readingProgressValue.style.transform = `scaleX(${progress})`;
  }

  /* ==================================================
     Мобильное оглавление
     ================================================== */

  function openTableOfContents() {
    if (!tableOfContents || !menuButton) {
      return;
    }

    tableOfContents.classList.add("is-menu-open");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Закрыть оглавление");

    body.classList.add("menu-open");
  }

  function closeTableOfContents() {
    if (!tableOfContents || !menuButton) {
      return;
    }

    tableOfContents.classList.remove("is-menu-open");

    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Открыть оглавление");

    menuButton.textContent = "☰";

    body.classList.remove("menu-open");
  }

  if (tableOfContents && menuButton) {
    menuButton.addEventListener("click", () => {
      if (window.innerWidth >= 768) {
        return;
      }

      const isOpen = tableOfContents.classList.contains("is-menu-open");

      if (isOpen) {
        closeTableOfContents();
      } else {
        openTableOfContents();
      }
    });
  }
  /* ==================================================
     Управление разделами
     ================================================== */

  function setSectionState(section, shouldOpen) {
    if (!section) {
      return;
    }

    const toggleButton = section.querySelector(".document-section__toggle");

    section.classList.toggle("is-open", shouldOpen);
    section.classList.toggle("is-collapsed", !shouldOpen);

    if (toggleButton) {
      toggleButton.setAttribute("aria-expanded", String(shouldOpen));

      toggleButton.textContent = shouldOpen
        ? "Скрыть раздел"
        : "Открыть раздел";
    }
  }

  function closeAllSections() {
    sections.forEach((section) => {
      setSectionState(section, false);
    });
  }

  function openAllSections() {
    sections.forEach((section) => {
      setSectionState(section, true);
    });
  }

  function openSectionById(
    sectionId,
    { shouldScroll = true, closeOthers = true, behavior = "smooth" } = {},
  ) {
    if (!sectionId) {
      return false;
    }

    const section = document.getElementById(sectionId);

    if (!section || !section.classList.contains("document-section")) {
      return false;
    }

    if (closeOthers) {
      closeAllSections();
    }

    setSectionState(section, true);

    if (shouldScroll) {
      scrollToElement(section, behavior);
    }

    return true;
  }

  /* ==================================================
     Создание кнопок разделов
     ================================================== */

  sections.forEach((section, index) => {
    const sectionHeader = section.querySelector(".document-section__header");

    if (!sectionHeader) {
      return;
    }

    let controls = sectionHeader.querySelector(".document-section__controls");

    if (!controls) {
      controls = document.createElement("div");
      controls.className = "document-section__controls";
      sectionHeader.append(controls);
    }

    let toggleButton = controls.querySelector(".document-section__toggle");

    if (!toggleButton) {
      toggleButton = document.createElement("button");
      toggleButton.type = "button";
      toggleButton.className = "document-section__toggle";

      controls.prepend(toggleButton);
    }

    if (section.id) {
      const contentId = `${section.id}-content`;

      toggleButton.setAttribute("aria-controls", contentId);

      const sectionBody = section.querySelector(".document-section__body");

      if (sectionBody && !sectionBody.id) {
        sectionBody.id = contentId;
      }
    }

    toggleButton.addEventListener("click", () => {
      const isOpen = section.classList.contains("is-open");

      setSectionState(section, !isOpen);
    });

    const footer = section.querySelector(".document-section__footer");

    const existingNextLink = footer?.querySelector(".section-link--next");

    if (existingNextLink) {
      controls.append(existingNextLink);
    } else {
      const nextSection = sections[index + 1];

      if (nextSection?.id) {
        const nextLink = document.createElement("a");

        nextLink.className = "section-link section-link--next";

        nextLink.href = `#${nextSection.id}`;
        nextLink.textContent = "Следующий раздел →";

        controls.append(nextLink);
      }
    }

    setSectionState(section, false);
  });

  /* ==================================================
     Развернуть всё / свернуть всё
     ================================================== */

  if (tableOfContents) {
    const contentsHeader = tableOfContents.querySelector(
      ".table-of-contents__header",
    );

    if (contentsHeader && !contentsHeader.querySelector(".document-actions")) {
      const actions = document.createElement("div");
      actions.className = "document-actions";

      const expandButton = document.createElement("button");
      expandButton.type = "button";
      expandButton.className = "document-actions__button";
      expandButton.textContent = "Развернуть всё";

      const collapseButton = document.createElement("button");
      collapseButton.type = "button";
      collapseButton.className = "document-actions__button";
      collapseButton.textContent = "Свернуть всё";

      expandButton.addEventListener("click", () => {
        openAllSections();
        closeTableOfContents();
      });

      collapseButton.addEventListener("click", () => {
        closeAllSections();
        closeTableOfContents();
      });

      actions.append(expandButton, collapseButton);
      contentsHeader.append(actions);
    }
  }

  /* ==================================================
     Внутренние ссылки
     ================================================== */

  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#"]');

    if (!link) {
      return;
    }

    const href = link.getAttribute("href");
    const targetId = getHashId(href);

    if (!targetId) {
      return;
    }

    const target = document.getElementById(targetId);

    if (!target) {
      return;
    }

    closeTableOfContents();

    if (!target.classList.contains("document-section")) {
      return;
    }

    event.preventDefault();

    history.pushState(null, "", `#${targetId}`);

    openSectionById(targetId);
  });

  /* ==================================================
     Переход по якорю при загрузке
     ================================================== */

  const initialSectionId = getHashId(window.location.hash);

  if (initialSectionId) {
    openSectionById(initialSectionId, {
      shouldScroll: true,
      behavior: "auto",
    });
  }

  /* ==================================================
     Назад / вперёд в браузере
     ================================================== */

  window.addEventListener("popstate", () => {
    const sectionId = getHashId(window.location.hash);

    if (sectionId) {
      openSectionById(sectionId);
    } else {
      closeAllSections();
    }
  });

  /* ==================================================
     Подсветка активного пункта оглавления
     ================================================== */

  const contentsLinks = Array.from(
    document.querySelectorAll('.table-of-contents__list a[href^="#"]'),
  );

  function setActiveContentsLink(sectionId) {
    contentsLinks.forEach((link) => {
      const linkSectionId = getHashId(link.getAttribute("href"));

      const isActive = linkSectionId === sectionId;

      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (first, second) =>
              second.intersectionRatio - first.intersectionRatio,
          );

        const activeEntry = visibleEntries[0];

        if (activeEntry?.target?.id) {
          setActiveContentsLink(activeEntry.target.id);
        }
      },
      {
        rootMargin: "-15% 0px -70% 0px",
        threshold: [0, 0.1, 0.25, 0.5],
      },
    );

    sections.forEach((section) => {
      sectionObserver.observe(section);
    });
  }

  /* ==================================================
     Кнопка «Наверх»
     ================================================== */

  function updateScrollTopButton() {
    if (!scrollTopButton) {
      return;
    }

    scrollTopButton.classList.toggle("is-visible", window.scrollY > 500);
  }

  if (scrollTopButton) {
    scrollTopButton.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }

  /* ==================================================
     Lightbox
     ================================================== */

  const oldImageModal = document.getElementById("imageModal");

  if (oldImageModal) {
    oldImageModal.hidden = true;
  }

  const galleryImages = Array.from(
    document.querySelectorAll(
      [
        ".page-preview__image",
        ".document-section__image",
        ".project-cover__image",
      ].join(", "),
    ),
  );

  if (galleryImages.length) {
    const lightbox = document.createElement("div");

    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-hidden", "true");
    lightbox.setAttribute("aria-label", "Просмотр изображения");

    lightbox.innerHTML = `
      <button
        class="lightbox__close"
        type="button"
        aria-label="Закрыть изображение"
      >
        ×
      </button>

      <button
        class="lightbox__navigation lightbox__navigation--previous"
        type="button"
        aria-label="Предыдущее изображение"
      >
        ←
      </button>

      <div class="lightbox__stage">
        <img
          class="lightbox__image"
          src=""
          alt=""
          draggable="false"
        >
      </div>

      <button
        class="lightbox__navigation lightbox__navigation--next"
        type="button"
        aria-label="Следующее изображение"
      >
        →
      </button>

      <div
        class="lightbox__counter"
        aria-live="polite"
      ></div>
    `;

    body.append(lightbox);

    const lightboxImage = lightbox.querySelector(".lightbox__image");

    const lightboxStage = lightbox.querySelector(".lightbox__stage");

    const closeButton = lightbox.querySelector(".lightbox__close");

    const previousButton = lightbox.querySelector(
      ".lightbox__navigation--previous",
    );

    const nextButton = lightbox.querySelector(".lightbox__navigation--next");

    const counter = lightbox.querySelector(".lightbox__counter");

    let activeImageIndex = 0;
    let previousFocusedElement = null;

    let scale = 1;
    let translateX = 0;
    let translateY = 0;

    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;

    let pinchStartDistance = 0;
    let pinchStartScale = 1;

    function clampScale(value) {
      return Math.min(5, Math.max(1, value));
    }

    function applyImageTransform() {
      lightboxImage.style.transform =
        `translate3d(${translateX}px, ${translateY}px, 0) ` + `scale(${scale})`;
    }

    function resetImageTransform() {
      scale = 1;
      translateX = 0;
      translateY = 0;

      applyImageTransform();
    }

    function updateLightboxImage() {
      const sourceImage = galleryImages[activeImageIndex];

      if (!sourceImage) {
        return;
      }

      lightboxImage.src = sourceImage.currentSrc || sourceImage.src;

      lightboxImage.alt = sourceImage.alt || "Увеличенное изображение";

      counter.textContent = `${activeImageIndex + 1} / ${galleryImages.length}`;

      const showNavigation = galleryImages.length > 1;

      previousButton.hidden = !showNavigation;
      nextButton.hidden = !showNavigation;

      resetImageTransform();
    }

    function openLightbox(index) {
      activeImageIndex = index;
      previousFocusedElement = document.activeElement;

      updateLightboxImage();

      lightbox.classList.add("is-open");
      lightbox.setAttribute("aria-hidden", "false");

      body.classList.add("lightbox-open");
      body.style.overflow = "hidden";

      window.requestAnimationFrame(() => {
        closeButton.focus();
      });
    }

    function closeLightbox() {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");

      body.classList.remove("lightbox-open");
      body.style.overflow = "";

      resetImageTransform();

      if (
        previousFocusedElement &&
        typeof previousFocusedElement.focus === "function"
      ) {
        previousFocusedElement.focus();
      }
    }

    function showPreviousImage() {
      activeImageIndex =
        (activeImageIndex - 1 + galleryImages.length) % galleryImages.length;

      updateLightboxImage();
    }

    function showNextImage() {
      activeImageIndex = (activeImageIndex + 1) % galleryImages.length;

      updateLightboxImage();
    }

    galleryImages.forEach((image, index) => {
      image.classList.add("is-zoomable");

      image.tabIndex = 0;
      image.setAttribute("role", "button");

      image.setAttribute(
        "aria-label",
        `${image.alt || "Изображение"}. Открыть в полном размере`,
      );

      image.addEventListener("click", () => {
        openLightbox(index);
      });

      image.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") {
          return;
        }

        event.preventDefault();
        openLightbox(index);
      });
    });

    closeButton.addEventListener("click", closeLightbox);
    previousButton.addEventListener("click", showPreviousImage);
    nextButton.addEventListener("click", showNextImage);

    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox || event.target === lightboxStage) {
        closeLightbox();
      }
    });

    lightboxImage.addEventListener(
      "wheel",
      (event) => {
        event.preventDefault();

        const scaleChange = event.deltaY < 0 ? 0.2 : -0.2;

        scale = clampScale(scale + scaleChange);

        if (scale === 1) {
          translateX = 0;
          translateY = 0;
        }

        applyImageTransform();
      },
      {
        passive: false,
      },
    );

    lightboxImage.addEventListener("dblclick", (event) => {
      event.preventDefault();

      scale = scale === 1 ? 2 : 1;

      if (scale === 1) {
        translateX = 0;
        translateY = 0;
      }

      applyImageTransform();
    });

    lightboxImage.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" || scale <= 1) {
        return;
      }

      isDragging = true;

      dragStartX = event.clientX - translateX;
      dragStartY = event.clientY - translateY;

      lightboxImage.setPointerCapture(event.pointerId);
      lightboxImage.classList.add("is-dragging");
    });

    lightboxImage.addEventListener("pointermove", (event) => {
      if (!isDragging) {
        return;
      }

      translateX = event.clientX - dragStartX;
      translateY = event.clientY - dragStartY;

      applyImageTransform();
    });

    function stopDragging(event) {
      if (!isDragging) {
        return;
      }

      isDragging = false;
      lightboxImage.classList.remove("is-dragging");

      if (
        event.pointerId !== undefined &&
        lightboxImage.hasPointerCapture(event.pointerId)
      ) {
        lightboxImage.releasePointerCapture(event.pointerId);
      }
    }

    lightboxImage.addEventListener("pointerup", stopDragging);

    lightboxImage.addEventListener("pointercancel", stopDragging);

    /* ==================================================
   Перетаскивание и масштабирование изображения
   ================================================== */

    const activePointers = new Map();

    let pointerStartDistance = 0;
    let pointerStartScale = 1;
    let pointerStartTranslateX = 0;
    let pointerStartTranslateY = 0;
    let pointerStartCenterX = 0;
    let pointerStartCenterY = 0;

    function getPointersDistance() {
      const pointers = Array.from(activePointers.values());

      if (pointers.length < 2) {
        return 0;
      }

      const firstPointer = pointers[0];
      const secondPointer = pointers[1];

      return Math.hypot(
        secondPointer.x - firstPointer.x,
        secondPointer.y - firstPointer.y,
      );
    }

    function getPointersCenter() {
      const pointers = Array.from(activePointers.values());

      if (pointers.length < 2) {
        return {
          x: 0,
          y: 0,
        };
      }

      return {
        x: (pointers[0].x + pointers[1].x) / 2,
        y: (pointers[0].y + pointers[1].y) / 2,
      };
    }

    lightboxImage.addEventListener("pointerdown", (event) => {
      event.preventDefault();

      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      lightboxImage.setPointerCapture(event.pointerId);

      if (activePointers.size === 1 && scale > 1) {
        isDragging = true;

        dragStartX = event.clientX - translateX;
        dragStartY = event.clientY - translateY;

        lightboxImage.classList.add("is-dragging");
      }

      if (activePointers.size === 2) {
        isDragging = false;
        lightboxImage.classList.remove("is-dragging");

        pointerStartDistance = getPointersDistance();
        pointerStartScale = scale;

        pointerStartTranslateX = translateX;
        pointerStartTranslateY = translateY;

        const center = getPointersCenter();

        pointerStartCenterX = center.x;
        pointerStartCenterY = center.y;
      }
    });

    lightboxImage.addEventListener("pointermove", (event) => {
      if (!activePointers.has(event.pointerId)) {
        return;
      }

      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
      });

      if (activePointers.size === 1 && isDragging && scale > 1) {
        translateX = event.clientX - dragStartX;
        translateY = event.clientY - dragStartY;

        applyImageTransform();
        return;
      }

      if (activePointers.size === 2 && pointerStartDistance > 0) {
        event.preventDefault();

        const currentDistance = getPointersDistance();
        const currentCenter = getPointersCenter();

        scale = clampScale(
          pointerStartScale * (currentDistance / pointerStartDistance),
        );

        translateX =
          pointerStartTranslateX + (currentCenter.x - pointerStartCenterX);

        translateY =
          pointerStartTranslateY + (currentCenter.y - pointerStartCenterY);

        if (scale === 1) {
          translateX = 0;
          translateY = 0;
        }

        applyImageTransform();
      }
    });

    function removeActivePointer(event) {
      activePointers.delete(event.pointerId);

      if (lightboxImage.hasPointerCapture(event.pointerId)) {
        lightboxImage.releasePointerCapture(event.pointerId);
      }

      if (activePointers.size === 0) {
        isDragging = false;
        pointerStartDistance = 0;

        lightboxImage.classList.remove("is-dragging");
        return;
      }

      if (activePointers.size === 1) {
        const remainingPointer = Array.from(activePointers.values())[0];

        if (scale > 1) {
          isDragging = true;

          dragStartX = remainingPointer.x - translateX;
          dragStartY = remainingPointer.y - translateY;

          lightboxImage.classList.add("is-dragging");
        }

        pointerStartDistance = 0;
      }
    }

    lightboxImage.addEventListener("pointerup", removeActivePointer);

    lightboxImage.addEventListener("pointercancel", removeActivePointer);

    lightboxImage.addEventListener("lostpointercapture", (event) => {
      activePointers.delete(event.pointerId);

      if (activePointers.size === 0) {
        isDragging = false;
        pointerStartDistance = 0;

        lightboxImage.classList.remove("is-dragging");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (!lightbox.classList.contains("is-open")) {
        return;
      }

      switch (event.key) {
        case "Escape":
          closeLightbox();
          break;

        case "ArrowLeft":
          showPreviousImage();
          break;

        case "ArrowRight":
          showNextImage();
          break;

        case "+":
        case "=":
          scale = clampScale(scale + 0.25);
          applyImageTransform();
          break;

        case "-":
          scale = clampScale(scale - 0.25);

          if (scale === 1) {
            translateX = 0;
            translateY = 0;
          }

          applyImageTransform();
          break;

        default:
          break;
      }
    });
  }

  /* ==================================================
     Печать
     ================================================== */

  window.addEventListener("beforeprint", () => {
    openAllSections();
  });

  /* ==================================================
     Скролл и изменение размера
     ================================================== */

  function handleScroll() {
    updateReadingProgress();
    updateScrollTopButton();
  }

  window.addEventListener("scroll", handleScroll, {
    passive: true,
  });

  window.addEventListener("resize", updateReadingProgress);

  handleScroll();

  console.log("Документация Frontend ТЗ ArkChurch успешно загружена.");
});
