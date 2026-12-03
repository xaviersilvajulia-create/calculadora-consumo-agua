document.addEventListener("DOMContentLoaded", () => {
  // 1. BARRA DE PROGRESSO DE LEITURA
  const progressBar = document.getElementById("scroll-progress-bar");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
  }, { passive: true });

  // 2. ANIMAÇÃO DE ENTRADA SUAVE (INTERSECTION OBSERVER)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // 3. REFERÊNCIAS DA CALCULADORA E DIA ZERO
  const sliders = {
    banhos: document.getElementById("banhos"),
    tempoBanho: document.getElementById("tempoBanho"),
    descargas: document.getElementById("descargas"),
    higiene: document.getElementById("higiene"),
    louca: document.getElementById("louca"),
    maquina: document.getElementById("maquina"),
    mangueira: document.getElementById("mangueira"),
  };

  const presets = {
    consciente: { banhos: 1, tempoBanho: 6, descargas: 4, higiene: 2, louca: 5, maquina: 1, mangueira: 0 },
    media: { banhos: 2, tempoBanho: 10, descargas: 5, higiene: 4, louca: 10, maquina: 2, mangueira: 15 },
    alto: { banhos: 2, tempoBanho: 18, descargas: 7, higiene: 8, louca: 20, maquina: 4, mangueira: 45 },
  };

  const scales = {
    escola: { pop: 800, cap: 500000, rain: false },
    bairro: { pop: 15000, cap: 30000000, rain: true },
    cidade: { pop: 250000, cap: 600000000, rain: true },
  };

  let activeScale = "escola";
  const rainInput = document.getElementById("dz-rain");

  function formatBR(num, dec = 0) {
    return num.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  // Preenchimento dinâmico do trilho do slider
  function updateSliderTrack(el, accentColor = "#1d9bf0") {
    const min = Number(el.min);
    const max = Number(el.max);
    const val = Number(el.value);
    const pct = ((val - min) / (max - min)) * 100;
    el.style.background = `linear-gradient(90deg, ${accentColor} ${pct}%, #e0f2fe ${pct}%)`;
  }

  function updateDayZero(userDailyLiters) {
    const sc = scales[activeScale];
    const rainLabel = document.getElementById("lbl-dz-rain");

    if (!sc.rain) {
      rainInput.disabled = true;
      rainLabel.textContent = "0% (Caixa)";
      updateSliderTrack(rainInput, "#94a3b8");
    } else {
      rainInput.disabled = false;
      rainLabel.textContent = `${rainInput.value}%`;
      updateSliderTrack(rainInput, "#22b07d");
    }

    const rainRate = sc.rain ? Number(rainInput.value) / 100 : 0;
    const usableVolume = sc.cap * 0.9; // 90% útil antes do volume morto (10%)
    const collectiveDemand = Math.max(1, userDailyLiters * sc.pop);
    const dailyRecharge = 110 * sc.pop * (rainRate * 2.5);
    const netLoss = collectiveDemand - dailyRecharge;
    const reducedNetLoss = collectiveDemand * 0.75 - dailyRecharge;

    document.getElementById("dz-demand-text").textContent =
      `Demanda: ${formatBR(Math.round(collectiveDemand))} L/dia`;

    const waterEl = document.getElementById("dz-water");
    const pctEl = document.getElementById("dz-tank-pct");
    const daysEl = document.getElementById("dz-days");
    const dateEl = document.getElementById("dz-date");
    const savedEl = document.getElementById("dz-saved");

    if (netLoss <= 0) {
      waterEl.style.height = "88%";
      waterEl.className = "tank-water safe";
      pctEl.textContent = "ESTÁVEL";
      daysEl.textContent = "SUSTENTÁVEL";
      dateEl.textContent = "Sem colapso";
      savedEl.textContent = "Equilíbrio hídrico garantido";
    } else {
      const daysLeft = Math.max(1, Math.floor(usableVolume / netLoss));
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + daysLeft);

      const visualLevel = Math.min(84, Math.max(12, (daysLeft / 180) * 84));
      waterEl.style.height = `${visualLevel}%`;
      waterEl.className = "tank-water";
      pctEl.textContent = `${Math.round(visualLevel)}%`;
      daysEl.textContent = `${formatBR(daysLeft)} DIAS`;
      dateEl.textContent = targetDate.toLocaleDateString("pt-BR");

      if (reducedNetLoss <= 0) {
        savedEl.textContent = "Evitaria completamente o Dia Zero";
      } else {
        const newDays = Math.floor(usableVolume / reducedNetLoss);
        const bonus = Math.max(0, newDays - daysLeft);
        savedEl.textContent = `+${formatBR(bonus)} dias de abastecimento`;
      }
    }
  }

  function updateAll() {
    const v = {};
    Object.keys(sliders).forEach((key) => {
      v[key] = Number(sliders[key].value);
      updateSliderTrack(sliders[key]);
    });

    document.getElementById("lbl-banhos").textContent = `${v.banhos} ${v.banhos === 1 ? "banho" : "banhos"}`;
    document.getElementById("lbl-tempoBanho").textContent = `${v.tempoBanho} min`;
    document.getElementById("lbl-descargas").textContent = `${v.descargas} ${v.descargas === 1 ? "vez" : "vezes"}`;
    document.getElementById("lbl-higiene").textContent = `${v.higiene} min/dia`;
    document.getElementById("lbl-louca").textContent = `${v.louca} min/dia`;
    document.getElementById("lbl-maquina").textContent = `${v.maquina}x / sem`;
    document.getElementById("lbl-mangueira").textContent = `${v.mangueira} min/sem`;

    // Atividades e cores da rosca
    const activities = [
      {
        id: "banho",
        nome: "Banho",
        litros: v.banhos * v.tempoBanho * 9,
        cor: "#1d9bf0",
        dica: () => {
          if (v.banhos === 0 || v.tempoBanho <= 6) {
            return {
              titulo: "Seu banho já está em tempo eficiente!",
              texto: "Manter banhos curtos de até 6 minutos preserva milhares de litros ao longo do ano."
            };
          }
          const reducao = Math.min(4, v.tempoBanho - 5);
          const litrosAno = v.banhos * reducao * 9 * 365;
          const reaisAno = (litrosAno / 1000) * 8.5;
          return {
            titulo: `Reduza ${reducao} min em cada banho`,
            texto: `Diminuir de ${v.tempoBanho} para ${v.tempoBanho - reducao} minutos economiza ${formatBR(litrosAno)} litros e R$ ${formatBR(reaisAno, 2)} por ano.`
          };
        }
      },
      {
        id: "descarga",
        nome: "Descarga",
        litros: v.descargas * 10,
        cor: "#38bdf8",
        dica: () => {
          const litrosAno = 1 * 10 * 365;
          const reaisAno = (litrosAno / 1000) * 8.5;
          return {
            titulo: "Evite acionar a descarga sem necessidade",
            texto: `Evitar apenas 1 acionamento desnecessário por dia poupa ${formatBR(litrosAno)} litros e R$ ${formatBR(reaisAno, 2)} por ano.`
          };
        }
      },
      {
        id: "louca",
        nome: "Louça",
        litros: v.louca * 8,
        cor: "#22b07d",
        dica: () => {
          const litrosAno = v.louca * 0.6 * 8 * 365;
          const reaisAno = (litrosAno / 1000) * 8.5;
          return {
            titulo: "Ensaboe toda a louça com a torneira fechada",
            texto: `Fechar o registro enquanto ensaboa corta 60% do gasto na pia, salvando ${formatBR(litrosAno)} litros e R$ ${formatBR(reaisAno, 2)} por ano.`
          };
        }
      },
      {
        id: "maquina",
        nome: "Máquina de lavar",
        litros: (v.maquina * 135) / 7,
        cor: "#14b8a6",
        dica: () => {
          const litrosAno = 135 * 52;
          const reaisAno = (litrosAno / 1000) * 8.5;
          return {
            titulo: "Acumule roupas para usar a capacidade máxima",
            texto: `Eliminar 1 ciclo semanal de meia carga economiza ${formatBR(litrosAno)} litros e R$ ${formatBR(reaisAno, 2)} por ano.`
          };
        }
      },
      {
        id: "mangueira",
        nome: "Mangueira",
        litros: (v.mangueira * 18) / 7,
        cor: "#6ee7b7",
        dica: () => {
          const litrosAno = v.mangueira * 0.85 * 18 * 52;
          const reaisAno = (litrosAno / 1000) * 8.5;
          return {
            titulo: "Troque a mangueira por vassoura e balde",
            texto: `Usar balde na limpeza externa reduz 85% desse gasto, poupando ${formatBR(litrosAno)} litros e R$ ${formatBR(reaisAno, 2)} por ano.`
          };
        }
      },
      {
        id: "higiene",
        nome: "Torneira (higiene)",
        litros: v.higiene * 6,
        cor: "#7dd3fc",
        dica: () => {
          const litrosAno = v.higiene * 0.7 * 6 * 365;
          const reaisAno = (litrosAno / 1000) * 8.5;
          return {
            titulo: "Feche a torneira ao escovar os dentes",
            texto: `Abrir apenas para enxaguar economiza ${formatBR(litrosAno)} litros e R$ ${formatBR(reaisAno, 2)} por ano.`
          };
        }
      }
    ];

    const dailyTotal = activities.reduce((sum, item) => sum + item.litros, 0);
    const monthlyTotal = dailyTotal * 30;
    const annualTotal = dailyTotal * 365;
    const boxesYear = annualTotal / 1000;

    // Atualiza Hero Panel ao vivo
    document.getElementById("hero-user-val").textContent = `${formatBR(dailyTotal)} L/dia`;
    const heroBadge = document.getElementById("hero-status-badge");
    const heroMeter = document.getElementById("hero-meter-fill");
    const meterPct = Math.min(100, (dailyTotal / 350) * 100);
    heroMeter.style.width = `${meterPct}%`;

    // Atualiza KPIs e cores dinâmicas (verde <= 110, azul <= 200, coral > 200)
    const kpiDiarioCard = document.getElementById("kpi-card-diario");
    const kpiDiarioTag = document.getElementById("kpi-diario-tag");

    if (dailyTotal <= 110) {
      kpiDiarioCard.className = "card kpi-card state-green";
      kpiDiarioTag.textContent = "Sustentável";
      heroBadge.className = "status-chip status-green";
      heroBadge.textContent = "Dentro da Meta";
      heroMeter.style.background = "#22b07d";
    } else if (dailyTotal <= 200) {
      kpiDiarioCard.className = "card kpi-card state-blue";
      kpiDiarioTag.textContent = "Acima da Meta";
      heroBadge.className = "status-chip status-blue";
      heroBadge.textContent = `+${formatBR(dailyTotal - 110)} L acima`;
      heroMeter.style.background = "linear-gradient(90deg, #1d9bf0, #14b8a6)";
    } else {
      kpiDiarioCard.className = "card kpi-card state-coral";
      kpiDiarioTag.textContent = "Excesso";
      heroBadge.className = "status-chip status-coral";
      heroBadge.textContent = "Alto Consumo";
      heroMeter.style.background = "#ef4444";
    }

    document.getElementById("kpi-diario").textContent = `${formatBR(dailyTotal)} L`;
    document.getElementById("kpi-mensal").textContent = `${formatBR(monthlyTotal / 1000, 2)} m³`;
    document.getElementById("kpi-mensal-sub").textContent = `${formatBR(monthlyTotal)} litros/mês`;
    document.getElementById("kpi-anual").textContent = `${formatBR(boxesYear, 1)} caixas`;
    document.getElementById("donut-center-val").textContent = `${formatBR(dailyTotal)} L`;

    // Ordena atividades para o Gráfico de Rosca e Legenda
    const sorted = [...activities].sort((a, b) => b.litros - a.litros);
    const legendEl = document.getElementById("activity-legend");
    legendEl.innerHTML = "";

    let currentPct = 0;
    const gradientStops = [];

    sorted.forEach((item) => {
      const share = dailyTotal > 0 ? (item.litros / dailyTotal) * 100 : 0;
      if (share > 0) {
        gradientStops.push(`${item.cor} ${currentPct.toFixed(2)}% ${(currentPct + share).toFixed(2)}%`);
        currentPct += share;
      }

      const row = document.createElement("div");
      row.className = "legend-item";
      row.innerHTML = `
        <div class="legend-left">
          <span class="legend-dot" style="background:${item.cor}"></span>
          <span>${item.nome}</span>
        </div>
        <span class="legend-right tabular">
          <strong>${formatBR(item.litros, 1)} L/dia</strong> (${formatBR(share)}%)
        </span>
      `;
      legendEl.appendChild(row);
    });

    const donutEl = document.getElementById("donut-chart");
    donutEl.style.background =
      gradientStops.length > 0
        ? `conic-gradient(${gradientStops.join(", ")})`
        : "conic-gradient(#e0f2fe 0% 100%)";

    // Recomendação Cirúrgica baseada no maior vilão
    const topVillain = sorted[0];
    const surgical = topVillain.litros > 0
      ? topVillain.dica()
      : { titulo: "Consumo zerado", texto: "Ajuste os controles acima para simular sua rotina." };

    document.getElementById("surgical-title").textContent = surgical.titulo;
    document.getElementById("surgical-desc").textContent = surgical.texto;

    // Atualiza Simulador Dia Zero
    updateDayZero(dailyTotal);
  }

  // Listeners dos sliders e botões de perfil
  Object.values(sliders).forEach((input) => input.addEventListener("input", updateAll));
  rainInput.addEventListener("input", updateAll);

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const preset = presets[btn.dataset.preset];
      Object.keys(preset).forEach((k) => {
        sliders[k].value = preset[k];
      });
      updateAll();
    });
  });

  document.querySelectorAll(".scale-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".scale-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeScale = btn.dataset.scale;
      updateAll();
    });
  });

  // 4. QUIZ INTERATIVO FINAL
  const questions = [
    {
      q: "1. Quantos litros de água são gastos em 1 banho de 15 minutos?",
      options: ["45 litros", "135 litros", "15 litros"],
      answer: 1,
    },
    {
      q: "2. Quanto água uma mangueira aberta consome em 15 minutos de uso?",
      options: ["270 litros", "30 litros", "10 litros"],
      answer: 0,
    },
    {
      q: "3. O que acontece quando um reservatório atinge o 'Dia Zero'?",
      options: [
        "A tarifa de água cai pela metade.",
        "Atinge o volume morto (10%) e o abastecimento nas torneiras é fechado.",
        "As chuvas começam automaticamente.",
      ],
      answer: 1,
    },
    {
      q: "4. Qual é o limite diário sustentável recomendado pela ONU por pessoa?",
      options: ["110 litros por dia", "450 litros por dia", "10 litros por dia"],
      answer: 0,
    },
  ];

  const quizList = document.getElementById("quiz-list");
  questions.forEach((item, qIdx) => {
    const block = document.createElement("div");
    block.className = "quiz-q";
    const optsHtml = item.options
      .map(
        (opt, oIdx) => `
        <label class="quiz-choice" data-q="${qIdx}" data-o="${oIdx}">
          <input type="radio" name="quiz-${qIdx}" value="${oIdx}" />
          <span>${opt}</span>
        </label>
      `
      )
      .join("");
    block.innerHTML = `<h3>${item.q}</h3><div class="quiz-opts">${optsHtml}</div>`;
    quizList.appendChild(block);
  });

  document.getElementById("btn-quiz-submit").addEventListener("click", () => {
    let score = 0;
    questions.forEach((item, qIdx) => {
      const checked = document.querySelector(`input[name="quiz-${qIdx}"]:checked`);
      const choices = document.querySelectorAll(`.quiz-choice[data-q="${qIdx}"]`);
      choices.forEach((c) => c.classList.remove("is-correct", "is-wrong"));

      choices[item.answer].classList.add("is-correct");
      if (checked) {
        const picked = Number(checked.value);
        if (picked === item.answer) {
          score++;
        } else {
          choices[picked].classList.add("is-wrong");
        }
      }
    });

    const scoreBox = document.getElementById("quiz-score");
    scoreBox.classList.remove("hidden");
    scoreBox.textContent = `Resultado: você acertou ${score} de ${questions.length} questões!`;
  });

  updateAll();
});