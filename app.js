import * as pdfjsLib from "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.min.mjs";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.2.67/pdf.worker.min.mjs";

const PDF_PATH = "./Shakti.pdf";
const pageCanvas = document.getElementById("pdf-canvas");
const page = document.getElementById("page");
const frame = document.getElementById("book-frame");
const status = document.getElementById("status");

const prevButton = document.getElementById("prev");
const nextButton = document.getElementById("next");
const zoomInButton = document.getElementById("zoom-in");
const zoomOutButton = document.getElementById("zoom-out");
const zoomResetButton = document.getElementById("zoom-reset");
const pageInput = document.getElementById("page-input");
const pageCount = document.getElementById("page-count");

const context = pageCanvas.getContext("2d", { alpha: false });

const state = {
  pdf: null,
  page: 1,
  totalPages: 0,
  scale: 1,
  rendering: false,
  queuedPage: null
};

const SCALE_STEP = 0.12;
const MIN_SCALE = 0.65;
const MAX_SCALE = 2.6;

function setStatus(text) {
  status.textContent = text;
}

function updateControls() {
  prevButton.disabled = state.page <= 1 || state.rendering;
  nextButton.disabled = state.page >= state.totalPages || state.rendering;
  pageInput.value = String(state.page);
  pageInput.max = String(state.totalPages);
  pageCount.textContent = `/ ${state.totalPages || "--"}`;
}

function fitScaleToFrame(pdfPage) {
  const viewport = pdfPage.getViewport({ scale: 1 });
  const maxWidth = frame.clientWidth - 34;
  const maxHeight = Math.max(frame.clientHeight - 34, 240);

  const widthScale = maxWidth / viewport.width;
  const heightScale = maxHeight / viewport.height;
  const fitScale = Math.min(widthScale, heightScale);

  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, fitScale * state.scale));
}

async function renderPage(pageNumber) {
  if (!state.pdf) return;
  state.rendering = true;
  updateControls();
  setStatus(`Rendering page ${pageNumber}...`);

  const pdfPage = await state.pdf.getPage(pageNumber);
  const renderScale = fitScaleToFrame(pdfPage);
  const viewport = pdfPage.getViewport({ scale: renderScale });

  const pixelRatio = window.devicePixelRatio || 1;
  pageCanvas.width = Math.floor(viewport.width * pixelRatio);
  pageCanvas.height = Math.floor(viewport.height * pixelRatio);
  pageCanvas.style.width = `${Math.floor(viewport.width)}px`;
  pageCanvas.style.height = `${Math.floor(viewport.height)}px`;

  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  await pdfPage.render({
    canvasContext: context,
    viewport
  }).promise;

  state.page = pageNumber;
  state.rendering = false;
  setStatus(`Page ${state.page} of ${state.totalPages}`);
  updateControls();

  if (state.queuedPage && state.queuedPage !== state.page) {
    const next = state.queuedPage;
    state.queuedPage = null;
    renderPage(next);
  }
}

function queueRender(pageNumber) {
  const safePage = Math.min(Math.max(1, pageNumber), state.totalPages);
  if (state.rendering) {
    state.queuedPage = safePage;
    return;
  }
  renderPage(safePage);
}

function animateFlip(direction, callback) {
  const className = direction === "next" ? "flip-next" : "flip-prev";
  page.classList.add(className);

  window.setTimeout(() => {
    callback();
  }, 240);

  window.setTimeout(() => {
    page.classList.remove(className);
  }, 580);
}

function nextPage() {
  if (state.page >= state.totalPages || state.rendering) return;
  animateFlip("next", () => queueRender(state.page + 1));
}

function prevPage() {
  if (state.page <= 1 || state.rendering) return;
  animateFlip("prev", () => queueRender(state.page - 1));
}

function setZoom(newScale) {
  const clamped = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
  state.scale = clamped;
  queueRender(state.page);
}

function addEvents() {
  prevButton.addEventListener("click", prevPage);
  nextButton.addEventListener("click", nextPage);

  pageInput.addEventListener("change", () => {
    const value = Number.parseInt(pageInput.value, 10);
    if (Number.isNaN(value)) {
      pageInput.value = String(state.page);
      return;
    }
    queueRender(value);
  });

  zoomInButton.addEventListener("click", () => setZoom(state.scale + SCALE_STEP));
  zoomOutButton.addEventListener("click", () => setZoom(state.scale - SCALE_STEP));
  zoomResetButton.addEventListener("click", () => setZoom(1));

  window.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") nextPage();
    if (event.key === "ArrowLeft") prevPage();
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      queueRender(state.page);
    }, 160);
  });
}

async function init() {
  addEvents();
  try {
    const loadingTask = pdfjsLib.getDocument(PDF_PATH);
    state.pdf = await loadingTask.promise;
    state.totalPages = state.pdf.numPages;
    pageInput.max = String(state.totalPages);
    updateControls();
    await renderPage(1);
  } catch (error) {
    setStatus("Could not load PDF. Make sure Shakti.pdf is in this folder.");
    console.error(error);
  }
}

init();
