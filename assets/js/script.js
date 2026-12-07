/* ============================================================
   LEND BUILDS — Interações do site
   ------------------------------------------------------------
   Este arquivo NÃO guarda preços nem conteúdo dos builds.
   - Builds: `assets/js/data.js` -> portfolioData
   - Preços: `assets/js/data.js` -> pricingConfig
   Tudo aqui lê esses objetos e monta a interface.
   ============================================================ */

(() => {
  "use strict";

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */
  const el = (selector, root = document) => root.querySelector(selector);
  const els = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  const escapeHtml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));

  const formatNumber = (value) =>
    new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 }).format(value);

  const baseCurrency = () =>
    (pricingConfig.currencies && pricingConfig.currencies.BRL) || { symbol: "R$" };

  const formatBase = (value) => `${baseCurrency().symbol} ${formatNumber(value)}`;

  const formatBaseRange = (min, max) =>
    min === max ? formatBase(min) : `${formatBase(min)} – ${formatBase(max)}`;

  const formatMoney = (value, currencyCode) => {
    const currency = pricingConfig.currencies[currencyCode] || pricingConfig.currencies.BRL;
    return `${currency.symbol} ${formatNumber(value)}`;
  };

  const formatMoneyRange = (min, max, currencyCode) =>
    min === max
      ? formatMoney(min, currencyCode)
      : `${formatMoney(min, currencyCode)} – ${formatMoney(max, currencyCode)}`;

  const roundTo = (value, step) => {
    const safeStep = step > 0 ? step : 1;
    return Math.max(0, Math.round(value / safeStep) * safeStep);
  };

  const daysText = (min, max) => {
    const words = (pricingConfig && pricingConfig.deadlines) ||
      { singular: "dia", plural: "dias" };
    if (min === max) return `${min} ${min === 1 ? words.singular : words.plural}`;
    return `${min}–${max} ${words.plural}`;
  };

  /* ---------------------------------------------------------
     Toast
     --------------------------------------------------------- */
  const toast = el("#toast");
  let toastTimer = null;

  function showToast(message, isError = false) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("show");
    }, 3600);
  }

  /* ---------------------------------------------------------
     Header / menu mobile
     --------------------------------------------------------- */
  function initMenu() {
    const toggle = el("#menu-toggle");
    const nav = el("#main-nav");
    if (!toggle || !nav) return;

    const sync = (open) => {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    };

    toggle.addEventListener("click", () => sync(!nav.classList.contains("open")));
    els(".nav-link", nav).forEach((link) => link.addEventListener("click", () => sync(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") sync(false);
    });
  }

  /* ---------------------------------------------------------
     Contadores da hero
     --------------------------------------------------------- */
  function initCounters() {
    const counters = els("[data-count]");
    if (!counters.length) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const animate = (node) => {
      const target = Number(node.dataset.count) || 0;
      if (reduceMotion) {
        node.textContent = String(target);
        return;
      }
      const duration = 1100;
      const start = performance.now();

      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = String(Math.round(target * eased));
        if (progress < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    };

    if (!("IntersectionObserver" in window)) {
      counters.forEach(animate);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animate(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.65 });

    counters.forEach((counter) => observer.observe(counter));
  }

  /* ---------------------------------------------------------
     Portfólio: filtros, cards e modal
     --------------------------------------------------------- */
  function initPortfolio() {
    const grid = el("#cards-grid");
    const filters = el("#filters");
    const empty = el("#empty-state");
    if (!grid || !filters) return;

    const { categories, items } = portfolioData;

    const cardMarkup = (item, index) => `
      <article class="card" data-category="${escapeHtml(item.category)}">
        <div class="card-image">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(`${item.title} — ${item.description}`)}"
               width="400" height="300" loading="lazy">
          <span class="card-category">${escapeHtml(item.categoryLabel)}</span>
        </div>
        <div class="card-body">
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <div class="tags">
            ${item.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}
          </div>
          <button type="button" class="card-link" data-build-index="${index}">
            Ver detalhes <span aria-hidden="true">→</span>
          </button>
        </div>
      </article>`;

    const render = (filter) => {
      const visible = items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => filter === "todos" || item.category === filter);

      grid.innerHTML = visible.map(({ item, index }) => cardMarkup(item, index)).join("");
      if (empty) empty.hidden = visible.length > 0;
    };

    const filterMarkup = (category) => {
      const active = category.id === "todos";
      return `
        <button type="button" class="filter-chip${active ? " active" : ""}"
                data-filter="${escapeHtml(category.id)}" aria-pressed="${active}">
          <span class="chip-dot" aria-hidden="true"></span>${escapeHtml(category.label)}
        </button>`;
    };

    filters.innerHTML = categories.map(filterMarkup).join("");
    render("todos");

    filters.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-filter]");
      if (!chip) return;

      els(".filter-chip", filters).forEach((button) => {
        const active = button === chip;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });
      render(chip.dataset.filter);
    });

    /* ----- Modal ----- */
    const modal = el("#modal");
    if (!modal) return;

    const modalImage = el("#modal-image", modal);
    const modalCategory = el("#modal-category", modal);
    const modalTitle = el("#modal-title", modal);
    const modalDescription = el("#modal-description", modal);
    const modalTags = el("#modal-tags", modal);
    let lastFocused = null;

    const openModal = (item) => {
      lastFocused = document.activeElement;
      modalImage.src = item.image;
      modalImage.alt = `${item.title} — ${item.description}`;
      modalCategory.textContent = item.categoryLabel;
      modalTitle.textContent = item.title;
      modalDescription.textContent = item.detail;
      modalTags.innerHTML = item.tags
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join("");

      modal.hidden = false;
      document.body.classList.add("modal-open");
      const closeButton = el(".modal-close", modal);
      if (closeButton) closeButton.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    };

    grid.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-build-index]");
      if (!trigger) return;
      const item = items[Number(trigger.dataset.buildIndex)];
      if (item) openModal(item);
    });

    modal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close]")) closeModal();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* ---------------------------------------------------------
     Calculadora de orçamento
     --------------------------------------------------------- */
  function initCalculator() {
    const form = el("#calc-form");
    if (!form) return;

    const groupsHost = el("#calc-groups");
    const currencyHost = el("#currency-options");
    const currencyNumber = el("#currency-num");
    const priceEl = el("#result-price");
    const currencyEl = el("#result-currency");
    const deadlineEl = el("#result-deadline");
    const breakdownEl = el("#result-breakdown");
    const choicesEl = el("#result-choices");
    const disclaimerEl = el("#result-disclaimer");
    const copyButton = el("#copy-budget");
    const emailLink = el("#email-budget");
    const resetButton = el("#reset-budget");
    const dockPrice = el("#calc-dock-price");
    const dockDeadline = el("#calc-dock-deadline");

    const scopeGroups = pricingConfig.scopeGroups;
    const commercialGroups = pricingConfig.commercialGroups;
    const allGroups = [...scopeGroups, ...commercialGroups];
    const config = pricingConfig;

    let lastSummary = "";

    /* ----- Formatação de etiquetas dos cards de opção ----- */
    const optionPriceTag = (group, option) => {
      if (group.type === "multiplier") {
        const multiplier = option.multiplier == null ? 1 : option.multiplier;
        return multiplier === 1 ? "sem acréscimo" : `×${String(multiplier).replace(".", ",")}`;
      }

      const [min, max] = option.price || [0, 0];
      if (min === 0 && max === 0) return "incluso";
      if (group.base) return formatBaseRange(min, max);
      if (min === 0) return `até ${formatBase(max)}`;
      return `+${formatBaseRange(min, max)}`;
    };

    const optionMeta = (group, option) => {
      if (group.type === "multiplier") {
        const parts = [];
        const multiplier = option.multiplier == null ? 1 : option.multiplier;
        parts.push(multiplier === 1
          ? "valor base"
          : `+${Math.round((multiplier - 1) * 100)}% no valor`);

        if (option.daysFactor != null && option.daysFactor !== 1) {
          parts.push(`prazo −${Math.round((1 - option.daysFactor) * 100)}%`);
        } else if (option.daysFactor != null) {
          parts.push("prazo integral");
        }
        return parts.join(" · ");
      }

      if (group.type === "extra") {
        return (option.price && (option.price[0] || option.price[1]))
          ? "somado ao final"
          : "sem custo extra";
      }

      if (option.days) {
        const [min, max] = option.days;
        if (min === 0 && max === 0) {
          return group.base ? "prazo base" : "sem prazo extra";
        }
        const text = daysText(min, max);
        return group.base ? `prazo base ${text}` : `prazo +${text}`;
      }

      return "";
    };

    const optionMarkup = (group, option) => {
      const checked = option.id === group.defaultOption;
      return `
        <label class="option${checked ? " is-selected" : ""}">
          <input type="radio" name="${escapeHtml(group.id)}" value="${escapeHtml(option.id)}"
                 ${checked ? "checked" : ""}>
          <span class="option-body">
            <span class="option-top">
              <span class="option-label">${escapeHtml(option.label)}</span>
              <span class="option-price">${escapeHtml(optionPriceTag(group, option))}</span>
            </span>
            ${option.detail ? `<span class="option-detail">${escapeHtml(option.detail)}</span>` : ""}
            <span class="option-meta">${escapeHtml(optionMeta(group, option))}</span>
          </span>
        </label>`;
    };

    const groupMarkup = (group, type) => {
      const columns = group.options.length >= 4 ? 4 : group.options.length === 3 ? 3 : 2;
      return `
        <fieldset class="calc-group${type === "commercial" ? " calc-group-commercial" : ""}"
                  data-group="${escapeHtml(group.id)}">
          <legend>
            <span class="group-num">${escapeHtml(group.number)}</span>
            <span class="group-copy">
              <span class="group-title">${escapeHtml(group.title)}</span>
              <span class="group-hint">${escapeHtml(group.hint)}</span>
            </span>
          </legend>
          <div class="option-grid option-grid-${columns}">
            ${group.options.map((option) => optionMarkup(group, option)).join("")}
          </div>
        </fieldset>`;
    };

    const currencyMarkup = (currency) => {
      const checked = currency.code === config.defaultCurrency;
      return `
        <label class="option${checked ? " is-selected" : ""}">
          <input type="radio" name="currency" value="${escapeHtml(currency.code)}"
                 ${checked ? "checked" : ""}>
          <span class="option-body">
            <span class="option-top">
              <span class="option-label">${escapeHtml(currency.label)}</span>
              <span class="option-price">${escapeHtml(currency.symbol)}</span>
            </span>
            <span class="option-detail">${escapeHtml(currency.detail)}</span>
          </span>
        </label>`;
    };

    /* ----- Renderização do formulário ----- */
    if (groupsHost) {
      groupsHost.innerHTML = [
        ...scopeGroups.map((group) => groupMarkup(group, "scope")),
        '<div class="calc-subhead"><span class="calc-subhead-text">Termos comerciais</span></div>',
        ...commercialGroups.map((group) => groupMarkup(group, "commercial"))
      ].join("");
    }

    if (currencyHost) {
      currencyHost.innerHTML = Object.values(config.currencies).map(currencyMarkup).join("");
    }
    if (currencyNumber) currencyNumber.textContent = config.currencyGroupNumber;

    /* ----- Leitura do formulário ----- */
    const selectedOption = (group) => {
      const input = form.querySelector(`input[name="${group.id}"]:checked`);
      const id = input ? input.value : group.defaultOption;
      return group.options.find((option) => option.id === id) || group.options[0];
    };

    const selectedCurrency = () => {
      const input = form.querySelector('input[name="currency"]:checked');
      const code = input ? input.value : config.defaultCurrency;
      return config.currencies[code] || config.currencies.BRL;
    };

    const syncSelectedClasses = () => {
      els(".option", form).forEach((label) => {
        const input = label.querySelector("input");
        label.classList.toggle("is-selected", Boolean(input && input.checked));
      });
    };

    /* ----- Cálculo ----- */
    const calculate = () => {
      const scope = scopeGroups.map((group) => ({ group, option: selectedOption(group) }));
      const commercial = commercialGroups.map((group) => ({ group, option: selectedOption(group) }));
      const currency = selectedCurrency();

      /* 1. Escopo: base (dimensões) + adicionais de complexidade. */
      let baseMin = 0;
      let baseMax = 0;
      let daysMin = 0;
      let daysMax = 0;

      scope.forEach(({ group, option }) => {
        if (option.price) {
          baseMin += option.price[0] || 0;
          baseMax += option.price[1] || 0;
        }
        if (option.days) {
          daysMin += option.days[0] || 0;
          daysMax += option.days[1] || 0;
        }
      });

      /* 2. Multiplicadores comerciais (exclusividade, urgência). */
      let multiplier = 1;
      let daysFactor = 1;
      let extraMin = 0;
      let extraMax = 0;

      commercial.forEach(({ group, option }) => {
        if (group.type === "multiplier") {
          multiplier *= option.multiplier == null ? 1 : option.multiplier;
          daysFactor *= option.daysFactor == null ? 1 : option.daysFactor;
        }
        if (group.type === "extra") {
          extraMin += (option.price && option.price[0]) || 0;
          extraMax += (option.price && option.price[1]) || 0;
        }
        if (option.days) {
          daysMin += option.days[0] || 0;
          daysMax += option.days[1] || 0;
        }
      });

      /* 3. Aplica multiplicadores e soma o extra de entrega ao final. */
      const totalMin = baseMin * multiplier + extraMin;
      const totalMax = baseMax * multiplier + extraMax;

      /* 4. Converte para a moeda escolhida. */
      const convert = (value) => roundTo(value / currency.divisor, currency.step);
      let priceMin = convert(totalMin);
      let priceMax = convert(totalMax);
      if (priceMax < priceMin) priceMax = priceMin;

      /* 5. Prazo: soma os dias e reduz pela urgência. */
      let finalMin = Math.ceil(daysMin * daysFactor);
      let finalMax = Math.ceil(daysMax * daysFactor);
      finalMin = Math.max(config.deadlines.minDays, finalMin);
      finalMax = Math.max(finalMin, finalMax);

      const priceText = formatMoneyRange(priceMin, priceMax, currency.code);
      const deadlineText = daysText(finalMin, finalMax);

      return {
        scope,
        commercial,
        currency,
        priceMin,
        priceMax,
        priceText,
        deadlineText,
        baseMin,
        baseMax,
        multiplier,
        daysFactor,
        extraMin,
        extraMax,
        totalMin,
        totalMax
      };
    };

    /* ----- Texto do resumo (copiar / e-mail) ----- */
    const buildSummary = (model) => {
      const choiceLines = [...model.scope, ...model.commercial].map(({ group, option }) => {
        const detail = option.detail ? ` — ${option.detail}` : "";
        return `- ${group.title}: ${option.label}${detail}`;
      });

      const urgent = model.daysFactor < 1;

      return [
        "LEND BUILDS — ORÇAMENTO ESTIMADO",
        "",
        `Faixa estimada: ${model.priceText} (${model.currency.code})`,
        `Prazo estimado: ${model.deadlineText}${urgent ? " (urgência)" : ""}`,
        "",
        "ESCOPO ESCOLHIDO:",
        ...choiceLines,
        `- Moeda: ${model.currency.label}`,
        "",
        "OBSERVAÇÃO:",
        config.disclaimer,
        "",
        `Contato: ${config.contact.email} · Discord ${config.contact.discord}`
      ].join("\n");
    };

    /* ----- Renderização do resultado ----- */
    const render = () => {
      const model = calculate();

      if (priceEl) priceEl.textContent = model.priceText;
      if (currencyEl) currencyEl.textContent = model.currency.code;

      if (deadlineEl) {
        const urgentTag = model.daysFactor < 1
          ? ' <em>· prazo reduzido</em>'
          : "";
        deadlineEl.innerHTML = `${escapeHtml(model.deadlineText)}${urgentTag}`;
      }

      if (dockPrice) dockPrice.textContent = model.priceText;
      if (dockDeadline) dockDeadline.textContent = model.deadlineText;

      /* Breakdown */
      if (breakdownEl) {
        const rows = [];
        rows.push({
          label: "Escopo do build",
          value: formatMoneyRange(
            roundTo(model.baseMin / model.currency.divisor, model.currency.step),
            roundTo(model.baseMax / model.currency.divisor, model.currency.step),
            model.currency.code
          )
        });

        model.commercial.forEach(({ group, option }) => {
          if (group.type !== "multiplier") return;
          const value = option.multiplier == null ? 1 : option.multiplier;
          if (value === 1) return;

          let label = group.title;
          let detail = `+${Math.round((value - 1) * 100)}%`;
          if (option.daysFactor != null && option.daysFactor !== 1) {
            detail += ` · prazo −${Math.round((1 - option.daysFactor) * 100)}%`;
          }
          rows.push({ label, value: detail });
        });

        if (model.extraMin || model.extraMax) {
          rows.push({
            label: "Revisões / entrega extra",
            value: formatMoneyRange(
              roundTo(model.extraMin / model.currency.divisor, model.currency.step),
              roundTo(model.extraMax / model.currency.divisor, model.currency.step),
              model.currency.code
            )
          });
        }

        rows.push({ label: "Total estimado", value: model.priceText, total: true });

        breakdownEl.innerHTML = rows.map((row) => `
          <li${row.total ? ' class="total"' : ""}>
            <span>${escapeHtml(row.label)}</span>
            <strong>${escapeHtml(row.value)}</strong>
          </li>`).join("");
      }

      /* Resumo das escolhas */
      if (choicesEl) {
        choicesEl.innerHTML = [
          ...model.scope,
          ...model.commercial,
          { group: { title: "Moeda" }, option: model.currency }
        ].map(({ group, option }) => `
          <li>
            <span>${escapeHtml(group.title)}</span>
            <span>${escapeHtml(option.label)}</span>
          </li>`).join("");
      }

      /* Disclaimer */
      if (disclaimerEl) {
        const text = config.disclaimer.replace(/^Estimativa inicial\.\s*/i, "");
        disclaimerEl.innerHTML =
          `<strong>Estimativa inicial.</strong> ${escapeHtml(text)}`;
      }

      /* Resumo para copiar e e-mail */
      lastSummary = buildSummary(model);
      if (emailLink) {
        const subject = "Orçamento de build — Lend Builds";
        emailLink.href = `mailto:${config.contact.email}` +
          `?subject=${encodeURIComponent(subject)}` +
          `&body=${encodeURIComponent(lastSummary)}`;
      }

      return model;
    };

    /* ----- Ações ----- */
    const copySummary = async () => {
      if (!lastSummary) render();

      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(lastSummary);
          copied = true;
        }
      } catch (error) {
        copied = false;
      }

      if (!copied) {
        try {
          const area = document.createElement("textarea");
          area.value = lastSummary;
          area.setAttribute("readonly", "");
          area.style.position = "fixed";
          area.style.top = "-9999px";
          area.style.opacity = "0";
          document.body.appendChild(area);
          area.select();
          copied = document.execCommand("copy");
          area.remove();
        } catch (error) {
          copied = false;
        }
      }

      if (copied) {
        showToast("Resumo copiado! Cole no Discord ou no e-mail.");
      } else {
        showToast("Não foi possível copiar. Use o botão de e-mail.", true);
      }
    };

    const reset = () => {
      allGroups.forEach((group) => {
        const input = form.querySelector(
          `input[name="${group.id}"][value="${group.defaultOption}"]`
        );
        if (input) input.checked = true;
      });

      const defaultCurrency = form.querySelector(
        `input[name="currency"][value="${config.defaultCurrency}"]`
      );
      if (defaultCurrency) defaultCurrency.checked = true;

      syncSelectedClasses();
      render();
      showToast("Escolhas reiniciadas para o padrão.");
    };

    /* ----- Eventos ----- */
    form.addEventListener("submit", (event) => event.preventDefault());

    form.addEventListener("change", (event) => {
      if (!event.target.matches('input[type="radio"]')) return;
      syncSelectedClasses();
      render();
    });

    if (copyButton) copyButton.addEventListener("click", copySummary);
    if (resetButton) resetButton.addEventListener("click", reset);

    /* ----- Estado inicial ----- */
    syncSelectedClasses();
    render();
  }

  /* ---------------------------------------------------------
     Barra fixa mobile da calculadora
     --------------------------------------------------------- */
  function initCalculatorDock() {
    const section = el("#orcamento");
    const dock = el("#calc-dock");
    if (!section || !dock || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        section.classList.toggle("is-active", entry.isIntersecting);
        dock.setAttribute("aria-hidden", String(!entry.isIntersecting));
      });
    }, { threshold: 0.02 });

    observer.observe(section);
  }

  /* ---------------------------------------------------------
     Inicialização
     --------------------------------------------------------- */
  function init() {
    const year = el("#year");
    if (year) year.textContent = new Date().getFullYear();

    initMenu();
    initCounters();
    initPortfolio();

    if (typeof pricingConfig !== "undefined") {
      initCalculator();
      initCalculatorDock();
    }
  }

  init();
})();
