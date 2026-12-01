'use strict';

const phone = '51994761050';

function whatsappLink(message) {
  const url = new URL('https://wa.me/' + phone);
  url.searchParams.set('text', message);
  return url.href;
}

function setupMenu() {
  const menu = document.querySelector('#menu');
  const toggle = document.querySelector('.menu-toggle');
  const header = toggle.parentElement;
  const menuIcon = toggle.querySelector('use');
  const mobile = matchMedia('(max-width: 56rem)');

  function setOpen(open) {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menuIcon.setAttribute('href', open ? '#i-close' : '#i-menu');
  }

  toggle.addEventListener('click', () => {
    const opening = !menu.classList.contains('is-open');
    setOpen(opening);
    if (opening) menu.querySelector('a').focus();
  });
  menu.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link || !mobile.matches) return;
    setOpen(false);
    document.querySelector(link.hash)?.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', (event) => {
    if (!header.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !menu.classList.contains('is-open')) return;
    setOpen(false);
    toggle.focus();
  });
  mobile.addEventListener('change', () => setOpen(false));
  toggle.hidden = false;
  header.classList.add('menu-ready');
}

function setupGallery() {
  const choices = document.querySelector('.gallery-choices');
  const buttons = [...choices.querySelectorAll('button')];
  const image = document.querySelector('#gallery-image');
  const name = document.querySelector('#gallery-name');
  const region = document.querySelector('#gallery-region');
  const position = document.querySelector('#gallery-position');
  const zoom = document.querySelector('#gallery-zoom');
  const previous = document.querySelector('#gallery-previous');
  const next = document.querySelector('#gallery-next');
  const dialog = document.querySelector('#lightbox');
  const largeImage = document.querySelector('#lightbox-image');
  const caption = document.querySelector('#lightbox-caption');
  let selected = 0;

  function showLocation(index) {
    const nextIndex = (index + buttons.length) % buttons.length;
    const button = buttons[nextIndex];
    const location = button.textContent.trim();
    const locationRegion = button.dataset.region;
    selected = nextIndex;
    image.src = button.dataset.image;
    image.alt = 'Camposanto ' + location;
    name.textContent = location;
    region.textContent = locationRegion;
    position.textContent = String(nextIndex + 1) + ' de ' + buttons.length;
    buttons.forEach((item, number) => item.setAttribute('aria-pressed', String(number === nextIndex)));
    if (dialog.open) updateLightbox();
  }

  function updateLightbox() {
    largeImage.src = image.src;
    largeImage.alt = image.alt;
    caption.textContent = name.textContent + ' · ' + region.textContent;
  }

  function galleryKeys(event, moveFocus = false) {
    const targets = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: buttons.length - 1 };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    showLocation(targets[event.key]);
    if (moveFocus) buttons[selected].focus();
  }

  buttons.forEach((button, index) => button.addEventListener('click', () => showLocation(index)));
  choices.addEventListener('keydown', (event) => galleryKeys(event, true));
  previous.addEventListener('click', () => showLocation(selected - 1));
  next.addEventListener('click', () => showLocation(selected + 1));
  choices.hidden = false;
  previous.hidden = false;
  next.hidden = false;

  if (typeof dialog.showModal !== 'function') return;
  zoom.addEventListener('click', () => {
    updateLightbox();
    dialog.showModal();
  });
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => galleryKeys(event));
  dialog.addEventListener('close', () => zoom.focus());
  zoom.hidden = false;
}

function setupQuote() {
  const prices = { sepultura: 7500, nicho: 4500, cinerario: 3000, mausoleo: 45000, funerario: 3500 };
  const categoryFactors = { basico: 0.8, estandar: 1, premium: 1.6 };
  const money = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', minimumFractionDigits: 0 });
  const monthlyMoney = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });
  const location = document.querySelector('#quote-location');
  const service = document.querySelector('#quote-service');
  const category = document.querySelector('#quote-category');
  const price = document.querySelector('#quote-price');
  const monthly = document.querySelector('#quote-monthly');
  const link = document.querySelector('#quote-link');

  function update() {
    const factor = Number(location.selectedOptions[0].dataset.factor);
    const estimate = Math.round(prices[service.value] * categoryFactors[category.value] * factor);
    const total = money.format(estimate);
    price.value = total;
    monthly.textContent = 'Ejemplo en 12 cuotas de ' + monthlyMoney.format(estimate / 12) + '. Consulta por las condiciones.';
    link.href = whatsappLink(
      'Hola Martha, quisiera confirmar la estimación de ' + total + ' para ' +
      service.selectedOptions[0].textContent + ' (' + category.selectedOptions[0].textContent + ') en ' +
      location.selectedOptions[0].textContent + '. ¿Qué opciones de pago están disponibles?'
    );
  }

  [location, service, category].forEach((select) => select.addEventListener('change', update));
  update();
  document.querySelector('#quote-card').hidden = false;
  document.querySelector('#quote-fallback').hidden = true;
}

