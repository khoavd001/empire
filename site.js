const languageButton = document.querySelector('#lang');
const dialog = document.querySelector('dialog');
const template = document.querySelector('#gallery-template');
const translations = document.querySelectorAll('[data-vi]');
const galleries = [];
let activeGallery;
let currentIndex;

for (const element of translations) element.dataset.en = element.textContent;

function localize() {
  const vietnamese = document.documentElement.lang === 'vi';
  for (const element of translations) element.textContent = element.dataset[document.documentElement.lang];
  languageButton.textContent = vietnamese ? 'EN' : 'VI';
  languageButton.setAttribute('aria-label', vietnamese ? 'English' : 'Tiếng Việt');
  document.querySelectorAll('.prev').forEach(button => button.setAttribute('aria-label', vietnamese ? 'Ảnh trước' : 'Previous screenshot'));
  document.querySelectorAll('.next').forEach(button => button.setAttribute('aria-label', vietnamese ? 'Ảnh tiếp theo' : 'Next screenshot'));
  dialog.querySelector('.close').setAttribute('aria-label', vietnamese ? 'Đóng' : 'Close');
  for (const gallery of galleries) gallery.labelScreens();
}

function showScreen(index) {
  const images = activeGallery.querySelectorAll('.strip img');
  currentIndex = (index + images.length) % images.length;
  const target = images[currentIndex];
  const enlarged = dialog.querySelector('img');
  enlarged.alt = target.alt;
  enlarged.src = target.src;
  dialog.setAttribute('aria-label', target.alt);
  dialog.querySelector('output').textContent = (currentIndex + 1) + ' / ' + images.length;
  if (!dialog.open) dialog.showModal();
}

function buildGallery(app) {
  const gallery = app.querySelector('.gallery');
  gallery.append(template.content.cloneNode(true));
  const strip = gallery.querySelector('.strip');
  const platforms = gallery.querySelectorAll('.switch button');
  const prev = gallery.querySelector('.prev');
  const next = gallery.querySelector('.next');
  const name = app.querySelector('h2').textContent;
  let platform;

  function labelScreens() {
    const label = document.documentElement.lang === 'vi' ? 'Ảnh màn hình' : 'Screenshot';
    strip.querySelectorAll('img').forEach((image, index) => {
      image.alt = name + ' · ' + platform.textContent + ' · ' + label + ' ' + (index + 1);
    });
  }

  function updateArrows() {
    prev.disabled = strip.scrollLeft < 2;
    next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
  }

  function render(selected) {
    platform = selected;
    const android = selected === platforms[1];
    const count = android ? 8 : Number(app.dataset.count);
    for (const option of platforms) option.setAttribute('aria-pressed', option === selected);
    strip.replaceChildren();
    for (let index = 0; index < count; index++) {
      const button = document.createElement('button');
      button.setAttribute('aria-haspopup', 'dialog');
      const image = new Image(android ? 650 : 600, android ? 1156 : 1300);
      image.loading = 'lazy';
      image.src = 'assets/' + app.id + (android ? '-play' : '') + index + '.webp';
      button.append(image);
      button.addEventListener('click', () => {
        activeGallery = gallery;
        showScreen(index);
      });
      strip.append(button);
    }
    labelScreens();
    strip.scrollTo({left:0, behavior:'instant'});
    updateArrows();
  }

  function move(direction) {
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft;
    strip.scrollBy({left: direction * step});
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  strip.addEventListener('scroll', updateArrows);
  window.addEventListener('resize', updateArrows);
  for (const option of platforms) option.onclick = () => render(option);
  render(platforms[/Android/i.test(navigator.userAgent) ? 1 : 0]);
  return {labelScreens};
}

for (const app of document.querySelectorAll('article')) galleries.push(buildGallery(app));
document.documentElement.lang = navigator.language.startsWith('vi') ? 'vi' : 'en';
localize();
languageButton.onclick = () => {
  document.documentElement.lang = document.documentElement.lang === 'vi' ? 'en' : 'vi';
  localize();
};
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.querySelector('.next').onclick = () => showScreen(currentIndex + 1);
dialog.querySelector('.prev').onclick = () => showScreen(currentIndex - 1);
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showScreen(currentIndex + 1);
  if (event.key === 'ArrowLeft') showScreen(currentIndex - 1);
});
