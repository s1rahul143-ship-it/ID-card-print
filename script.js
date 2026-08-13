// script.js - Implements UI and card generation for ID Card Batch Printer

(() => {
  // Tabs
  const tabButtons = document.querySelectorAll('.tab-button');
  const tabContents = document.querySelectorAll('.tab-content');
  tabButtons.forEach(btn => btn.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const target = btn.dataset.tab;
    tabContents.forEach(tc => tc.style.display = (tc.id === target) ? 'block' : 'none');
  }));

  // Elements
  const photosInput = document.getElementById('photosInput');
  const logoInput = document.getElementById('logoInput');
  const logoPreviewWrap = document.getElementById('logoPreviewWrap');
  const logoPreview = document.getElementById('logoPreview');
  const clearLogoBtn = document.getElementById('clearLogo');
  const schoolNameInput = document.getElementById('schoolName');
  const subtitleInput = document.getElementById('subtitle');
  const orientationSelect = document.getElementById('orientationSelect');
  const perRowSelect = document.getElementById('perRowSelect');
  const generateBtn = document.getElementById('generateBtn');
  const printBtn = document.getElementById('printBtn');
  const clearAllBtn = document.getElementById('clearAll');
  const cardsContainer = document.getElementById('cardsContainer');

  let photoFiles = [];
  let logoDataUrl = null;
  const createdObjectURLs = [];

  function humanizeNameFromFilename(filename){
    // remove extension
    const name = filename.replace(/\.[^/.]+$/, "");
    // replace underscores/dashes with spaces
    const spaced = name.replace(/[_\-]+/g, ' ');
    // split camelCase boundaries (simple)
    const spaced2 = spaced.replace(/([a-z])([A-Z])/g, '$1 $2');
    // trim and title case
    return spaced2.trim().split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }

  photosInput.addEventListener('change', (e) => {
    photoFiles = Array.from(e.target.files || []);
  });

  logoInput.addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      logoDataUrl = reader.result;
      logoPreview.src = logoDataUrl;
      logoPreviewWrap.style.display = 'block';
    };
    reader.readAsDataURL(f);
  });

  clearLogoBtn.addEventListener('click', () => {
    logoDataUrl = null;
    logoPreview.src = '';
    logoPreviewWrap.style.display = 'none';
    logoInput.value = '';
  });

  function clearCreatedObjectURLs(){
    createdObjectURLs.forEach(u => URL.revokeObjectURL(u));
    createdObjectURLs.length = 0;
  }

  generateBtn.addEventListener('click', async () => {
    // clear previous
    clearCreatedObjectURLs();
    cardsContainer.innerHTML = '';
    if (!photoFiles.length){
      alert('Please select one or more photos first.');
      return;
    }
    const school = (schoolNameInput.value || '').trim();
    const subtitle = (subtitleInput.value || '').trim();
    const orientation = orientationSelect.value; // 'portrait' or 'landscape'
    const perRow = parseInt(perRowSelect.value, 10) || 3;

    // set grid columns
    cardsContainer.style.gridTemplateColumns = `repeat(${perRow}, 1fr)`;

    // For each photo, create a card
    for (const file of photoFiles){
      const card = document.createElement('div');
      card.className = 'card';
      card.style.position = 'relative';

      // school & subtitle
      if (school){
        const s = document.createElement('div');
        s.className = 'school';
        s.textContent = school;
        card.appendChild(s);
      }
      if (subtitle){
        const sub = document.createElement('div');
        sub.className = 'subtitle';
        sub.textContent = subtitle;
        card.appendChild(sub);
      }

      // photo area
      const photoWrap = document.createElement('div');
      photoWrap.className = 'photo-wrap';
      // Size tuning depending on orientation
      if (orientation === 'portrait'){
        photoWrap.style.minHeight = '160px';
      } else {
        photoWrap.style.minHeight = '120px';
      }

      const img = document.createElement('img');
      // use object URL for performance
      const objUrl = URL.createObjectURL(file);
      createdObjectURLs.push(objUrl);
      img.src = objUrl;
      img.alt = file.name;
      img.onload = () => {
        // nothing else needed now
      };
      photoWrap.appendChild(img);
      card.appendChild(photoWrap);

      // name derived from filename
      const nameDiv = document.createElement('div');
      nameDiv.className = 'name';
      nameDiv.textContent = humanizeNameFromFilename(file.name);
      card.appendChild(nameDiv);

      // logo overlay if present
      if (logoDataUrl){
        const logoImg = document.createElement('img');
        logoImg.className = 'logo';
        logoImg.src = logoDataUrl;
        logoImg.alt = 'logo';
        // ensure it doesn't overflow
        logoImg.style.maxWidth = '18%';
        logoImg.style.maxHeight = '18%';
        card.appendChild(logoImg);
      }

      cardsContainer.appendChild(card);
    }

    printBtn.disabled = false;
    // Scroll to preview
    cardsContainer.scrollIntoView({behavior:'smooth'});
  });

  printBtn.addEventListener('click', () => {
    // Give browser a moment to layout
    setTimeout(() => window.print(), 200);
  });

  clearAllBtn.addEventListener('click', () => {
    photosInput.value = '';
    logoInput.value = '';
    schoolNameInput.value = '';
    subtitleInput.value = '';
    orientationSelect.value = 'portrait';
    perRowSelect.value = '3';
    photoFiles = [];
    logoDataUrl = null;
    logoPreview.src = '';
    logoPreviewWrap.style.display = 'none';
    clearCreatedObjectURLs();
    cardsContainer.innerHTML = '';
    printBtn.disabled = true;
  });

  // Initialize state
  printBtn.disabled = true;
})();