function setupContact() {
  const form = document.querySelector('#contact-form');
  const name = document.querySelector('#contact-name');
  const phoneInput = document.querySelector('#contact-phone');
  const status = document.querySelector('#contact-status');
  const retry = document.querySelector('#contact-retry');

  form.addEventListener('input', (event) => {
    if (event.target === name || event.target === phoneInput) event.target.setCustomValidity('');
    status.hidden = true;
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const sender = data.get('name').trim();
    const senderPhone = data.get('phone').trim();
    if (!sender) {
      name.setCustomValidity('Escribe tu nombre.');
      name.reportValidity();
      return;
    }
    const validPhone = /^\+?[\d\s().-]+$/.test(senderPhone) && /^\d{7,15}$/.test(senderPhone.replace(/\D/g, ''));
    if (senderPhone && !validPhone) {
      phoneInput.setCustomValidity('Escribe un teléfono de 7 a 15 dígitos o deja el campo vacío.');
      phoneInput.reportValidity();
      return;
    }

    const lines = ['Hola Martha, soy ' + sender + '.', 'Servicio: ' + data.get('service')];
    if (senderPhone) lines.push('Teléfono: ' + senderPhone);
    const message = data.get('message').trim();
    if (message) lines.push('Consulta: ' + message);

    const url = whatsappLink(lines.join('\n'));
    retry.href = url;
    status.hidden = false;
    window.open(url, '_blank', 'noopener');
  });
  form.hidden = false;
  document.querySelector('#contact-fallback').hidden = true;
}

