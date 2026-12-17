const languageButton = document.querySelector('#lang');
const translations = document.querySelectorAll('[data-vi]');
for (const element of translations) {
  element.dataset.en = element.textContent;
}

function setLanguage(language) {
  document.documentElement.lang = language;
  document.querySelector('.close').setAttribute('aria-label', language === 'vi' ? 'Đóng' : 'Close');
  for (const app of document.querySelectorAll('article')) {
    const action = language === 'vi' ? 'Xem ảnh ' : 'Preview ';
    app.querySelector('.photo').setAttribute('aria-label', action + app.querySelector('h2').textContent);
  }
  for (const element of translations) {
    element.textContent = element.dataset[language];
  }
  languageButton.textContent = language === 'vi' ? 'EN' : 'VI';
  languageButton.setAttribute('aria-label', language === 'vi' ? 'English' : 'Tiếng Việt');
}

languageButton.addEventListener('click', () => {
  setLanguage(document.documentElement.lang === 'vi' ? 'en' : 'vi');
});
setLanguage(navigator.language.startsWith('vi') ? 'vi' : 'en');

const dialog = document.querySelector('dialog');
const dialogImage = dialog.querySelector('img');
const dialogControls = dialog.querySelector('.controls');

function addControls(container, name, selected, choose) {
  container.replaceChildren();
  for (let index = 0; index < 3; index++) {
    const button = document.createElement('button');
    button.setAttribute('aria-label', name + ' ' + (index + 1) + '/3');
    button.setAttribute('aria-pressed', index === selected);
    button.addEventListener('click', () => {
      choose(index);
      for (const option of container.children) {
        option.setAttribute('aria-pressed', option === button);
      }
    });
    container.append(button);
  }
}

for (const app of document.querySelectorAll('article')) {
  const photo = app.querySelector('.photo');
  const preview = photo.querySelector('img');
  const controls = app.querySelector('.controls');
  let selected = 0;
  function selectImage(index) {
    selected = index;
    preview.src = 'assets/' + app.id + index + '.webp';
  }
  addControls(controls, preview.alt, selected, selectImage);
  photo.addEventListener('click', () => {
    dialogImage.src = preview.src;
    dialogImage.alt = preview.alt;
    addControls(dialogControls, preview.alt, selected, index => {
      controls.children[index].click();
      dialogImage.src = preview.src;
    });
    dialog.showModal();
  });
}
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (!['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  const selected = dialogControls.querySelector('[aria-pressed=true]');
  const index = Array.from(dialogControls.children).indexOf(selected);
  const offset = event.key === 'ArrowRight' ? 1 : -1;
  dialogControls.children[(index + offset + 3) % 3].click();
});
