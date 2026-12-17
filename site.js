const languageButton = document.querySelector('#lang');
const translations = document.querySelectorAll('[data-vi]');
for (const element of translations) {
  element.dataset.en = element.textContent;
}

function setLanguage(language) {
  document.documentElement.lang = language;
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

for (const app of document.querySelectorAll('article')) {
  const controls = app.querySelector('.controls');
  const preview = app.querySelector('.photo img');
  for (let index = 0; index < 3; index++) {
    const button = document.createElement('button');
    button.setAttribute('aria-label', preview.alt + ' ' + (index + 1) + '/3');
    button.setAttribute('aria-pressed', index === 0);
    button.addEventListener('click', () => {
      preview.src = 'assets/' + app.id + index + '.webp';
      for (const option of controls.children) {
        option.setAttribute('aria-pressed', option === button);
      }
    });
    controls.append(button);
  }
}