const chatReplies = [
  [
    /\b(urgencia|urgente|emergencia|falleci\w*|murio|acabo de perder)\b/,
    'Si necesitas atención funeraria inmediata, puedes llamar a Martha las 24 horas. Ella te ayudará a coordinar el traslado y te orientará con los trámites.',
    { label: 'Llamar al 994 761 050', href: 'tel:+' + phone }
  ],
  [
    /\b(quien eres|eres martha|hablo con martha|como te llamas|tu nombre|eres un bot)\b/,
    'Soy la asesora virtual de Martha Mamani en Parque del Recuerdo. Puedo orientarte sobre los servicios y ayudarte a contactar a Martha para una consulta personal.'
  ],
  [
    /\b(financi\w*|cuotas?|intereses|sin interes|formas? de pago|pagos?|credito)\b/,
    'Te puedo ayudar a revisar un ejemplo de cuotas. Martha puede confirmarte las condiciones de financiamiento para la sede y el servicio que elijas.',
    { label: 'Simular las cuotas', href: '#cotizador' }
  ],
  [
    /\b(precios?|cuesta|costos?|cotiza\w*|tarifas?|cuanto sale|cuanto vale)\b/,
    'Para darte una referencia, elige el camposanto, el servicio y la categoría en el cotizador. Si alguna opción te interesa, puedes pedirle a Martha que confirme la tarifa.',
    { label: 'Abrir el cotizador', href: '#cotizador' }
  ],
  [
    /\b(documentos?|dni|tramites?|requisitos?)\b/,
    'Ten a mano tu DNI para iniciar la consulta. Martha te dirá qué otros documentos necesitas según el servicio y la situación de tu familia.'
  ],
  [
    /\b(visitas?|visitar|agendar|recorrido)\b/,
    'Puedes coordinar una visita guiada gratuita. Cuéntale a Martha qué camposanto quieres conocer y qué día te queda bien.',
    { label: 'Coordinar por WhatsApp', href: whatsappLink('Hola Martha, quisiera coordinar una visita guiada.') }
  ],
  [
    /\b(sedes?|ubicacion\w*|donde|direccion)\b/,
    'En Lima y Callao puedes visitar Ancón, Puente Piedra, Carabayllo, Lurín y Callao. También hay sedes en Arequipa, Ica, Tacna y Piura. ¿Cuál te queda más cerca?',
    { label: 'Ver los camposantos', href: '#camposantos' }
  ],
  [/\b(sepulturas?|tumbas?|entierro)\b/, 'Si buscas un espacio para una persona, puedes consultar por la opción individual. También hay alternativas familiares. Martha puede ayudarte a comparar las opciones en tu sede.'],
  [/\b(nichos?)\b/, 'Hay nichos individuales y familiares. ¿En qué sede estás buscando? Martha puede confirmarte cuáles están disponibles.'],
  [/\b(cinerarios?|columbarios?|cenizas|urnas?|cremacion)\b/, 'Si buscas un espacio para una urna, puedo orientarte sobre los cinerarios y columbarios. Martha puede confirmar las opciones en el camposanto que prefieras.'],
  [/\b(mausoleos?)\b/, 'Puedes consultar por un mausoleo familiar y revisar opciones de diseño y acabados. ¿Ya tienes un camposanto en mente?'],
  [/\b(funerari\w*|traslado|velatorio|funeral)\b/, 'Te puedo orientar sobre el traslado, el velatorio y la ceremonia. Si necesitas coordinar el servicio ahora, llama a Martha al 994 761 050.'],
  [
    /\b(servicios?|opciones)\b/,
    'Puedo orientarte sobre sepulturas, nichos, cinerarios, mausoleos y servicios funerarios. ¿Cuál te gustaría conocer primero?',
    { label: 'Explorar los servicios', href: '#servicios' }
  ],
  [
    /\b(camposantos?|campo santo|ancon|puente piedra|carabayllo|lurin|callao|arequipa|ica|tacna|piura)\b/,
    'En la galería puedes ver las fotos y la zona de cada camposanto. También puedes pedirme ayuda para coordinar una visita.',
    { label: 'Ver las sedes', href: '#camposantos' }
  ],
  [/\b(como estas|como te va|que tal)\b/, 'Gracias por preguntar. Estoy aquí para orientarte. ¿Quieres conocer un servicio, consultar un precio o coordinar una visita?'],
  [/\b(hola|buenas|buenos|saludos)\b/, 'Hola, con gusto te oriento. ¿Ya tienes algún servicio o camposanto en mente?'],
  [/\b(gracias|te agradezco)\b/, 'Con gusto. Si lo deseas, podemos revisar otra opción o puedes conversar con Martha por WhatsApp.']
];

function setupChat() {
  const toggle = document.querySelector('#chat-toggle');
  const panel = document.querySelector('#chat-panel');
  const close = document.querySelector('#chat-close');
  const form = document.querySelector('#chat-form');
  const input = document.querySelector('#chat-input');
  const log = document.querySelector('#chat-log');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.hidden = open;
    panel.hidden = !open;
    (open ? close : toggle).focus();
  }

  function addMessage(text, fromUser = false, action) {
    const item = document.createElement('p');
    item.className = fromUser ? 'chat-message chat-message-user' : 'chat-message';
    item.textContent = text;
    if (action) {
      const link = document.createElement('a');
      link.className = 'chat-message-action';
      link.href = action.href;
      link.textContent = action.label;
      if (action.href.startsWith('#')) {
        link.addEventListener('click', () => {
          setOpen(false);
          document.querySelector(action.href).focus({ preventScroll: true });
        });
      } else if (action.href.startsWith('https://')) {
        link.target = '_blank';
        link.rel = 'noopener';
      }
      item.append(link);
    }
    log.append(item);
    log.scrollTop = log.scrollHeight;
  }

  function ask(question) {
    const text = question.trim();
    if (!text) return;
    const normalized = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const [, reply = '¿Me cuentas un poco más? Puedo orientarte sobre un servicio, una sede o cómo coordinar una visita. Si prefieres conversar con Martha, puedes escribirle por WhatsApp.', action] =
      chatReplies.find(([pattern]) => pattern.test(normalized)) ?? [];
    addMessage(text, true);
    addMessage(reply, false, action);
  }

  toggle.addEventListener('click', () => setOpen(true));
  close.addEventListener('click', () => setOpen(false));
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
  panel.querySelectorAll('.chat-topics button').forEach((button) => {
    button.addEventListener('click', () => ask(button.textContent));
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    ask(input.value);
    input.value = '';
    input.focus();
  });
  toggle.hidden = false;
}

setupMenu();
setupGallery();
setupQuote();
setupContact();
setupChat();
