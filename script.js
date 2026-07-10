(() => {
  'use strict';

  const $ = (selector, context = document) =>
    context.querySelector(selector);

  const $$ = (selector, context = document) =>
    [...context.querySelectorAll(selector)];

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const finePointer = window.matchMedia(
    '(pointer: fine)'
  ).matches;

  /*
   * Logo principal e fallback
   */
  const introLogo = $('.logo-intro__image');

  introLogo?.addEventListener('error', () => {
    $('.logo-intro')?.classList.add('is-fallback');
  });

  $$('.brand-mark img').forEach(image => {
    image.addEventListener('error', () => {
      image.closest('.brand-mark')?.classList.add('is-fallback');
    });
  });

  /*
   * Substitui os <span>P</span> pelo ícone oficial.
   */
  const replaceLetterLogos = () => {
    $$('span').forEach(span => {
      const isOnlyLetterP =
        span.children.length === 0 &&
        span.textContent.trim() === 'P';

      const isFallback =
        span.classList.contains('logo-intro__fallback') ||
        span.classList.contains('brand-mark__fallback');

      if (!isOnlyLetterP || isFallback) return;

      const image = document.createElement('img');

      image.src = './assets/logo/icone.png';
      image.alt = '';
      image.className = 'porta-inline-icon';

      image.addEventListener('error', () => {
        span.classList.remove('porta-icon-holder');
        span.textContent = 'P';
      });

      span.textContent = '';
      span.classList.add('porta-icon-holder');
      span.appendChild(image);
    });
  };

  replaceLetterLogos();

  /*
   * Animações ao entrar na tela
   */
  const revealItems = $$('[data-reveal]');

  if (
    reducedMotion ||
    !('IntersectionObserver' in window)
  ) {
    revealItems.forEach(item => {
      item.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -6% 0px'
      }
    );

    revealItems.forEach(item => {
      revealObserver.observe(item);
    });
  }

  /*
   * Cabeçalho
   */
  const header = $('.site-header');
  const menuButton = $('.menu-toggle');

  const updateHeader = () => {
    header?.classList.toggle(
      'is-scrolled',
      window.scrollY > 28
    );
  };

  updateHeader();

  window.addEventListener('scroll', updateHeader, {
    passive: true
  });

  /*
   * Menu mobile
   */
  const closeMenu = () => {
    document.body.classList.remove('menu-open');

    menuButton?.setAttribute(
      'aria-expanded',
      'false'
    );
  };

  menuButton?.addEventListener('click', () => {
    const isOpen = document.body.classList.toggle(
      'menu-open'
    );

    menuButton.setAttribute(
      'aria-expanded',
      String(isOpen)
    );
  });

  $$('.main-nav a, .header-actions a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('resize', () => {
    if (window.innerWidth > 980) {
      closeMenu();
    }
  });

  /*
   * Item ativo do menu
   */
  const navLinks = $$('.main-nav a[href^="#"]');

  const sections = navLinks
    .map(link => {
      const target = link.getAttribute('href');

      return target
        ? document.querySelector(target)
        : null;
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          navLinks.forEach(link => {
            const isActive =
              link.getAttribute('href') ===
              `#${entry.target.id}`;

            link.classList.toggle(
              'active',
              isActive
            );
          });
        });
      },
      {
        rootMargin: '-32% 0px -60% 0px',
        threshold: 0
      }
    );

    sections.forEach(section => {
      sectionObserver.observe(section);
    });
  }

  /*
   * Contadores
   */
  const counters = $$('[data-count]');

  const getFormattedCounter = (
    value,
    compact,
    suffix
  ) => {
    let formattedValue;

    if (compact && value >= 1000) {
      formattedValue = `${(
        value / 1000
      ).toFixed(1)}k`;
    } else {
      formattedValue = Math.round(
        value
      ).toLocaleString('pt-BR');
    }

    return `${formattedValue}${suffix}`;
  };

  const animateCounter = element => {
    const target = Number(
      element.dataset.count || 0
    );

    const suffix =
      element.dataset.suffix || '';

    const compact =
      element.dataset.compact === 'true';

    const duration = 1500;
    const startTime = performance.now();

    const draw = currentTime => {
      const progress = Math.min(
        (currentTime - startTime) / duration,
        1
      );

      const eased =
        1 - Math.pow(1 - progress, 4);

      const value = target * eased;

      element.textContent = getFormattedCounter(
        value,
        compact,
        suffix
      );

      if (progress < 1) {
        window.requestAnimationFrame(draw);
      }
    };

    window.requestAnimationFrame(draw);
  };

  if (
    !reducedMotion &&
    'IntersectionObserver' in window
  ) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;

          animateCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.6
      }
    );

    counters.forEach(counter => {
      counterObserver.observe(counter);
    });
  } else {
    counters.forEach(counter => {
      const target = Number(
        counter.dataset.count || 0
      );

      const suffix =
        counter.dataset.suffix || '';

      const compact =
        counter.dataset.compact === 'true';

      counter.textContent = getFormattedCounter(
        target,
        compact,
        suffix
      );
    });
  }

  /*
   * Movimento 3D do dashboard
   */
  const dashboard = $('[data-tilt]');
  const heroVisual = $('.hero-visual');

  if (
    dashboard &&
    heroVisual &&
    finePointer &&
    !reducedMotion
  ) {
    heroVisual.addEventListener(
      'pointermove',
      event => {
        const rect =
          heroVisual.getBoundingClientRect();

        const x =
          (event.clientX - rect.left) /
            rect.width -
          0.5;

        const y =
          (event.clientY - rect.top) /
            rect.height -
          0.5;

        dashboard.style.transform = `
          rotateY(${-7 + x * 5}deg)
          rotateX(${2 - y * 4}deg)
          rotateZ(1deg)
          translate3d(
            ${x * 8}px,
            ${y * 8}px,
            0
          )
        `;
      },
      {
        passive: true
      }
    );

    heroVisual.addEventListener(
      'pointerleave',
      () => {
        dashboard.removeAttribute('style');
      }
    );
  }

  /*
   * Movimento magnético dos botões
   */
  $$('.magnetic').forEach(button => {
    if (!finePointer || reducedMotion) return;

    button.addEventListener(
      'pointermove',
      event => {
        const rect =
          button.getBoundingClientRect();

        const x =
          event.clientX -
          rect.left -
          rect.width / 2;

        const y =
          event.clientY -
          rect.top -
          rect.height / 2;

        button.style.transform = `
          translate(
            ${x * 0.1}px,
            ${y * 0.14}px
          )
        `;
      }
    );

    button.addEventListener(
      'pointerleave',
      () => {
        button.style.removeProperty(
          'transform'
        );
      }
    );
  });

  /*
   * Conteúdo das abas
   */
  const useCaseContent = {
    campanhas: {
      kicker: 'Campanhas eleitorais',
      title:
        'Entenda prioridades, percepções e movimentos do eleitorado.',
      text:
        'Crie pesquisas por região, acompanhe a participação e tenha uma leitura mais rápida sobre os temas que importam para cada público.',
      items: [
        'Pesquisas de intenção e opinião',
        'Avaliação de temas e propostas',
        'Acompanhamento da evolução das respostas'
      ]
    },

    gestao: {
      kicker: 'Gestão pública',
      title:
        'Ouça a população e identifique as demandas de cada região.',
      text:
        'Colete opiniões sobre serviços, prioridades e projetos para aproximar a gestão das necessidades reais das pessoas.',
      items: [
        'Consulta sobre serviços públicos',
        'Mapeamento de prioridades locais',
        'Avaliação de ações e projetos'
      ]
    },

    institutos: {
      kicker: 'Institutos de pesquisa',
      title:
        'Digitalize a coleta e organize os resultados em uma única plataforma.',
      text:
        'Reduza tarefas manuais, acompanhe a evolução da coleta e apresente informações visuais com mais agilidade.',
      items: [
        'Criação de questionários personalizados',
        'Monitoramento da coleta',
        'Painel visual para acompanhamento'
      ]
    },

    liderancas: {
      kicker: 'Lideranças e organizações',
      title:
        'Entenda sua comunidade antes de definir o próximo movimento.',
      text:
        'Use pesquisas para ouvir grupos, validar ideias e reconhecer os assuntos que mais mobilizam o público.',
      items: [
        'Consulta rápida à comunidade',
        'Validação de propostas',
        'Leitura de temas prioritários'
      ]
    }
  };

  const useCasePanel = $('.use-case-panel');

  const renderUseCase = key => {
    const data = useCaseContent[key];

    if (!useCasePanel || !data) return;

    const copy = $(
      '.use-case-copy',
      useCasePanel
    );

    if (!copy) return;

    copy.classList.add('is-changing');

    window.setTimeout(
      () => {
        const kicker = $(
          '.use-case-kicker',
          copy
        );

        const title = $('h3', copy);
        const description = $('p', copy);
        const list = $('ul', copy);

        if (kicker) {
          kicker.textContent = data.kicker;
        }

        if (title) {
          title.textContent = data.title;
        }

        if (description) {
          description.textContent = data.text;
        }

        if (list) {
          list.innerHTML = data.items
            .map(
              item => `
                <li>
                  <i>✓</i>
                  <span>${item}</span>
                </li>
              `
            )
            .join('');
        }

        copy.classList.remove(
          'is-changing'
        );
      },
      reducedMotion ? 0 : 180
    );
  };

  $$('.use-case-tabs button').forEach(
    button => {
      button.addEventListener('click', () => {
        $$('.use-case-tabs button').forEach(
          item => {
            item.classList.remove(
              'is-active'
            );

            item.setAttribute(
              'aria-selected',
              'false'
            );
          }
        );

        button.classList.add('is-active');

        button.setAttribute(
          'aria-selected',
          'true'
        );

        const tab = button.dataset.tab;

        if (tab) {
          renderUseCase(tab);
        }
      });
    }
  );

  /*
   * FAQ
   */
  $$('.faq-item').forEach(button => {
    button.addEventListener('click', () => {
      const group =
        button.closest('.faq-group');

      const answer = group
        ? $('.faq-answer', group)
        : null;

      const shouldOpen =
        !button.classList.contains('is-open');

      $$('.faq-item').forEach(item => {
        item.classList.remove('is-open');

        item.setAttribute(
          'aria-expanded',
          'false'
        );
      });

      $$('.faq-answer').forEach(item => {
        item.classList.remove('is-open');
      });

      if (shouldOpen) {
        button.classList.add('is-open');

        button.setAttribute(
          'aria-expanded',
          'true'
        );

        answer?.classList.add('is-open');
      }
    });
  });

  /*
   * Formulário de contato
   */
  const contactForm = $('.contact-form');

  contactForm?.addEventListener(
    'submit',
    event => {
      event.preventDefault();

      const requiredFields = $$(
        'input[required], textarea[required]',
        contactForm
      );

      const invalidField =
        requiredFields.find(
          field => !field.checkValidity()
        );

      if (invalidField) {
        invalidField.reportValidity();
        return;
      }

      const status = $(
        '.form-status',
        contactForm.parentElement
      );

      if (status) {
        status.textContent =
          'Obrigado! Nossa equipe entrará em contato em breve.';
      }

      contactForm.reset();
    }
  );

  /*
   * Vídeo
   */
  const videoFrame = $('.video-frame');
  const showcaseVideo = $(
    '.video-frame__media'
  );

  /*
   * Ícones SVG de áudio 2D
   */
  const mutedIcon = `
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 9.5v5h4l5 4V5.5l-5 4H4Z"
        fill="currentColor"
      />
      <path
        d="m17 9 5 5M22 9l-5 5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </svg>
  `;

  const enabledIcon = `
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M4 9.5v5h4l5 4V5.5l-5 4H4Z"
        fill="currentColor"
      />
      <path
        d="M16 9.2a4 4 0 0 1 0 5.6"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
      />
      <path
        d="M18.8 6.8a7.3 7.3 0 0 1 0 10.4"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
      />
    </svg>
  `;

  /*
   * Cria o botão de áudio automaticamente.
   */
  const createAudioButton = () => {
    if (!videoFrame || !showcaseVideo) {
      return null;
    }

    const existingButton = $(
      '.video-audio-toggle',
      videoFrame
    );

    if (existingButton) {
      return existingButton;
    }

    const button =
      document.createElement('button');

    button.type = 'button';
    button.className =
      'video-audio-toggle';

    button.setAttribute(
      'aria-label',
      'Ativar áudio'
    );

    button.setAttribute(
      'aria-pressed',
      'false'
    );

    button.innerHTML = `
      <span
        class="video-audio-icon"
        aria-hidden="true"
      >
        ${mutedIcon}
      </span>

      <span class="sr-only video-audio-label">
        Ativar áudio
      </span>
    `;

    videoFrame.appendChild(button);

    return button;
  };

  const audioToggle = createAudioButton();

  const updateAudioButton = () => {
    if (!showcaseVideo || !audioToggle) {
      return;
    }

    const isMuted = showcaseVideo.muted;

    const icon = $(
      '.video-audio-icon',
      audioToggle
    );

    const label = $(
      '.video-audio-label',
      audioToggle
    );

    audioToggle.classList.toggle(
      'is-unmuted',
      !isMuted
    );

    audioToggle.setAttribute(
      'aria-pressed',
      String(!isMuted)
    );

    audioToggle.setAttribute(
      'aria-label',
      isMuted
        ? 'Ativar áudio'
        : 'Desativar áudio'
    );

    if (icon) {
      icon.innerHTML = isMuted
        ? mutedIcon
        : enabledIcon;
    }

    if (label) {
      label.textContent = isMuted
        ? 'Ativar áudio'
        : 'Desativar áudio';
    }
  };

  const startShowcaseVideo = async () => {
    if (!videoFrame) return;

    videoFrame.classList.add('is-visible');

    if (!showcaseVideo) return;

    showcaseVideo.muted = true;
    showcaseVideo.defaultMuted = true;
    showcaseVideo.playsInline = true;

    try {
      showcaseVideo.currentTime = 0;
    } catch (error) {
      /*
       * O vídeo ainda pode estar carregando.
       */
    }

    try {
      await showcaseVideo.play();
    } catch (error) {
      showcaseVideo.addEventListener(
        'canplay',
        () => {
          showcaseVideo
            .play()
            .catch(() => {});
        },
        {
          once: true
        }
      );
    }

    updateAudioButton();
  };

  audioToggle?.addEventListener(
    'click',
    async () => {
      if (!showcaseVideo) return;

      showcaseVideo.muted =
        !showcaseVideo.muted;

      showcaseVideo.volume = 1;

      if (showcaseVideo.paused) {
        try {
          await showcaseVideo.play();
        } catch (error) {
          console.error(
            'Não foi possível iniciar o vídeo.',
            error
          );
        }
      }

      updateAudioButton();
    }
  );

  showcaseVideo?.addEventListener(
    'volumechange',
    updateAudioButton
  );

  showcaseVideo?.addEventListener(
    'error',
    () => {
      videoFrame?.classList.add(
        'has-video-error'
      );

      console.error(
        'Não foi possível carregar o vídeo:',
        showcaseVideo.currentSrc
      );
    }
  );

  if (
    videoFrame &&
    'IntersectionObserver' in window &&
    !reducedMotion
  ) {
    const videoObserver =
      new IntersectionObserver(
        (entries, observer) => {
          entries.forEach(entry => {
            if (!entry.isIntersecting) {
              return;
            }

            startShowcaseVideo();
            observer.unobserve(entry.target);
          });
        },
        {
          threshold: 0.18,
          rootMargin:
            '0px 0px -6% 0px'
        }
      );

    videoObserver.observe(videoFrame);
  } else {
    startShowcaseVideo();
  }

  updateAudioButton();
})();