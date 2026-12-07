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

  const convertToCurrency = (valueBRL, currency, step = currency.step) => {
    const divisor = currency.divisor > 0 ? currency.divisor : 1;
    return roundTo(valueBRL / divisor, step);
  };

  const daysText = (days) => {
    const words = (pricingConfig && pricingConfig.deadlines) ||
      { singular: "dia", plural: "dias" };
    return `${days} ${days === 1 ? words.singular : words.plural}`;
  };

  /* ---------------------------------------------------------
     URL sem hash (navegação em página única)
     --------------------------------------------------------- */
  const clearUrlHash = () => {
    if (!window.location.hash) return;
    try {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    } catch (error) {
      /* Fallback para ambientes que bloqueiam replaceState (ex.: file://). */
    }
  };

  clearUrlHash();
  window.addEventListener("DOMContentLoaded", clearUrlHash);
  window.addEventListener("load", clearUrlHash);
  window.addEventListener("hashchange", clearUrlHash);
  window.setTimeout(clearUrlHash, 0);
  window.setTimeout(clearUrlHash, 300);

  /* ---------------------------------------------------------
     Rolagem interna sem alterar a URL
     --------------------------------------------------------- */
  function initAnchors() {
    const header = el(".site-header");

    const scrollToTarget = (id) => {
      /* Marca/nav "Início" sempre volta ao topo absoluto. */
      if (id === "topo") {
        window.scrollTo(0, 0);
        return;
      }

      const target = document.getElementById(id);
      if (!target) {
        window.scrollTo(0, 0);
        return;
      }

      const offset = header ? header.offsetHeight : 0;
      const top = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - offset);
      window.scrollTo(0, top);
    };

    els('a[href^="#"]').forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;

      link.addEventListener("click", (event) => {
        event.preventDefault();
        clearUrlHash();
        /* Espera o modal/menu fechar antes de rolar. */
        window.requestAnimationFrame(() => scrollToTarget(href.slice(1)));
      });
    });
  }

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
    const rangeEl = el("#result-range");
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

      const price = option.price == null ? 0 : option.price;
      if (price === 0) return "incluso";
      if (group.base) return formatBase(price);
      return `+${formatBase(price)}`;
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
        return (option.price || 0) > 0 ? "somado ao final" : "sem custo extra";
      }

      if (option.days != null) {
        const days = option.days;
        if (days === 0) return group.base ? "prazo base" : "sem prazo extra";
        const text = daysText(days);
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

    const formatValue = (valueBRL, currency) =>
      formatMoney(convertToCurrency(valueBRL, currency), currency.code);

    /* ----- Cálculo ----- */
    const calculate = () => {
      const scope = scopeGroups.map((group) => ({ group, option: selectedOption(group) }));
      const commercial = commercialGroups.map((group) => ({ group, option: selectedOption(group) }));
      const currency = selectedCurrency();

      /* 1. Escopo: soma dos valores e prazos fixos escolhidos. */
      let scopeSubtotal = 0;
      let daysTotal = 0;

      scope.forEach(({ option }) => {
        scopeSubtotal += option.price || 0;
        daysTotal += option.days || 0;
      });

      /* 2. Multiplicadores comerciais + extra de entrega. */
      let multiplier = 1;
      let daysFactor = 1;
      let extra = 0;

      commercial.forEach(({ group, option }) => {
        if (group.type === "multiplier") {
          multiplier *= option.multiplier == null ? 1 : option.multiplier;
          daysFactor *= option.daysFactor == null ? 1 : option.daysFactor;
        }
        if (group.type === "extra") {
          extra += option.price || 0;
        }
        if (option.days != null) {
          daysTotal += option.days || 0;
        }
      });

      /* 3. Valor central em BRL, com multiplicadores e extra ao final. */
      const subtotalWithMultiplier = scopeSubtotal * multiplier;
      const valueBRL = subtotalWithMultiplier + extra;

      /* 4. Prazo central: dias somados × fator de urgência. */
      const finalDays = Math.max(
        config.deadlines.minDays,
        Math.round(daysTotal * daysFactor)
      );

      /* 5. Converte o valor central e calcula a margem de ±15%. */
      const margin = config.estimate && config.estimate.marginPercent != null
        ? config.estimate.marginPercent
        : 0.15;
      const rangeStep = currency.rangeStep || currency.step || 1;

      const priceValue = convertToCurrency(valueBRL, currency);
      const rangeMin = convertToCurrency(valueBRL * (1 - margin), currency, rangeStep);
      const rangeMax = convertToCurrency(valueBRL * (1 + margin), currency, rangeStep);

      const priceText = formatMoney(priceValue, currency.code);
      const rangeText = `Faixa final conforme referências: ${
        formatMoneyRange(rangeMin, rangeMax, currency.code)
      }`;
      const deadlineText = daysText(finalDays);

      return {
        scope,
        commercial,
        currency,
        scopeSubtotal,
        subtotalWithMultiplier,
        valueBRL,
        extra,
        multiplier,
        daysFactor,
        daysTotal,
        finalDays,
        priceValue,
        rangeMin,
        rangeMax,
        priceText,
        rangeText,
        deadlineText
      };
    };

    /* ----- Texto do resumo (copiar / e-mail) ----- */
    const buildSummary = (model) => {
      const scopeLines = model.scope.map(({ group, option }) => {
        const detail = option.detail ? ` — ${option.detail}` : "";
        const price = option.price || 0;
        const days = option.days || 0;
        const pricePart = price === 0
          ? "incluso"
          : `${group.base ? "" : "+"}${formatValue(price, model.currency)}`;
        const daysPart = days === 0
          ? (group.base ? "prazo base" : "sem prazo extra")
          : `${group.base ? "prazo base " : "prazo +"}${daysText(days)}`;
        return `- ${group.title}: ${option.label}${detail} (${pricePart} · ${daysPart})`;
      });

      const commercialLines = model.commercial.map(({ group, option }) => {
        const detail = option.detail ? ` — ${option.detail}` : "";
        let contribution;

        if (group.type === "multiplier") {
          const multiplier = option.multiplier == null ? 1 : option.multiplier;
          contribution = multiplier === 1
            ? "sem acréscimo"
            : `×${String(multiplier).replace(".", ",")}`;
          if (option.daysFactor != null) {
            contribution += option.daysFactor === 1
              ? " · prazo integral"
              : ` · prazo −${Math.round((1 - option.daysFactor) * 100)}%`;
          }
        } else if (group.type === "extra") {
          contribution = (option.price || 0) > 0
            ? `+${formatValue(option.price, model.currency)}`
            : "sem custo extra";
        } else {
          contribution = "incluído no escopo";
        }

        return `- ${group.title}: ${option.label}${detail} (${contribution})`;
      });

      const urgent = model.daysFactor < 1;
      const marginPercent = config.estimate && config.estimate.marginPercent != null
        ? Math.round(config.estimate.marginPercent * 100)
        : 15;
      const rangeText = formatMoneyRange(
        model.rangeMin,
        model.rangeMax,
        model.currency.code
      );

      return [
        "LEND BUILDS — ORÇAMENTO ESTIMADO",
        "",
        `Valor calculado: ${model.priceText} (${model.currency.code})`,
        `Faixa final conforme referências (±${marginPercent}%): ${rangeText}`,
        `Prazo central: ${model.deadlineText}${urgent ? " (urgência aplicada)" : ""}`,
        "",
        "ESCOPO ESCOLHIDO:",
        ...scopeLines,
        "",
        "TERMOS COMERCIAIS:",
        ...commercialLines,
        `- Moeda: ${model.currency.label}`,
        "",
        "COMPOSIÇÃO DO VALOR:",
        `- Subtotal do escopo: ${formatValue(model.scopeSubtotal, model.currency)}`,
        `- Subtotal com multiplicadores: ${formatValue(model.subtotalWithMultiplier, model.currency)}`,
        `- Revisões / entrega extra: ${
          model.extra > 0 ? `+${formatValue(model.extra, model.currency)}` : "incluso"
        }`,
        `- Valor calculado: ${model.priceText}`,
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
      if (rangeEl) rangeEl.textContent = model.rangeText;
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
          value: formatValue(model.scopeSubtotal, model.currency)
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

        if (model.extra > 0) {
          rows.push({
            label: "Revisões / entrega extra",
            value: `+${formatValue(model.extra, model.currency)}`
          });
        }

        rows.push({ label: "Valor calculado", value: model.priceText, total: true });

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
    initAnchors();
    initCounters();
    initPortfolio();

    if (typeof pricingConfig !== "undefined") {
      initCalculator();
      initCalculatorDock();
    }
  }

  init();
})();
