document.addEventListener("DOMContentLoaded", () => {
  // 1. CATÁLOGO DE ITENS DE ÁGUA INVISÍVEL
  const items = [
    { id: "carne", nome: "Bife bovino (200g)", litros: 3080, emoji: "🥩", cat: "comida" },
    { id: "frango", nome: "Filé de frango (200g)", litros: 860, emoji: "🍗", cat: "comida" },
    { id: "arroz", nome: "Prato de arroz e feijão", litros: 650, emoji: "🍛", cat: "comida" },
    { id: "cafe", nome: "Xícara de café", litros: 130, emoji: "☕", cat: "comida" },
    { id: "chocolate", nome: "Barra de chocolate (100g)", litros: 1700, emoji: "🍫", cat: "comida" },
    { id: "maca", nome: "1 Maçã fresca", litros: 70, emoji: "🍎", cat: "comida" },
    { id: "camiseta", nome: "1 Camiseta de algodão", litros: 2700, emoji: "👕", cat: "consumo" },
    { id: "jeans", nome: "1 Calça jeans", litros: 8000, emoji: "👖", cat: "consumo" },
    { id: "tenis", nome: "1 Par de tênis", litros: 8500, emoji: "👟", cat: "consumo" },
    { id: "papel", nome: "10 Folhas de papel A4", litros: 100, emoji: "📄", cat: "consumo" },
    { id: "celular", nome: "1 Smartphone", litros: 12000, emoji: "📱", cat: "consumo" },
    { id: "queijo", nome: "Fatia de queijo (100g)", litros: 500, emoji: "🧀", cat: "comida" },
  ];

  // Quantidade selecionada de cada item (começa com um combo exemplo)
  const cart = {
    cafe: 1,
    arroz: 1,
    camiseta: 1,
  };

  let activeCategory = "todos";

  const catalogEl = document.getElementById("catalog-grid");
  const selectedListEl = document.getElementById("selected-list");

  function fmt(num) {
    return num.toLocaleString("pt-BR");
  }

  function renderCatalog() {
    catalogEl.innerHTML = "";
    const filtered = activeCategory === "todos"
      ? items
      : items.filter((i) => i.cat === activeCategory);

    filtered.forEach((item) => {
      const qty = cart[item.id] || 0;
      const card = document.createElement("div");
      card.className = `item-card ${qty > 0 ? "selected" : ""}`;
      card.innerHTML = `
        ${qty > 0 ? `<span class="item-qty-badge">${qty}x</span>` : ""}
        <span class="item-emoji">${item.emoji}</span>
        <h4>${item.nome}</h4>
        <span class="item-liters tabular">${fmt(item.litros)} L</span>
      `;
      card.addEventListener("click", () => {
        cart[item.id] = (cart[item.id] || 0) + 1;
        updateAll();
      });
      catalogEl.appendChild(card);
    });
  }

  function updateTray() {
    let totalLiters = 0;
    let totalCount = 0;
    selectedListEl.innerHTML = "";

    Object.keys(cart).forEach((id) => {
      const qty = cart[id];
      if (qty > 0) {
        const item = items.find((i) => i.id === id);
        const subtotal = item.litros * qty;
        totalLiters += subtotal;
        totalCount += qty;

        const li = document.createElement("li");
        li.innerHTML = `
          <span>${item.emoji} ${qty}x ${item.nome}</span>
          <span>
            <strong class="tabular">${fmt(subtotal)} L</strong>
            <button type="button" class="btn-remove-one" title="Remover 1">−</button>
          </span>
        `;
        li.querySelector(".btn-remove-one").addEventListener("click", () => {
          cart[id]--;
          if (cart[id] <= 0) delete cart[id];
          updateAll();
        });
        selectedListEl.appendChild(li);
      }
    });

    if (totalCount === 0) {
      selectedListEl.innerHTML = `<li class="empty-msg">Clique nos cartões ao lado para começar.</li>`;
    }

    document.getElementById("tray-count").textContent =
      `${totalCount} ${totalCount === 1 ? "item selecionado" : "itens selecionados"}`;
    document.getElementById("total-liters").textContent = `${fmt(totalLiters)} L`;

    const caixas = (totalLiters / 1000).toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    document.getElementById("total-pools").textContent = `${caixas} caixas d'água de 1.000 L`;

    const banhos = Math.round(totalLiters / 90);
    const diasPotavel = Math.round(totalLiters / 2);

    document.getElementById("eq-baths").textContent = `${fmt(banhos)} banhos`;
    document.getElementById("eq-days").textContent = `${fmt(diasPotavel)} dias`;
  }

  function updateAll() {
    renderCatalog();
    updateTray();
  }

  // Filtros de categoria
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      renderCatalog();
    });
  });

  // Botão limpar
  document.getElementById("btn-clear").addEventListener("click", () => {
    Object.keys(cart).forEach((k) => delete cart[k]);
    updateAll();
  });

  // 2. DESAFIO DAS TROCAS INTELIGENTES
  const swaps = [
    {
      pergunta: "1. Na hora do almoço, qual prato tem menor pegada hídrica?",
      opcoes: [
        { titulo: "Bife bovino com arroz", sub: "Consome ~3.500 L", correta: false },
        { titulo: "Filé de frango com arroz", sub: "Consome ~1.250 L", correta: true },
      ],
      explicacao: "Boa! Trocar a carne bovina pelo frango apenas 1 vez na semana economiza mais de 2.200 litros por refeição.",
      economia: 2250,
    },
    {
      pergunta: "2. Na hora de vestir, qual atitude poupa mais água no planeta?",
      opcoes: [
        { titulo: "Reutilizar e comprar 1 calça jeans a menos no ano", sub: "Evita produção nova", correta: true },
        { titulo: "Comprar jeans novo toda estação", sub: "8.000 L por peça", correta: false },
      ],
      explicacao: "Exato! Estender a vida útil de uma única calça jeans evita o gasto de 8.000 litros de água.",
      economia: 8000,
    },
    {
      pergunta: "3. Para o lanche da tarde, qual escolha gasta menos água oculta?",
      opcoes: [
        { titulo: "1 Barra de chocolate (100g)", sub: "Cacau exige muita irrigação", correta: false },
        { titulo: "1 Maçã fresca", sub: "Apenas 70 L", correta: true },
      ],
      explicacao: "Isso mesmo! Uma maçã consome 70 L, enquanto 100g de chocolate exigem 1.700 L.",
      economia: 1630,
    },
  ];

  const swapContainer = document.getElementById("swap-game");
  const summaryEl = document.getElementById("swap-summary");
  const answered = {};

  swaps.forEach((s, idx) => {
    const card = document.createElement("div");
    card.className = "card swap-card";
    card.innerHTML = `
      <h3>${s.pergunta}</h3>
      <div class="swap-options">
        ${s.opcoes
          .map(
            (op, oIdx) => `
          <button type="button" class="swap-btn" data-idx="${idx}" data-opt="${oIdx}">
            <strong>${op.titulo}</strong>
            <span>${op.sub}</span>
          </button>
        `
          )
          .join("")}
      </div>
      <div id="fb-${idx}" class="swap-feedback hidden"></div>
    `;
    swapContainer.appendChild(card);
  });

  swapContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".swap-btn");
    if (!btn) return;

    const idx = Number(btn.dataset.idx);
    const optIdx = Number(btn.dataset.opt);
    const swap = swaps[idx];
    const buttons = swapContainer.querySelectorAll(`.swap-btn[data-idx="${idx}"]`);

    buttons.forEach((b, i) => {
      b.classList.remove("win", "lose");
      if (swap.opcoes[i].correta) b.classList.add("win");
    });

    if (!swap.opcoes[optIdx].correta) {
      btn.classList.add("lose");
    }

    const fb = document.getElementById(`fb-${idx}`);
    fb.textContent = swap.explicacao;
    fb.classList.remove("hidden");

    answered[idx] = swap.opcoes[optIdx].correta ? swap.economia : 0;

    if (Object.keys(answered).length === swaps.length) {
      const totalSaved = Object.values(answered).reduce((a, b) => a + b, 0);
      summaryEl.classList.remove("hidden");
      summaryEl.textContent = `Você descobriu como economizar até ${fmt(totalSaved)} litros de água invisível com 3 trocas simples!`;
    }
  });

  updateAll();
});