const WORKSHOP_CHECKOUT = 'https://soulgrow.exlyapp.com/checkout/e951537a-16a4-4122-b72d-8298bfe16db1';
document.querySelectorAll('[data-register]').forEach(button => {
  button.addEventListener('click', () => window.location.assign(WORKSHOP_CHECKOUT));
});

const imageViewer = document.querySelector('#image-viewer');
if (imageViewer && typeof imageViewer.showModal === 'function') {
  const viewerImage = imageViewer.querySelector('img');
  const viewerCaption = imageViewer.querySelector('.viewer-caption');
  document.querySelectorAll('[data-lightbox]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      imageViewer.classList.toggle('document-viewer', link.hasAttribute('data-document'));
      viewerImage.src = link.href;
      viewerImage.alt = link.querySelector('img').alt;
      viewerCaption.textContent = link.dataset.caption || '';
      imageViewer.showModal();
    });
  });
  imageViewer.querySelector('.viewer-close').addEventListener('click', () => imageViewer.close());
  imageViewer.addEventListener('click', event => {
    if (event.target !== imageViewer) return;
    const box = imageViewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) imageViewer.close();
  });
  imageViewer.addEventListener('close', () => viewerImage.removeAttribute('src'));
}
