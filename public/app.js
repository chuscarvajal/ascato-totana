/*
   Ascato Asociación Canina - Interactive Client Logic
   Guardería, Residencia y Asesoramiento Canino en Totana, Murcia
*/

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. Navigation & Theme Toggle
  // ==========================================
  const navbar = document.querySelector('.navbar');
  const menuToggle = document.querySelector('.menu-toggle');
  const navMenu = document.querySelector('.nav-menu');
  const themeToggle = document.querySelector('.theme-toggle');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });

  menuToggle.addEventListener('click', () => {
    menuToggle.classList.toggle('active');
    navMenu.classList.toggle('active');
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      menuToggle.classList.remove('active');
      navMenu.classList.remove('active');
    });
  });

  const savedTheme = localStorage.getItem('theme');
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-theme',
    savedTheme === 'dark' || (!savedTheme && systemPrefersDark) ? 'dark' : 'light'
  );

  themeToggle.addEventListener('click', () => {
    const newTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });

  // ==========================================
  // 2. Before / After Image Slider
  // ==========================================
  const sliderContainer = document.querySelector('.comparison-slider');
  const afterImage = document.querySelector('.image-after');
  const handle = document.querySelector('.slider-handle');

  if (sliderContainer && afterImage && handle) {
    let isDragging = false;
    const moveSlider = (clientX) => {
      const rect = sliderContainer.getBoundingClientRect();
      let pct = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
      afterImage.style.clipPath = `polygon(0 0, ${pct}% 0, ${pct}% 100%, 0 100%)`;
      handle.style.left = `${pct}%`;
    };
    sliderContainer.addEventListener('mousedown', (e) => { isDragging = true; moveSlider(e.clientX); });
    window.addEventListener('mouseup', () => { isDragging = false; });
    sliderContainer.addEventListener('mousemove', (e) => { if (isDragging) moveSlider(e.clientX); });
    sliderContainer.addEventListener('touchstart', (e) => { isDragging = true; if (e.touches[0]) moveSlider(e.touches[0].clientX); });
    window.addEventListener('touchend', () => { isDragging = false; });
    sliderContainer.addEventListener('touchmove', (e) => { if (isDragging && e.touches[0]) moveSlider(e.touches[0].clientX); });
  }

  // ==========================================
  // 3. Needs Assessment Quiz
  // ==========================================
  const quizData = [
    {
      question: "¿Por qué buscas cuidado para tu perro?",
      options: [
        { text: "Trabajo muchas horas y mi perro se queda solo en casa", score: "guarderia" },
        { text: "Me voy de viaje o vacaciones y necesito quien lo cuide varios días", score: "residencia" },
        { text: "Tengo dudas sobre su alimentación o comportamiento", score: "asesoramiento" },
        { text: "Tiene ansiedad por separación y necesita compañía activa durante el día", score: "guarderia" }
      ]
    },
    {
      question: "¿Cuánto tiempo necesitas el servicio?",
      options: [
        { text: "Solo durante la jornada laboral (horas de día)", score: "guarderia" },
        { text: "Varios días o semanas seguidas — me voy fuera", score: "residencia" },
        { text: "Un fin de semana o periodo corto puntual", score: "residencia" },
        { text: "Solo necesito consejo o información sobre cuidado canino", score: "asesoramiento" }
      ]
    },
    {
      question: "¿Cómo es el carácter de tu perro?",
      options: [
        { text: "Muy activo y sociable — le encanta jugar con otros perros", score: "guarderia" },
        { text: "Tranquilo, se adapta bien a entornos nuevos", score: "residencia" },
        { text: "Tímido o nervioso — necesita un ambiente familiar y calmado", score: "residencia" },
        { text: "Tiene algún problema de comportamiento o alimentación que me preocupa", score: "asesoramiento" }
      ]
    },
    {
      question: "¿Con qué frecuencia lo necesitas?",
      options: [
        { text: "Todos los días laborables de forma regular", score: "guarderia" },
        { text: "De vez en cuando, cuando viajo o tengo compromisos", score: "residencia" },
        { text: "Solo quiero una consulta o asesoramiento puntual", score: "asesoramiento" },
        { text: "No lo sé todavía — quiero conocer las opciones", score: "guarderia" }
      ]
    }
  ];

  let currentStep = 0;
  const userAnswers = [];

  const quizStep = document.getElementById('quiz-step');
  const quizQuestion = document.getElementById('quiz-question');
  const quizOptions = document.getElementById('quiz-options');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const progressFill = document.getElementById('progress-fill');
  const stepCount = document.getElementById('step-count');
  const quizResult = document.getElementById('quiz-result');
  const resultTitle = document.getElementById('result-title');
  const resultDesc = document.getElementById('result-desc');
  const recDesc = document.getElementById('rec-desc');
  const btnRestart = document.getElementById('btn-restart');
  const btnSelectResultPackage = document.getElementById('btn-select-result-package');

  function initQuiz() {
    if (!quizStep) return;
    currentStep = 0;
    userAnswers.length = 0;
    quizResult.classList.remove('active');
    quizStep.classList.add('active');
    btnPrev.style.visibility = 'hidden';
    btnNext.innerText = 'Siguiente';
    showQuestion();
  }

  function showQuestion() {
    const q = quizData[currentStep];
    quizQuestion.innerText = q.question;
    quizOptions.innerHTML = '';
    progressFill.style.width = `${(currentStep / quizData.length) * 100}%`;
    stepCount.innerText = `Paso ${currentStep + 1} de ${quizData.length}`;

    q.options.forEach((opt, idx) => {
      const el = document.createElement('div');
      el.classList.add('quiz-option');
      if (userAnswers[currentStep] === idx) el.classList.add('selected');
      el.innerHTML = `<div class="quiz-radio"></div><div class="quiz-option-text">${opt.text}</div>`;
      el.addEventListener('click', () => {
        document.querySelectorAll('.quiz-option').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected');
        userAnswers[currentStep] = idx;
        btnNext.disabled = false;
      });
      quizOptions.appendChild(el);
    });

    btnNext.disabled = userAnswers[currentStep] === undefined;
    btnPrev.style.visibility = currentStep === 0 ? 'hidden' : 'visible';
    btnNext.innerText = currentStep === quizData.length - 1 ? 'Ver Resultado' : 'Siguiente';
  }

  if (btnNext) btnNext.addEventListener('click', () => {
    if (currentStep < quizData.length - 1) { currentStep++; showQuestion(); } else { showResults(); }
  });
  if (btnPrev) btnPrev.addEventListener('click', () => { if (currentStep > 0) { currentStep--; showQuestion(); } });
  if (btnRestart) btnRestart.addEventListener('click', initQuiz);

  function showResults() {
    quizStep.classList.remove('active');
    quizResult.classList.add('active');
    progressFill.style.width = '100%';
    stepCount.innerText = 'Resultado';

    const scores = { guarderia: 0, residencia: 0, asesoramiento: 0 };
    userAnswers.forEach((ansIdx, qIdx) => { scores[quizData[qIdx].options[ansIdx].score]++; });

    let rec = 'guarderia';
    if (scores.residencia >= scores.guarderia && scores.residencia >= scores.asesoramiento) rec = 'residencia';
    else if (scores.asesoramiento >= scores.guarderia && scores.asesoramiento >= scores.residencia) rec = 'asesoramiento';

    if (rec === 'guarderia') {
      resultTitle.innerText = "Guardería Diurna — compañía activa todo el día";
      resultDesc.innerText = "Tu perro necesita compañía real durante el día. La guardería de Ascato es el entorno perfecto para él mientras tú trabajas.";
      recDesc.innerText = "Un ambiente seguro, tranquilo y lleno de atención en Totana. Tu perro estará acompañado, activo y feliz desde la mañana hasta que lo recojas.";
      btnSelectResultPackage.setAttribute('data-target-package', 'guarderia');
    } else if (rec === 'residencia') {
      resultTitle.innerText = "Residencia Canina — la alternativa más tranquila";
      resultDesc.innerText = "Tu perro necesita un hogar temporal durante tu ausencia. La residencia de Ascato le da exactamente eso: cuidado 24h con cariño y profesionalidad.";
      recDesc.innerText = "Tu perro vive con nosotros durante tu viaje o vacaciones. Recibe comidas, paseos, mimos y compañía constante. Volverá feliz y bien cuidado.";
      btnSelectResultPackage.setAttribute('data-target-package', 'residencia');
    } else {
      resultTitle.innerText = "Asesoramiento Canino — resuelve tus dudas";
      resultDesc.innerText = "Tienes preguntas sobre alimentación, comportamiento o cuidado. El equipo de Ascato puede orientarte sin compromiso.";
      recDesc.innerText = "Consulta personalizada sobre las necesidades de tu perro. Te explicamos lo que necesitas saber y te recomendamos los productos adecuados para él.";
      btnSelectResultPackage.setAttribute('data-target-package', 'asesoramiento');
    }
  }

  if (btnSelectResultPackage) btnSelectResultPackage.addEventListener('click', () => {
    selectPackage(btnSelectResultPackage.getAttribute('data-target-package'));
    document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
  });

  initQuiz();

  // ==========================================
  // 4. Pricing Calculator
  // ==========================================
  const pkgGuarderia = document.getElementById('pkg-guarderia');
  const pkgResidencia = document.getElementById('pkg-residencia');
  const pkgAsesoramiento = document.getElementById('pkg-asesoramiento');
  const rangeSessions = document.getElementById('range-sessions');
  const sessionCountVal = document.getElementById('session-count-val');
  const sessionsLabel = document.getElementById('sessions-label');
  const addonHome = document.getElementById('addon-home');
  const addonSupport = document.getElementById('addon-support');
  const addonMaterials = document.getElementById('addon-materials');
  const summaryPackageName = document.getElementById('summary-package-name');
  const summaryPackagePrice = document.getElementById('summary-package-price');
  const summarySessionsCount = document.getElementById('summary-sessions-count');
  const summarySessionsPrice = document.getElementById('summary-sessions-price');
  const summaryAddonsList = document.getElementById('summary-addons-list');
  const summaryAddonsPrice = document.getElementById('summary-addons-price');
  const summaryTotalPrice = document.getElementById('summary-total-price');
  const btnBookSession = document.getElementById('btn-book-session');

  const packages = {
    guarderia:     { name: "Guardería Diurna",   unitPrice: 15, unitLabel: "días",     sliderMin: 1, sliderMax: 20, sliderDefault: 5,  priceLabel: "15€/día",    sessionLabel: "2. Número de Días" },
    residencia:    { name: "Residencia Canina",  unitPrice: 20, unitLabel: "noches",   sliderMin: 1, sliderMax: 20, sliderDefault: 5,  priceLabel: "20€/noche",  sessionLabel: "2. Número de Noches" },
    asesoramiento: { name: "Asesoramiento",      unitPrice: 0,  unitLabel: "consultas",sliderMin: 1, sliderMax: 5,  sliderDefault: 1,  priceLabel: "Consultar",  sessionLabel: "2. Número de Consultas" }
  };

  let activePackage = 'guarderia';

  function selectPackage(pkgKey) {
    if (!packages[pkgKey]) return;
    activePackage = pkgKey;
    [pkgGuarderia, pkgResidencia, pkgAsesoramiento].forEach(el => { if (el) el.classList.remove('selected'); });
    const targetEl = document.getElementById(`pkg-${pkgKey}`);
    if (targetEl) targetEl.classList.add('selected');
    const pkg = packages[pkgKey];
    rangeSessions.min = pkg.sliderMin;
    rangeSessions.max = pkg.sliderMax;
    rangeSessions.value = pkg.sliderDefault;
    sessionCountVal.innerText = pkg.sliderDefault;
    if (sessionsLabel) sessionsLabel.innerText = pkg.sessionLabel;
    calculateCosts();
  }

  function setupCalculatorEvents() {
    if (!pkgGuarderia) return;
    pkgGuarderia.addEventListener('click', () => selectPackage('guarderia'));
    pkgResidencia.addEventListener('click', () => selectPackage('residencia'));
    pkgAsesoramiento.addEventListener('click', () => selectPackage('asesoramiento'));
    rangeSessions.addEventListener('input', (e) => { sessionCountVal.innerText = e.target.value; calculateCosts(); });
    [addonHome, addonSupport, addonMaterials].forEach(a => {
      if (a) a.addEventListener('click', () => { a.classList.toggle('selected'); calculateCosts(); });
    });
    if (btnBookSession) btnBookSession.addEventListener('click', () => {
      const pkg = packages[activePackage];
      const qty = rangeSessions.value;
      const total = summaryTotalPrice.innerText;
      const msg = `Hola, me gustaría información sobre: *${pkg.name}* — ${qty} ${pkg.unitLabel}. Presupuesto orientativo: *${total}*.`;
      const contactMessage = document.getElementById('message');
      if (contactMessage) contactMessage.value = msg;
      document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    });
  }

  function calculateCosts() {
    if (!rangeSessions) return;
    const pkg = packages[activePackage];
    const qty = parseInt(rangeSessions.value);
    const baseCost = pkg.unitPrice * qty;
    let addonsTotal = 0;
    const activeAddonsNames = [];

    if (addonHome && addonHome.classList.contains('selected')) {
      const cost = qty * 5;
      addonsTotal += cost;
      activeAddonsNames.push(`Paseo extra (+${cost}€)`);
    }
    if (addonSupport && addonSupport.classList.contains('selected')) {
      const cost = qty * 3;
      addonsTotal += cost;
      activeAddonsNames.push(`Fotos diarias (+${cost}€)`);
    }
    if (addonMaterials && addonMaterials.classList.contains('selected')) {
      addonsTotal += 5;
      activeAddonsNames.push(`Recogida/entrega (+5€)`);
    }

    const grandTotal = baseCost + addonsTotal;
    if (summaryPackageName) {
      summaryPackageName.innerText = pkg.name;
      summaryPackagePrice.innerText = pkg.priceLabel;
      summarySessionsCount.innerText = `${qty} ${pkg.unitLabel}`;
      summarySessionsPrice.innerText = `${baseCost}€`;
      summaryAddonsList.innerText = activeAddonsNames.length > 0 ? activeAddonsNames.join(', ') : 'Ninguno';
      summaryAddonsPrice.innerText = `+${addonsTotal}€`;
      summaryTotalPrice.classList.remove('pulse');
      void summaryTotalPrice.offsetWidth;
      summaryTotalPrice.classList.add('pulse');
      summaryTotalPrice.innerText = `${grandTotal}€`;
    }
  }

  setupCalculatorEvents();
  calculateCosts();

  // ==========================================
  // 5. Testimonial Carousel
  // ==========================================
  const track = document.querySelector('.reviews-track');
  const slides = Array.from(document.querySelectorAll('.review-slide'));
  const dotsContainer = document.querySelector('.reviews-nav');

  if (track && slides.length > 0 && dotsContainer) {
    let currentSlideIdx = 0;
    slides.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.classList.add('review-dot');
      if (idx === 0) dot.classList.add('active');
      dot.addEventListener('click', () => { goToSlide(idx); clearInterval(autoPlayInterval); });
      dotsContainer.appendChild(dot);
    });
    const dots = Array.from(document.querySelectorAll('.review-dot'));
    function goToSlide(idx) {
      currentSlideIdx = idx;
      track.style.transform = `translateX(-${idx * 100}%)`;
      dots.forEach(d => d.classList.remove('active'));
      dots[idx].classList.add('active');
    }
    let autoPlayInterval = setInterval(() => { goToSlide((currentSlideIdx + 1) % slides.length); }, 5000);
  }

  // ==========================================
  // 6. FAQ Accordion
  // ==========================================
  document.querySelectorAll('.faq-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      const isActive = item.classList.contains('active');
      document.querySelectorAll('.faq-item').forEach(el => {
        el.classList.remove('active');
        el.querySelector('.faq-body').style.maxHeight = null;
      });
      if (!isActive) {
        item.classList.add('active');
        const body = item.querySelector('.faq-body');
        body.style.maxHeight = body.scrollHeight + 'px';
      }
    });
  });

  // ==========================================
  // 7. Contact Form
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  if (contactForm && formStatus) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('name').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();
      if (!name || !email || !message) {
        formStatus.innerText = "Por favor, rellena los campos obligatorios (Nombre, Email y Mensaje).";
        formStatus.className = "form-status error";
        return;
      }
      formStatus.innerText = "¡Gracias por contactar con Ascato! Te responderemos lo antes posible.";
      formStatus.className = "form-status success";
      contactForm.reset();
      setTimeout(() => { formStatus.style.display = 'none'; }, 5000);
    });
  }

});
