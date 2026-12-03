document.addEventListener("DOMContentLoaded", () => {
  // 1. LISTA DE ALIMENTOS E BEBIDAS
  const foods = [
    { id: "bife", nome: "Bife bovino (200g)", litros: 3080, emoji: "🥩", cat: "proteina", spot: "plate" },
    { id: "frango", nome: "Filé de frango (200g)", litros: 860, emoji: "🍗", cat: "proteina", spot: "plate" },
    { id: "ovo", nome: "2 Ovos fritos/cozidos", litros: 400, emoji: "🍳", cat: "proteina", spot: "plate" },
    { id: "arroz", nome: "Porção de arroz", litros: 250, emoji: "🍚", cat: "base", spot: "plate" },
    { id: "feijao", nome: "Concha de feijão", litros: 400, emoji: "🫘", cat: "base", spot: "plate" },
    { id: "batata", nome: "Batata frita/assada", litros: 140, emoji: "🍟", cat: "base", spot: "plate" },
    { id: "salada", nome: "Salada verde e tomate", litros: 65, emoji: "🥗", cat: "base", spot: "plate" },
    { id: "queijo", nome: "Fatia de queijo (100g)", litros: 500, emoji: "🧀", cat: "proteina", spot: "plate" },
    { id: "suco", nome: "Copo de suco de laranja", litros: 200, emoji: "🧃", cat: "bebida", spot: "drink" },
    { id: "cafe", nome: "Xícara de café", litros: 130, emoji: "☕", cat: "bebida", spot: "drink" },
    { id: "chocolate", nome: "Chocolate (50g)", litros: 850, emoji: "🍫", cat: "bebida", spot: "drink" },
    { id: "maca", nome: "1 Maçã", litros: 70, emoji: "🍎", cat: "bebida", spot: "drink" },
  ];

  // Pratos prontos
  const presets = {
    churrasco: ["bife", "bife", "arroz", "batata", "suco"],
    tradicional: ["frango", "arroz", "feijao", "salada", "suco"],
    leve: ["ovo", "arroz", "salada", "salada", "maca"],
  };

  // Array com os IDs servidos atualmente no prato
  let served = [...presets.tradicional];
  let activeCategory = "todos";

  const pantryEl = document.getElementById("food-pantry");
  const plateFoodsEl = document.getElementById("plate-foods");
  const drinkSlotEl = document.getElementById("plate-drink-slot");
  const emptyHintEl = document.getElementById("plate-empty-hint");
  const plateCircleEl = document.getElementById("visual-plate");

  function fmt(num) {
    return num.toLocaleString("pt-BR");
  }

  function addFood(id) {
    if (served.length >= 10) return; // Limite visual para caber bonito no prato
    served.push(id);
    updateAll();
  }

  function removeOneFood(id) {
    const idx = served.lastIndexOf(id);
    if (idx !== -1) {
      served.splice(idx, 1);
      updateAll();
    }
  }

  function renderPantry() {
    pantryEl.innerHTML = "";
    const list = activeCategory === "todos"
      ? foods
      : foods.filter((f) => f.cat === activeCategory);

    list.forEach((food) => {
      const count = served.filter((id) => id === food.id).length;
      const card = document.createElement("div");
      card.className = `food-card ${count > 0 ? "in-plate" : ""}`;
      card.draggable = true;
      card.innerHTML = `
        ${count > 0 ? `<span class="food-badge">${count}x</span>` : ""}
        <span class="food-emoji">${food.emoji}</span>
        <h4>${food.nome}</h4>
        <span class="tabular">${fmt(food.litros)} L</span>
      `;

      card.addEventListener("click", () => addFood(food.id));
      card.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", food.id);
      });

      pantryEl.appendChild(card);
    });
  }

  function renderPlate() {
    plateFoodsEl.innerHTML = "";
    drinkSlotEl.innerHTML = "";

    let totalLiters = 0;
    let onPlateCount = 0;

    served.forEach((id, index) => {
      const food = foods.find((f) => f.id === id);
      if (!food) return;
      totalLiters += food.litros;

      const span = document.createElement("span");
      span.className = "served-item";
      span.textContent = food.emoji;
      span.title = `${food.nome} (${fmt(food.litros)} L) — clique para remover`;
      span.addEventListener("click", () => {
        served.splice(index, 1);
        updateAll();
      });

      if (food.spot === "drink") {
        drinkSlotEl.appendChild(span);
      } else {
        plateFoodsEl.appendChild(span);
        onPlateCount++;
      }
    });

    emptyHintEl.style.display = onPlateCount === 0 ? "block" : "none";

    // Atualiza números e selo de impacto
    document.getElementById("plate-liters").textContent = `${fmt(totalLiters)} L`;
    const badgeEl = document.getElementById("plate-badge");

    if (totalLiters <= 1500) {
      badgeEl.className = "status-pill pill-green";
      badgeEl.textContent = "Prato Sustentável";
    } else if (totalLiters <= 3500) {
      badgeEl.className = "status-pill pill-blue";
      badgeEl.textContent = "Consumo Moderado";
    } else {
      badgeEl.className = "status-pill pill-coral";
      badgeEl.textContent = "Alta Pegada Hídrica";
    }

    const banhos = Math.round(totalLiters / 90);
    const caixas = (totalLiters / 1000).toLocaleString("pt-BR", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });

    document.getElementById("plate-baths").textContent = `${fmt(banhos)} banhos`;
    document.getElementById("plate-boxes").textContent = `${caixas} caixas`;

    // Tags resumidas abaixo do prato
    const tagsEl = document.getElementById("plate-items-tags");
    tagsEl.innerHTML = "";
    const uniqueIds = [...new Set(served)];
    uniqueIds.forEach((id) => {
      const food = foods.find((f) => f.id === id);
      const qty = served.filter((x) => x === id).length;
      const tag = document.createElement("button");
      tag.type = "button";
      tag.className = "food-tag";
      tag.textContent = `${food.emoji} ${qty}x ${food.nome} ✕`;
      tag.addEventListener("click", () => removeOneFood(id));
      tagsEl.appendChild(tag);
    });
  }

  function updateAll() {
    renderPantry();
    renderPlate();
  }

  // Suporte a Arrastar e Soltar (Drag & Drop) no prato
  plateCircleEl.addEventListener("dragover", (e) => {
    e.preventDefault();
    plateCircleEl.classList.add("drag-over");
  });

  plateCircleEl.addEventListener("dragleave", () => {
    plateCircleEl.classList.remove("drag-over");
  });

  plateCircleEl.addEventListener("drop", (e) => {
    e.preventDefault();
    plateCircleEl.classList.remove("drag-over");
    const foodId = e.dataTransfer.getData("text/plain");
    if (foodId) addFood(foodId);
  });

  // Filtros de categoria
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      renderPantry();
    });
  });

  // Botões de pratos prontos
  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      served = [...presets[btn.dataset.plate]];
      updateAll();
    });
  });

  // Esvaziar prato
  document.getElementById("btn-clear-plate").addEventListener("click", () => {
    served = [];
    document.querySelectorAll(".chip-btn").forEach((b) => b.classList.remove("active"));
    updateAll();
  });

  // 2. DESAFIO DAS TROCAS NO PRATO
  const swaps = [
    {
      pergunta: "1. Você quer uma proteína no almoço. Qual opção economiza mais água?",
      opcoes: [
        { titulo: "Bife bovino (200g)", sub: "3.080 litros de água oculta", correta: false },
        { titulo: "Filé de frango (200g)", sub: "860 litros de água oculta", correta: true },
      ],
      explicacao: "Acertou! Trocar o bife bovino pelo frango economiza 2.220 litros em apenas um almoço.",
      economia: 2220,
    },
    {
      pergunta: "2. Para a sobremesa depois do almoço, qual escolha tem menor pegada?",
      opcoes: [
        { titulo: "1 Maçã fresca", sub: "Apenas 70 litros", correta: true },
        { titulo: "Barra de chocolate (50g)", sub: "850 litros na produção do cacau", correta: false },
      ],
      explicacao: "Isso mesmo! A maçã gasta 12 vezes menos água do que uma porção pequena de chocolate.",
      economia: 780,
    },
    {
      pergunta: "3. Qual atitude evita o maior desperdício de água na alimentação?",
      opcoes: [
        { titulo: "Colocar só o que vai comer e não jogar comida fora", sub: "Evita perder toda a água da produção", correta: true },
        { titulo: "Deixar sobrar comida no prato e lavar rápido", sub: "A água da pia é mínima perto da comida", correta: false },
      ],
      explicacao: "Perfeito! Jogar um prato cheio no lixo desperdiça milhares de litros usados para cultivar cada alimento.",
      economia: 1500,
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
      summaryEl.textContent = `Você descobriu como poupar até ${fmt(totalSaved)} litros de água invisível nas suas refeições!`;
    }
  });

  updateAll();
});