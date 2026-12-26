/**
 * VÉRTICE — Armario Digital & Probador Virtual en Vivo
 * Cajamarca, Perú
 * 
 * Funcionalidades:
 * - Consola Vértice Fit: elige una prenda y cambia la foto del centro.
 * - Carrusel de productos derecho con flechas y paginación.
 * - Catálogo: tocar una prenda la lleva al probador.
 * - Acordeón interactivo de Guía de Tallas (Abrigos y Pantalones).
 * - Pago con Yape de muestra: el QR no cobra.
 * - El pedido de muestra se guarda solo en el navegador de quien visita.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // 1. Catálogo del Armario
  // --------------------------------------------------------------------------
  // imagen: lo que se ve en el centro. Saco y botas aún no tienen foto con modelo: se muestra la prenda.
  const coleccionArmario = [
    {
      id: 'casaca-cuero',
      name: 'Casaca de Cuero Andes',
      precio: 1450,
      imagen: 'imagenes/outfit-leather-jacket.webp',
      miniatura: 'imagenes/leather-jacket.webp'
    },
    {
      id: 'chompa-alpaca',
      name: 'Chompa Baby Alpaca',
      precio: 680,
      imagen: 'imagenes/outfit-terracotta-knit.webp',
      miniatura: 'imagenes/alpaca-knit.webp'
    },
    {
      id: 'pantalon-lana',
      name: 'Pantalón Sastre de Lana',
      precio: 1600,
      imagen: 'imagenes/outfit-leather-jacket.webp',
      miniatura: 'imagenes/wool-trousers.webp'
    },
    {
      id: 'saco-lino',
      name: 'Saco de Lino',
      precio: 820,
      imagen: 'imagenes/outfit-linen-blazer.webp',
      soloPrenda: true,
      miniatura: 'imagenes/linen-blazer.webp'
    },
    {
      id: 'botas-cuero',
      name: 'Botas de Cuero Desert',
      precio: 920,
      imagen: 'imagenes/outfit-boots.webp',
      soloPrenda: true,
      miniatura: 'imagenes/vertice-boots.webp'
    }
  ];

  let indiceActivo = 1; // Por defecto: Chompa Baby Alpaca
  let vistaPrenda = false; // «Cambiar vista»: modelo o prenda sola
  let carrito = [
    {
      id: 'chompa-alpaca',
      name: 'Chompa Baby Alpaca',
      precio: 680,
      imagen: 'imagenes/alpaca-knit.webp',
      cantidad: 1
    }
  ];

  // --------------------------------------------------------------------------
  // 2. Elementos del DOM
  // --------------------------------------------------------------------------
  const mainFittingModelImg = document.getElementById('mainFittingModelImg');
  const carouselCardImg = document.getElementById('carouselCardImg');
  const carouselPrevBtn = document.getElementById('carouselPrevBtn');
  const carouselNextBtn = document.getElementById('carouselNextBtn');
  const btnTryOnThisLook = document.getElementById('btnTryOnThisLook');
  const outfitPillBtns = document.querySelectorAll('.outfit-pill-btn');
  const selectedItemCards = document.querySelectorAll('.selected-item-card');

  // Modal Yape
  const yapeModalBackdrop = document.getElementById('yapeModalBackdrop');
  const btnCloseYapeModal = document.getElementById('btnCloseYapeModal');
  const btnConfirmPaymentAction = document.getElementById('btnConfirmPaymentAction');
  const yapeModalAmount = document.getElementById('yapeModalAmount');
  const cartToggleNav = document.getElementById('cartToggleNav');
  const toastContainer = document.getElementById('toastContainer');

  // Acordeón de Ayuda y Tallas
  const accordionItems = document.querySelectorAll('.help-accordion-item');

  // --------------------------------------------------------------------------
  // 3. Actualizar Prenda en el Modelo y Carrusel
  // --------------------------------------------------------------------------
  function cambiarPrenda(indice) {
    if (indice < 0) indice = coleccionArmario.length - 1;
    if (indice >= coleccionArmario.length) indice = 0;
    indiceActivo = indice;

    const item = coleccionArmario[indiceActivo];

    // Animación fluida sobre el modelo
    vistaPrenda = false;
    if (mainFittingModelImg) {
      mainFittingModelImg.style.opacity = '0.35';
      mainFittingModelImg.style.transform = 'scale(0.98)';
      setTimeout(() => {
        mainFittingModelImg.src = item.imagen;
        mainFittingModelImg.style.opacity = '1';
        mainFittingModelImg.style.transform = 'scale(1)';
      }, 150);
    }

    // Actualizar tarjeta del carrusel flotante
    if (carouselCardImg) {
      carouselCardImg.style.opacity = '0.3';
      setTimeout(() => {
        carouselCardImg.src = item.miniatura;
        carouselCardImg.style.opacity = '1';
      }, 150);
    }

    // Actualizar los puntos del carrusel
    document.querySelectorAll('.carousel-dot').forEach((punto, idx) => {
      punto.classList.toggle('active', idx === indiceActivo);
    });

    // Actualizar botones de selector
    outfitPillBtns.forEach((pill, idx) => {
      if (idx === indiceActivo) pill.classList.add('active');
      else pill.classList.remove('active');
    });

    // Actualizar prendas seleccionadas
    selectedItemCards.forEach((card, idx) => {
      if (idx === indiceActivo) card.classList.add('active');
      else card.classList.remove('active');
    });

    // Actualizar precio en botón y modal
    if (btnTryOnThisLook) {
      btnTryOnThisLook.textContent = `LLEVAR ESTE LOOK (S/. ${item.precio.toLocaleString('es-PE')})`;
    }
    if (yapeModalAmount) {
      yapeModalAmount.textContent = `TOTAL DEL PEDIDO: S/. ${item.precio.toLocaleString('es-PE')}.00`;
    }
  }

  // Controles de Carrusel
  if (carouselPrevBtn) {
    carouselPrevBtn.addEventListener('click', () => {
      cambiarPrenda(indiceActivo - 1);
      mostrarNotificacion(`Prenda: ${coleccionArmario[indiceActivo].name}`);
    });
  }

  if (carouselNextBtn) {
    carouselNextBtn.addEventListener('click', () => {
      cambiarPrenda(indiceActivo + 1);
      mostrarNotificacion(`Prenda: ${coleccionArmario[indiceActivo].name}`);
    });
  }

  // Píldoras de Selector de Prenda
  outfitPillBtns.forEach((pill, idx) => {
    pill.addEventListener('click', () => {
      cambiarPrenda(idx);
      mostrarNotificacion(`Seleccionado: ${coleccionArmario[indiceActivo].name}`);
    });
  });

  // Clic en Prendas Seleccionadas
  selectedItemCards.forEach((card, idx) => {
    card.addEventListener('click', () => {
      cambiarPrenda(idx);
      mostrarNotificacion(`Visualizando: ${coleccionArmario[indiceActivo].name}`);
    });
  });

  // --------------------------------------------------------------------------
  // 4. Modal de Pago con Yape QR
  // --------------------------------------------------------------------------
  function toggleModalYape(abrir = true) {
    if (!yapeModalBackdrop) return;
    if (abrir) {
      yapeModalBackdrop.classList.add('open');
      yapeModalBackdrop.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (btnCloseYapeModal) btnCloseYapeModal.focus();
    } else {
      yapeModalBackdrop.classList.remove('open');
      yapeModalBackdrop.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  }

  if (btnTryOnThisLook) {
    btnTryOnThisLook.addEventListener('click', () => {
      const item = coleccionArmario[indiceActivo];
      carrito = [{ ...item, cantidad: 1 }];
      if (yapeModalAmount) {
        yapeModalAmount.textContent = `TOTAL DEL PEDIDO: S/. ${item.precio.toLocaleString('es-PE')}.00`;
      }
      toggleModalYape(true);
    });
  }

  if (cartToggleNav) {
    cartToggleNav.addEventListener('click', () => toggleModalYape(true));
  }

  if (btnCloseYapeModal) {
    btnCloseYapeModal.addEventListener('click', () => toggleModalYape(false));
  }

  if (yapeModalBackdrop) {
    yapeModalBackdrop.addEventListener('click', (e) => {
      if (e.target === yapeModalBackdrop) toggleModalYape(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') toggleModalYape(false);
    });
  }

  if (btnConfirmPaymentAction) {
    btnConfirmPaymentAction.addEventListener('click', async () => {
      const item = coleccionArmario[indiceActivo];
      btnConfirmPaymentAction.textContent = 'Guardando pedido…';
      btnConfirmPaymentAction.style.background = '#2A8C5A';

      if (window.verticeDB) {
        await window.verticeDB.saveYapeOrder({
          clientName: 'Visita de muestra',
          phone: '',
          total: item.precio,
          items: carrito
        });
      }

      setTimeout(() => {
        mostrarNotificacion(`Pedido de muestra guardado: ${item.name}. No se hizo ningún cobro.`);
        toggleModalYape(false);
        btnConfirmPaymentAction.textContent = 'CONFIRMAR PEDIDO DE MUESTRA';
        btnConfirmPaymentAction.style.background = '';
      }, 900);
    });
  }

  // --------------------------------------------------------------------------
  // 5. Acordeón de Guía de Tallas y Preguntas Frecuentes
  // --------------------------------------------------------------------------
  accordionItems.forEach(item => {
    const header = item.querySelector('.help-accordion-header');
    const icon = item.querySelector('.help-accordion-icon');
    if (header) {
      header.addEventListener('click', () => {
        const estaAbierto = item.classList.contains('active');
        accordionItems.forEach(i => {
          i.classList.remove('active');
          const ic = i.querySelector('.help-accordion-icon');
          if (ic) ic.textContent = '+';
        });
        if (!estaAbierto) {
          item.classList.add('active');
          if (icon) icon.textContent = '−';
        }
      });
    }
  });

  // --------------------------------------------------------------------------
  // 6. Clic en Productos del Catálogo Bento
  // --------------------------------------------------------------------------
  document.querySelectorAll('.bento-product-card').forEach((card, idx) => {
    const destino = card.dataset.look ? Number(card.dataset.look) : idx;
    const probar = () => {
      cambiarPrenda(destino);
      document.getElementById('probador').scrollIntoView({ behavior: 'smooth' });
      mostrarNotificacion(`En el probador: ${coleccionArmario[destino].name}`);
    };
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.addEventListener('click', probar);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); probar(); }
    });
  });

  // --------------------------------------------------------------------------
  // 7. Botones del probador: tallas, vista y compartir
  // --------------------------------------------------------------------------
  const btnVerTallas = document.getElementById('btnVerTallas');
  if (btnVerTallas) {
    btnVerTallas.addEventListener('click', () => {
      const tallas = document.getElementById('tallas');
      if (!tallas.classList.contains('active')) tallas.querySelector('.help-accordion-header').click();
      tallas.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  const btnCambiarVista = document.getElementById('btnCambiarVista');
  if (btnCambiarVista) {
    btnCambiarVista.addEventListener('click', () => {
      const item = coleccionArmario[indiceActivo];
      if (item.soloPrenda) {
        mostrarNotificacion(`${item.name}: solo hay foto de la prenda`);
        return;
      }
      vistaPrenda = !vistaPrenda;
      mainFittingModelImg.style.opacity = '0.35';
      setTimeout(() => {
        mainFittingModelImg.src = vistaPrenda ? item.miniatura : item.imagen;
        mainFittingModelImg.style.opacity = '1';
      }, 150);
    });
  }

  const btnCompartir = document.getElementById('btnCompartir');
  if (btnCompartir) {
    btnCompartir.addEventListener('click', async () => {
      const datos = { title: 'VÉRTICE', text: `Mira: ${coleccionArmario[indiceActivo].name}`, url: location.href.split('#')[0] };
      try {
        if (navigator.share) await navigator.share(datos);
        else {
          await navigator.clipboard.writeText(datos.url);
          mostrarNotificacion('Enlace copiado');
        }
      } catch (e) { /* la persona cerró el menú de compartir */ }
    });
  }

  // Notificaciones Toast
  function mostrarNotificacion(mensaje) {
    if (!toastContainer) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = mensaje;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  // Inicialización
  cambiarPrenda(1);
});
