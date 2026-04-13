/**
 * Image Gallery —  */

(function () {
  "use strict";

  /** CSS selector for thumbnail triggers inside the grid */
  const SEL_CARD = ".gallery-card";

  const dom = {
    lightbox: document.getElementById("lightbox"),
    lightboxImage: document.getElementById("lightbox-image"),
    lightboxTitle: document.getElementById("lightbox-title"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    lightboxIndex: document.getElementById("lightbox-index"),
    lightboxTotal: document.getElementById("lightbox-total"),
    galleryGrid: document.getElementById("gallery-grid"),
  };

  if (
    !dom.lightbox ||
    !dom.lightboxImage ||
    !dom.lightboxTitle ||
    !dom.lightboxCaption ||
    !dom.lightboxIndex ||
    !dom.lightboxTotal ||
    !dom.galleryGrid
  ) {
    console.warn("Gallery: missing required elements (check IDs in index.html).");
    return;
  }

  /** @returns {HTMLButtonElement[]} Live list of gallery triggers */
  function getCards() {
    return Array.from(dom.galleryGrid.querySelectorAll(SEL_CARD));
  }

  let currentIndex = 0;
  /** @type {HTMLElement | null} */
  let lastFocus = null;

  function isLightboxOpen() {
    return !dom.lightbox.hasAttribute("hidden");
  }

  /**
   * Sync aria-expanded on triggers so assistive tech knows which item is active.
   * @param {number} index
   */
  function setExpanded(index) {
    getCards().forEach((btn, i) => {
      btn.setAttribute("aria-expanded", String(i === index));
    });
  }

  /**
   * @param {HTMLElement} root
   * @returns {HTMLElement[]}
   */
  function getFocusable(root) {
    const sel = [
      "a[href]",
      "button:not([disabled])",
      "textarea:not([disabled])",
      "input:not([disabled])",
      "select:not([disabled])",
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");

    return Array.from(root.querySelectorAll(sel)).filter(
      (el) => el instanceof HTMLElement && el.offsetParent !== null
    );
  }

  /**
   * Populate lightbox for slide `index`.
   * @param {number} index
   */
  function renderSlide(index) {
    const cards = getCards();
    const btn = cards[index];
    if (!btn) return;

    const full = btn.dataset.full || "";
    const title = btn.dataset.title || "Untitled";
    const caption = btn.dataset.caption || "";
    const thumbImg = btn.querySelector("img");
    const alt =
      (thumbImg && thumbImg.getAttribute("alt")) || "Gallery image";

    dom.lightboxTitle.textContent = title;
    dom.lightboxCaption.textContent = caption;
    dom.lightboxIndex.textContent = String(index + 1);
    dom.lightboxTotal.textContent = String(cards.length);

    dom.lightboxImage.classList.remove("is-visible");
    dom.lightboxImage.alt = alt;

    const onLoad = () => {
      dom.lightboxImage.classList.add("is-visible");
      dom.lightboxImage.removeEventListener("load", onLoad);
      dom.lightboxImage.removeEventListener("error", onError);
    };

    const onError = () => {
      dom.lightboxCaption.textContent =
        (caption ? caption + " — " : "") +
        "Image failed to load. Check the file path or network.";
      dom.lightboxImage.classList.add("is-visible");
      dom.lightboxImage.removeEventListener("load", onLoad);
      dom.lightboxImage.removeEventListener("error", onError);
    };

    dom.lightboxImage.addEventListener("load", onLoad, { once: true });
    dom.lightboxImage.addEventListener("error", onError, { once: true });
    dom.lightboxImage.src = full;
  }

  function showPrev() {
    const n = getCards().length;
    if (n === 0) return;
    currentIndex = (currentIndex - 1 + n) % n;
    renderSlide(currentIndex);
    setExpanded(currentIndex);
  }

  function showNext() {
    const n = getCards().length;
    if (n === 0) return;
    currentIndex = (currentIndex + 1) % n;
    renderSlide(currentIndex);
    setExpanded(currentIndex);
  }

  function openAt(index) {
    const cards = getCards();
    if (cards.length === 0) return;

    lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    currentIndex = ((index % cards.length) + cards.length) % cards.length;

    dom.lightbox.removeAttribute("hidden");
    document.body.style.overflow = "hidden";

    renderSlide(currentIndex);
    setExpanded(currentIndex);

    requestAnimationFrame(() => {
      const focusables = getFocusable(dom.lightbox);
      (focusables[0] || dom.lightbox).focus();
    });
  }

  function close() {
    dom.lightbox.setAttribute("hidden", "");
    document.body.style.overflow = "";
    getCards().forEach((btn) => btn.setAttribute("aria-expanded", "false"));

    if (lastFocus && document.body.contains(lastFocus)) {
      lastFocus.focus();
    }
  }

  /**
   * Thumbnail grid: one delegated click handler.
   * @param {MouseEvent} e
   */
  function onGalleryClick(e) {
    const card = e.target.closest(SEL_CARD);
    if (!card || !dom.galleryGrid.contains(card)) return;

    const cards = getCards();
    const index = cards.indexOf(/** @type {HTMLButtonElement} */ (card));
    if (index === -1) return;

    openAt(index);
  }

  /**
   * Lightbox: close / nav / backdrop via delegation.
   * @param {MouseEvent} e
   */
  function onLightboxClick(e) {
    const t = e.target;
    if (!(t instanceof Element)) return;

    if (t.classList.contains("lightbox__backdrop")) {
      close();
      return;
    }

    if (t.closest("[data-lightbox-close]")) {
      close();
      return;
    }

    if (t.closest("[data-lightbox-prev]")) {
      showPrev();
      return;
    }

    if (t.closest("[data-lightbox-next]")) {
      showNext();
    }
  }

  /**
   * Global key handling: Tab trap + shortcuts while lightbox is open.
   * @param {KeyboardEvent} e
   */
  function onDocumentKeydown(e) {
    if (!isLightboxOpen()) return;

    if (e.key === "Tab") {
      const focusables = getFocusable(dom.lightbox);
      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
      return;
    }

    if (e.key === "Escape") {
      e.preventDefault();
      close();
      return;
    }

    if (e.key === "ArrowLeft") {
      e.preventDefault();
      showPrev();
      return;
    }

    if (e.key === "ArrowRight") {
      e.preventDefault();
      showNext();
    }
  }

  dom.galleryGrid.addEventListener("click", onGalleryClick);
  dom.lightbox.addEventListener("click", onLightboxClick);
  document.addEventListener("keydown", onDocumentKeydown);
})();
