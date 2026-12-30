// JELTA — Guess the NFT ("Угадай NFT") Unlimited Farm Quiz Mini-Game
// Random NFT egg + 5 answer choices -> +10 golden eggs per right answer, zero limits!
(() => {
  const REWARD = 85;
  const CHOICES_COUNT = 5;

  const artStageEl = document.getElementById('quizArtStage');
  const optionsEl = document.getElementById('quizOptionsGrid');
  const statusEl = document.getElementById('quizStatus');
  const totalEl = document.getElementById('quizTotalEarned');
  const streakEl = document.getElementById('quizStreakChip');

  if (!artStageEl || !optionsEl) return;

  let currentNft = null;
  let lastNftId = null;
  let streak = 0;
  let locked = false;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function updateStats() {
    const st = CasinoApp.getState();
    const total = Math.max(0, Math.round(Number(st.quizTotalEarned) || 0));
    if (totalEl) totalEl.textContent = CasinoApp.formatNum(total);
    if (streakEl) streakEl.textContent = `Серия: ${streak}`;
  }

  function nextQuestion() {
    const catalog = (window.CasinoNFTs && Array.isArray(window.CasinoNFTs.catalog))
      ? window.CasinoNFTs.catalog.filter(n => !n.custom)
      : [];
    if (catalog.length < CHOICES_COUNT) return;

    locked = false;
    const isBronze = n => Boolean(n.upgradeBase || ['bronze_stripe','amethyst_glass','obsidian_gold','faberge_royal'].includes(n.id));
    const nonBronze = catalog.filter(n => !isBronze(n));
    const bronzePool = catalog.filter(isBronze);
    const balancedPool = nonBronze.slice();
    if (bronzePool.length > 0) {
      const freshBronze = bronzePool.filter(n => n.id !== lastNftId);
      const bSrc = freshBronze.length > 0 ? freshBronze : bronzePool;
      balancedPool.push(bSrc[Math.floor(Math.random() * bSrc.length)]);
    }
    const qPool = balancedPool.filter(n => n.id !== lastNftId);
    currentNft = qPool[Math.floor(Math.random() * qPool.length)] || balancedPool[0];
    lastNftId = currentNft.id;

    // At most 1 bronze model across the entire question + 5 choices
    const distractors = shuffle(balancedPool.filter(n => n.id !== currentNft.id)).slice(0, CHOICES_COUNT - 1);
    const choices = shuffle([currentNft, ...distractors]);

    artStageEl.innerHTML = `<div class="quiz-egg-card">${window.CasinoNFTs.renderNftSVG(currentNft, 126)}</div>`;

    optionsEl.innerHTML = '';
    choices.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      btn.dataset.id = opt.id;
      btn.textContent = opt.name;
      btn.addEventListener('click', () => handleAnswer(opt, btn));
      optionsEl.appendChild(btn);
    });

    if (statusEl) {
      statusEl.style.color = '';
      statusEl.textContent = 'Выберите правильное название этого NFT-яйца';
      statusEl.className = 'match3-status';
    }
  }

  function handleAnswer(opt, btnEl) {
    if (locked || !currentNft) return;
    locked = true;

    const isCorrect = opt.id === currentNft.id;
    optionsEl.querySelectorAll('.quiz-opt-btn').forEach(b => {
      b.disabled = true;
      if (b.dataset.id === currentNft.id) b.classList.add('correct');
    });

    if (isCorrect) {
      streak++;
      const st = CasinoApp.getState();
      st.quizTotalEarned = (Number(st.quizTotalEarned) || 0) + REWARD;
      CasinoApp.credit(REWARD, false, true);
      if (CasinoApp.addFarmQuestProgress) CasinoApp.addFarmQuestProgress(REWARD);
      CasinoApp.saveState();
      updateStats();
      CasinoAudio.quizRight(streak);
      if (statusEl) {
        statusEl.textContent = `✅ Верно! «${currentNft.name}» — +${REWARD} 🥚`;
        statusEl.className = 'match3-status win';
      }
      setTimeout(nextQuestion, 450);
    } else {
      btnEl.classList.add('wrong');
      streak = 0;
      updateStats();
      CasinoAudio.quizWrong();
      if (statusEl) {
        statusEl.textContent = `✕ Неверно! Это было «${currentNft.name}»`;
        statusEl.className = 'match3-status';
        statusEl.style.color = '#f87171';
      }
      setTimeout(() => {
        if (statusEl) statusEl.style.color = '';
        nextQuestion();
      }, 800);
    }
  }

  window.CasinoQuiz = { refresh: updateStats };
  updateStats();
  nextQuestion();
})();
