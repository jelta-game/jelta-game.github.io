// Aristocratic Egg Avatars, Collectible NFT Eggs Shop, Pinning (up to 3), Holographic Inspector & Balanced NFT Cases
(() => {
  // ==================== 8 CLASSIC + 6 PREMIUM DETAILED EGG AVATARS (10 000 🥚) ====================
  const AVATAR_PREMIUM_COST = 10000;
  const AVATARS = [
    { id: 'count',      name: 'Граф Яйцо',    free: true },
    { id: 'king',       name: 'Король',       free: true },
    { id: 'lady',       name: 'Леди',         free: true },
    { id: 'detective',  name: 'Детектив',     free: true },
    { id: 'mafia',      name: 'Босс Мафии',   free: true },
    { id: 'admiral',    name: 'Адмирал',      free: true },
    { id: 'wizard',     name: 'Архимаг',      free: true },
    { id: 'cyber',      name: 'Кибер-Лорд',   free: true },
    // 6 Premium Detailed Avatars (10 000 golden eggs)
    { id: 'emperor',    name: 'Император',    cost: AVATAR_PREMIUM_COST, premium: true },
    { id: 'samurai',    name: 'Самурай',      cost: AVATAR_PREMIUM_COST, premium: true },
    { id: 'astronaut',  name: 'Космонавт',    cost: AVATAR_PREMIUM_COST, premium: true },
    { id: 'pharaoh',    name: 'Фараон',       cost: AVATAR_PREMIUM_COST, premium: true },
    { id: 'dragonlord', name: 'Драконоборец', cost: AVATAR_PREMIUM_COST, premium: true },
    { id: 'cyberpunk',  name: 'Кибер-Элита',  cost: AVATAR_PREMIUM_COST, premium: true }
  ];

  function renderAvatarSVG(id, size = 44) {
    if(typeof id==='string'&&id.startsWith('nova-'))return window.NovaBox?.svg(id,size)||'';
    // Support using any owned NFT egg as an avatar ('nft:<nftId>' or 'nft:<nftId>:<backdropId>')
    if (typeof id === 'string' && id.startsWith('nft:')) {
      const parts = id.slice(4).split(':');
      const nftId = parts[0];
      const bgId = parts[1] || null;
      const def = getNftDef(nftId);
      if (def) {
        const bgDef = (bgId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(bgId) : null;
        const bg = bgDef
          ? (window.CasinoNftBackdrops.getBackdropGradient
            ? window.CasinoNftBackdrops.getBackdropGradient(bgDef)
            : `linear-gradient(145deg, ${bgDef.c1} 0%, ${bgDef.c2} 100%)`)
          : (def.cardBg
            ? `linear-gradient(160deg, ${def.cardBg}, ${def.cardBg2 || '#12100e'})`
            : `radial-gradient(circle at 35% 30%, ${def.c1}44, #14110f 85%)`);
        const bCol = bgDef ? bgDef.border : (def.custom ? (def.borderColor || '#e2e8f0') : (def.c1 || '#f5c518'));
        const eggSize = Math.max(16, Math.round(size * (isUpgradedModel(def) ? 0.68 : 0.78)));
        return `<span class="nft-avatar-tile" style="width:${size}px;height:${size}px;background:${bg};border-color:${bCol}">${renderNftSVG(def, eggSize)}</span>`;
      }
    }

    const uid = `av_${id}_${Math.floor(Math.random() * 99999)}`;

    // 6 Premium High-Detail Avatars
    if (id === 'emperor') {
      // Imperial Gold-Purple Sovereign with Golden Laurel Wreath, Sunburst Aura & Royal Toga
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_bg" cx="50%" cy="35%" r="72%">
              <stop offset="0%" stop-color="#fde047"/><stop offset="42%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#170b2e"/>
            </radialGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#d4a345"/>
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#${uid}_bg)"/>
          <!-- Sunburst rays -->
          <g stroke="#fde047" stroke-width="1.3" opacity="0.38">
            <line x1="32" y1="30" x2="32" y2="3"/><line x1="32" y1="30" x2="54" y2="9"/>
            <line x1="32" y1="30" x2="10" y2="9"/><line x1="32" y1="30" x2="60" y2="26"/><line x1="32" y1="30" x2="4" y2="26"/>
          </g>
          <!-- White marble toga & royal purple-gold sash -->
          <path d="M8 64 C9 48 19 44 32 44 C45 44 55 48 56 64 Z" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.6"/>
          <path d="M16 47 L46 64 L54 64 L24 44 Z" fill="#7c3aed"/>
          <path d="M16 47 L46 64" stroke="#f5c518" stroke-width="2.2"/>
          <circle cx="21" cy="48" r="3.4" fill="#f5c518" stroke="#78350f" stroke-width="1.2"/>
          <!-- Sculpted ivory-gold egg -->
          <path d="M32 15 C42 15 48.5 24.5 48.5 35.5 C48.5 45 41.5 50 32 50 C22.5 50 15.5 45 15.5 35.5 C15.5 24.5 22 15 32 15 Z" fill="url(#${uid}_egg)" stroke="#92400e" stroke-width="2"/>
          <ellipse cx="24" cy="24" rx="3" ry="5.5" fill="#ffffff" opacity="0.65" transform="rotate(-18 24 24)"/>
          <!-- Golden Imperial Laurel Wreath -->
          <g fill="#f5c518" stroke="#78350f" stroke-width="0.85">
            <ellipse cx="16" cy="28" rx="4.2" ry="2.1" transform="rotate(-35 16 28)"/>
            <ellipse cx="17" cy="22" rx="4.4" ry="2.1" transform="rotate(-18 17 22)"/>
            <ellipse cx="21" cy="17" rx="4.4" ry="2.1" transform="rotate(5 21 17)"/>
            <ellipse cx="27" cy="14" rx="4.2" ry="2" transform="rotate(24 27 14)"/>
            <ellipse cx="48" cy="28" rx="4.2" ry="2.1" transform="rotate(35 48 28)"/>
            <ellipse cx="47" cy="22" rx="4.4" ry="2.1" transform="rotate(18 47 22)"/>
            <ellipse cx="43" cy="17" rx="4.4" ry="2.1" transform="rotate(-5 43 17)"/>
            <ellipse cx="37" cy="14" rx="4.2" ry="2" transform="rotate(-24 37 14)"/>
          </g>
          <polygon points="32,7 34.5,12 32,16 29.5,12" fill="#38bdf8" stroke="#fef08a" stroke-width="1"/>
          <!-- Calm royal eyes & smirk -->
          <ellipse cx="25.5" cy="34" rx="2.9" ry="2.4" fill="#1e1b4b"/><ellipse cx="38.5" cy="34" rx="2.9" ry="2.4" fill="#1e1b4b"/>
          <circle cx="24.6" cy="33.1" r="1" fill="#fef08a"/><circle cx="37.6" cy="33.1" r="1" fill="#fef08a"/>
          <path d="M27.5 41.5 Q32 44.5 37 40.5" fill="none" stroke="#78350f" stroke-width="2.1" stroke-linecap="round"/>
        </svg>`;
    }
    if (id === 'samurai') {
      // Masked Shogun Samurai with Golden Crescent Kabuto, Menpo Mask, Crossed Katanas & Sakura Petals
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#18121e"/><stop offset="55%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#f43f5e"/>
            </linearGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#fff7ed"/><stop offset="55%" stop-color="#fde68a"/><stop offset="100%" stop-color="#d97706"/>
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#${uid}_bg)"/>
          <!-- Crimson sun & sakura petals -->
          <circle cx="32" cy="29" r="20" fill="#fef08a" opacity="0.18"/>
          <ellipse cx="11" cy="13" rx="3" ry="1.6" fill="#fda4af" transform="rotate(-25 11 13)"/>
          <ellipse cx="53" cy="15" rx="2.8" ry="1.5" fill="#fbcfe8" transform="rotate(30 53 15)"/>
          <ellipse cx="52" cy="40" rx="2.5" ry="1.4" fill="#fda4af" transform="rotate(-15 52 40)"/>
          <!-- Crossed katanas behind -->
          <line x1="12" y1="8" x2="52" y2="54" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="52" y1="8" x2="12" y2="54" stroke="#cbd5e1" stroke-width="2.6" stroke-linecap="round"/>
          <line x1="10" y1="6" x2="17" y2="14" stroke="#18181b" stroke-width="4.5" stroke-linecap="round"/>
          <line x1="54" y1="6" x2="47" y2="14" stroke="#18181b" stroke-width="4.5" stroke-linecap="round"/>
          <!-- Dark-crimson layered armor shoulders -->
          <path d="M9 64 C11 49 20 45 32 45 C44 45 53 49 55 64 Z" fill="#1e1b24" stroke="#ef4444" stroke-width="2"/>
          <path d="M16 52 Q32 58 48 52 M14 58 Q32 63 50 58" fill="none" stroke="#f5c518" stroke-width="1.6"/>
          <!-- Egg head -->
          <path d="M32 17 C42 17 48 25.5 48 36 C48 45 41 50 32 50 C23 50 16 45 16 36 C16 25.5 22 17 32 17 Z" fill="url(#${uid}_egg)" stroke="#18181b" stroke-width="2"/>
          <!-- Black shinobi/samurai lower face mask (Menpo) -->
          <path d="M16.5 38 Q32 41 47.5 38 C46.5 46 40 50 32 50 C24 50 17.5 46 16.5 38 Z" fill="#18181b" stroke="#ef4444" stroke-width="1.3"/>
          <path d="M26 44 L32 46.5 L38 44" fill="none" stroke="#f5c518" stroke-width="1.4" stroke-linecap="round"/>
          <!-- Sculpted Kabuto helmet + iconic golden crescent moon -->
          <path d="M12 29 C13 15 21 11 32 11 C43 11 51 15 52 29 L45 25.5 Q32 23 19 25.5 Z" fill="#18181b" stroke="#ef4444" stroke-width="1.7" stroke-linejoin="round"/>
          <path d="M20 11 C25 20 39 20 44 11 C38 15 26 15 20 11 Z" fill="#f5c518" stroke="#78350f" stroke-width="1"/>
          <!-- Fierce glowing amber eyes -->
          <path d="M21 31.5 L29 34 L22.5 35.8 Z M43 31.5 L35 34 L41.5 35.8 Z" fill="#18181b"/>
          <circle cx="25.5" cy="34" r="1.4" fill="#fde047"/><circle cx="38.5" cy="34" r="1.4" fill="#fde047"/>
        </svg>`;
    }
    if (id === 'astronaut') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_bg" cx="30%" cy="25%" r="80%">
              <stop offset="0%" stop-color="#1e1b4b"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="#020617"/>
            </radialGradient>
            <linearGradient id="${uid}_vis" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#7c2d12"/>
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#${uid}_bg)"/>
          <circle cx="11" cy="12" r="1.4" fill="#ffffff"/><circle cx="53" cy="14" r="1.6" fill="#38bdf8"/><circle cx="49" cy="40" r="1.2" fill="#fde047"/><circle cx="13" cy="38" r="1.1" fill="#c084fc"/>
          <path d="M9 64 C10 49 19 45 32 45 C45 45 54 49 55 64 Z" fill="#f1f5f9" stroke="#64748b" stroke-width="2"/>
          <rect x="24" y="51" width="16" height="9" rx="2.5" fill="#1e293b" stroke="#38bdf8" stroke-width="1.3"/>
          <circle cx="29" cy="55.5" r="2" fill="#4ade80"/><circle cx="35" cy="55.5" r="2" fill="#ef4444"/>
          <circle cx="32" cy="31" r="20" fill="#f8fafc" stroke="#38bdf8" stroke-width="2.2"/>
          <ellipse cx="32" cy="32" rx="14.5" ry="12.5" fill="url(#${uid}_vis)" stroke="#334155" stroke-width="2"/>
          <ellipse cx="26" cy="27" rx="4.5" ry="2.4" fill="#ffffff" opacity="0.65" transform="rotate(-24 26 27)"/>
          <circle cx="26.5" cy="33" r="2.1" fill="#1c0d04" opacity="0.82"/><circle cx="37.5" cy="33" r="2.1" fill="#1c0d04" opacity="0.82"/>
          <path d="M29 37.5 Q32 39.8 35 37.5" fill="none" stroke="#1c0d04" stroke-width="1.8" stroke-linecap="round" opacity="0.8"/>
          <rect x="19" y="45" width="26" height="4.5" rx="2" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.2"/>
        </svg>`;
    }
    if (id === 'pharaoh') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#0c4a6e"/><stop offset="55%" stop-color="#b45309"/><stop offset="100%" stop-color="#fde047"/>
            </linearGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="28%" r="70%">
              <stop offset="0%" stop-color="#fef9c3"/><stop offset="55%" stop-color="#facc15"/><stop offset="100%" stop-color="#b45309"/>
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#${uid}_bg)"/>
          <path d="M8 52 L16 14 Q32 6 48 14 L56 52 L44 50 L42 26 L22 26 L20 50 Z" fill="#1d4ed8" stroke="#f5c518" stroke-width="2" stroke-linejoin="round"/>
          <path d="M12 24 L52 24 M11 32 L53 32 M10 40 L54 40" stroke="#f5c518" stroke-width="3"/>
          <path d="M13 64 C14 51 22 47 32 47 C42 47 50 51 51 64 Z" fill="#f5c518" stroke="#78350f" stroke-width="2"/>
          <path d="M19 52 Q32 60 45 52" fill="none" stroke="#06b6d4" stroke-width="4" stroke-linecap="round"/>
          <path d="M32 18 C41.5 18 47 26 47 36 C47 44.5 40.5 49.5 32 49.5 C23.5 49.5 17 44.5 17 36 C17 26 22.5 18 32 18 Z" fill="url(#${uid}_egg)" stroke="#78350f" stroke-width="2"/>
          <path d="M32 17 C29 12 31 7 34 8 C36 9 35 13 32 17 Z" fill="#f5c518" stroke="#78350f" stroke-width="1.3"/>
          <circle cx="32.5" cy="10.5" r="1.2" fill="#ef4444"/>
          <path d="M21 34 Q25.5 31 29 34 Q25.5 36.5 21 34 Z M35 34 Q38.5 31 43 34 Q38.5 36.5 35 34 Z" fill="#0f172a"/>
          <circle cx="25.5" cy="34" r="1.6" fill="#38bdf8"/><circle cx="38.5" cy="34" r="1.6" fill="#38bdf8"/>
          <path d="M28 42 Q32 44.5 36 42" fill="none" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>
          <rect x="30" y="47" width="4" height="8" rx="1.5" fill="#1d4ed8" stroke="#f5c518" stroke-width="1.2"/>
        </svg>`;
    }
    if (id === 'dragonlord') {
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_bg" cx="50%" cy="35%" r="75%">
              <stop offset="0%" stop-color="#ea580c"/><stop offset="55%" stop-color="#450a0a"/><stop offset="100%" stop-color="#09090b"/>
            </radialGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#6ee7b7"/><stop offset="55%" stop-color="#059669"/><stop offset="100%" stop-color="#022c22"/>
            </radialGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#${uid}_bg)"/>
          <path d="M18 22 L7 6 L24 16 Z M46 22 L57 6 L40 16 Z" fill="#f5c518" stroke="#7c2d12" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M9 64 C11 49 20 45 32 45 C44 45 53 49 55 64 Z" fill="#18181b" stroke="#f97316" stroke-width="2"/>
          <path d="M32 16 C42.5 16 49 25 49 36 C49 45.5 41.5 50.5 32 50.5 C22.5 50.5 15 45.5 15 36 C15 25 21.5 16 32 16 Z" fill="url(#${uid}_egg)" stroke="#f5c518" stroke-width="2.2"/>
          <path d="M22 23 Q32 28 42 23 M20 44 Q32 49 44 44" fill="none" stroke="#f5c518" stroke-width="1.5" opacity="0.65"/>
          <polygon points="32,18 36,24 32,29 28,24" fill="#ef4444" stroke="#fde047" stroke-width="1.2"/>
          <path d="M21 33 L29 35.5 L22 37.5 Z M43 33 L35 35.5 L42 37.5 Z" fill="#fef08a"/>
          <circle cx="25" cy="35.3" r="1.4" fill="#dc2626"/><circle cx="39" cy="35.3" r="1.4" fill="#dc2626"/>
          <path d="M26 42.5 L29 44.5 L32 42.5 L35 44.5 L38 42.5" fill="none" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round"/>
        </svg>`;
    }
    if (id === 'cyberpunk') {
      // Neon Cyber-Android with Matte-Carbon Helmet, Glowing LED Face, Twin Neon Headphones & Halo Ring
      return `
        <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_bg" cx="50%" cy="35%" r="75%">
              <stop offset="0%" stop-color="#06b6d4"/><stop offset="48%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#05030d"/>
            </radialGradient>
            <linearGradient id="${uid}_helm" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#27272a"/><stop offset="55%" stop-color="#18181b"/><stop offset="100%" stop-color="#09090b"/>
            </linearGradient>
          </defs>
          <rect width="64" height="64" rx="14" fill="url(#${uid}_bg)"/>
          <!-- Glowing neon digital halo ring -->
          <circle cx="32" cy="32" r="25" fill="none" stroke="#ec4899" stroke-width="1.6" opacity="0.65"/>
          <circle cx="32" cy="32" r="22" fill="none" stroke="#22d3ee" stroke-width="1" stroke-dasharray="5 4" opacity="0.65"/>
          <!-- High-collar cyber jacket -->
          <path d="M8 64 L13 46 L23 49 L32 45 L41 49 L51 46 L56 64 Z" fill="#18181b" stroke="#22d3ee" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M23 49 L32 58 L41 49" fill="none" stroke="#ec4899" stroke-width="2"/>
          <!-- Neon cyber headphones -->
          <path d="M13 33 C13 14 51 14 51 33" fill="none" stroke="#ec4899" stroke-width="3.2" stroke-linecap="round"/>
          <rect x="9" y="28" width="6.5" height="13" rx="3" fill="#09090b" stroke="#22d3ee" stroke-width="1.8"/>
          <rect x="48.5" y="28" width="6.5" height="13" rx="3" fill="#09090b" stroke="#22d3ee" stroke-width="1.8"/>
          <!-- Matte-carbon egg helmet -->
          <path d="M32 16 C42 16 48 25 48 35.5 C48 45 41 50 32 50 C23 50 16 45 16 35.5 C16 25 22 16 32 16 Z" fill="url(#${uid}_helm)" stroke="#38bdf8" stroke-width="1.8"/>
          <!-- Glossy black LED display screen -->
          <rect x="19" y="25" width="26" height="19" rx="8" fill="#020617" stroke="#ec4899" stroke-width="1.4"/>
          <!-- Glowing cyan LED eyes (^ ^) & neon smile -->
          <path d="M23 33 L26 30 L29 33 M35 33 L38 30 L41 33" fill="none" stroke="#22d3ee" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M28 38.5 Q32 41.5 36 38.5" fill="none" stroke="#f472b6" stroke-width="2" stroke-linecap="round"/>
          <!-- Top forehead neon accent -->
          <line x1="28" y1="20.5" x2="36" y2="20.5" stroke="#22d3ee" stroke-width="2" stroke-linecap="round"/>
        </svg>`;
    }

    let bg = '#fff4c4', hat = '', acc = '', coat = '#3b2618', eggFill = '#ffe066', mouth = `<path d="M27 42 Q32 46 37 42" fill="none" stroke="#4a2e1b" stroke-width="2.4" stroke-linecap="round"/>`;
    if (id === 'count') {
      bg = '#fde68a'; coat = '#2b1e16'; eggFill = '#fff5cc';
      hat = `<rect x="18" y="3" width="28" height="17" rx="4" fill="#2b211b" stroke="#4a2e1b" stroke-width="2.4"/><rect x="11" y="18" width="42" height="5" rx="2.5" fill="#2b211b" stroke="#4a2e1b" stroke-width="2.2"/><rect x="19" y="14" width="26" height="4" fill="#ef4444"/>`;
      acc = `<circle cx="39" cy="34" r="6" fill="rgba(186,230,253,0.45)" stroke="#f59e0b" stroke-width="2.2"/><line x1="45" y1="36" x2="47" y2="49" stroke="#f59e0b" stroke-width="1.6"/><polygon points="25,51 32,47 39,51 32,55" fill="#ef4444" stroke="#4a2e1b" stroke-width="1.8"/>`;
    } else if (id === 'king') {
      bg = '#fef08a'; coat = '#dc2626'; eggFill = '#ffd43b';
      hat = `<polygon points="16,22 19,7 27,15 32,4 37,15 45,7 48,22" fill="#ffc312" stroke="#4a2e1b" stroke-width="2.4" stroke-linejoin="round"/><circle cx="32" cy="15" r="2.8" fill="#ef4444" stroke="#4a2e1b" stroke-width="1.2"/>`;
      acc = `<path d="M19 50 Q32 57 45 50" fill="none" stroke="#fffdf6" stroke-width="4.5" stroke-linecap="round"/><circle cx="32" cy="53" r="3" fill="#ffc312" stroke="#4a2e1b" stroke-width="1.4"/>`;
      mouth = `<ellipse cx="32" cy="42.5" rx="4" ry="2.6" fill="#fff" stroke="#4a2e1b" stroke-width="2"/>`;
    } else if (id === 'lady') {
      bg = '#fce7f3'; coat = '#db2777'; eggFill = '#fff7ed';
      hat = `<ellipse cx="32" cy="20" rx="22" ry="6" fill="#f472b6" stroke="#4a2e1b" stroke-width="2.3"/><path d="M21 20 Q32 7 43 20" fill="#ec4899" stroke="#4a2e1b" stroke-width="2.2"/><path d="M41 15 Q53 5 49 20" fill="none" stroke="#ffe066" stroke-width="3.5" stroke-linecap="round"/>`;
      acc = `<circle cx="24" cy="49" r="2.4" fill="#fff" stroke="#4a2e1b" stroke-width="1.3"/><circle cx="29.5" cy="51" r="2.4" fill="#fff" stroke="#4a2e1b" stroke-width="1.3"/><circle cx="34.5" cy="51" r="2.4" fill="#fff" stroke="#4a2e1b" stroke-width="1.3"/><circle cx="40" cy="49" r="2.4" fill="#fff" stroke="#4a2e1b" stroke-width="1.3"/>`;
    } else if (id === 'detective') {
      bg = '#e7e5e4'; coat = '#785532'; eggFill = '#fef3c7';
      hat = `<path d="M14 22 Q32 6 50 22 Z" fill="#a16207" stroke="#4a2e1b" stroke-width="2.3"/><ellipse cx="32" cy="22" rx="21" ry="4" fill="#713f12" stroke="#4a2e1b" stroke-width="2"/>`;
      acc = `<path d="M36 42 L48 45 Q52 46 50 40" fill="none" stroke="#4a2e1b" stroke-width="3" stroke-linecap="round"/><circle cx="51" cy="36" r="2.5" fill="#fff" opacity="0.85"/>`;
    } else if (id === 'mafia') {
      bg = '#e2e8f0'; coat = '#27272a'; eggFill = '#fde68a';
      hat = `<path d="M17 20 L22 9 Q32 13 42 9 L47 20 Z" fill="#3f3f46" stroke="#4a2e1b" stroke-width="2.3"/><ellipse cx="32" cy="20" rx="22" ry="4.2" fill="#18181b" stroke="#4a2e1b" stroke-width="2"/>`;
      acc = `<rect x="19" y="29" width="11" height="8" rx="3" fill="#18181b" stroke="#4a2e1b" stroke-width="2"/><rect x="34" y="29" width="11" height="8" rx="3" fill="#18181b" stroke="#4a2e1b" stroke-width="2"/><line x1="30" y1="33" x2="34" y2="33" stroke="#4a2e1b" stroke-width="2.4"/><line x1="22" y1="32" x2="26" y2="32" stroke="#fff" stroke-width="1.5" opacity="0.6"/>`;
      mouth = `<path d="M27 43 L37 41.5" fill="none" stroke="#4a2e1b" stroke-width="2.4" stroke-linecap="round"/>`;
    } else if (id === 'admiral') {
      bg = '#dbeafe'; coat = '#1d4ed8'; eggFill = '#fef3c7';
      hat = `<path d="M15 17 Q32 6 49 17 L45 23 L19 23 Z" fill="#ffffff" stroke="#4a2e1b" stroke-width="2.3"/><rect x="18" y="20" width="28" height="4" fill="#1e3a8a" stroke="#4a2e1b" stroke-width="1.6"/><circle cx="32" cy="14" r="2.8" fill="#ffc312" stroke="#4a2e1b" stroke-width="1.2"/>`;
      acc = `<rect x="12" y="48" width="10" height="5" rx="2" fill="#ffc312" stroke="#4a2e1b" stroke-width="1.8"/><rect x="42" y="48" width="10" height="5" rx="2" fill="#ffc312" stroke="#4a2e1b" stroke-width="1.8"/>`;
    } else if (id === 'wizard') {
      bg = '#ede9fe'; coat = '#6d28d9'; eggFill = '#fff7d6';
      hat = `<polygon points="13,23 32,2 51,23" fill="#7c3aed" stroke="#4a2e1b" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="32" cy="23" rx="22" ry="4" fill="#5b21b6" stroke="#4a2e1b" stroke-width="2"/><circle cx="32" cy="14" r="2.2" fill="#fde047"/>`;
      acc = `<path d="M21 41 Q32 57 43 41 Z" fill="#ffffff" stroke="#4a2e1b" stroke-width="2" stroke-linejoin="round"/>`;
    } else {
      bg = '#cffafe'; coat = '#0f172a'; eggFill = '#ffd43b';
      hat = `<path d="M18 22 Q32 10 46 22" fill="none" stroke="#06b6d4" stroke-width="4" stroke-linecap="round"/>`;
      acc = `<rect x="17" y="29" width="30" height="9" rx="4.5" fill="#0ea5e9" stroke="#4a2e1b" stroke-width="2.2"/><line x1="22" y1="33.5" x2="42" y2="33.5" stroke="#e0faff" stroke-width="2.6" stroke-linecap="round"/>`;
    }

    return `
      <svg viewBox="0 0 64 64" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="64" height="64" rx="14" fill="${bg}"/>
        <!-- Cartoon Shoulders -->
        <path d="M11 63 C11 49 20 45 32 45 C44 45 53 49 53 63 Z" fill="${coat}" stroke="#4a2e1b" stroke-width="2.6"/>
        <!-- Cartoon Egg Head -->
        <path d="M32 16 C42 16 48 25 48 36 C48 45 41 50 32 50 C23 50 16 45 16 36 C16 25 22 16 32 16 Z"
              fill="${eggFill}" stroke="#4a2e1b" stroke-width="2.6"/>
        <!-- Rosy Cartoon Cheeks -->
        <ellipse cx="22.5" cy="39" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.55"/>
        <ellipse cx="41.5" cy="39" rx="3.2" ry="1.8" fill="#fb7185" opacity="0.55"/>
        <!-- Big Expressive Cartoon Eyes -->
        <circle cx="25.5" cy="34" r="3.4" fill="#4a2e1b"/>
        <circle cx="38.5" cy="34" r="3.4" fill="#4a2e1b"/>
        <circle cx="24.5" cy="32.8" r="1.2" fill="#ffffff"/>
        <circle cx="37.5" cy="32.8" r="1.2" fill="#ffffff"/>
        ${mouth}
        ${hat}
        ${acc}
      </svg>
    `;
  }

  // ==================== 18 COLLECTIBLE PATTERNED NFT EGGS ====================
  const RARITY_LABELS = {
    limited: '❄️ Лимитное НГ',
    custom: '✨ Эксклюзив',
    common: 'Обычное',
    rare: 'Редкое',
    epic: 'Эпическое',
    legendary: 'Легендарное',
    mythic: 'Мифическое',
    immortal: 'Бессмертное',
    divine: 'Божественное',
    secret: 'Абсолют'
  };

  function getRarityLabel(nft) {
    if (!nft) return 'NFT';
    if (isUpgradedModel(nft) && nft.chancePct) return nft.chancePct;
    return nft.rarityLabel || RARITY_LABELS[nft.rarity] || nft.rarity;
  }

  const NFT_CATALOG = [
    // 3 Exclusive Limited New Year NFT Eggs (Always shown FIRST in Shop!)
    { id: 'ny_blizzard',      name: 'Новогодний мандарин',   rarity: 'limited',   price: 50000,    maxSupply: 100, c1: '#fb923c', c2: '#9a3412', pat: 'ny_blizzard',   patCol: '#fed7aa' },
    { id: 'ny_frozen_gem',    name: 'Замёрзший самоцвет',    rarity: 'limited',   price: 100000,   maxSupply: 50,  c1: '#bae6fd', c2: '#0284c7', pat: 'ny_frozen_gem', patCol: '#f0abfc' },
    { id: 'ny_gudetama',      name: 'Новогодний Гудетама',   rarity: 'limited',   price: 1000000,  maxSupply: 10,  c1: '#fde047', c2: '#dc2626', pat: 'ny_gudetama',   patCol: '#ffffff' },
    // 5 Exclusive Crafted New Year Mandarin NFTs (Obtainable ONLY via Craft Altar!)
    {
      id: 'craft_vampire', name: 'Вампирский Рубин', rarity: 'mythic', rarityLabel: '🦇 Крафт • 4%',
      price: 500000, crafted: true, craftBase: 'ny_blizzard', dropPct: 4,
      c1: '#ef4444', c2: '#09090b', pat: 'craft_vampire', patCol: '#fca5a5',
      cardBg: '#09090b', cardBg2: '#000000', borderColor: '#ef4444', craftGlow: 'rgba(239, 68, 68, 0.82)'
    },
    {
      id: 'craft_angel', name: 'Ангел-Хранитель', rarity: 'legendary', rarityLabel: '👼 Крафт • 10%',
      price: 250000, crafted: true, craftBase: 'ny_blizzard', dropPct: 10,
      c1: '#fde047', c2: '#e2e8f0', pat: 'craft_angel', patCol: '#eab308',
      cardBg: '#ffffff', cardBg2: '#e2e8f0', borderColor: '#fde047', craftGlow: 'rgba(253, 224, 71, 0.72)'
    },
    {
      id: 'craft_cat', name: 'Котик-Мандарин', rarity: 'epic', rarityLabel: '🐱 Крафт • 18%',
      price: 140000, crafted: true, craftBase: 'ny_blizzard', dropPct: 18,
      c1: '#fb923c', c2: '#9a3412', pat: 'craft_cat', patCol: '#fde047',
      cardBg: '#ea580c', cardBg2: '#7c2d12', borderColor: '#fed7aa', craftGlow: 'rgba(251, 146, 60, 0.8)'
    },
    {
      id: 'craft_synthwave', name: 'Синтвейв-Закат', rarity: 'rare', rarityLabel: '🌆 Крафт • 28%',
      price: 95000, crafted: true, craftBase: 'ny_blizzard', dropPct: 28,
      c1: '#ec4899', c2: '#1e1b4b', pat: 'craft_synthwave', patCol: '#22d3ee',
      cardBg: '#581c87', cardBg2: '#1e1b4b', borderColor: '#ec4899', craftGlow: 'rgba(236, 72, 153, 0.78)'
    },
    {
      id: 'craft_champagne', name: 'Шампанское «Брют»', rarity: 'limited', rarityLabel: '🥂 Крафт • 40%',
      price: 70000, crafted: true, craftBase: 'ny_blizzard', dropPct: 40,
      c1: '#fde047', c2: '#854d0e', pat: 'craft_champagne', patCol: '#fefce8',
      cardBg: '#ca8a04', cardBg2: '#713f12', borderColor: '#fef08a', craftGlow: 'rgba(253, 224, 71, 0.78)'
    },
    // 5 Exclusive Crafted Frozen Gem NFTs (Obtainable ONLY via Frozen Gem Craft Altar!)
    {
      id: 'craft_gem_blackhole', name: 'Сердце Бездны', rarity: 'mythic', rarityLabel: '🖤 Крафт • 4%',
      price: 1100000, crafted: true, craftBase: 'ny_frozen_gem', dropPct: 4,
      c1: '#ef4444', c2: '#09090b', pat: 'craft_gem_blackhole', patCol: '#fca5a5',
      cardBg: '#09090b', cardBg2: '#000000', borderColor: '#ef4444', craftGlow: 'rgba(239, 68, 68, 0.88)'
    },
    {
      id: 'craft_gem_eye', name: 'Всевидящее Око', rarity: 'legendary', rarityLabel: '👁️ Крафт • 10%',
      price: 550000, crafted: true, craftBase: 'ny_frozen_gem', dropPct: 10,
      c1: '#34d399', c2: '#022c22', pat: 'craft_gem_eye', patCol: '#fde047',
      cardBg: '#064e3b', cardBg2: '#022c22', borderColor: '#34d399', craftGlow: 'rgba(52, 211, 153, 0.82)'
    },
    {
      id: 'craft_gem_banana', name: 'Банан в Льдине', rarity: 'epic', rarityLabel: '🍌 Крафт • 18%',
      price: 300000, crafted: true, craftBase: 'ny_frozen_gem', dropPct: 18,
      c1: '#fde047', c2: '#0284c7', pat: 'craft_gem_banana', patCol: '#fef9c3',
      cardBg: '#0e7490', cardBg2: '#082f49', borderColor: '#fde047', craftGlow: 'rgba(253, 224, 71, 0.8)'
    },
    {
      id: 'craft_gem_d20', name: 'Кристальный D20', rarity: 'rare', rarityLabel: '🎲 Крафт • 28%',
      price: 200000, crafted: true, craftBase: 'ny_frozen_gem', dropPct: 28,
      c1: '#c084fc', c2: '#3b0764', pat: 'craft_gem_d20', patCol: '#fde047',
      cardBg: '#4c1d95', cardBg2: '#1e1b4b', borderColor: '#c084fc', craftGlow: 'rgba(192, 132, 252, 0.8)'
    },
    {
      id: 'craft_gem_rose', name: 'Замёрзшая Роза', rarity: 'limited', rarityLabel: '🌹 Крафт • 40%',
      price: 140000, crafted: true, craftBase: 'ny_frozen_gem', dropPct: 40,
      c1: '#fda4af', c2: '#1e3a8a', pat: 'craft_gem_rose', patCol: '#ffe4e6',
      cardBg: '#1e3a8a', cardBg2: '#0f172a', borderColor: '#fda4af', craftGlow: 'rgba(251, 113, 133, 0.75)'
    },
    // 5 Exclusive Crafted New Year Gudetama NFTs (Obtainable ONLY via Gudetama Craft Altar!)
    {
      id: 'craft_gude_darklord', name: 'Тёмный Лорд Гудетама', rarity: 'mythic', rarityLabel: '🖤 Крафт • 4%',
      price: 10000000, crafted: true, craftBase: 'ny_gudetama', dropPct: 4,
      c1: '#ef4444', c2: '#09090b', pat: 'craft_gude_darklord', patCol: '#fca5a5',
      cardBg: '#09090b', cardBg2: '#000000', borderColor: '#ef4444', craftGlow: 'rgba(239, 68, 68, 0.88)'
    },
    {
      id: 'craft_gude_angel', name: 'Ангел-Гудетама', rarity: 'legendary', rarityLabel: '👼 Крафт • 10%',
      price: 5000000, crafted: true, craftBase: 'ny_gudetama', dropPct: 10,
      c1: '#fde047', c2: '#e2e8f0', pat: 'craft_gude_angel', patCol: '#f59e0b',
      cardBg: '#ffffff', cardBg2: '#e2e8f0', borderColor: '#fde047', craftGlow: 'rgba(253, 224, 71, 0.8)'
    },
    {
      id: 'craft_gude_cyber', name: 'Кибер-Гудетама 2077', rarity: 'epic', rarityLabel: '🤖 Крафт • 18%',
      price: 3000000, crafted: true, craftBase: 'ny_gudetama', dropPct: 18,
      c1: '#22d3ee', c2: '#1e1b4b', pat: 'craft_gude_cyber', patCol: '#ec4899',
      cardBg: '#312e81', cardBg2: '#09090b', borderColor: '#ec4899', craftGlow: 'rgba(236, 72, 153, 0.82)'
    },
    {
      id: 'craft_gude_snowboard', name: 'Гудетама-Сноубордист', rarity: 'rare', rarityLabel: '🎿 Крафт • 28%',
      price: 2000000, crafted: true, craftBase: 'ny_gudetama', dropPct: 28,
      c1: '#38bdf8', c2: '#1e3a8a', pat: 'craft_gude_snowboard', patCol: '#bae6fd',
      cardBg: '#1d4ed8', cardBg2: '#0f172a', borderColor: '#38bdf8', craftGlow: 'rgba(56, 189, 248, 0.78)'
    },
    {
      id: 'craft_gude_cocoa', name: 'Гудетама в Какао', rarity: 'limited', rarityLabel: '☕ Крафт • 40%',
      price: 1400000, crafted: true, craftBase: 'ny_gudetama', dropPct: 40,
      c1: '#fed7aa', c2: '#451a03', pat: 'craft_gude_cocoa', patCol: '#fef3c7',
      cardBg: '#78350f', cardBg2: '#451a03', borderColor: '#fed7aa', craftGlow: 'rgba(251, 146, 60, 0.78)'
    },
    // Existing 12 (exact same IDs, rarities & prices — upgraded skins + price-scaled serialCap!)
    { id: 'bronze_stripe',    name: 'Бронзовая полоска',     rarity: 'common',    price: 550,      serialCap: 10000, c1: '#e0a96d', c2: '#5c3415', pat: 'stripe',      patCol: '#fef3c7' },
    { id: 'marble_cream',     name: 'Мраморный крем',        rarity: 'common',    price: 750,      serialCap: 8000,  c1: '#faf5ef', c2: '#9c9284', pat: 'wave',        patCol: '#d4a345' },
    { id: 'emerald_speckle',  name: 'Изумрудный крап',       rarity: 'common',    price: 950,      serialCap: 6000,  c1: '#34d399', c2: '#064e3b', pat: 'dots',        patCol: '#a7f3d0' },
    { id: 'sapphire_ornate',  name: 'Сапфировый узор',       rarity: 'rare',      price: 2600,     serialCap: 4000,  c1: '#38bdf8', c2: '#172554', pat: 'diamond',     patCol: '#e0f2fe' },
    { id: 'ruby_grid',        name: 'Рубиновая сетка',       rarity: 'rare',      price: 3800,     serialCap: 3000,  c1: '#fb7185', c2: '#881337', pat: 'chevron',     patCol: '#fde68a' },
    { id: 'amber_wave',       name: 'Янтарная волна',        rarity: 'rare',      price: 4800,     serialCap: 2500,  c1: '#fcd34d', c2: '#92400e', pat: 'wave',        patCol: '#fffbeb' },
    { id: 'amethyst_glass',   name: 'Аметистовый витраж',    rarity: 'epic',      price: 12500,    serialCap: 1500,  c1: '#d8b4fe', c2: '#4c1d95', pat: 'diamond',     patCol: '#f5d0fe' },
    { id: 'obsidian_gold',    name: 'Обсидиан и золото',     rarity: 'epic',      price: 18500,    serialCap: 1200,  c1: '#52525b', c2: '#09090b', pat: 'filigree',    patCol: '#f5c518' },
    { id: 'lunar_pearl',      name: 'Лунный перламутр',      rarity: 'epic',      price: 24000,    serialCap: 1000,  c1: '#f1f5f9', c2: '#334155', pat: 'galaxy',      patCol: '#fde047' },
    { id: 'faberge_royal',    name: 'Императорский Фаберже', rarity: 'legendary', price: 68000,    serialCap: 500,   c1: '#ef4444', c2: '#450a0a', pat: 'filigree',    patCol: '#fef08a' },
    { id: 'solar_eclipse',    name: 'Солнечное затмение',    rarity: 'legendary', price: 115000,   serialCap: 350,   c1: '#fb923c', c2: '#18181b', pat: 'ring',        patCol: '#fef08a' },
    { id: 'jelta_crown',      name: 'Корона JELTA',          rarity: 'mythic',    price: 340000,   serialCap: 200,   c1: '#fef08a', c2: '#854d0e', pat: 'crown',       patCol: '#ffffff' },
    // 6 New Ultra-Luxury High-Tier NFT Eggs (~500k, ~1M, ~2M, ~5M, ~10M, ~100M)
    { id: 'phoenix_heart',    name: 'Сердце Феникса',        rarity: 'immortal',  price: 540000,   serialCap: 150,   c1: '#fb923c', c2: '#7c2d12', pat: 'phoenix',     patCol: '#fef08a' },
    { id: 'nebula_prism',     name: 'Призма Туманности',     rarity: 'immortal',  price: 1150000,  serialCap: 100,   c1: '#67e8f9', c2: '#3b0764', pat: 'nebula',      patCol: '#f0abfc' },
    { id: 'dragon_sovereign', name: 'Яйцо Дракона',          rarity: 'immortal',  price: 2350000,  serialCap: 50,    c1: '#10b981', c2: '#052e16', pat: 'dragon',      patCol: '#f5c518' },
    { id: 'void_singularity', name: 'Сингулярность',         rarity: 'immortal',  price: 5400000,  serialCap: 25,    c1: '#6366f1', c2: '#030712', pat: 'singularity', patCol: '#fde047' },
    { id: 'chronos_relic',    name: 'Абсолют JELTA',         rarity: 'divine',    price: 11800000, serialCap: 10,    c1: '#fef08a', c2: '#4c1d95', pat: 'omniverse',   patCol: '#ffffff' },
    { id: 'jelta_omniverse',  name: 'just an egg',           rarity: 'secret',    price: 99700000, serialCap: 3,     c1: '#ffffff', c2: '#ded8cc', pat: 'plain_white', patCol: '#ffffff' }
  ];

  const BRONZE_UPGRADE_ENABLED = true;

  const upgradeSystems = new Map([
    ['bronze_stripe', window.CasinoBronzeUpgrades],
    ['amethyst_glass', window.CasinoAmethystUpgrades],
    ['obsidian_gold', window.CasinoObsidianUpgrades]
  ].filter(([, system]) => system?.CATALOG_ENTRIES));
  for (const [upgradeBase, system] of upgradeSystems) {
    for (const model of system.CATALOG_ENTRIES) {
      NFT_CATALOG.push({ ...model, upgradeBase });
    }
  }
  function getUpgradeSystem(baseId) {
    return upgradeSystems.get(baseId);
  }
  function isUpgradedModel(def) {
    return Boolean(def?.upgradeBase || def?.upgradedBronze);
  }
  function upgradeTitle(baseId) {
    return ({ bronze_stripe: 'Улучшение Бронзы', amethyst_glass: 'Улучшение Аметиста',
      obsidian_gold: 'Улучшение Обсидиана' })[baseId] || 'Улучшение NFT';
  }

  const nftById = new Map(NFT_CATALOG.map(def => [def.id, def]));
  function getNftDef(id) { return nftById.get(id); }

  // Keep the first few previews immediate, then draw only near the scroll viewport.
  function watchPreviews(list, entries, size) {
    const pending = new Map();
    const draw = slot => {
      const def = pending.get(slot);
      if (!def) return;
      slot.innerHTML = window.CasinoNFTs.renderNftSVG(def, size);
      pending.delete(slot);
    };
    const observer = typeof IntersectionObserver === 'function' && entries.size > 16
      ? new IntersectionObserver(changes => {
          for (const change of changes) {
            if (!change.isIntersecting) continue;
            observer.unobserve(change.target);
            draw(change.target);
          }
        }, {rootMargin:'240px 0px'}) : null;
    previewObservers.get(list)?.disconnect();
    if (observer) previewObservers.set(list, observer);
    else previewObservers.delete(list);
    let i = 0;
    for (const {slot, def} of entries.values()) {
      if (slot.firstChild) continue;
      const px = getUpgradeSystem(def.upgradeBase) ? Math.round(size * 1.44) : size;
      slot.style.width = slot.style.height = px + 'px';
      pending.set(slot, def);
      if (observer && i++ >= 6) observer.observe(slot);
      else draw(slot);
    }
  }
  const previewObservers = new WeakMap();

  // Reuse inventory artwork across tab changes, selection and phase updates.
  const pickerRows = new WeakMap();
  function renderStakePicker(list, items, selected, isLocked, disabled, onPick, emptyText) {
    const prev = pickerRows.get(list) || new Map();
    const next = new Map(), nodes = [];
    for (const item of items) {
      const def = getNftDef(item.id);
      if (!def) continue;
      const uid = item.uid;
      const locked = Boolean(isLocked(def));
      let entry = prev.get(uid);
      if (!entry || entry.def !== def || entry.serial !== item.serial || entry.price !== def.price || entry.locked !== locked) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'nft-pick-item' + (locked ? ' nft-locked' : '');
        btn.innerHTML = '<div class="nft-exp-art"></div><span></span><small></small>';
        btn.querySelector('span').textContent = def.name;
        btn.querySelector('small').textContent = locked ? '❄️ Лимитку нельзя'
          : '#' + (item.serial || '—') + ' • ' + CasinoApp.formatNum(def.price);
        btn.addEventListener('click', () => onPick(uid, locked));
        entry = {btn, slot:btn.firstElementChild, def, serial:item.serial, price:def.price, locked};
      }
      entry.btn.classList.toggle('active', !locked && selected.has(uid));
      if (entry.btn.disabled !== disabled) entry.btn.disabled = disabled;
      next.set(uid,entry);
      nodes.push(entry.btn);
    }
    pickerRows.set(list,next);
    if (!nodes.length) {
      if (prev.size) watchPreviews(list, next, 34);
      if (list.textContent !== emptyText) list.innerHTML = '<div class="subtle-hint" style="grid-column:1/-1;margin:4px 0">' + emptyText + '</div>';
    } else if (list.children.length !== nodes.length || nodes.some((node,i) => list.children[i] !== node)) {
      list.replaceChildren(...nodes);
      watchPreviews(list, next, 34);
    }
  }

  function renderNftSVG(nft, size = 76) {
    const system = getUpgradeSystem(nft?.upgradeBase || (nft?.upgradedBronze ? 'bronze_stripe' : null));
    if (system) return system.renderSvg(nft, Math.round(size * 1.44));
    const uid = `ng_${nft.id}_${Math.floor(Math.random() * 99999)}`;
    if (nft.pat === 'ny_blizzard') {
      // Juicy Frosted New Year Tangerine Egg ("Новогодний мандарин")
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}" cx="34%" cy="26%" r="74%">
              <stop offset="0%" stop-color="#fde047"/>
              <stop offset="35%" stop-color="#fb923c"/>
              <stop offset="78%" stop-color="#ea580c"/>
              <stop offset="100%" stop-color="#9a3412"/>
            </radialGradient>
            <linearGradient id="${uid}_leaf" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#4ade80"/>
              <stop offset="100%" stop-color="#15803d"/>
            </linearGradient>
          </defs>
          <!-- Warm citrus festive aura -->
          <ellipse cx="32" cy="44" rx="28" ry="31" fill="rgba(251,146,60,0.22)"/>
          <!-- Green leaves & stem on top -->
          <path d="M32 13 C22 5 13 9 17 15 C22 18 28 16 32 14 Z" fill="#16a34a" stroke="#86efac" stroke-width="1.1"/>
          <path d="M32 13 C43 3 52 8 47 16 C42 18 36 16 32 14 Z" fill="url(#${uid}_leaf)" stroke="#86efac" stroke-width="1.1"/>
          <path d="M32 14 L32 8" stroke="#78350f" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Juicy tangerine egg body -->
          <path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"
                fill="url(#${uid})" stroke="#fed7aa" stroke-width="2.2"/>
          <!-- Subtle citrus peel dimples -->
          <g fill="#9a3412" opacity="0.34">
            <circle cx="20" cy="40" r="1.2"/><circle cx="28" cy="52" r="1.2"/><circle cx="42" cy="44" r="1.3"/>
            <circle cx="38" cy="61" r="1.2"/><circle cx="23" cy="59" r="1.2"/><circle cx="47" cy="55" r="1.2"/>
            <circle cx="33" cy="34" r="1.1"/><circle cx="45" cy="33" r="1.1"/>
          </g>
          <!-- Glossy shine -->
          <ellipse cx="22" cy="28" rx="5.5" ry="11" fill="#ffffff" opacity="0.52" transform="rotate(-18 22 28)"/>
          <!-- Frosty ice-star sparkles -->
          <path d="M43 26 L44.3 29.5 L47.8 30.8 L44.3 32.1 L43 35.6 L41.7 32.1 L38.2 30.8 L41.7 29.5 Z" fill="#ffffff"/>
          <path d="M19 48 L20 50.8 L22.8 51.8 L20 52.8 L19 55.6 L18 52.8 L15.2 51.8 L18 50.8 Z" fill="#e0f2fe"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_vampire') {
      // 4% Mythic — Vampire Ruby Mandarin on Pitch-Black Background with Crimson Aura, Bats, Cape Collar, Glowing Eyes & Fangs
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_bg" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stop-color="#dc2626" stop-opacity="0.58"/>
              <stop offset="55%" stop-color="#450a0a" stop-opacity="0.32"/>
              <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="28%" r="74%">
              <stop offset="0%" stop-color="#520b16"/>
              <stop offset="48%" stop-color="#18181b"/>
              <stop offset="100%" stop-color="#050507"/>
            </radialGradient>
            <filter id="${uid}_glow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="2.2" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <clipPath id="${uid}_c"><path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"/></clipPath>
          </defs>
          <!-- Pitch-black framed aura with blood-moon crimson glow -->
          <rect x="1" y="1" width="62" height="76" rx="14" fill="#050507" stroke="rgba(239,68,68,0.42)" stroke-width="1.2"/>
          <circle cx="32" cy="40" r="29" fill="url(#${uid}_bg)"/>
          <!-- Tiny crimson bat silhouettes -->
          <path d="M7 14 Q10 10 13 13 Q16 10 19 14 Q15 15 13 17 Q11 15 7 14 Z" fill="#ef4444" opacity="0.88"/>
          <path d="M46 11 Q49 8 51 10.5 Q53 8 56 11 Q53 12 51 13.5 Q49 12 46 11 Z" fill="#fca5a5" opacity="0.8"/>
          <!-- Gothic high vampire cape collar with crimson lining -->
          <path d="M8 42 L2 21 L22 30 Z M56 42 L62 21 L42 30 Z" fill="#09090b" stroke="#dc2626" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M9 38 L5 25 L19 31 Z M55 38 L59 25 L45 31 Z" fill="#991b1b"/>
          <!-- Dark obsidian-ruby leaves -->
          <path d="M32 13 C23 6 15 10 19 15 C23 18 28 16 32 14 Z" fill="#7f1d1d" stroke="#ef4444" stroke-width="1"/>
          <path d="M32 13 C41 5 49 10 45 15 C41 18 36 16 32 14 Z" fill="#b91c1c" stroke="#fca5a5" stroke-width="1"/>
          <!-- Egg body -->
          <path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"
                fill="url(#${uid}_egg)" stroke="#ef4444" stroke-width="2.1"/>
          <!-- Inner crimson rim shadow & gold-ruby medallion -->
          <g clip-path="url(#${uid}_c)">
            <ellipse cx="32" cy="70" rx="22" ry="12" fill="#dc2626" opacity="0.28"/>
            <path d="M18 62 L32 69 L46 62" fill="none" stroke="#f5c518" stroke-width="1.5" opacity="0.85"/>
            <polygon points="32,59 35.5,64 32,69 28.5,64" fill="#ef4444" stroke="#fde047" stroke-width="1"/>
          </g>
          <!-- Glowing crimson vampire eyes -->
          <g filter="url(#${uid}_glow)">
            <path d="M18 34 L28 38 L20 40.5 Z" fill="#ef4444"/>
            <path d="M46 34 L36 38 L44 40.5 Z" fill="#ef4444"/>
            <circle cx="23.5" cy="37.6" r="1.5" fill="#fef08a"/>
            <circle cx="40.5" cy="37.6" r="1.5" fill="#fef08a"/>
          </g>
          <!-- Wicked smirk + razor-sharp fangs -->
          <path d="M21 48.5 Q32 53 43 48.5" stroke="#fca5a5" stroke-width="1.6" fill="none" stroke-linecap="round"/>
          <polygon points="23.5,49.5 26.2,56.5 28.8,50.5" fill="#ffffff"/>
          <polygon points="40.5,49.5 37.8,56.5 35.2,50.5" fill="#ffffff"/>
          <!-- Crimson sparks -->
          <path d="M13 62 L14.2 65 L17 66 L14.2 67 L13 70 L11.8 67 L9 66 L11.8 65 Z" fill="#ef4444"/>
          <path d="M52 24 L53 26.5 L55.5 27.5 L53 28.5 L52 31 L51 28.5 L48.5 27.5 L51 26.5 Z" fill="#fca5a5"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_angel') {
      // 10% Legendary — Guardian Angel Mandarin with Heavenly Sunburst, Layered Wings, Double Golden Halo & Star
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_sky" cx="50%" cy="38%" r="60%">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/>
              <stop offset="48%" stop-color="#38bdf8" stop-opacity="0.34"/>
              <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="26%" r="74%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="48%" stop-color="#fef3c7"/>
              <stop offset="85%" stop-color="#fde047"/>
              <stop offset="100%" stop-color="#d97706"/>
            </radialGradient>
            <filter id="${uid}_glow" x="-35%" y="-35%" width="170%" height="170%">
              <feGaussianBlur stdDeviation="1.8" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          <!-- Heavenly golden-sky sunburst rays -->
          <circle cx="32" cy="40" r="30" fill="url(#${uid}_sky)"/>
          <g stroke="#fef08a" stroke-width="1.4" opacity="0.52" stroke-linecap="round">
            <line x1="32" y1="36" x2="32" y2="2"/><line x1="32" y1="36" x2="58" y2="10"/>
            <line x1="32" y1="36" x2="6" y2="10"/><line x1="32" y1="36" x2="62" y2="34"/>
            <line x1="32" y1="36" x2="2" y2="34"/><line x1="32" y1="36" x2="56" y2="62"/>
            <line x1="32" y1="36" x2="8" y2="62"/>
          </g>
          <!-- Lush layered angel wings -->
          <path d="M14 36 C1 22 0 38 6 48 C2 54 7 60 16 55 Z" fill="#ffffff" stroke="#fde047" stroke-width="1.3"/>
          <path d="M13 42 C5 34 4 44 9 50 C8 54 11 56 16 53 Z" fill="#e0f2fe" opacity="0.8"/>
          <path d="M50 36 C63 22 64 38 58 48 C62 54 57 60 48 55 Z" fill="#ffffff" stroke="#fde047" stroke-width="1.3"/>
          <path d="M51 42 C59 34 60 44 55 50 C56 54 53 56 48 53 Z" fill="#e0f2fe" opacity="0.8"/>
          <!-- Double glowing golden halo -->
          <g filter="url(#${uid}_glow)">
            <ellipse cx="32" cy="8" rx="14.5" ry="3.6" fill="none" stroke="#fde047" stroke-width="2.6"/>
            <ellipse cx="32" cy="8" rx="14.5" ry="3.6" fill="none" stroke="#ffffff" stroke-width="1" opacity="0.85"/>
          </g>
          <!-- Pearl-gold celestial egg -->
          <path d="M32 14 C47 14 55 31 55 48 C55 62.5 45.5 72 32 72 C18.5 72 9 62.5 9 48 C9 31 17 14 32 14 Z"
                fill="url(#${uid}_egg)" stroke="#fef08a" stroke-width="2.2"/>
          <ellipse cx="23" cy="29" rx="4.8" ry="10" fill="#ffffff" opacity="0.68" transform="rotate(-18 23 29)"/>
          <!-- Radiant 8-point celestial star -->
          <g filter="url(#${uid}_glow)">
            <path d="M32 28 L35 39 L46 42 L35 45 L32 56 L29 45 L18 42 L29 39 Z" fill="#ffffff" stroke="#f59e0b" stroke-width="0.8"/>
            <circle cx="32" cy="42" r="3.2" fill="#fde047"/>
          </g>
          <!-- Twinkling sky stars -->
          <path d="M12 18 L13.2 21 L16 22 L13.2 23 L12 26 L10.8 23 L8 22 L10.8 21 Z" fill="#ffffff"/>
          <path d="M53 16 L54 18.8 L56.8 19.8 L54 20.8 L53 23.6 L52 20.8 L49.2 19.8 L52 18.8 Z" fill="#fef08a"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_cat') {
      // 18% Epic — Kawaii Cat Mandarin with Sakura Aura, Fluffy Ears, Sparkly Anime Eyes, Collar Bell & Hearts
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_aura" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stop-color="#f472b6" stop-opacity="0.58"/>
              <stop offset="55%" stop-color="#fb923c" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#500724" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${uid}_egg" cx="35%" cy="28%" r="74%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="36%" stop-color="#fb923c"/>
              <stop offset="80%" stop-color="#ea580c"/>
              <stop offset="100%" stop-color="#9a3412"/>
            </radialGradient>
            <clipPath id="${uid}_c"><path d="M32 14 C48 14 57 31 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 31 16 14 32 14 Z"/></clipPath>
          </defs>
          <!-- Dreamy pink-peach kawaii aura -->
          <circle cx="32" cy="43" r="30" fill="url(#${uid}_aura)"/>
          <!-- Fluffy tangerine cat ears -->
          <path d="M12 28 L13 8 L27 18 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M15.5 23 L16 13 L23.5 19 Z" fill="#fda4af"/>
          <path d="M52 28 L51 8 L37 18 Z" fill="#fb923c" stroke="#fed7aa" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M48.5 23 L48 13 L40.5 19 Z" fill="#fda4af"/>
          <!-- Tiny festive tangerine leaf between ears -->
          <path d="M32 15 C28 9 34 6 37 11 C36 14 34 15 32 15 Z" fill="#4ade80" stroke="#16a34a" stroke-width="1"/>
          <!-- Egg body -->
          <path d="M32 14 C48 14 57 31 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 31 16 14 32 14 Z"
                fill="url(#${uid}_egg)" stroke="#fbcfe8" stroke-width="2.1"/>
          <!-- Forehead tabby stripes + red collar with golden bell -->
          <g clip-path="url(#${uid}_c)">
            <path d="M27 15 L29 22 M32 14 L32 23 M37 15 L35 22" stroke="#9a3412" stroke-width="2" stroke-linecap="round" opacity="0.65"/>
            <path d="M8 58 Q32 66 56 58 L56 64 Q32 72 8 64 Z" fill="#ec4899"/>
          </g>
          <circle cx="32" cy="64.5" r="4.2" fill="#fde047" stroke="#92400e" stroke-width="1.2"/>
          <line x1="29.5" y1="65" x2="34.5" y2="65" stroke="#92400e" stroke-width="1.2"/>
          <!-- Rosy kawaii cheeks -->
          <ellipse cx="17.5" cy="45" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.72"/>
          <ellipse cx="46.5" cy="45" rx="4.2" ry="2.4" fill="#fb7185" opacity="0.72"/>
          <!-- Big sparkly anime cat eyes -->
          <circle cx="22.5" cy="39" r="4.4" fill="#1c0d04"/>
          <circle cx="21" cy="37.2" r="1.7" fill="#ffffff"/>
          <circle cx="24.2" cy="40.6" r="0.9" fill="#fbcfe8"/>
          <circle cx="41.5" cy="39" r="4.4" fill="#1c0d04"/>
          <circle cx="40" cy="37.2" r="1.7" fill="#ffffff"/>
          <circle cx="43.2" cy="40.6" r="0.9" fill="#fbcfe8"/>
          <!-- Cute pink nose + :3 smile + whiskers -->
          <polygon points="32,43 29.3,46 34.7,46" fill="#f43f5e"/>
          <path d="M26.5 48.2 Q29.5 51.6 32 48.2 Q34.5 51.6 37.5 48.2" stroke="#451a03" stroke-width="1.9" fill="none" stroke-linecap="round"/>
          <path d="M8 42 L17 43.5 M8 47 L17 47 M56 42 L47 43.5 M56 47 L47 47" stroke="#451a03" stroke-width="1.5" stroke-linecap="round"/>
          <!-- Floating kawaii sparkles -->
          <path d="M8 18 L9.2 21 L12 22 L9.2 23 L8 26 L6.8 23 L4 22 L6.8 21 Z" fill="#fbcfe8"/>
          <path d="M56 17 L57 19.5 L59.5 20.5 L57 21.5 L56 24 L55 21.5 L52.5 20.5 L55 19.5 Z" fill="#fde047"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_synthwave') {
      // 28% Rare — Synthwave Sunset Mandarin with Neon Cyan/Magenta Glow, Striped Retro Sun, Mountains & 3D Laser Grid
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_aura" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stop-color="#ec4899" stop-opacity="0.58"/>
              <stop offset="55%" stop-color="#22d3ee" stop-opacity="0.28"/>
              <stop offset="100%" stop-color="#09090b" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${uid}_sky" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#090418"/>
              <stop offset="45%" stop-color="#6b21a8"/>
              <stop offset="68%" stop-color="#ec4899"/>
              <stop offset="100%" stop-color="#1e1b4b"/>
            </linearGradient>
            <linearGradient id="${uid}_sun" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#fef08a"/>
              <stop offset="55%" stop-color="#fb923c"/>
              <stop offset="100%" stop-color="#ec4899"/>
            </linearGradient>
            <filter id="${uid}_neon" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="1.6" result="b"/>
              <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
            <clipPath id="${uid}_c"><path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"/></clipPath>
          </defs>
          <!-- Neon cyan/magenta aura -->
          <circle cx="32" cy="43" r="30" fill="url(#${uid}_aura)"/>
          <!-- Neon cyberpunk leaves -->
          <path d="M32 13 C22 5 13 9 17 15 C22 18 28 16 32 14 Z" fill="#ec4899" stroke="#22d3ee" stroke-width="1.2"/>
          <path d="M32 13 C43 3 52 8 47 16 C42 18 36 16 32 14 Z" fill="#22d3ee" stroke="#fde047" stroke-width="1.2"/>
          <!-- Outer cyan neon echo -->
          <path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"
                fill="url(#${uid}_sky)" stroke="#22d3ee" stroke-width="3.2" opacity="0.45"/>
          <g clip-path="url(#${uid}_c)">
            <!-- Retro stars -->
            <circle cx="18" cy="21" r="1.2" fill="#ffffff"/><circle cx="46" cy="20" r="1.4" fill="#22d3ee"/>
            <circle cx="31" cy="17" r="1" fill="#fde047"/><circle cx="14" cy="30" r="1" fill="#f0abfc"/>
            <!-- Striped synthwave sun -->
            <circle cx="32" cy="37" r="14" fill="url(#${uid}_sun)"/>
            <rect x="14" y="37" width="36" height="1.8" fill="#6b21a8"/>
            <rect x="14" y="41.5" width="36" height="2.4" fill="#4c1d95"/>
            <rect x="14" y="46" width="36" height="2.8" fill="#1e1b4b"/>
            <!-- Silhouette mountains -->
            <polygon points="5,50 17,39 27,50 38,41 51,50 59,45 59,51 5,51" fill="#0f0724"/>
            <!-- 3D Perspective neon laser grid -->
            <rect x="5" y="50" width="54" height="26" fill="#090418"/>
            <g stroke="#22d3ee" stroke-width="1.2" opacity="0.92">
              <line x1="5" y1="50" x2="59" y2="50" stroke="#ec4899" stroke-width="1.8"/>
              <line x1="5" y1="55" x2="59" y2="55"/><line x1="5" y1="61" x2="59" y2="61"/><line x1="5" y1="68" x2="59" y2="68"/>
              <line x1="32" y1="50" x2="32" y2="75"/>
              <line x1="24" y1="50" x2="12" y2="75"/><line x1="40" y1="50" x2="52" y2="75"/>
              <line x1="16" y1="50" x2="2" y2="68"/><line x1="48" y1="50" x2="62" y2="68"/>
            </g>
          </g>
          <!-- Crisp neon magenta outline -->
          <path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"
                fill="none" stroke="#ec4899" stroke-width="2.1" filter="url(#${uid}_neon)"/>
          <!-- Gloss & star flare -->
          <path d="M47 26 L48.2 29 L51 30 L48.2 31 L47 34 L45.8 31 L43 30 L45.8 29 Z" fill="#22d3ee"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_champagne') {
      // 40% Festive — Brut Champagne Mandarin with Golden Effervescence, Embossed Foil Crown, Crimson Ribbon & Bubbles
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_aura" cx="50%" cy="44%" r="54%">
              <stop offset="0%" stop-color="#fde047" stop-opacity="0.58"/>
              <stop offset="55%" stop-color="#ca8a04" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#1c1917" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${uid}_egg" cx="34%" cy="26%" r="76%">
              <stop offset="0%" stop-color="#fefce8"/>
              <stop offset="38%" stop-color="#fde047"/>
              <stop offset="78%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#854d0e"/>
            </radialGradient>
            <linearGradient id="${uid}_foil" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fef9c3"/>
              <stop offset="50%" stop-color="#eab308"/>
              <stop offset="100%" stop-color="#a16207"/>
            </linearGradient>
            <clipPath id="${uid}_c"><path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"/></clipPath>
          </defs>
          <!-- Festive golden sparkle aura -->
          <circle cx="32" cy="43" r="30" fill="url(#${uid}_aura)"/>
          <!-- Floating champagne mist sparks outside -->
          <circle cx="11" cy="18" r="2" fill="#fef08a" opacity="0.85"/>
          <circle cx="53" cy="15" r="2.3" fill="#fde047" opacity="0.9"/>
          <circle cx="56" cy="26" r="1.4" fill="#ffffff" opacity="0.8"/>
          <circle cx="8" cy="29" r="1.4" fill="#ffffff" opacity="0.75"/>
          <!-- Golden champagne egg -->
          <path d="M32 12 C48 12 57 30 57 48 C57 63 46.5 73 32 73 C17.5 73 7 63 7 48 C7 30 16 12 32 12 Z"
                fill="url(#${uid}_egg)" stroke="#fef08a" stroke-width="2.2"/>
          <g clip-path="url(#${uid}_c)">
            <!-- Gold foil cap + crimson royal band -->
            <rect x="4" y="10" width="56" height="19" fill="url(#${uid}_foil)"/>
            <path d="M4 28 L60 28" stroke="#fef9c3" stroke-width="1.2" opacity="0.8"/>
            <rect x="4" y="29" width="56" height="5" fill="#dc2626"/>
            <circle cx="32" cy="31.5" r="4.6" fill="#fde047" stroke="#991b1b" stroke-width="1.3"/>
            <text x="32" y="33.5" text-anchor="middle" fill="#7f1d1d" font-family="serif" font-weight="900" font-size="5.5">★</text>
            <!-- Effervescent rising champagne bubbles -->
            <circle cx="19" cy="46" r="2.8" fill="#ffffff" opacity="0.72"/>
            <circle cx="26" cy="57" r="3.6" fill="#fefce8" opacity="0.68"/>
            <circle cx="34" cy="43" r="2.2" fill="#ffffff" opacity="0.82"/>
            <circle cx="42" cy="51" r="3.1" fill="#ffffff" opacity="0.7"/>
            <circle cx="46" cy="62" r="2.2" fill="#fef08a" opacity="0.75"/>
            <circle cx="22" cy="64" r="1.8" fill="#ffffff" opacity="0.65"/>
            <circle cx="33" cy="66" r="2.6" fill="#ffffff" opacity="0.72"/>
            <circle cx="39" cy="40" r="1.6" fill="#ffffff" opacity="0.85"/>
          </g>
          <!-- Gloss & luxury star sparkle -->
          <ellipse cx="21" cy="42" rx="4.2" ry="9" fill="#ffffff" opacity="0.45" transform="rotate(-14 21 42)"/>
          <path d="M45 20 L46.3 23.2 L49.5 24.5 L46.3 25.8 L45 29 L43.7 25.8 L40.5 24.5 L43.7 23.2 Z" fill="#ffffff"/>
          <path d="M16 54 L17 56.5 L19.5 57.5 L17 58.5 L16 61 L15 58.5 L12.5 57.5 L15 56.5 Z" fill="#fefce8"/>
        </svg>
      `;
    }
    if (nft.pat === 'ny_frozen_gem') {
      // Variant #3: Translucent Ice Egg encasing an Opal Diamond with vibrant horizontal rainbow & crisp star highlight
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_ice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#e0f2fe"/>
              <stop offset="45%" stop-color="#7dd3fc"/>
              <stop offset="100%" stop-color="#0369a1"/>
            </linearGradient>
            <linearGradient id="${uid}_gem" x1="0%" y1="20%" x2="100%" y2="80%">
              <stop offset="0%" stop-color="#ff007f"/>
              <stop offset="28%" stop-color="#ff8c00"/>
              <stop offset="52%" stop-color="#fff000"/>
              <stop offset="76%" stop-color="#00ff87"/>
              <stop offset="100%" stop-color="#7c3aed"/>
            </linearGradient>
            <clipPath id="${uid}_c"><path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"/></clipPath>
          </defs>
          <path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"
                fill="url(#${uid}_ice)" stroke="#bae6fd" stroke-width="2.4"/>
          <g clip-path="url(#${uid}_c)">
            <polygon points="32,12 52,32 45,68 19,68 12,32" fill="rgba(255,255,255,0.16)"/>
            <line x1="12" y1="30" x2="32" y2="42" stroke="#e0f2fe" stroke-width="1.2" opacity="0.6"/>
            <line x1="52" y1="30" x2="32" y2="42" stroke="#e0f2fe" stroke-width="1.2" opacity="0.6"/>
            <!-- Opal Rainbow Diamond Gemstone -->
            <polygon points="32,22 45,39 39,59 25,59 19,39" fill="url(#${uid}_gem)" stroke="#ffffff" stroke-width="2" stroke-linejoin="round"/>
            <polygon points="19,39 32,42 25,59" fill="#000000" opacity="0.16"/>
            <polygon points="45,39 32,42 39,59" fill="#000000" opacity="0.12"/>
            <polygon points="32,22 40,34 32,37 24,34" fill="#ffffff" opacity="0.48"/>
            <path d="M16 18 L24 24 L19 32" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.7"/>
            <path d="M48 20 L42 26 L47 34" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.7"/>
          </g>
          <ellipse cx="21.5" cy="24" rx="4.8" ry="10.5" fill="#ffffff" opacity="0.72" transform="rotate(-18 21.5 24)"/>
          <path d="M32 33 L33.6 37.4 L38 39 L33.6 40.6 L32 45 L30.4 40.6 L26 39 L30.4 37.4 Z" fill="#ffffff"/>
        </svg>
      `;
    }
    if (nft.pat === 'ny_gudetama') {
      // Plush New Year Gudetama (Design 1B: sitting bent plush paws, big white Santa mustache, Santa hat pom-pom left, plush tag, white cloud)
      return `
        <svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_b" cx="42%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#fde047"/>
              <stop offset="52%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#b45309"/>
            </radialGradient>
            <linearGradient id="${uid}_limb" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#fde047"/>
              <stop offset="55%" stop-color="#f59e0b"/>
              <stop offset="100%" stop-color="#a16207"/>
            </linearGradient>
            <radialGradient id="${uid}_cl" cx="50%" cy="32%" r="68%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="72%" stop-color="#f1f5f9"/>
              <stop offset="100%" stop-color="#cbd5e1"/>
            </radialGradient>
            <linearGradient id="${uid}_hat" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ef4444"/>
              <stop offset="65%" stop-color="#b91c1c"/>
              <stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
          </defs>
          <!-- Fluffy white egg-white cushion -->
          <path d="M10 78 C6 68 17 62 29 64 C36 59 46 59 53 64 C65 62 74 68 70 79 C68 88 56 91 40 91 C24 91 12 88 10 78 Z"
                fill="url(#${uid}_cl)" stroke="#cbd5e1" stroke-width="1.6"/>
          <ellipse cx="40" cy="80" rx="22" ry="5" fill="#94a3b8" opacity="0.35"/>
          <!-- Chubby plush body -->
          <path d="M19 67 C17 44 24 25 40 25 C56 25 63 44 61 67 C60 76 51 80 40 80 C29 80 20 76 19 67 Z"
                fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.6"/>
          <ellipse cx="38" cy="56" rx="12" ry="11" fill="#fef08a" opacity="0.22"/>
          <!-- Realistic sitting bent plush legs & arms (1B) -->
          <path d="M25 71 C21 74 18 80 21 85 C23 88 29 87 31 83 C32 80 31 75 30 72" fill="url(#${uid}_limb)" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M55 71 C59 74 62 80 59 85 C57 88 51 87 49 83 C48 80 49 75 50 72" fill="url(#${uid}_limb)" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M22 83 Q25 85 28 83" fill="none" stroke="#b45309" stroke-width="1.1" opacity="0.65"/>
          <path d="M58 83 Q55 85 52 83" fill="none" stroke="#b45309" stroke-width="1.1" opacity="0.65"/>
          <path d="M20 52 C15 56 17 65 23 68 C27 69 29 66 28 62 C26 58 24 55 23 52" fill="url(#${uid}_limb)" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M60 52 C65 56 63 65 57 68 C53 69 51 66 52 62 C54 58 56 55 57 52" fill="url(#${uid}_limb)" stroke="#92400e" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M19 56 Q19 61 22 64" fill="none" stroke="#fef08a" stroke-width="1.3" opacity="0.6" stroke-linecap="round"/>
          <path d="M61 56 Q61 61 58 64" fill="none" stroke="#fef08a" stroke-width="1.3" opacity="0.6" stroke-linecap="round"/>
          <!-- Holiday plush tag -->
          <g transform="translate(57, 30) rotate(14)">
            <rect x="0" y="0" width="9" height="17" rx="2.5" fill="#15803d" stroke="#fde68a" stroke-width="1"/>
            <rect x="0" y="6" width="9" height="8" fill="#dc2626"/>
            <circle cx="4.5" cy="3" r="1.4" fill="#fef08a"/>
          </g>
          <!-- Sleepy eyes & tiny open mouth -->
          <ellipse cx="30" cy="39" rx="4.2" ry="2.1" fill="#18120e" transform="rotate(-8 30 39)"/>
          <ellipse cx="50" cy="39" rx="4.2" ry="2.1" fill="#18120e" transform="rotate(8 50 39)"/>
          <ellipse cx="40" cy="46.5" rx="5.6" ry="2.6" fill="#18120e"/>
          <!-- Big fluffy scalloped Santa mustache -->
          <path d="M22 44.5 C21 39.5 31 39 40 36 C49 39 59 39.5 58 44.5 C57 49 48 48.5 40 44.2 C32 48.5 23 49 22 44.5 Z"
                fill="#ffffff" stroke="#e2e8f0" stroke-width="1.4" stroke-linejoin="round"/>
          <!-- Plush red Santa hat & pom-pom left -->
          <path d="M26 26 C28 12 31 6 50 11 C53 14 53 22 52 26 Z" fill="url(#${uid}_hat)" stroke="#7f1d1d" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M29 12 C22 12 18 16 19 20 L27 23 Z" fill="#991b1b"/>
          <path d="M25 26 C25 22 31 21 35 23 C38 20.5 43 20.5 46 23 C50 21 55 22 55 26 C55 29 50 29.5 46 28.5 C42 30 38 30 34 28.5 C30 29.5 25 29 25 26 Z"
                fill="#ffffff" stroke="#e2e8f0" stroke-width="1.1"/>
          <circle cx="20" cy="20" r="7" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.2"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gem_rose') {
      // 40% Frozen Gem Craft — Multi-layered Crimson Rose with Sculpted Petals, Thorns, Veined Leaves & Frost Dew inside Crystal Ice Egg
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_ice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f0f9ff"/><stop offset="45%" stop-color="#7dd3fc"/><stop offset="100%" stop-color="#1e3a8a"/>
            </linearGradient>
            <radialGradient id="${uid}_petal" cx="38%" cy="30%" r="72%">
              <stop offset="0%" stop-color="#fda4af"/><stop offset="40%" stop-color="#e11d48"/><stop offset="100%" stop-color="#881337"/>
            </radialGradient>
            <clipPath id="${uid}_c"><path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"/></clipPath>
          </defs>
          <path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"
                fill="url(#${uid}_ice)" stroke="#e0f2fe" stroke-width="2.4"/>
          <g clip-path="url(#${uid}_c)">
            <polygon points="32,11 53,31 46,68 18,68 11,31" fill="rgba(255,255,255,0.16)"/>
            <!-- Curved emerald stem with thorns & detailed veined leaves -->
            <path d="M32 43 Q34 54 31 66" fill="none" stroke="#15803d" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M33 50 L36 48.5 M31.5 57 L28.5 55.5" stroke="#166534" stroke-width="1.3" stroke-linecap="round"/>
            <path d="M32 54 C24 49 18 52 19 57 C23 60 29 58 32 55 Z" fill="#22c55e" stroke="#14532d" stroke-width="0.9"/>
            <path d="M21 56 Q26 54.5 31 55" fill="none" stroke="#bbf7d0" stroke-width="0.7"/>
            <path d="M33 51 C41 46 47 49 46 54 C42 57 36 55 33 52 Z" fill="#16a34a" stroke="#14532d" stroke-width="0.9"/>
            <path d="M44 53 Q39 51.5 34 52" fill="none" stroke="#bbf7d0" stroke-width="0.7"/>
            <!-- Calyx sepals -->
            <path d="M26 44 L32 48 L38 44 L34 42 L32 45 L30 42 Z" fill="#15803d"/>
            <!-- Outer sculpted rose petals -->
            <path d="M32 24 C24 23 19 30 22 37 C20 42 26 46 32 45 C38 46 44 42 42 37 C45 30 40 23 32 24 Z" fill="#9f1239" stroke="#fecdd3" stroke-width="0.9"/>
            <path d="M23 33 C20 27 28 24 32 28 C36 24 44 27 41 33 C44 39 38 45 32 43 C26 45 20 39 23 33 Z" fill="url(#${uid}_petal)" stroke="#fda4af" stroke-width="0.8"/>
            <!-- Mid layered petals -->
            <path d="M25.5 34 C26 28.5 38 28.5 38.5 34 C38 40 26 40 25.5 34 Z" fill="#f43f5e" stroke="#ffe4e6" stroke-width="0.8"/>
            <!-- Spiral rosebud heart -->
            <path d="M28.5 34 C29 30.5 35 30.5 35.5 34 C35 37.5 30 38 29.5 35 C29.5 33 33 32.5 33.5 34.5" fill="none" stroke="#fff1f2" stroke-width="1.35" stroke-linecap="round"/>
            <!-- Fallen frozen petal & frost dew drops -->
            <path d="M20 63 Q24 61 26 65 Q22 67 20 63 Z" fill="#e11d48" opacity="0.85"/>
            <circle cx="26" cy="31" r="1.2" fill="#ffffff" opacity="0.9"/><circle cx="38" cy="36" r="1" fill="#e0f2fe" opacity="0.9"/>
            <!-- Ice facet cracks -->
            <path d="M14 20 L22 26 L17 34 M50 22 L43 28 L48 36" fill="none" stroke="#ffffff" stroke-width="1.3" opacity="0.65"/>
          </g>
          <ellipse cx="21" cy="24" rx="4.5" ry="10" fill="#ffffff" opacity="0.65" transform="rotate(-18 21 24)"/>
          <path d="M44 20 L45.3 23.2 L48.5 24.5 L45.3 25.8 L44 29 L42.7 25.8 L39.5 24.5 L42.7 23.2 Z" fill="#ffffff"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gem_d20') {
      // 28% Frozen Gem Craft — Faceted Neon-Violet Icosahedron D20 with Golden Edges & Glowing "20" inside Crystal Ice Egg
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_ice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#f5d0fe"/><stop offset="46%" stop-color="#a855f7"/><stop offset="100%" stop-color="#2e1065"/>
            </linearGradient>
            <linearGradient id="${uid}_d20" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#c084fc"/><stop offset="50%" stop-color="#6d28d9"/><stop offset="100%" stop-color="#1e1b4b"/>
            </linearGradient>
            <clipPath id="${uid}_c"><path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"/></clipPath>
          </defs>
          <path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"
                fill="url(#${uid}_ice)" stroke="#e9d5ff" stroke-width="2.4"/>
          <g clip-path="url(#${uid}_c)">
            <polygon points="32,11 53,31 46,68 18,68 11,31" fill="rgba(255,255,255,0.14)"/>
            <!-- 3D Faceted Icosahedron D20 -->
            <polygon points="32,22 48,32 48,52 32,62 16,52 16,32" fill="url(#${uid}_d20)" stroke="#fde047" stroke-width="1.9" stroke-linejoin="round"/>
            <!-- Side shaded facets -->
            <polygon points="32,22 48,32 42,49" fill="rgba(255,255,255,0.18)"/>
            <polygon points="32,22 16,32 22,49" fill="rgba(255,255,255,0.28)"/>
            <polygon points="16,52 22,49 32,62" fill="rgba(0,0,0,0.28)"/>
            <polygon points="48,52 42,49 32,62" fill="rgba(0,0,0,0.34)"/>
            <!-- Inner golden wireframe edges -->
            <polygon points="32,26 43,49 21,49" fill="#7c3aed" stroke="#fde047" stroke-width="1.4" stroke-linejoin="round"/>
            <line x1="32" y1="22" x2="32" y2="26" stroke="#fde047" stroke-width="1.2"/>
            <line x1="16" y1="32" x2="32" y2="26" stroke="#fde047" stroke-width="1.1"/>
            <line x1="48" y1="32" x2="32" y2="26" stroke="#fde047" stroke-width="1.1"/>
            <line x1="16" y1="32" x2="21" y2="49" stroke="#fde047" stroke-width="1.1"/>
            <line x1="48" y1="32" x2="43" y2="49" stroke="#fde047" stroke-width="1.1"/>
            <line x1="16" y1="52" x2="21" y2="49" stroke="#fde047" stroke-width="1.1"/>
            <line x1="48" y1="52" x2="43" y2="49" stroke="#fde047" stroke-width="1.1"/>
            <line x1="32" y1="62" x2="21" y2="49" stroke="#fde047" stroke-width="1.1"/>
            <line x1="32" y1="62" x2="43" y2="49" stroke="#fde047" stroke-width="1.1"/>
            <text x="32" y="45.5" text-anchor="middle" fill="#fef08a" font-family="sans-serif" font-weight="900" font-size="10.5">20</text>
            <path d="M14 20 L21 26 L16 33 M50 22 L44 28 L49 35" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.6"/>
          </g>
          <ellipse cx="21" cy="24" rx="4.4" ry="9.5" fill="#ffffff" opacity="0.6" transform="rotate(-18 21 24)"/>
          <path d="M46 21 L47.2 24 L50 25 L47.2 26 L46 29 L44.8 26 L42 25 L44.8 24 Z" fill="#fde047"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gem_banana') {
      // 18% Frozen Gem Craft — Hyper-Detailed Ripe Golden Banana Frozen inside Translucent Arctic Ice Egg!
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_ice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#ecfeff"/><stop offset="45%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0c4a6e"/>
            </linearGradient>
            <linearGradient id="${uid}_ban" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stop-color="#fef9c3"/><stop offset="35%" stop-color="#fde047"/><stop offset="78%" stop-color="#eab308"/><stop offset="100%" stop-color="#a16207"/>
            </linearGradient>
            <clipPath id="${uid}_c"><path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"/></clipPath>
          </defs>
          <path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"
                fill="url(#${uid}_ice)" stroke="#fde047" stroke-width="2.4"/>
          <g clip-path="url(#${uid}_c)">
            <polygon points="32,11 53,31 46,68 18,68 11,31" fill="rgba(255,255,255,0.16)"/>
            <!-- Frost halo behind banana -->
            <ellipse cx="32" cy="44" rx="18" ry="20" fill="rgba(254,240,138,0.22)"/>
            <!-- Curved sculpted golden banana body -->
            <path d="M39 24 C45 33 43 49 32 57 C26 61 19 60 16 56 C15 54 17 52 20 51 C28 49 35 41 35 28 C35 25 37 22 39 24 Z"
                  fill="url(#${uid}_ban)" stroke="#854d0e" stroke-width="1.5" stroke-linejoin="round"/>
            <!-- Banana longitudinal peel ridge & bright highlight -->
            <path d="M38 28 C41 37 37 50 24 56" fill="none" stroke="#ca8a04" stroke-width="1.3" opacity="0.7" stroke-linecap="round"/>
            <path d="M36 28 C37 37 32 47 21 53" fill="none" stroke="#fefce8" stroke-width="2.1" opacity="0.78" stroke-linecap="round"/>
            <!-- Woody stem top & dark floral tip bottom -->
            <path d="M36.5 24 L38.5 19.5 L41.5 21 L39.5 25 Z" fill="#713f12" stroke="#422006" stroke-width="0.9" stroke-linejoin="round"/>
            <ellipse cx="16.5" cy="56" rx="2.1" ry="1.4" fill="#422006" transform="rotate(-25 16.5 56)"/>
            <!-- Tiny cute frost sparkles & ice bubbles around banana -->
            <circle cx="23" cy="36" r="1.5" fill="#ffffff" opacity="0.75"/><circle cx="45" cy="48" r="1.3" fill="#e0f2fe" opacity="0.7"/>
            <path d="M14 20 L22 27 L17 34 M50 22 L43 29 L48 36" fill="none" stroke="#ffffff" stroke-width="1.3" opacity="0.65"/>
          </g>
          <ellipse cx="21" cy="24" rx="4.4" ry="9.5" fill="#ffffff" opacity="0.68" transform="rotate(-18 21 24)"/>
          <path d="M24 31 L25.2 34 L28 35 L25.2 36 L24 39 L22.8 36 L20 35 L22.8 34 Z" fill="#ffffff"/>
          <path d="M44 52 L45 54.5 L47.5 55.5 L45 56.5 L44 59 L43 56.5 L40.5 55.5 L43 54.5 Z" fill="#fef08a"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gem_eye') {
      // 10% Frozen Gem Craft — Mystic Golden All-Seeing Eye with Detailed Emerald Iris Fibers & Rays inside Crystal Ice Egg
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_ice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#a7f3d0"/><stop offset="48%" stop-color="#059669"/><stop offset="100%" stop-color="#022c22"/>
            </linearGradient>
            <radialGradient id="${uid}_iris" cx="45%" cy="42%" r="58%">
              <stop offset="0%" stop-color="#6ee7b7"/><stop offset="55%" stop-color="#10b981"/><stop offset="100%" stop-color="#064e3b"/>
            </radialGradient>
            <clipPath id="${uid}_c"><path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"/></clipPath>
          </defs>
          <path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"
                fill="url(#${uid}_ice)" stroke="#6ee7b7" stroke-width="2.4"/>
          <g clip-path="url(#${uid}_c)">
            <polygon points="32,11 53,31 46,68 18,68 11,31" fill="rgba(255,255,255,0.12)"/>
            <!-- Golden mystic sunbeams radiating from eye -->
            <g stroke="#fde047" stroke-width="1.3" stroke-linecap="round" opacity="0.82">
              <line x1="32" y1="20" x2="32" y2="27"/><line x1="32" y1="59" x2="32" y2="66"/>
              <line x1="20" y1="25" x2="24" y2="30"/><line x1="44" y1="25" x2="40" y2="30"/>
              <line x1="20" y1="61" x2="24" y2="56"/><line x1="44" y1="61" x2="40" y2="56"/>
            </g>
            <!-- Outer golden eyelid frame -->
            <path d="M12 43 Q32 25 52 43 Q32 61 12 43 Z" fill="#fefce8" stroke="#facc15" stroke-width="2.3" stroke-linejoin="round"/>
            <path d="M16 43 Q32 29 48 43 Q32 57 16 43 Z" fill="#ffffff"/>
            <!-- Detailed emerald iris with radial fibers -->
            <circle cx="32" cy="43" r="9.2" fill="url(#${uid}_iris)" stroke="#065f46" stroke-width="1.5"/>
            <circle cx="32" cy="43" r="6.8" fill="none" stroke="#a7f3d0" stroke-width="1" stroke-dasharray="1.6 1.8" opacity="0.85"/>
            <circle cx="32" cy="43" r="4.1" fill="#020617"/>
            <circle cx="29.3" cy="40.2" r="2.1" fill="#ffffff"/>
            <circle cx="34.8" cy="45.6" r="1.1" fill="#a7f3d0"/>
          </g>
          <ellipse cx="21" cy="24" rx="4.3" ry="9.2" fill="#ffffff" opacity="0.55" transform="rotate(-18 21 24)"/>
          <path d="M46 21 L47.2 24.2 L50.4 25.4 L47.2 26.6 L46 29.8 L44.8 26.6 L41.6 25.4 L44.8 24.2 Z" fill="#fde047"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gem_blackhole') {
      // 4% Mythic Frozen Gem Craft — Heart of the Abyss (H7): Faceted Dark-Ruby Crystal Heart with Crimson Veins inside Black Obsidian Ice Egg
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_aura" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stop-color="#dc2626" stop-opacity="0.6"/><stop offset="56%" stop-color="#450a0a" stop-opacity="0.28"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="${uid}_ice" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#3f3f46"/><stop offset="32%" stop-color="#18181b"/><stop offset="78%" stop-color="#09090b"/><stop offset="100%" stop-color="#020203"/>
            </linearGradient>
            <linearGradient id="${uid}_red" x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stop-color="#fda4af"/><stop offset="28%" stop-color="#ef4444"/><stop offset="68%" stop-color="#b91c1c"/><stop offset="100%" stop-color="#450a0a"/>
            </linearGradient>
            <radialGradient id="${uid}_glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ef4444" stop-opacity="0.72"/><stop offset="60%" stop-color="#7f1d1d" stop-opacity="0.25"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
            <clipPath id="${uid}_c"><path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"/></clipPath>
          </defs>
          <circle cx="32" cy="43" r="30" fill="url(#${uid}_aura)"/>
          <path d="M32 9 C48 9 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 9 32 9 Z"
                fill="url(#${uid}_ice)" stroke="#dc2626" stroke-width="2.1"/>
          <g clip-path="url(#${uid}_c)">
            <polygon points="32,10 54,30 46,69 18,69 10,30" fill="rgba(255,255,255,0.055)"/>
            <polygon points="32,10 10,30 22,41" fill="rgba(255,255,255,0.085)"/>
            <polygon points="32,10 54,30 42,41" fill="rgba(220,38,38,0.11)"/>
            <path d="M12 27 L20 34 L16 44 M52 27 L44 34 L48 45 M22 66 L29 59 M42 66 L35 59" fill="none" stroke="#dc2626" stroke-width="1" opacity="0.55"/>
            <circle cx="32" cy="44" r="15.5" fill="url(#${uid}_glow)"/>
            <!-- Faceted Abyssal Ruby Heart Crystal -->
            <path d="M32 57 L21 44 L24 33 L32 37 L40 33 L43 44 Z" fill="url(#${uid}_red)" stroke="#fecaca" stroke-width="1.25" stroke-linejoin="round"/>
            <polygon points="32,37 24,33 27,44 32,57" fill="#7f1d1d" opacity="0.48"/>
            <polygon points="32,37 40,33 37,44 32,57" fill="#fca5a5" opacity="0.28"/>
            <polygon points="32,40 36,44 32,51 28,44" fill="#ef4444" stroke="#ffe4e6" stroke-width="0.9"/>
            <path d="M21 44 L28 44 M43 44 L36 44 M32 37 L32 40" stroke="#fecaca" stroke-width="0.8" opacity="0.78"/>
            <circle cx="29.5" cy="41.5" r="1" fill="#fff1f2"/>
          </g>
          <ellipse cx="20.5" cy="24" rx="4" ry="9" fill="#ffffff" opacity="0.32" transform="rotate(-18 20.5 24)"/>
          <path d="M46 19 L47 21.8 L49.8 22.8 L47 23.8 L46 26.6 L45 23.8 L42.2 22.8 L45 21.8 Z" fill="#fecaca"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gude_cocoa') {
      // 40% Gudetama Craft — Ultra-Detailed Plush Gudetama Relaxing in a Festive Snowflake Hot Cocoa Mug with Marshmallows, Cinnamon & Steam
      return `
        <svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_b" cx="42%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#fef08a"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>
            </radialGradient>
            <linearGradient id="${uid}_mug" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#991b1b"/><stop offset="35%" stop-color="#ef4444"/><stop offset="80%" stop-color="#dc2626"/><stop offset="100%" stop-color="#7f1d1d"/>
            </linearGradient>
          </defs>
          <!-- Rising aromatic cocoa steam -->
          <path d="M27 19 Q23 13 28 8 M40 16 Q36 10 41 5 M53 19 Q49 13 54 8" fill="none" stroke="#fef3c7" stroke-width="2.1" stroke-linecap="round" opacity="0.65"/>
          <!-- Mug handle -->
          <path d="M62 56 C75 56 75 79 62 79" fill="none" stroke="#dc2626" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M62 56 C72 56 72 79 62 79" fill="none" stroke="#fca5a5" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>
          <!-- Mug rim back + rich hot chocolate surface -->
          <ellipse cx="38" cy="52" rx="26" ry="7.5" fill="#451a03" stroke="#fecaca" stroke-width="1.6"/>
          <!-- Cinnamon stick poking out -->
          <rect x="52" y="30" width="5.5" height="24" rx="2.5" fill="#92400e" stroke="#451a03" stroke-width="1.2" transform="rotate(20 55 42)"/>
          <!-- Chubby plush Gudetama soaking in cocoa -->
          <path d="M20 54 C19 36 25 22 38 22 C51 22 57 36 56 54 Z" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.6"/>
          <!-- Sleepy relaxed face + rosy warm cheeks -->
          <ellipse cx="26" cy="40" rx="3.4" ry="1.8" fill="#fb7185" opacity="0.55"/>
          <ellipse cx="50" cy="40" rx="3.4" ry="1.8" fill="#fb7185" opacity="0.55"/>
          <ellipse cx="30" cy="36" rx="4.1" ry="1.9" fill="#18120e" transform="rotate(-7 30 36)"/>
          <ellipse cx="46" cy="36" rx="4.1" ry="1.9" fill="#18120e" transform="rotate(7 46 36)"/>
          <ellipse cx="38" cy="42.5" rx="4.8" ry="2.2" fill="#18120e"/>
          <!-- Floating melting marshmallows -->
          <rect x="17" y="45" width="9.5" height="7" rx="3" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.1" transform="rotate(-10 21 48)"/>
          <rect x="47" y="46" width="9" height="6.5" rx="3" fill="#fffbeb" stroke="#e2e8f0" stroke-width="1.1" transform="rotate(12 51 49)"/>
          <!-- Glossy festive mug front -->
          <path d="M12 52 L14 82 C15 88 25 91 38 91 C51 91 61 88 62 82 L64 52 C64 56.5 52 59.5 38 59.5 C24 59.5 12 56.5 12 52 Z"
                fill="url(#${uid}_mug)" stroke="#7f1d1d" stroke-width="1.6"/>
          <!-- White snowflake emblem on mug -->
          <g stroke="#fef2f2" stroke-width="1.7" stroke-linecap="round" opacity="0.9">
            <line x1="38" y1="66" x2="38" y2="82"/><line x1="30" y1="74" x2="46" y2="74"/>
            <line x1="32.5" y1="68.5" x2="43.5" y2="79.5"/><line x1="43.5" y1="68.5" x2="32.5" y2="79.5"/>
          </g>
          <!-- Chubby Gudetama plush arms draped lazily over mug rim -->
          <path d="M21 47 C16 49 16 58 22 59 C26 59 27 54 25 49" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.5"/>
          <path d="M55 47 C60 49 60 58 54 59 C50 59 49 54 51 49" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.5"/>
          <ellipse cx="22" cy="70" rx="2.6" ry="11" fill="#ffffff" opacity="0.22"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gude_snowboard') {
      // 28% Gudetama Craft — Ultra-Detailed Plush Snowboarder Gudetama with Knit Beanie, Reflective Mountain Goggles, Scarf & Snowboard
      return `
        <svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_b" cx="42%" cy="30%" r="70%">
              <stop offset="0%" stop-color="#fde047"/><stop offset="52%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#b45309"/>
            </radialGradient>
            <linearGradient id="${uid}_gog" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#38bdf8"/><stop offset="50%" stop-color="#818cf8"/><stop offset="100%" stop-color="#ec4899"/>
            </linearGradient>
          </defs>
          <!-- Snowboard diagonally behind Gudetama -->
          <rect x="31" y="10" width="18" height="78" rx="9" fill="#0ea5e9" stroke="#e0f2fe" stroke-width="1.8" transform="rotate(24 40 50)"/>
          <path d="M35 28 L45 28 M35 72 L45 72" stroke="#fde047" stroke-width="3" transform="rotate(24 40 50)"/>
          <!-- Fluffy snowy egg-white cushion -->
          <path d="M10 78 C6 68 17 62 29 64 C36 59 46 59 53 64 C65 62 74 68 70 79 C68 88 56 91 40 91 C24 91 12 88 10 78 Z"
                fill="#f8fafc" stroke="#bae6fd" stroke-width="1.6"/>
          <!-- Chubby plush Gudetama body -->
          <path d="M19 67 C17 44 24 25 40 25 C56 25 63 44 61 67 C60 76 51 80 40 80 C29 80 20 76 19 67 Z"
                fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.6"/>
          <!-- Sitting bent plush legs & arms -->
          <path d="M25 71 C21 74 18 80 21 85 C23 88 29 87 31 83 C32 80 31 75 30 72" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.5"/>
          <path d="M55 71 C59 74 62 80 59 85 C57 88 51 87 49 83 C48 80 49 75 50 72" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.5"/>
          <path d="M20 53 C15 57 17 65 23 68 C27 69 29 66 28 62" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.5"/>
          <path d="M60 53 C65 57 63 65 57 68 C53 69 51 66 52 62" fill="url(#${uid}_b)" stroke="#92400e" stroke-width="1.5"/>
          <!-- Cozy striped winter scarf -->
          <path d="M20 56 Q40 62 60 56 L59 63 Q40 69 21 63 Z" fill="#ef4444" stroke="#991b1b" stroke-width="1.2"/>
          <rect x="46" y="61" width="9" height="16" rx="3" fill="#dc2626" stroke="#991b1b" stroke-width="1.1"/>
          <line x1="46" y1="67" x2="55" y2="67" stroke="#fef08a" stroke-width="2.2"/><line x1="46" y1="72" x2="55" y2="72" stroke="#fef08a" stroke-width="2.2"/>
          <!-- Knit ribbed alpine beanie + fluffy pom-pom -->
          <path d="M21 31 C22 13 58 13 59 31 Z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="1.5"/>
          <rect x="19" y="27" width="42" height="7" rx="3.5" fill="#2563eb" stroke="#93c5fd" stroke-width="1.2"/>
          <path d="M27 27 L27 34 M35 27 L35 34 M45 27 L45 34 M53 27 L53 34" stroke="#1e3a8a" stroke-width="1.1" opacity="0.6"/>
          <circle cx="40" cy="12" r="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.2"/>
          <!-- Reflective holographic ski goggles with mountain reflection -->
          <rect x="19" y="34" width="42" height="15" rx="7.5" fill="#0f172a" stroke="#ffffff" stroke-width="2"/>
          <rect x="22" y="36.5" width="36" height="10" rx="5" fill="url(#${uid}_gog)"/>
          <polygon points="26,46 33,39 39,46" fill="#ffffff" opacity="0.38"/>
          <polygon points="36,46 44,38 52,46" fill="#ffffff" opacity="0.28"/>
          <ellipse cx="40" cy="53.5" rx="4.6" ry="2.1" fill="#18120e"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gude_cyber') {
      // 18% Gudetama Craft — Ultra-Detailed Cyber-Gudetama 2077 with Chrome Shell, Neon LED Visor, Chest Reactor & Cyber Cloud
      return `
        <svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_b" cx="40%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#e0f2fe"/><stop offset="45%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#1e3a8a"/>
            </radialGradient>
            <linearGradient id="${uid}_cl" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stop-color="#1e1b4b"/><stop offset="50%" stop-color="#312e81"/><stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
          </defs>
          <!-- Neon holographic halo ring behind -->
          <circle cx="40" cy="48" r="34" fill="none" stroke="#ec4899" stroke-width="1.6" opacity="0.65"/>
          <circle cx="40" cy="48" r="30" fill="none" stroke="#22d3ee" stroke-width="1.1" stroke-dasharray="6 4" opacity="0.7"/>
          <!-- Dark cyber egg-white cloud with neon rim -->
          <path d="M10 78 C6 68 17 62 29 64 C36 59 46 59 53 64 C65 62 74 68 70 79 C68 88 56 91 40 91 C24 91 12 88 10 78 Z"
                fill="url(#${uid}_cl)" stroke="#22d3ee" stroke-width="1.7"/>
          <!-- Cyber antenna with neon beacon -->
          <line x1="40" y1="25" x2="40" y2="11" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="40" cy="10" r="4" fill="#ec4899" stroke="#fbcfe8" stroke-width="1.2"/>
          <!-- Chrome-alloy Gudetama body -->
          <path d="M19 67 C17 44 24 25 40 25 C56 25 63 44 61 67 C60 76 51 80 40 80 C29 80 20 76 19 67 Z"
                fill="url(#${uid}_b)" stroke="#22d3ee" stroke-width="1.8"/>
          <!-- Metallic panel seams & glowing chest core -->
          <path d="M22 55 L32 58 M58 55 L48 58" stroke="#0c4a6e" stroke-width="1.3" opacity="0.7"/>
          <polygon points="40,56 46,62 40,68 34,62" fill="#09090b" stroke="#ec4899" stroke-width="1.5"/>
          <polygon points="40,58.5 43.5,62 40,65.5 36.5,62" fill="#22d3ee"/>
          <!-- Cybernetic plush limbs -->
          <path d="M25 71 C21 74 18 80 21 85 C23 88 29 87 31 83" fill="url(#${uid}_b)" stroke="#22d3ee" stroke-width="1.5"/>
          <path d="M55 71 C59 74 62 80 59 85 C57 88 51 87 49 83" fill="url(#${uid}_b)" stroke="#22d3ee" stroke-width="1.5"/>
          <path d="M20 52 C14 56 16 65 22 68 C26 69 28 65 27 61" fill="url(#${uid}_b)" stroke="#22d3ee" stroke-width="1.5"/>
          <path d="M60 52 C66 56 64 65 58 68 C54 69 52 65 53 61" fill="url(#${uid}_b)" stroke="#22d3ee" stroke-width="1.5"/>
          <!-- Glowing LED Cyberpunk Visor -->
          <rect x="18" y="34" width="44" height="13" rx="5.5" fill="#020617" stroke="#ec4899" stroke-width="2"/>
          <path d="M24 40.5 L31 40.5 M49 40.5 L56 40.5" stroke="#22d3ee" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="35" y1="40.5" x2="45" y2="40.5" stroke="#f472b6" stroke-width="1.6" stroke-dasharray="2 2"/>
          <path d="M36 51.5 Q40 53.5 44 51.5" fill="none" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gude_angel') {
      // 10% Legendary Gudetama Craft — Pure-White Celestial Angel Gudetama with Multi-Layered Feathered Wings & Double Golden Halo
      return `
        <svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_aura" cx="50%" cy="48%" r="52%">
              <stop offset="0%" stop-color="#fef08a" stop-opacity="0.72"/><stop offset="60%" stop-color="#fde047" stop-opacity="0.22"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${uid}_b" cx="42%" cy="28%" r="72%">
              <stop offset="0%" stop-color="#fefce8"/><stop offset="48%" stop-color="#fde047"/><stop offset="100%" stop-color="#eab308"/>
            </radialGradient>
          </defs>
          <circle cx="40" cy="48" r="38" fill="url(#${uid}_aura)"/>
          <!-- Multi-layered celestial feathered wings -->
          <g fill="#ffffff" stroke="#cbd5e1" stroke-width="1.4" stroke-linejoin="round">
            <path d="M21 48 C6 30 2 44 10 53 C4 55 8 64 18 63 C14 67 20 71 25 66 Z"/>
            <path d="M59 48 C74 30 78 44 70 53 C76 55 72 64 62 63 C66 67 60 71 55 66 Z"/>
          </g>
          <path d="M18 52 C11 45 10 52 16 57 M62 52 C69 45 70 52 64 57" fill="none" stroke="#fde047" stroke-width="1.2" opacity="0.8"/>
          <!-- Glowing double golden halo -->
          <ellipse cx="40" cy="14" rx="17" ry="4.6" fill="none" stroke="#facc15" stroke-width="3.2"/>
          <ellipse cx="40" cy="14" rx="17" ry="4.6" fill="none" stroke="#fefce8" stroke-width="1.2"/>
          <!-- Heavenly white cloud cushion -->
          <path d="M10 78 C6 68 17 62 29 64 C36 59 46 59 53 64 C65 62 74 68 70 79 C68 88 56 91 40 91 C24 91 12 88 10 78 Z"
                fill="#ffffff" stroke="#fde68a" stroke-width="1.6"/>
          <!-- Radiant golden plush Gudetama body & limbs -->
          <path d="M19 67 C17 44 24 25 40 25 C56 25 63 44 61 67 C60 76 51 80 40 80 C29 80 20 76 19 67 Z"
                fill="url(#${uid}_b)" stroke="#ca8a04" stroke-width="1.6"/>
          <path d="M25 71 C21 74 18 80 21 85 C23 88 29 87 31 83" fill="url(#${uid}_b)" stroke="#ca8a04" stroke-width="1.5"/>
          <path d="M55 71 C59 74 62 80 59 85 C57 88 51 87 49 83" fill="url(#${uid}_b)" stroke="#ca8a04" stroke-width="1.5"/>
          <path d="M20 52 C15 56 17 65 23 68 C27 69 29 66 28 62" fill="url(#${uid}_b)" stroke="#ca8a04" stroke-width="1.5"/>
          <path d="M60 52 C65 56 63 65 57 68 C53 69 51 66 52 62" fill="url(#${uid}_b)" stroke="#ca8a04" stroke-width="1.5"/>
          <!-- Serene sleepy angelic face -->
          <ellipse cx="26" cy="46" rx="3.4" ry="1.8" fill="#fb7185" opacity="0.45"/>
          <ellipse cx="54" cy="46" rx="3.4" ry="1.8" fill="#fb7185" opacity="0.45"/>
          <path d="M26 41 Q30 38 34 41 M46 41 Q50 38 54 41" fill="none" stroke="#713f12" stroke-width="2.2" stroke-linecap="round"/>
          <ellipse cx="40" cy="48.5" rx="4.6" ry="2.2" fill="#713f12"/>
          <!-- Golden celestial sparkles -->
          <path d="M13 22 L14.5 25.5 L18 27 L14.5 28.5 L13 32 L11.5 28.5 L8 27 L11.5 25.5 Z" fill="#f59e0b"/>
          <path d="M67 22 L68.5 25.5 L72 27 L68.5 28.5 L67 32 L65.5 28.5 L62 27 L65.5 25.5 Z" fill="#f59e0b"/>
        </svg>
      `;
    }
    if (nft.pat === 'craft_gude_darklord') {
      // 4% Mythic Gudetama Craft — Pitch-Black Dark Lord Gudetama with Curved Demon Horns, Crimson Eyes, Gothic Cape & Shadow Cloud
      return `
        <svg viewBox="0 0 80 96" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}_bg" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stop-color="#dc2626" stop-opacity="0.62"/><stop offset="55%" stop-color="#450a0a" stop-opacity="0.3"/><stop offset="100%" stop-color="#000000" stop-opacity="0"/>
            </radialGradient>
            <radialGradient id="${uid}_b" cx="40%" cy="28%" r="74%">
              <stop offset="0%" stop-color="#52525b"/><stop offset="48%" stop-color="#18181b"/><stop offset="100%" stop-color="#050507"/>
            </radialGradient>
          </defs>
          <rect x="1" y="1" width="78" height="94" rx="14" fill="#050507" stroke="rgba(239,68,68,0.48)" stroke-width="1.3"/>
          <circle cx="40" cy="48" r="36" fill="url(#${uid}_bg)"/>
          <!-- High Gothic Dark Lord Cape Collar with Crimson Lining -->
          <path d="M14 58 L4 24 L27 37 Z M66 58 L76 24 L53 37 Z" fill="#09090b" stroke="#dc2626" stroke-width="1.8" stroke-linejoin="round"/>
          <path d="M15 53 L9 30 L24 39 Z M65 53 L71 30 L56 39 Z" fill="#991b1b"/>
          <!-- Curved crimson-obsidian demon horns -->
          <path d="M26 29 C18 22 14 13 21 8 C21 15 26 20 32 25 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.1"/>
          <path d="M54 29 C62 22 66 13 59 8 C59 15 54 20 48 25 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="1.1"/>
          <!-- Shadow smoke cloud cushion -->
          <path d="M10 78 C6 68 17 62 29 64 C36 59 46 59 53 64 C65 62 74 68 70 79 C68 88 56 91 40 91 C24 91 12 88 10 78 Z"
                fill="#18181b" stroke="#ef4444" stroke-width="1.5"/>
          <!-- Obsidian plush Gudetama body & limbs -->
          <path d="M19 67 C17 44 24 25 40 25 C56 25 63 44 61 67 C60 76 51 80 40 80 C29 80 20 76 19 67 Z"
                fill="url(#${uid}_b)" stroke="#ef4444" stroke-width="1.7"/>
          <path d="M25 71 C21 74 18 80 21 85 C23 88 29 87 31 83" fill="url(#${uid}_b)" stroke="#ef4444" stroke-width="1.4"/>
          <path d="M55 71 C59 74 62 80 59 85 C57 88 51 87 49 83" fill="url(#${uid}_b)" stroke="#ef4444" stroke-width="1.4"/>
          <path d="M20 52 C15 56 17 65 23 68 C27 69 29 66 28 62" fill="url(#${uid}_b)" stroke="#ef4444" stroke-width="1.4"/>
          <path d="M60 52 C65 56 63 65 57 68 C53 69 51 66 52 62" fill="url(#${uid}_b)" stroke="#ef4444" stroke-width="1.4"/>
          <!-- Glowing crimson forehead rune & blazing red eyes -->
          <polygon points="40,28 43,32.5 40,37 37,32.5" fill="#ef4444" stroke="#fca5a5" stroke-width="0.9"/>
          <ellipse cx="30" cy="43" rx="4.6" ry="2.4" fill="#ef4444" transform="rotate(10 30 43)"/>
          <ellipse cx="50" cy="43" rx="4.6" ry="2.4" fill="#ef4444" transform="rotate(-10 50 43)"/>
          <circle cx="30.5" cy="43" r="1.2" fill="#fef08a"/><circle cx="49.5" cy="43" r="1.2" fill="#fef08a"/>
          <!-- Menacing lazy smirk with tiny fangs -->
          <path d="M34 51 Q40 54 46 51" fill="none" stroke="#fca5a5" stroke-width="1.8" stroke-linecap="round"/>
          <polygon points="35.5,51.8 37,55 38.5,52.5" fill="#ffffff"/>
          <polygon points="44.5,51.8 43,55 41.5,52.5" fill="#ffffff"/>
        </svg>
      `;
    }
    if (nft.pat === 'plain_white') {
      // Literally just a clean white chicken egg (deadpan contrast with rainbow aura!)
      return `
        <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="${uid}" cx="34%" cy="26%" r="72%">
              <stop offset="0%" stop-color="#ffffff"/>
              <stop offset="48%" stop-color="#f9f7f2"/>
              <stop offset="85%" stop-color="#e7e1d5"/>
              <stop offset="100%" stop-color="#cfc7b8"/>
            </radialGradient>
          </defs>
          <path d="M32 10 C48 10 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 10 32 10 Z"
                fill="url(#${uid})" stroke="#bdb4a3" stroke-width="2.2" stroke-linejoin="round"/>
          <ellipse cx="22.5" cy="25" rx="5.5" ry="11" fill="#ffffff" opacity="0.85" transform="rotate(-18 22.5 25)"/>
          <circle cx="24" cy="48" r="2.4" fill="#2e1a0f"/>
          <circle cx="40" cy="48" r="2.4" fill="#2e1a0f"/>
          <circle cx="23.2" cy="47.1" r="0.85" fill="#ffffff"/>
          <circle cx="39.2" cy="47.1" r="0.85" fill="#ffffff"/>
          <path d="M28.5 52 Q32 55.2 35.5 52" fill="none" stroke="#2e1a0f" stroke-width="2" stroke-linecap="round"/>
        </svg>
      `;
    }
    let patternSvg = '';
    let topSvg = '';
    const rimStroke = nft.custom
      ? (nft.outlineColor || '#e2e8f0')
      : (nft.rarity === 'divine' || nft.rarity === 'immortal' || nft.rarity === 'mythic')
        ? '#f5c518'
        : (nft.rarity === 'legendary' || nft.rarity === 'epic') ? nft.patCol : '#3b2414';

    if (nft.pat === 'stripe') {
      patternSvg = `<rect x="0" y="30" width="64" height="7" fill="${nft.patCol}" opacity="0.82"/><rect x="0" y="42" width="64" height="4" fill="#b45309" opacity="0.55"/><rect x="0" y="51" width="64" height="5" fill="${nft.patCol}" opacity="0.68"/>`;
    } else if (nft.pat === 'wave') {
      patternSvg = `<path d="M2 30 Q17 20 32 30 T62 30" fill="none" stroke="${nft.patCol}" stroke-width="4.2" stroke-linecap="round" opacity="0.88"/><path d="M2 44 Q17 34 32 44 T62 44" fill="none" stroke="${nft.patCol}" stroke-width="3.6" stroke-linecap="round" opacity="0.72"/><path d="M2 57 Q17 48 32 57 T62 57" fill="none" stroke="${nft.patCol}" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/>`;
    } else if (nft.pat === 'dots') {
      patternSvg = `<circle cx="20" cy="24" r="4" fill="${nft.patCol}" opacity="0.85"/><circle cx="43" cy="29" r="4.8" fill="${nft.patCol}" opacity="0.9"/><circle cx="22" cy="52" r="5" fill="${nft.patCol}" opacity="0.82"/><circle cx="44" cy="55" r="3.6" fill="${nft.patCol}" opacity="0.75"/><circle cx="32" cy="36" r="2.6" fill="#ffffff" opacity="0.85"/>`;
    } else if (nft.pat === 'diamond') {
      patternSvg = `<polygon points="32,14 48,36 32,58 16,36" fill="${nft.patCol}" fill-opacity="0.22" stroke="${nft.patCol}" stroke-width="2.6" stroke-linejoin="round"/><polygon points="32,23 40,36 32,49 24,36" fill="${nft.patCol}" fill-opacity="0.65"/><circle cx="32" cy="36" r="3" fill="#ffffff"/>`;
    } else if (nft.pat === 'chevron') {
      patternSvg = `<polyline points="4,30 18,20 32,30 46,20 60,30" fill="none" stroke="${nft.patCol}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="4,44 18,34 32,44 46,34 60,44" fill="none" stroke="${nft.patCol}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><polyline points="4,58 18,48 32,58 46,48 60,58" fill="none" stroke="${nft.patCol}" stroke-width="3" opacity="0.65"/>`;
    } else if (nft.pat === 'filigree') {
      patternSvg = `<path d="M4 35 Q32 43 60 35" fill="none" stroke="${nft.patCol}" stroke-width="5.5"/><path d="M4 31 Q32 39 60 31" fill="none" stroke="#ffffff" stroke-width="1.2" opacity="0.6"/><circle cx="19" cy="37" r="3.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1"/><circle cx="32" cy="39" r="4.2" fill="#fef08a" stroke="#12100e" stroke-width="1"/><circle cx="45" cy="37" r="3.2" fill="#38bdf8" stroke="#ffffff" stroke-width="1"/>`;
    } else if (nft.pat === 'galaxy') {
      patternSvg = `<ellipse cx="32" cy="38" rx="22" ry="7.5" fill="none" stroke="${nft.patCol}" stroke-width="2.4" transform="rotate(-24 32 38)"/><ellipse cx="32" cy="38" rx="16" ry="5" fill="none" stroke="#38bdf8" stroke-width="1.6" transform="rotate(20 32 38)" opacity="0.8"/><circle cx="20" cy="22" r="2.2" fill="#ffffff"/><circle cx="44" cy="24" r="2.6" fill="${nft.patCol}"/><circle cx="45" cy="52" r="2.2" fill="#ffffff"/>`;
    } else if (nft.pat === 'ring') {
      patternSvg = `<circle cx="32" cy="37" r="14" fill="#09090b" stroke="${nft.patCol}" stroke-width="3.5"/><circle cx="32" cy="37" r="17" fill="none" stroke="#f97316" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.85"/>`;
    } else if (nft.pat === 'crown') {
      patternSvg = `<path d="M10 38 L22 46 L32 38 L42 46 L54 38" fill="none" stroke="#ffffff" stroke-width="2.2" opacity="0.75"/><circle cx="32" cy="30" r="5" fill="#ffffff" opacity="0.85"/>`;
      topSvg = `<polygon points="18,16 22,3 28,10 32,1 36,10 42,3 46,16" fill="#f5c518" stroke="#4a2e1b" stroke-width="1.6" stroke-linejoin="round"/><circle cx="32" cy="11" r="2.2" fill="#ef4444"/>`;
    } else if (nft.pat === 'phoenix') {
      patternSvg = `<path d="M12 52 Q24 24 32 16 Q40 24 52 52 Q40 42 32 54 Q24 42 12 52 Z" fill="#fef08a" opacity="0.72"/><path d="M22 48 Q32 26 42 48 Q32 41 22 48 Z" fill="#ef4444" opacity="0.85"/><circle cx="32" cy="36" r="4.5" fill="#ffffff"/>`;
      topSvg = `<path d="M7 40 Q1 24 14 18 M57 40 Q63 24 50 18" fill="none" stroke="#fb923c" stroke-width="3.2" stroke-linecap="round"/>`;
    } else if (nft.pat === 'nebula') {
      patternSvg = `<ellipse cx="32" cy="36" rx="22" ry="12" fill="#c026d3" opacity="0.4" transform="rotate(-30 32 36)"/><polygon points="32,15 44,36 32,57 20,36" fill="none" stroke="#67e8f9" stroke-width="2.5"/><circle cx="32" cy="36" r="5" fill="#ffffff" opacity="0.9"/><circle cx="19" cy="24" r="2" fill="#fef08a"/><circle cx="46" cy="48" r="2.2" fill="#f0abfc"/>`;
      topSvg = `<circle cx="32" cy="6" r="3" fill="#67e8f9" stroke="#ffffff" stroke-width="1"/>`;
    } else if (nft.pat === 'dragon') {
      patternSvg = `<path d="M12 28 Q22 36 32 28 Q42 36 52 28 M10 40 Q21 48 32 40 Q43 48 54 40 M14 52 Q23 60 32 52 Q41 60 50 52" fill="none" stroke="${nft.patCol}" stroke-width="2.8" stroke-linecap="round"/><polygon points="32,16 37,26 32,34 27,26" fill="#ef4444" stroke="#f5c518" stroke-width="1.4"/>`;
      topSvg = `<path d="M22 10 L26 2 L32 8 L38 2 L42 10" fill="none" stroke="#f5c518" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
    } else if (nft.pat === 'singularity') {
      patternSvg = `<circle cx="32" cy="38" r="11" fill="#000000" stroke="#a855f7" stroke-width="2.8"/><ellipse cx="32" cy="38" rx="26" ry="7" fill="none" stroke="#fde047" stroke-width="2.8" transform="rotate(-18 32 38)"/><ellipse cx="32" cy="38" rx="22" ry="5" fill="none" stroke="#38bdf8" stroke-width="1.5" transform="rotate(18 32 38)" opacity="0.8"/>`;
      topSvg = `<ellipse cx="32" cy="38" rx="29" ry="8" fill="none" stroke="#fde047" stroke-width="1.6" stroke-dasharray="6 4" transform="rotate(-18 32 38)" opacity="0.8"/>`;
    } else if (nft.pat === 'chronos') {
      patternSvg = `<circle cx="32" cy="38" r="14" fill="none" stroke="${nft.patCol}" stroke-width="2.6"/><circle cx="32" cy="38" r="10" fill="none" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="2.5 2.5"/><line x1="32" y1="38" x2="32" y2="27" stroke="#fef08a" stroke-width="2.6" stroke-linecap="round"/><line x1="32" y1="38" x2="40" y2="41" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="38" r="2.5" fill="#f5c518"/>`;
      topSvg = `<ellipse cx="32" cy="5" rx="16" ry="3.2" fill="none" stroke="#fde047" stroke-width="2.2"/>`;
    } else if (nft.pat === 'omniverse') {
      patternSvg = `<path d="M32 16 L36 31 L50 36 L36 41 L32 56 L28 41 L14 36 L28 31 Z" fill="#ffffff" opacity="0.92"/><ellipse cx="32" cy="36" rx="23" ry="8" fill="none" stroke="#67e8f9" stroke-width="2" transform="rotate(-25 32 36)"/><ellipse cx="32" cy="36" rx="23" ry="8" fill="none" stroke="#f0abfc" stroke-width="2" transform="rotate(25 32 36)"/><circle cx="19" cy="23" r="2.4" fill="#fef08a"/><circle cx="46" cy="23" r="2.4" fill="#67e8f9"/><circle cx="20" cy="53" r="2.2" fill="#f0abfc"/><circle cx="45" cy="52" r="2.4" fill="#fef08a"/>`;
      topSvg = `<ellipse cx="32" cy="4" rx="20" ry="3.6" fill="none" stroke="#fde047" stroke-width="2.4"/><polygon points="20,15 23,5 28,11 32,3 36,11 41,5 44,15" fill="#f5c518" stroke="#ffffff" stroke-width="1.3" stroke-linejoin="round"/>`;
    }

    const darkFace = (nft.id === 'obsidian_gold' || nft.id === 'solar_eclipse' || nft.id === 'void_singularity' || nft.id === 'nebula_prism');
    const eyeCol = darkFace ? '#fef08a' : '#2e1a0f';
    const customArtImg = (nft.custom && nft.artDataUrl)
      ? `<image href="${nft.artDataUrl}" x="0" y="0" width="64" height="78" preserveAspectRatio="none"/>`
      : '';
    const faceSvg = nft.custom ? '' : `
        <circle cx="24" cy="48" r="2.4" fill="${eyeCol}"/>
        <circle cx="40" cy="48" r="2.4" fill="${eyeCol}"/>
        <circle cx="23.2" cy="47.1" r="0.85" fill="#ffffff"/>
        <circle cx="39.2" cy="47.1" r="0.85" fill="#ffffff"/>
        <path d="M28.5 52 Q32 55.2 35.5 52" fill="none" stroke="${eyeCol}" stroke-width="2" stroke-linecap="round"/>`;

    return `
      <svg viewBox="0 0 64 78" width="${size}" height="${Math.round(size * 1.2)}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="${uid}" cx="32%" cy="24%" r="74%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="20%" stop-color="${nft.c1}"/>
            <stop offset="92%" stop-color="${nft.c2}"/>
          </radialGradient>
          <clipPath id="${uid}_clip">
            <path d="M32 10 C48 10 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 10 32 10 Z"/>
          </clipPath>
        </defs>
        <path d="M32 10 C48 10 57 27 57 47 C57 62 46.5 72 32 72 C17.5 72 7 62 7 47 C7 27 16 10 32 10 Z"
              fill="url(#${uid})" stroke="${rimStroke}" stroke-width="2.8" stroke-linejoin="round"/>
        <g clip-path="url(#${uid}_clip)">${patternSvg}${customArtImg}</g>
        ${topSvg}
        <ellipse cx="22" cy="24" rx="5.5" ry="10.5" fill="#ffffff" opacity="0.48" transform="rotate(-18 22 24)"/>
        ${faceSvg}
      </svg>
    `;
  }

  // ==================== 5 BALANCED NFT CASES (100% по номиналу) ====================
  const NFT_CASES = [
    {
      id: 'basic_case',
      name: 'Базовый кейс',
      price: 1200,
      oddsText: 'Обычное 90.6% • Редкое 8.6% • Эпическое 0.75% • Легендарное 0.05%',
      weights: [
        { rarity: 'common', w: 90.6 },
        { rarity: 'rare', w: 8.6 },
        { rarity: 'epic', w: 0.75 },
        { rarity: 'legendary', w: 0.05 }
      ]
    },
    {
      id: 'aristocrat_case',
      name: 'Аристократический кейс',
      price: 8500,
      oddsText: 'Обычное 35% • Редкое 45.3% • Эпическое 16.5% • Легендарное 3% • Мифическое 0.2%',
      weights: [
        { rarity: 'common', w: 35.0 },
        { rarity: 'rare', w: 45.3 },
        { rarity: 'epic', w: 16.5 },
        { rarity: 'legendary', w: 3.0 },
        { rarity: 'mythic', w: 0.2 }
      ]
    },
    {
      id: 'imperial_case',
      name: 'Императорский кейс',
      price: 45000,
      oddsText: 'Редкое 22.7% • Эпическое 50% • Легендарное 23.5% • Мифическое 3.8%',
      weights: [
        { rarity: 'rare', w: 22.7 },
        { rarity: 'epic', w: 50.0 },
        { rarity: 'legendary', w: 23.5 },
        { rarity: 'mythic', w: 3.8 }
      ]
    },
    {
      id: 'immortal_case',
      name: 'Кейс Бессмертных',
      price: 320000,
      oddsText: 'Легендарное 56.5% • Мифическое 38.2% • Бессмертное 5.2% • Божественное 0.1%',
      weights: [
        { rarity: 'legendary', w: 56.5 },
        { rarity: 'mythic', w: 38.2 },
        { rarity: 'immortal', w: 5.2 },
        { rarity: 'divine', w: 0.1 }
      ]
    },
    {
      id: 'divine_case',
      name: 'Божественный кейс',
      price: 2500000,
      oddsText: 'Мифическое 40.5% • Бессмертное 52% • Божественное 7.25% • Абсолют 0.25%',
      weights: [
        { rarity: 'mythic', w: 40.5 },
        { rarity: 'immortal', w: 52.0 },
        { rarity: 'divine', w: 7.25 },
        { rarity: 'secret', w: 0.25 }
      ]
    }
  ];

  // Match expected catalogue value while keeping the existing rarity order.
  for (const box of NFT_CASES) {
    const tiers = box.weights;
    for (const tier of tiers) {
      tier.pool = NFT_CATALOG.filter(n=>n.rarity===tier.rarity && !n.maxSupply && !n.custom && !n.crafted && !isUpgradedModel(n));
      tier.mean = tier.pool.reduce((a,n)=>a+n.price,0)/tier.pool.length;
    }
    const total = tiers.reduce((a,x)=>a+x.w,0);
    const mean = tiers.reduce((a,x)=>a+x.w*x.mean,0)/total;
    const edge = mean > box.price ? tiers[0] : tiers[tiers.length-1];
    const mix = (box.price-mean)/(edge.mean-mean);
    if (!(mix>=0 && mix<=1)) throw Error('Invalid case prices '+box.id);
    for(const tier of tiers) tier.w=100*((1-mix)*tier.w/total+(tier===edge?mix:0));
    box.oddsText = tiers.map(x=>(RARITY_LABELS[x.rarity]||x.rarity)+' '+Number(x.w.toFixed(4))+'%').join(' • ');
  }
  function rollCaseNft(caseDef) {
    const totalW = caseDef.weights.reduce((s, x) => s + x.w, 0);
    let r = Math.random() * totalW;
    let chosenRarity = caseDef.weights[0].rarity;
    for (const item of caseDef.weights) {
      r -= item.w;
      if (r <= 0) { chosenRarity = item.rarity; break; }
    }
    const pool = NFT_CATALOG.filter(n => n.rarity === chosenRarity && !n.maxSupply && n.rarity !== 'limited' && !n.custom && !n.crafted && !isUpgradedModel(n));
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // ==================== PROFILE, AVATAR & NICKNAME COLOR UI ====================
  const NICK_COLOR_COST = 10000;
  const MIX_PALETTE = ['#facc15', '#38bdf8', '#fb7185', '#4ade80', '#c084fc', '#fb923c', '#2dd4bf', '#f472b6'];
  const NICK_COLORS = [
    { id: 'default',  name: 'Стандарт', hex: '#f5f3ef', free: true },
    { id: 'gold',     name: 'Золото',   hex: '#facc15', cost: 10000 },
    { id: 'emerald',  name: 'Изумруд',  hex: '#34d399', cost: 10000 },
    { id: 'sapphire', name: 'Сапфир',   hex: '#38bdf8', cost: 10000 },
    { id: 'amethyst', name: 'Аметист',  hex: '#c084fc', cost: 10000 },
    { id: 'amber',    name: 'Янтарь',   hex: '#fb923c', cost: 10000 },
    { id: 'sakura',   name: 'Сакура',   hex: '#f472b6', cost: 10000 },
    { id: 'mint',     name: 'Мята',     hex: '#2dd4bf', cost: 10000 },
    { id: 'crimson',  name: 'Алый',     hex: '#ef4444', cost: 10000 },
    { id: 'mix',      name: 'Микс',     hex: '#facc15', cost: 100000, multi: true }
  ];

  function escapeNickHtml(s) {
    return String(s || '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  }

  function getNickColorHex(colorId) {
    if (!colorId || colorId === 'default' || colorId === 'mix') return '';
    const found = NICK_COLORS.find(c => c.id === colorId);
    return found ? found.hex : '';
  }

  const FOUNDER_SID = 716;

  function renderColoredNickHTML(nickText, colorId) {
    const raw = String(nickText || 'Игрок');
    if (colorId === 'mix') {
      let ci = 0;
      return [...raw].map(ch => {
        if (ch === ' ') return ' ';
        const col = MIX_PALETTE[ci % MIX_PALETTE.length];
        ci++;
        return `<span style="color:${col}">${escapeNickHtml(ch)}</span>`;
      }).join('');
    }
    const hex = getNickColorHex(colorId);
    const esc = escapeNickHtml(raw);
    return hex ? `<span style="color:${hex}">${esc}</span>` : esc;
  }

  const headerAvatarEl = document.getElementById('headerAvatar');
  const headerNickEl = document.getElementById('headerNick');
  const nickInput = document.getElementById('nickInput');
  const saveNickBtn = document.getElementById('saveNickBtn');
  const bioInput = document.getElementById('bioInput');
  const saveBioBtn = document.getElementById('saveBioBtn');
  const avatarGrid = document.getElementById('avatarPickerGrid');
  const nickColorGrid = document.getElementById('nickColorGrid');

  const headerCache = {};
  function renderProfileHeader() {
    const st = CasinoApp.getState();
    // Auto-reset NFT avatar if the player no longer owns that NFT
    if (typeof st.profile.avatarId === 'string' && st.profile.avatarId.startsWith('nft:')) {
      const parts = st.profile.avatarId.split(':');
      const reqId = parts[1] || '';
      const reqBg = parts[2] || '';
      const owned = reqId.startsWith('custom_') ? st.studioAvatars : st.nfts;
      const stillOwns = (owned || []).some(x => x && x.id === reqId && (!reqBg || (x.backdropId || '') === reqBg));
      if (!stillOwns) {
        st.profile.avatarId = 'count';
        CasinoApp.saveState();
      }
    }
    const avatar = st.profile.avatarId;
    const avatarDef = typeof avatar === 'string' && avatar.startsWith('nft:')
      ? getNftDef(avatar.split(':')[1]) : null;
    if (headerCache.avatar !== avatar || headerCache.def !== avatarDef ||
        headerCache.backgrounds !== window.CasinoNftBackdrops || !headerAvatarEl.firstChild) {
      headerAvatarEl.innerHTML = renderAvatarSVG(avatar, 32);
      headerCache.avatar = avatar;
      headerCache.def = avatarDef;
      headerCache.backgrounds = window.CasinoNftBackdrops;
    }

    const nick = st.profile.nick || 'Игрок';
    const isFounder = Boolean(CasinoApp.isFounder && CasinoApp.isFounder()) || getMyShortId() === FOUNDER_SID;
    const nickHtml = renderColoredNickHTML(nick, st.profile.nickColor || '', isFounder);
    // Cloud sync can replace the nickname with a plain text node.
    if (headerCache.nickHtml !== nickHtml || headerCache.nickNode !== headerNickEl.firstChild) {
      headerNickEl.style.color = '';
      headerNickEl.innerHTML = nickHtml;
      headerCache.nickHtml = nickHtml;
      headerCache.nickNode = headerNickEl.firstChild;
    }
    if (document.activeElement !== nickInput && nickInput.value !== nick) nickInput.value = nick;
    const bio = st.profile.bio || '';
    if (bioInput && document.activeElement !== bioInput && bioInput.value !== bio) bioInput.value = bio;
  }

  const profileColors = [
    ['default','Оригинал','',''],
    ['honey','Мёд','#ffb520','#783308'],
    ['coral','Коралл','#ff745c','#842039'],
    ['berry','Малина','#fb5192','#741448'],
    ['lilac','Сирень','#bc83ff','#481981'],
    ['sky','Лазурь','#54cfff','#103e88'],
    ['jade','Нефрит','#40e2b2','#065449'],
    ['leaf','Лайм','#b4de56','#345415'],
    ['indigo','Индиго','#727aff','#271455'],
    ['graphite','Графит','#a3acbd','#282c39']
  ];
  const profileColorCost = 10000;
  function applyProfileColor(el, id) {
    const color = profileColors.find(c => c[0] === id);
    el.classList.toggle('custom-profile-color', Boolean(color?.[2]));
    el.style.setProperty('--profile-glow',color?.[2] || '');
    el.style.setProperty('--profile-shade',color?.[3] || '');
  }
  function renderProfileColors(editor = false) {
    const grid = document.getElementById(editor ? 'myProfileColors' : 'closetColors');
    const profile = CasinoApp.getState().profile;
    const unlocked = Array.isArray(profile.unlockedProfileColors) ? profile.unlockedProfileColors : [];
    grid.replaceChildren();
    for (const [id,name] of profileColors) {
      const owned = id === 'default' || unlocked.includes(id);
      if (editor ? !owned : (shopping === owned)) continue;
      const active = (profile.profileColor || 'default') === id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('aria-pressed',String(active));
      applyProfileColor(btn,id);
      btn.innerHTML = '<i aria-hidden="true"></i><strong>'+name+'</strong><small>'+
        (active ? 'Выбран' : owned ? 'Применить' : '10 000 🥚')+'</small>';
      btn.onclick = () => {
        const current = CasinoApp.getState().profile;
        if (current !== profile || (current.profileColor || 'default') === id) return;
        if (id !== 'default' && !unlocked.includes(id)) {
          if (!confirm('Купить фон «'+name+'» за 10 000 золотых яиц и применить его?')) return;
          if (!CasinoApp.spend(profileColorCost)) {
            CasinoApp.toast('Недостаточно золотых яиц для покупки фона','error');
            return;
          }
          unlocked.push(id);
          current.unlockedProfileColors = unlocked;
          CasinoApp.logOperation('Фон профиля','Куплен фон «'+name+'»',-profileColorCost);
        }
        current.profileColor = id;
        CasinoApp.saveState();
        renderProfileColors(editor);
        CasinoApp.toast('Фон профиля — '+name,'info');
        window.CasinoCloud?.syncNow?.();
      };
      grid.append(btn);
    }
    if (!grid.childElementCount) grid.textContent = shopping ? 'Все фоны уже у вас' : 'Пока нет купленных фонов';
  }
  const closet = document.getElementById('closetModal');
  const profileEditor = document.getElementById('profileModal');
  const cosmeticItems = document.getElementById('cosmeticItems');
  const profileItems = document.getElementById('profileItems');
  const shopItems = document.getElementById('shopItems');
  let shopping = false;
  function showCosmetics(tab) {
    const shop = tab === 'shop';
    shopping = shop;
    document.getElementById('paidStatus').hidden = tab !== 'mine';
    (shop ? shopItems : profileItems).append(cosmeticItems);
    profileEditor.querySelectorAll('[data-closet]').forEach(btn =>
      btn.setAttribute('aria-pressed',String(btn.dataset.closet === tab)));
    profileEditor.classList.toggle('view-cosmetics',!shop && tab !== 'profile');
    profileItems.hidden = shop || tab === 'profile';
    if (tab === 'profile') {
      renderProfileColors(true);
      return;
    }
    document.getElementById('starStore').hidden = !shop;
    document.getElementById('ownedArt').hidden = tab !== 'mine';
    document.getElementById('starWardrobe').hidden = shop || !document.getElementById('starItems').childElementCount;
    (shop ? closet : profileEditor).querySelector('.modal-box').scrollTop = 0;
    renderProfileColors();
    renderNickColorPicker();
    renderAvatarPicker();
    window.NovaBox?.open();
  }
  profileEditor.querySelectorAll('[data-closet]').forEach(btn =>
    btn.onclick = () => showCosmetics(btn.dataset.closet));
  function openCosmetics(tab) {
    CasinoAudio.chip();
    CasinoApp.openModal('closetModal');
    showCosmetics(tab);
  }
  document.getElementById('desktopStore').onclick = () => openCosmetics('shop');
  function renderNickColorPicker() {
    if (closet.classList.contains('hidden') && (profileEditor.classList.contains('hidden') || profileItems.hidden)) return;
    if (!nickColorGrid) return;
    const st = CasinoApp.getState();
    if (!Array.isArray(st.profile.unlockedNickColors)) st.profile.unlockedNickColors = [];
    const curId = st.profile.nickColor || 'default';
    nickColorGrid.innerHTML = '';

    NICK_COLORS.forEach(c => {
      const price = c.free ? 0 : (c.cost || NICK_COLOR_COST);
      const owned = Boolean(c.free) || st.profile.unlockedNickColors.includes(c.id);
      if (owned === shopping) return;
      const isAct = curId === c.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `nick-color-btn${isAct ? ' active' : ''}`;
      btn.style.setProperty('--nc-hex', c.hex);
      const dotStyle = c.multi
        ? 'background:conic-gradient(#facc15, #38bdf8, #fb7185, #4ade80, #c084fc, #fb923c, #facc15)'
        : '';
      const nameHtml = c.multi ? renderColoredNickHTML(c.name, 'mix') : c.name;
      btn.innerHTML = `
        <span class="nick-color-dot" style="${dotStyle}"></span>
        <span class="nick-color-name">${nameHtml}</span>
        <span class="nick-color-price">${isAct ? 'Активен' : (owned ? 'Выбрать' : `${CasinoApp.formatNum(price)} 🥚`)}</span>
      `;
      btn.addEventListener('click', async () => {
        if (curId === c.id) return;
        if (!owned) {
          if (!confirm(`Купить цвет ника «${c.name}» за ${CasinoApp.formatNum(price)} золотых яиц?`)) return;
          if (!CasinoApp.spend(price)) {
            CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(price)} 🥚)!`, 'error');
            return;
          }
          st.profile.unlockedNickColors.push(c.id);
          CasinoApp.logOperation('Цвет ника', `Куплен цвет «${c.name}»`, -price);
          CasinoApp.toast(`Цвет ника «${c.name}» куплен и активирован!`, 'win');
          CasinoAudio.winTier(c.multi ? 10 : 25);
        } else {
          CasinoAudio.chip();
          CasinoApp.toast(`Цвет ника изменён на «${c.name}»`, 'info');
        }
        st.profile.nickColor = c.id === 'default' ? '' : c.id;
        CasinoApp.saveState();
        renderProfileHeader();
        renderNickColorPicker();
        renderExplorer();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) {
          await window.CasinoCloud.syncNow();
          if (window.CasinoCloud.refresh) window.CasinoCloud.refresh();
        }
      });
      nickColorGrid.appendChild(btn);
    });
    if (!nickColorGrid.childElementCount) nickColorGrid.textContent = 'Все цвета уже у вас';
  }

  const nftAvatarGrid = document.getElementById('nftAvatarPickerGrid');
  const nftPinPickerGrid = document.getElementById('nftPinPickerGrid');
  const pinnedNftCountLabel = document.getElementById('pinnedNftCountLabel');

  const PIN_PAGE_SIZE = 12;
  function renderPinnedNftPicker(force = false) {
    if (!nftPinPickerGrid) return;
    const profileModalEl = document.getElementById('profileModal');
    if (!force && (!profileModalEl || profileModalEl.classList.contains('hidden'))) return;
    const st = CasinoApp.getState();
    const ownedNfts = Array.isArray(st.nfts) ? st.nfts.slice(6) : [];
    const ownedSet = new Set(ownedNfts.map(x => x && x.uid));
    const validPinned = (st.profile.pinnedNfts || []).filter(u => ownedSet.has(u)).slice(0, 1);
    if (pinnedNftCountLabel) {
      pinnedNftCountLabel.textContent = `(${validPinned.length}/1)`;
    }
    nftPinPickerGrid.innerHTML = '';

    if (ownedNfts.length === 0) {
      nftPinPickerGrid.innerHTML = '<div class="nft-avatar-empty">Выбор у ника откроется, когда у тебя будет больше шести NFT.</div>';
      return;
    }

    // Show pinned items first so players with 1000+ NFTs can unpin instantly
    const pinRank = new Map(validPinned.map((u, i) => [u, i]));
    const ordered = ownedNfts.filter(Boolean).slice().sort((a, b) => {
      const ra = pinRank.has(a.uid) ? pinRank.get(a.uid) : 9999;
      const rb = pinRank.has(b.uid) ? pinRank.get(b.uid) : 9999;
      return ra - rb;
    });

    let cursor = 0;
    const appendBatch = () => {
      const oldMore = nftPinPickerGrid.querySelector('.inv-load-more-wrap');
      if (oldMore) oldMore.remove();
      const frag = document.createDocumentFragment();
      const end = Math.min(cursor + PIN_PAGE_SIZE, ordered.length);
      for (let i = cursor; i < end; i++) {
        const item = ordered[i];
        const def = getNftDef(item.id);
        if (!def) continue;
        const pinIdx = validPinned.indexOf(item.uid);
        const isPinned = pinIdx !== -1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `avatar-option${isPinned ? ' active' : ''}`;
        const tagHtml = isPinned
          ? `<span class="avatar-price-tag">📌 #${item.serial}</span>`
          : `<span class="avatar-price-tag" style="opacity:0.7">#${item.serial}</span>`;
        const pinAvKey = item.backdropId ? `nft:${def.id}:${item.backdropId}` : `nft:${def.id}`;
        btn.innerHTML = `${renderAvatarSVG(pinAvKey, 52)}<span>${def.name}</span>${tagHtml}`;
        btn.title = isPinned ? `Снять с закрепления: ${def.name} #${item.serial}` : `Закрепить: ${def.name} #${item.serial}`;
        btn.addEventListener('click', async () => {
          const curSt = CasinoApp.getState();
          const curSet = new Set((curSt.nfts || []).slice(6).map(x => x && x.uid));
          const curValid = (curSt.profile.pinnedNfts || []).filter(u => curSet.has(u)).slice(0, 1);
          if (!curSet.has(item.uid)) return;
          CasinoAudio.chip();
          if (curValid.includes(item.uid)) {
            curSt.profile.pinnedNfts = curValid.filter(u => u !== item.uid);
            CasinoApp.toast(`Снято с закрепления: «${def.name}» #${item.serial}`, 'info');
          } else {
            curSt.profile.pinnedNfts = [item.uid];
            CasinoApp.toast(`Закреплено NFT «${def.name}» #${item.serial}`, 'win');
          }
          CasinoApp.saveState();
          renderProfileHeader();
          renderPinnedNftPicker(true);
          if (window.CasinoCloud && window.CasinoCloud.syncNow) {
            await window.CasinoCloud.syncNow();
            if (window.CasinoCloud.refresh) window.CasinoCloud.refresh();
          }
        });
        frag.appendChild(btn);
      }
      cursor = end;
      if (cursor < ordered.length) {
        const rem = ordered.length - cursor;
        const wrap = document.createElement('div');
        wrap.className = 'inv-load-more-wrap';
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'btn-secondary btn-sm';
        moreBtn.textContent = `Показать ещё (${Math.min(PIN_PAGE_SIZE, rem)} из ${rem})`;
        moreBtn.addEventListener('click', () => { CasinoAudio.chip(); appendBatch(); });
        wrap.appendChild(moreBtn);
        frag.appendChild(wrap);
      }
      nftPinPickerGrid.appendChild(frag);
    };
    appendBatch();
  }

  function renderAvatarPicker() {
    if (closet.classList.contains('hidden') && (profileEditor.classList.contains('hidden') || profileItems.hidden)) return;
    const st = CasinoApp.getState();
    if (!Array.isArray(st.profile.unlockedAvatars)) st.profile.unlockedAvatars = [];
    avatarGrid.innerHTML = '';
    AVATARS.forEach(av => {
      const price = av.free ? 0 : (av.cost || AVATAR_PREMIUM_COST);
      const owned = Boolean(av.free) || st.profile.unlockedAvatars.includes(av.id);
      if (owned === shopping) return;
      const isAct = st.profile.avatarId === av.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-option${isAct ? ' active' : ''}${av.premium ? ' premium' : ''}${av.premium && owned ? ' owned-prem' : ''}`;
      const tagHtml = av.premium
        ? `<span class="avatar-price-tag">${isAct ? 'Активен' : (owned ? 'Куплен' : `${CasinoApp.formatNum(price)} 🥚`)}</span>`
        : '';
      btn.innerHTML = `${renderAvatarSVG(av.id, 52)}<span>${av.name}</span>${tagHtml}`;
      btn.addEventListener('click', async () => {
        if (st.profile.avatarId === av.id) return;
        if (!owned) {
          if (!confirm(`Купить премиум-аватар «${av.name}» за ${CasinoApp.formatNum(price)} золотых яиц?`)) return;
          if (!CasinoApp.spend(price)) {
            CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(price)} 🥚)!`, 'error');
            return;
          }
          st.profile.unlockedAvatars.push(av.id);
          CasinoApp.logOperation('Аватар', `Куплен премиум-аватар «${av.name}»`, -price);
          CasinoApp.toast(`Премиум-аватар «${av.name}» куплен и установлен!`, 'win');
          CasinoAudio.winTier(20);
        } else {
          CasinoAudio.chip();
        }
        st.profile.avatarId = av.id;
        CasinoApp.saveState();
        renderProfileHeader();
        renderAvatarPicker();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) {
          await window.CasinoCloud.syncNow();
          if (window.CasinoCloud.refresh) window.CasinoCloud.refresh();
        }
      });
      avatarGrid.appendChild(btn);
    });

    if (!avatarGrid.childElementCount) avatarGrid.textContent = 'Все аватарки за яйца уже у вас';
    if (shopping) return;
    window.NovaBox?.renderOwned();
    // Owned NFT eggs as custom avatar
    if (nftAvatarGrid) {
      nftAvatarGrid.innerHTML = '';
      const seenKeys = new Set();
      const uniqueEntries = [];
      [...(st.studioAvatars || []), ...(st.nfts || [])].forEach(item => {
        if (!item) return;
        const def = getNftDef(item.id);
        if (!def) return;
        const bgId = item.backdropId || '';
        const avKey = bgId ? `nft:${def.id}:${bgId}` : `nft:${def.id}`;
        if (seenKeys.has(avKey)) return;
        seenKeys.add(avKey);
        uniqueEntries.push({ def, bgId, avKey,serial:Number(item.serial)||0 });
      });

      if (uniqueEntries.length === 0) {
        nftAvatarGrid.innerHTML = '<div class="nft-avatar-empty">Купите любое NFT-яйцо, чтобы поставить его на аватар!</div>';
      } else {
        let nextAvatar=0;
        const appendAvatars=()=>{
        const batch=uniqueEntries.slice(nextAvatar,nextAvatar+16);
        nextAvatar+=batch.length;
        batch.forEach(({ def, bgId, avKey, serial }) => {
          const isAct = st.profile.avatarId === avKey;
          const bgDef = (bgId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(bgId) : null;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `avatar-option${isAct ? ' active' : ''}`;
          btn.innerHTML = renderAvatarSVG(avKey, 52);
          const label = document.createElement('span');
          label.textContent = def.name;
          btn.appendChild(label);
          if (def.custom || bgDef) {
            const tag = document.createElement('span');
            tag.className = 'avatar-price-tag';
            tag.textContent = def.custom ? '✨ Эксклюзив'+(serial?' #'+serial:'') : '🎨 ' + bgDef.name;
            btn.appendChild(tag);
          }
          btn.addEventListener('click', async () => {
            if (st.profile.avatarId === avKey) return;
            st.profile.avatarId = avKey;
            CasinoApp.saveState();
            CasinoAudio.chip();
            CasinoApp.toast(`Установлена аватарка «${def.name}»`, 'win');
            renderProfileHeader();
            renderAvatarPicker();
            if (window.CasinoCloud && window.CasinoCloud.syncNow) {
              await window.CasinoCloud.syncNow();
              if (window.CasinoCloud.refresh) window.CasinoCloud.refresh();
            }
          });
          nftAvatarGrid.appendChild(btn);
        });
        if(nextAvatar<uniqueEntries.length){
          const more=document.createElement('button');
          more.type='button';more.className='btn-secondary btn-sm';
          more.style.gridColumn='1/-1';
          more.textContent='Показать ещё · '+(uniqueEntries.length-nextAvatar);
          more.onclick=()=>{more.remove();appendAvatars()};
          nftAvatarGrid.appendChild(more);
        }
        };
        appendAvatars();
      }
    }
  }

  saveNickBtn.addEventListener('click', async () => {
    if (CasinoApp.isNickLocked && CasinoApp.isNickLocked()) {
      CasinoApp.toast('Смена никнейма для этого аккаунта отключена', 'error');
      return;
    }
    const st = CasinoApp.getState();
    const val = nickInput.value.trim().replace(/\s+/g, ' ').slice(0, 18);
    if (!val) {
      CasinoApp.toast('Введите корректный никнейм', 'error');
      return;
    }
    saveNickBtn.disabled = true;
    try {
      if (window.CasinoCloud && window.CasinoCloud.isNickTaken) {
        const taken = await window.CasinoCloud.isNickTaken(val);
        if (taken) {
          CasinoApp.toast('Этот никнейм уже занят другим игроком!', 'error');
          return;
        }
      }
      st.profile.nick = val;
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) {
        await window.CasinoCloud.syncNow();
      }
      CasinoAudio.chip();
      renderProfileHeader();
      CasinoApp.toast('Никнейм обновлён', 'win');
    } finally {
      saveNickBtn.disabled = false;
    }
  });

  saveBioBtn?.addEventListener('click', async () => {
    const st = CasinoApp.getState();
    const val = (bioInput ? bioInput.value : '').trim().replace(/\s+/g, ' ').slice(0, 120);
    st.profile.bio = val;
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.syncNow) {
      await window.CasinoCloud.syncNow();
    }
    CasinoAudio.chip();
    CasinoApp.toast(val ? 'Описание профиля сохранено!' : 'Описание профиля очищено', 'win');
  });

  // Fast, lightweight refresh ONLY for Profile Settings modal (no network calls, no Shop/Inventory re-render!)
  function refreshProfileModal() {
    showCosmetics('profile');
    renderPinnedNftPicker();
    const st = CasinoApp.getState();
    if (nickInput) nickInput.value = st.profile.nick || 'Игрок';
    if (bioInput) bioInput.value = st.profile.bio || '';
    renderNickColorPicker();
    renderAvatarPicker();
  }

  // ==================== HOLOGRAPHIC CARD INSPECTOR (COLOR-MATCHED & TIERED SPARKLES) ====================
  const holoCard = document.getElementById('holoCard');
  const holoGlare = document.getElementById('holoGlare');
  const holoRarity = document.getElementById('holoRarity');
  const holoArt = document.getElementById('holoArt');
  const holoName = document.getElementById('holoName');
  const holoPrice = document.getElementById('holoPrice');

  let activeHoloNft = null;

  function buildSparklesHTML(rarity, col1, col2, pat = '') {
    let glyphs = ['✦', '✧'];
    let palette = ['#ffffff', col1, col2];
    let n = 10;

    if (pat === 'ny_blizzard') {
      glyphs = ['❄', '❅', '❆', '✦']; palette = ['#fb923c', '#fde047', '#ffffff', '#fed7aa', '#f97316']; n = 30;
    } else if (pat === 'craft_vampire') {
      glyphs = ['🦇', '✦', '◆', '✧']; palette = ['#ef4444', '#dc2626', '#fca5a5', '#fde047', '#991b1b']; n = 34;
    } else if (pat === 'craft_angel') {
      glyphs = ['✨', '✦', '★', '✧']; palette = ['#eab308', '#f59e0b', '#fbbf24', '#38bdf8', '#ca8a04']; n = 32;
    } else if (pat === 'craft_cat') {
      glyphs = ['🐾', '♡', '★', '✦']; palette = ['#ffffff', '#fef08a', '#fbcfe8', '#fed7aa', '#fde047']; n = 30;
    } else if (pat === 'craft_synthwave') {
      glyphs = ['⚡', '◆', '✦', '✧']; palette = ['#22d3ee', '#ec4899', '#fde047', '#c084fc', '#ffffff']; n = 30;
    } else if (pat === 'bronze_upg') {
      glyphs = ['✦', '✧', '★', '·']; palette = ['#fff7d6', '#fcd34d', '#eccba3', '#ffffff']; n = 24;
    } else if (pat === 'craft_champagne') {
      glyphs = ['🫧', '✦', '○', '★']; palette = ['#ffffff', '#fef08a', '#fde047', '#fefce8', '#fca5a5']; n = 28;
    } else if (pat === 'ny_frozen_gem') {
      glyphs = ['❄', '❅', '❆', '◆']; palette = ['#f43f5e', '#facc15', '#22c55e', '#38bdf8', '#c084fc', '#ffffff']; n = 30;
    } else if (pat === 'ny_gudetama') {
      glyphs = ['❄', '❅', '❆', '★']; palette = ['#ef4444', '#fde047', '#4ade80', '#ffffff', '#bae6fd']; n = 32;
    } else if (pat === 'phoenix' || pat === 'ring') {
      glyphs = ['✦', '✴', '•']; palette = ['#fde047', '#fb923c', '#ef4444', '#ffffff']; n = 24;
    } else if (pat === 'dragon') {
      glyphs = ['◆', '✦', '✧']; palette = ['#4ade80', '#10b981', '#fde047', '#ffffff']; n = 24;
    } else if (pat === 'nebula' || pat === 'singularity' || pat === 'galaxy') {
      glyphs = ['★', '✦', '✧', '·']; palette = ['#67e8f9', '#f0abfc', '#fde047', '#ffffff']; n = 26;
    } else if (pat === 'crown' || pat === 'omniverse' || pat === 'filigree') {
      glyphs = ['✦', '★', '◆']; palette = ['#fde047', '#f5c518', '#ffffff', col1]; n = 24;
    } else if (rarity === 'custom') {
      glyphs = ['✦', '★', '◆', '✧']; palette = ['#fde047', '#38bdf8', '#f472b6', '#c084fc', '#ffffff']; n = 32;
    } else if (rarity === 'secret') {
      glyphs = ['✦', '★', '✧']; palette = ['#ff5e5e', '#fbbf24', '#4ade80', '#38bdf8', '#c084fc', '#f472b6', '#ffffff']; n = 38;
    } else {
      const countMap = { common: 5, rare: 8, epic: 12, legendary: 18, mythic: 22, immortal: 26, divine: 34 };
      n = countMap[rarity] || 6;
    }

    let html = '<div class="holo-sparkles">';
    for (let i = 0; i < n; i++) {
      const left = 6 + ((i * 37) % 88);
      const top = 8 + ((i * 53) % 82);
      const delay = ((i * 0.24) % 2.4).toFixed(2);
      const size = 7 + (i % 5) * 2.5;
      const color = palette[i % palette.length];
      const glyph = glyphs[i % glyphs.length];
      html += `<span class="holo-spark" style="left:${left}%;top:${top}%;font-size:${size}px;color:${color};animation-delay:${delay}s">${glyph}</span>`;
    }
    html += '</div>';
    return html;
  }

  function attachUltraCardFX(el, nft) {
    if (!el || !nft || (!nft.crafted && !isUpgradedModel(nft))) return;
    // Inject live iridescent glare + twinkling sparkles directly on the card
    const glare = document.createElement('div');
    glare.className = 'craft-card-glare';
    el.appendChild(glare);

    const sparkWrap = document.createElement('div');
    sparkWrap.className = 'craft-card-sparkles';
    const palettes = {
      craft_vampire:   ['#ef4444', '#fca5a5', '#fde047', '#ffffff'],
      craft_angel:     ['#ffffff', '#fef08a', '#fde047', '#fef9c3'],
      craft_cat:       ['#fef08a', '#fed7aa', '#ffffff', '#fbcfe8'],
      craft_synthwave: ['#22d3ee', '#ec4899', '#fde047', '#ffffff'],
      craft_champagne: ['#ffffff', '#fef08a', '#fde047', '#fefce8'],
      bronze_upg:      ['#fff7d6', '#fcd34d', '#eccba3', '#ffffff']
    };
    const glyphsMap = {
      craft_vampire:   ['✦', '◆', '✧', '✴'],
      craft_angel:     ['✦', '★', '✧', '✴'],
      craft_cat:       ['★', '✦', '♡', '✧'],
      craft_synthwave: ['✦', '◆', '⚡', '✧'],
      craft_champagne: ['✦', '•', '○', '★']
    };
    const pal = palettes[nft.pat] || ['#ffffff', '#fde047'];
    const gl = glyphsMap[nft.pat] || ['✦', '✧'];
    const isSmallTile = el.classList.contains('craft-drop-tile');
    const sparkCount = isSmallTile ? 5 : 10;
    const edgeCoords = [
      [10, 14], [86, 16], [12, 74], [84, 72], [88, 44],
      [14, 44], [26, 12], [74, 12], [22, 84], [78, 84]
    ];
    let sHtml = '';
    for (let i = 0; i < sparkCount; i++) {
      const [left, top] = edgeCoords[i % edgeCoords.length];
      const delay = ((i * 0.38) % 2.4).toFixed(2);
      const sz = isSmallTile ? (7 + (i % 2) * 2) : (8 + (i % 3) * 2);
      sHtml += `<span class="craft-spark" style="left:${left}%;top:${top}%;font-size:${sz}px;color:${pal[i % pal.length]};animation-delay:${delay}s">${gl[i % gl.length]}</span>`;
    }
    sparkWrap.innerHTML = sHtml;
    el.appendChild(sparkWrap);

    el.addEventListener('pointermove', ev => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width));
      const py = Math.max(0, Math.min(1, (ev.clientY - r.top) / r.height));
      const rx = ((0.5 - py) * 14).toFixed(2);
      const ry = ((px - 0.5) * 14).toFixed(2);
      el.style.transform = `perspective(520px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px) scale(1.02)`;
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--mangle', `${Math.round(115 + (px - 0.5) * 120)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }

  function getSerialCap(def) {
    if (!def) return 10000;
    if (def.maxSupply) return def.maxSupply;
    if (def.serialCap) return def.serialCap;
    if (def.upgradedBronze) return 10000;
    if (def.upgradedAmethyst) return 1500;
    return 10000;
  }

  function getSerialPoolKey(nftId) {
    if (!nftId) return '';
    const def = getNftDef(nftId);
    if (def?.upgradeBase) return def.upgradeBase;
    return nftId;
  }

  function getGlobalUsedSerials(nftId,counts) {
    const used = new Set();
    let totalActive = 0;
    const def = nftId ? getNftDef(nftId) : null;
    const maxN = getSerialCap(def);
    const targetPool = getSerialPoolKey(nftId);
    const matches = id => {
      if(!counts)return !nftId||getSerialPoolKey(id)===targetPool;
      const pool=getSerialPoolKey(id);
      counts.set(pool,(counts.get(pool)||0)+1);
      return false;
    };
    const addSer = ser => {
      totalActive++;
      const n = Number(ser);
      if (n >= 1 && n <= maxN) used.add(Math.floor(n));
    };

    const st = CasinoApp.getState();
    const mySid = getMyShortId();

    // 1. Local inventory (authoritative for current player — instant release on sell/burn)
    (st.nfts || []).forEach(x => {
      if (x && matches(x.id)) addSer(x.serial);
    });

    // 2. Local active NFT deposits
    (st.deposits || []).forEach(d => {
      if (d && d.isNft && matches(d.nftId)) addSer(d.nftSerial);
    });

    // 3. All other players from live cache (including hidden accounts like #716 so their serials can NEVER be duplicated!)
    const players = (window.CasinoCloud && window.CasinoCloud.getAllSerialPlayers)
      ? window.CasinoCloud.getAllSerialPlayers()
      : ((window.CasinoCloud && window.CasinoCloud.getLeaderboardPlayers) ? window.CasinoCloud.getLeaderboardPlayers() : []);
    players.forEach(p => {
      if (!p || typeof p !== 'object') return;
      if (mySid > 0 && Number(p.shortId) === mySid) return;
      const owned = Array.isArray(p.ownedNfts)
        ? p.ownedNfts
        : (p.ownedNfts && typeof p.ownedNfts === 'object' ? Object.values(p.ownedNfts) : []);
      owned.forEach(x => {
        if (x && matches(x.id)) addSer(x.serial);
      });
    });

    // 4. Active market listings
    (cachedMarket || []).forEach(m => {
      if (m && m.status === 'active' && matches(m.nftId)) addSer(m.serial);
    });

    // 5. Pending offers
    (cachedOffers || []).forEach(o => {
      if (!o || o.status !== 'pending') return;
      getOfferNftsList(o).forEach(x => {
        if (x && matches(x.id)) addSer(x.serial);
      });
    });

    used.totalActive = totalActive;
    return used;
  }

  function generateUniqueSerial(nftId = null) {
    const def = nftId ? getNftDef(nftId) : null;
    const maxN = getSerialCap(def);
    const used = getGlobalUsedSerials(nftId);
    if ((used.totalActive || used.size) >= maxN || used.size >= maxN) return null;
    for (let i = 0; i < 80; i++) {
      const n = 1 + Math.floor(Math.random() * maxN);
      if (!used.has(n)) return n;
    }
    for (let n = 1; n <= maxN; n++) {
      if (!used.has(n)) return n;
    }
    return null;
  }

  function getRemainingSupply(nftId) {
    const def = nftId ? getNftDef(nftId) : null;
    if (!def) return 0;
    const maxN = getSerialCap(def);
    const used = getGlobalUsedSerials(nftId);
    return Math.max(0, maxN - (used.totalActive || used.size));
  }

  function createNftInstance(nftId, existingSerial = null, existingBackdropId = null) {
    const def = getNftDef(nftId);
    const maxN = getSerialCap(def);
    let ser = null;
    if (Number(existingSerial) >= 1) {
      ser = Math.floor(Number(existingSerial));
    } else {
      ser = generateUniqueSerial(nftId);
      if (!ser) {
        // Fallback strictly above maxN without ever colliding with an existing serial
        const used = getGlobalUsedSerials(nftId);
        let cand = maxN + 1;
        while (used.has(cand)) cand++;
        ser = cand;
      }
    }
    const inst = {
      uid: `${nftId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      id: nftId,
      serial: ser,
      receivedAt:Date.now(), unseen:true,
      holdAt: (window.CasinoCloud && window.CasinoCloud.now) ? window.CasinoCloud.now() : Date.now()
    };
    if (existingBackdropId) {
      inst.backdropId = existingBackdropId;
    } else if (def && (def.crafted || isUpgradedModel(def)) && window.CasinoNftBackdrops && window.CasinoNftBackdrops.rollBackdrop) {
      inst.backdropId = window.CasinoNftBackdrops.rollBackdrop().id;
    }
    return inst;
  }

  function ensureAllSerials() {
    const st = CasinoApp.getState();
    if (!Array.isArray(st.nfts)) return false;
    let changed = false;
    const usedById = new Map();
    st.nfts.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const def = getNftDef(item.id);
      const maxN = getSerialCap(def);
      const poolKey = getSerialPoolKey(item.id);
      if (!usedById.has(poolKey)) usedById.set(poolKey, new Set());
      const used = usedById.get(poolKey);
      const cur = Number(item.serial);
      if (cur >= 1 && cur <= maxN && !used.has(cur)) {
        used.add(cur);
      } else {
        const globalUsed = getGlobalUsedSerials(item.id);
        let n = null;
        // Restore Levsha's ny_frozen_gem #1697 -> #16 and хапексик's ny_blizzard #8353 -> #48
        if (item.id === 'ny_frozen_gem' && cur === 1697 && !used.has(16)) {
          n = 16;
        } else if (item.id === 'ny_blizzard' && cur === 8353 && !used.has(48)) {
          n = 48;
        } else {
          let tries = 0;
          while (tries < 80) {
            const cand = 1 + Math.floor(Math.random() * maxN);
            if (!used.has(cand) && !globalUsed.has(cand)) { n = cand; break; }
            tries++;
          }
          if (n === null) {
            for (let s = 1; s <= maxN; s++) {
              if (!used.has(s) && !globalUsed.has(s)) { n = s; break; }
            }
          }
          if (n === null) {
            for (let s = 1; s <= maxN; s++) {
              if (!used.has(s)) { n = s; break; }
            }
          }
          if (n === null) n = 1 + Math.floor(Math.random() * maxN);
        }
        item.serial = n;
        used.add(n);
        changed = true;
      }
      if (def && (def.crafted || isUpgradedModel(def)) && !item.backdropId && window.CasinoNftBackdrops && window.CasinoNftBackdrops.rollBackdrop) {
        let adoptedBg = null;
        let lbReady = true;
        const mySid = getMyShortId();
        if (mySid && window.CasinoCloud && window.CasinoCloud.getLeaderboardPlayers) {
          const allLb = window.CasinoCloud.getLeaderboardPlayers();
          if (!allLb || allLb.length === 0) {
            lbReady = false;
          } else {
            const meLb = allLb.find(p => p && Number(p.shortId) === mySid);
            const lbOwned = meLb && Array.isArray(meLb.ownedNfts) ? meLb.ownedNfts : [];
            const match = lbOwned.find(x => x && x.id === item.id && Number(x.serial) === Number(item.serial) && x.backdropId);
            if (match) adoptedBg = match.backdropId;
          }
        }
        if (lbReady) {
          item.backdropId = adoptedBg || window.CasinoNftBackdrops.rollBackdrop().id;
          changed = true;
        }
      }
    });
    if (changed) CasinoApp.saveState();
    return changed;
  }

  function showMonoBackdrops(nft, activeId) {
    const panel = document.getElementById('holoMono');
    if (!panel) return;
    const api = window.CasinoNftBackdrops;
    panel.open = false;
    panel.hidden = true;
    if (!api || !isUpgradedModel(nft)) return;
    const matches = api.BACKDROPS.map(bg => ({bg, bonus: api.getBackdropSellBonus(bg.id, nft)}))
      .filter(entry => entry.bonus.isMonochrome);
    if (!matches.length) return;
    const dot = bg => `<span aria-hidden="true" style="display:inline-block;width:12px;height:12px;vertical-align:middle;margin:0 1px;border-radius:50%;background:${api.getBackdropGradient(bg)};border:1px solid ${bg.id === activeId ? '#ffda72' : '#ffffff66'}"></span>`;
    document.getElementById('holoMonoChips').innerHTML = matches.map(({bg}) => dot(bg)).join('');
    document.getElementById('holoMonoNames').innerHTML = matches.map(({bg,bonus}) =>
      `<div>${dot(bg)} ${bg.name} · ${bonus.tag}${bg.id === activeId ? ' ✓' : ''}</div>`).join('');
    panel.hidden = false;
  }

  function openHoloInspector(nft, serial = null, backdropId = null) {
    showMonoBackdrops(nft, backdropId);
    activeHoloNft = nft;
    holoCard.className = `holo-card holo-rarity-${nft.rarity}${nft.crafted ? ' is-crafted-ultra craft-theme-' + nft.pat : ''}`;
    holoCard.style.setProperty('--hc1', nft.c1);
    holoCard.style.setProperty('--hc2', nft.c2);
    holoCard.style.setProperty('--hpat', nft.patCol || '#ffffff');
    holoCard.style.borderColor = (nft.custom || nft.crafted) ? (nft.borderColor || nft.c1 || '#e2e8f0') : nft.c1;
    holoCard.style.background = nft.cardBg ? `linear-gradient(160deg, ${nft.cardBg}, ${nft.cardBg2 || '#0d0b0a'})` : '';
    const appliedBg = (backdropId && window.CasinoNftBackdrops)
      ? window.CasinoNftBackdrops.applyBackdropToElement(holoCard, backdropId)
      : null;
    if (nft.crafted) {
      const glowCol = nft.craftGlow || `${nft.borderColor || nft.c1}aa`;
      holoCard.style.boxShadow = `0 0 50px ${glowCol}, 0 0 22px ${nft.borderColor || nft.c1}88, 0 24px 60px rgba(0, 0, 0, 0.94)`;
    } else if (nft.custom) {
      const glowCol = nft.borderColor || nft.cardBg || '#c084fc';
      holoCard.style.boxShadow = `0 0 38px ${glowCol}66, 0 24px 60px rgba(0, 0, 0, 0.85)`;
    } else if (nft.pat === 'ny_blizzard') {
      holoCard.style.boxShadow = '0 0 42px rgba(249, 115, 22, 0.65), 0 0 18px rgba(251, 146, 60, 0.45), 0 24px 60px rgba(0, 0, 0, 0.8)';
    } else {
      holoCard.style.boxShadow = '';
    }

    const rLbl = getRarityLabel(nft).toUpperCase();
    holoRarity.textContent = serial ? `${rLbl} • #${serial}` : rLbl;
    holoRarity.style.color = appliedBg
      ? (appliedBg.lightText ? '#ffffff' : '#1b1410')
      : (nft.custom
        ? (nft.rarityColor || nft.textColor || '#ffffff')
        : (nft.crafted ? (nft.pat === 'craft_angel' ? '#b45309' : '#ffffff') : nft.c1));
    holoArt.innerHTML = renderNftSVG(nft, 134);
    holoName.textContent = nft.name;
    holoName.style.color = appliedBg
      ? (appliedBg.lightText ? '#ffffff' : '#1b1410')
      : (nft.custom ? (nft.nameColor || nft.textColor || '') : '');
    const quote = getInstantSellQuote({ backdropId }, nft);
    holoPrice.textContent = cardPriceText(nft, quote);
    holoPrice.title = priceDetails(nft, quote);
    holoPrice.style.color = appliedBg
      ? (appliedBg.lightText ? '#fde68a' : '#4a2b0a')
      : (nft.custom ? (nft.subColor || nft.textColor || '') : '');
    holoCard.querySelector('.holo-backdrop-tag')?.remove();
    if (appliedBg) {
      const bgTag = document.createElement('div');
      bgTag.className = 'holo-backdrop-tag';
      bgTag.textContent = `🎨 ${appliedBg.name} (${appliedBg.chancePct})` + bonusCaption(nft, quote);
      holoPrice.insertAdjacentElement('afterend', bgTag);
    }
    holoCard.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';

    // Refresh unique per-egg sparkles inside card
    holoCard.querySelector('.holo-sparkles')?.remove();
    holoCard.insertAdjacentHTML('beforeend', buildSparklesHTML(nft.rarity, nft.c1, nft.patCol || '#ffffff', nft.pat || ''));

    updateHoloGlare(0.5, 0.45);
    CasinoApp.openModal('nftInspectModal');
  }

  function updateHoloGlare(px, py) {
    if (!activeHoloNft) return;
    const { c1, c2, patCol, rarity, pat } = activeHoloNft;
    const x = (px * 100).toFixed(1);
    const y = (py * 100).toFixed(1);
    const angle = Math.round(110 + (px - 0.5) * 110);

    if (rarity === 'custom') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.26), rgba(250,204,21,0.14) 24%, rgba(192,132,252,0.10) 48%, rgba(56,189,248,0.06) 68%, transparent 84%),
        linear-gradient(${angle}deg, transparent 26%, rgba(253,224,71,0.12) 44%, rgba(255,255,255,0.24) 50%, rgba(244,114,182,0.12) 56%, transparent 74%)
      `;
    } else if (pat === 'craft_vampire') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(254,202,202,0.52), rgba(239,68,68,0.48) 26%, rgba(127,29,29,0.28) 54%, transparent 82%),
        linear-gradient(${angle}deg, transparent 20%, rgba(239,68,68,0.45) 45%, rgba(255,255,255,0.5) 50%, rgba(185,28,28,0.42) 56%, transparent 80%)
      `;
    } else if (pat === 'craft_angel') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.88), rgba(254,240,138,0.6) 28%, rgba(56,189,248,0.34) 56%, transparent 84%),
        linear-gradient(${angle}deg, transparent 16%, rgba(253,224,71,0.5) 42%, rgba(255,255,255,0.88) 50%, rgba(186,230,253,0.45) 58%, transparent 84%)
      `;
    } else if (pat === 'craft_cat') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,241,242,0.82), rgba(244,114,182,0.55) 28%, rgba(251,146,60,0.34) 58%, transparent 84%),
        linear-gradient(${angle}deg, transparent 18%, rgba(251,207,232,0.5) 44%, rgba(255,255,255,0.8) 50%, rgba(253,224,71,0.45) 56%, transparent 82%)
      `;
    } else if (pat === 'craft_synthwave') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.72), rgba(236,72,153,0.55) 26%, rgba(34,211,238,0.48) 56%, transparent 84%),
        linear-gradient(${angle}deg, transparent 16%, rgba(34,211,238,0.55) 42%, rgba(255,255,255,0.8) 50%, rgba(236,72,153,0.55) 58%, transparent 84%)
      `;
    } else if (pat === 'craft_champagne') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(254,252,232,0.86), rgba(250,204,21,0.58) 28%, rgba(202,138,4,0.32) 56%, transparent 84%),
        linear-gradient(${angle}deg, transparent 18%, rgba(254,240,138,0.55) 44%, rgba(255,255,255,0.82) 50%, rgba(234,179,8,0.45) 56%, transparent 82%)
      `;
    } else if (activeHoloNft.crafted) {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.84), ${c1}77 26%, ${patCol || '#38bdf8'}44 54%, transparent 84%),
        linear-gradient(${angle}deg, transparent 16%, ${c1}58 42%, rgba(255,255,255,0.84) 50%, ${patCol || '#f472b6'}4d 58%, transparent 84%)
      `;
    } else if (isUpgradedModel(activeHoloNft)) {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,248,220,0.72), ${c1}66 28%, ${c2}33 56%, transparent 82%),
        linear-gradient(${angle}deg, transparent 20%, rgba(252,224,166,0.48) 44%, rgba(255,255,255,0.75) 50%, ${c1}44 56%, transparent 80%)
      `;
    } else if (pat === 'ny_blizzard') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,251,235,0.86), rgba(251,146,60,0.68) 28%, rgba(234,88,12,0.34) 56%, transparent 82%),
        linear-gradient(${angle}deg, transparent 20%, rgba(254,240,138,0.52) 45%, rgba(249,115,22,0.5) 55%, transparent 80%)
      `;
    } else if (pat === 'ny_frozen_gem') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.78), rgba(244,63,94,0.35) 22%, rgba(250,204,21,0.32) 40%, rgba(56,189,248,0.38) 62%, transparent 84%),
        linear-gradient(${angle}deg, transparent 15%, rgba(168,85,247,0.4) 38%, rgba(255,255,255,0.85) 50%, rgba(34,197,94,0.4) 62%, transparent 85%)
      `;
    } else if (pat === 'ny_gudetama') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,251,235,0.8), rgba(250,204,21,0.55) 26%, rgba(220,38,38,0.3) 50%, rgba(34,197,94,0.25) 70%, transparent 85%),
        linear-gradient(${angle}deg, transparent 18%, rgba(254,240,138,0.5) 45%, rgba(255,255,255,0.8) 50%, rgba(239,68,68,0.4) 56%, transparent 82%)
      `;
    } else if (rarity === 'secret' || rarity === 'divine' || rarity === 'immortal' || rarity === 'mythic') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.74), ${c1}88 24%, #f43f5e55 46%, #38bdf844 66%, transparent 84%),
        linear-gradient(${angle}deg, transparent 18%, ${c1}55 42%, #ffffffbb 50%, ${patCol}55 58%, transparent 82%)
      `;
    } else if (rarity === 'legendary') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,250,220,0.68), ${c1}77 28%, ${patCol}44 54%, transparent 78%),
        linear-gradient(${angle}deg, transparent 22%, ${c1}48 46%, #ffffff99 50%, ${c2}44 54%, transparent 78%)
      `;
    } else if (rarity === 'epic') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.5), ${c1}66 32%, ${c2}33 60%, transparent 80%),
        linear-gradient(${angle}deg, transparent 28%, ${c1}48 50%, transparent 72%)
      `;
    } else if (rarity === 'rare') {
      holoGlare.style.background = `
        radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.44), ${c1}55 34%, transparent 74%),
        linear-gradient(${angle}deg, transparent 34%, ${c1}33 50%, transparent 66%)
      `;
    } else {
      holoGlare.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(255,255,255,0.32), ${c1}40 32%, transparent 68%)`;
    }
  }

  holoCard.addEventListener('pointermove', e => {
    const r = holoCard.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rotY = (px - 0.5) * 28;
    const rotX = (0.5 - py) * 26;
    holoCard.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    updateHoloGlare(px, py);
  });

  holoCard.addEventListener('pointerleave', () => {
    holoCard.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg)';
    updateHoloGlare(0.5, 0.45);
  });

  // ==================== LIMITED STOCK, SHOP, INVENTORY, MARKET, EXPLORER & OFFERS ====================
  const shopGrid = document.getElementById('nftShopGrid');
  const invGrid = document.getElementById('nftInventoryGrid');
  const casesGrid = document.getElementById('nftCasesGrid');
  const ownedCountEl = document.getElementById('nftOwnedCount');
  const caseStage = document.getElementById('caseStage');
  const caseStrip = document.getElementById('caseStrip');
  let caseOpening = false;

  let limitedStockCache = {};

  function getDbBase() {
    return (window.CasinoCloud && window.CasinoCloud.getBaseUrl)
      ? window.CasinoCloud.getBaseUrl()
      : 'https://jelta-v2-default-rtdb.firebaseio.com';
  }

  async function fetchLimitedStock() {
    try {
      const res = await fetch(`${getDbBase()}/limited_stock.json`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data && typeof data === 'object' && !data.error) {
        limitedStockCache = data;
      }
    } catch (_) {}
  }

  function getLimitedRemaining(nft) {
    if (!nft.maxSupply) return null;
    const rec = limitedStockCache[nft.id];
    const sold = rec && typeof rec.sold === 'number' ? rec.sold : 0;
    return Math.max(0, nft.maxSupply - sold);
  }

  const isHolidayLimited=id=>['ny_blizzard','ny_frozen_gem','ny_gudetama'].includes(id);
  const noHolidayTrade=()=>CasinoApp.toast('Новогодние лимитки нельзя продавать или обменивать','info');
  function getLimitedGroupId(nftOrId) {
    const def = typeof nftOrId === 'string' ? getNftDef(nftOrId) : nftOrId;
    if (!def || def.custom) return null;
    if (def.crafted) return def.craftBase || 'ny_blizzard'; // Crafted NFTs share their parent limited collection's 10% cap!
    if (def.upgradeBase) return def.upgradeBase;
    if (def.maxSupply || def.serialCap) return def.id;
    return null;
  }

  function getLimitedPerAccountCap(nft) {
    const gid = getLimitedGroupId(nft);
    if (!gid) return null;
    const baseDef = getNftDef(gid);
    if (!baseDef) return null;
    const supply = baseDef.maxSupply || baseDef.serialCap;
    if (!supply) return null;
    return Math.max(1, Math.floor(supply * 0.1));
  }

  function getLimitedAccountCount(nft) {
    const gid = getLimitedGroupId(nft);
    if (!gid) return 0;
    const st = CasinoApp.getState();
    const mySid = getMyShortId();
    const owned = (st.nfts || []).filter(x => x && getLimitedGroupId(x.id) === gid).length;
    const depOwned = (st.deposits || []).filter(d => d && d.isNft && getLimitedGroupId(d.nftId) === gid).length;
    const mktOwned = (cachedMarket || []).filter(m => m && m.status === 'active' && Number(m.sellerShortId) === mySid && getLimitedGroupId(m.nftId) === gid).length;
    let offOwned = 0;
    (cachedOffers || []).forEach(o => {
      if (!o || o.status !== 'pending' || Number(o.fromShortId) !== mySid) return;
      getOfferNftsList(o).forEach(n => { if (n && getLimitedGroupId(n.id) === gid) offOwned++; });
    });
    return owned + depOwned + mktOwned + offOwned;
  }

  async function countLimitedHoldingsAsync(nftId, targetSid = null) {
    const gid = getLimitedGroupId(nftId) || nftId;
    const mySid = getMyShortId();
    const sid = Number(targetSid) || mySid;
    let inv = 0;
    let market = 0;
    let offers = 0;
    let promos = 0;
    let mailPending = 0;

    if (sid === mySid) {
      const st = CasinoApp.getState();
      inv = (st.nfts || []).filter(x => x && getLimitedGroupId(x.id) === gid).length
        + (st.deposits || []).filter(d => d && d.isNft && getLimitedGroupId(d.nftId) === gid).length;
    } else {
      try {
        const lbRes = await fetch(`${getDbBase()}/leaderboard/${encodeURIComponent(sid)}.json`, { cache: 'no-store' });
        const lbData = await lbRes.json();
        if (lbData && lbData.ownedNfts) {
          const ownedList = Array.isArray(lbData.ownedNfts)
            ? lbData.ownedNfts
            : (typeof lbData.ownedNfts === 'object' ? (lbData.ownedNfts.id ? [lbData.ownedNfts] : Object.values(lbData.ownedNfts)) : []);
          inv = ownedList.filter(x => x && getLimitedGroupId(x.id) === gid).length;
        }
      } catch (_) {}
    }

    try {
      const [mRes, oRes, pRes, mailRes] = await Promise.all([
        fetch(`${getDbBase()}/market.json`, { cache: 'no-store' }).catch(() => null),
        fetch(`${getDbBase()}/offers.json`, { cache: 'no-store' }).catch(() => null),
        fetch(`${getDbBase()}/promos.json`, { cache: 'no-store' }).catch(() => null),
        fetch(`${getDbBase()}/mail/${encodeURIComponent(sid)}/inbox.json`, { cache: 'no-store' }).catch(() => null)
      ]);
      if (mRes && mRes.ok) {
        const mData = await mRes.json().catch(() => null);
        if (mData && typeof mData === 'object' && !mData.error) {
          market = Object.values(mData).filter(m => m && m.status === 'active' && Number(m.sellerShortId) === sid && getLimitedGroupId(m.nftId) === gid).length;
        }
      }
      if (oRes && oRes.ok) {
        const oData = await oRes.json().catch(() => null);
        if (oData && typeof oData === 'object' && !oData.error) {
          Object.values(oData).forEach(o => {
            if (!o || o.status !== 'pending' || Number(o.fromShortId) !== sid) return;
            getOfferNftsList(o).forEach(n => { if (n && getLimitedGroupId(n.id) === gid) offers++; });
          });
        }
      }
      if (pRes && pRes.ok) {
        const pData = await pRes.json().catch(() => null);
        if (pData && typeof pData === 'object' && !pData.error) {
          Object.values(pData).forEach(p => {
            if (!p || Number(p.creatorShortId) !== sid || getLimitedGroupId(p.nftId) !== gid) return;
            const maxU = (typeof p.maxUses === 'number' && p.maxUses >= 1) ? p.maxUses : 1;
            const rMap = (p.redeemedMap && typeof p.redeemedMap === 'object') ? p.redeemedMap : {};
            const used = Math.max(Number(p.usedCount) || 0, Object.keys(rMap).length, p.redeemedBy ? 1 : 0);
            if (used < maxU) promos++;
          });
        }
      }
      if (mailRes && mailRes.ok) {
        const mailData = await mailRes.json().catch(() => null);
        if (mailData && typeof mailData === 'object' && !mailData.error) {
          Object.values(mailData).forEach(msg => {
            if (!msg || msg.credited === true) return;
            const inc = Array.isArray(msg.nfts) && msg.nfts.length > 0
              ? msg.nfts
              : (msg.kind === 'nft' && msg.nftId ? [{ id: msg.nftId }] : []);
            inc.forEach(n => { if (n && getLimitedGroupId(n.id) === gid) mailPending++; });
          });
        }
      }
    } catch (_) {}

    return { total: inv + market + offers + promos + mailPending, inv, market, offers, promos, mailPending };
  }

  async function checkLimitedCapAsync(nftId, incomingCount = 1, outgoingCount = 0, targetSid = null) {
    const gid = getLimitedGroupId(nftId);
    if (!gid) return { ok: true };
    const baseDef = getNftDef(gid);
    if (!baseDef || (!baseDef.maxSupply && !baseDef.serialCap)) return { ok: true };
    const sid = Number(targetSid) || getMyShortId();
    const cap = getLimitedPerAccountCap(baseDef);
    const h = await countLimitedHoldingsAsync(gid, sid);
    const projected = Math.max(0, h.total - outgoingCount) + incomingCount;
    if (projected > cap) {
      const who = sid === getMyShortId() ? 'на вашем аккаунте' : `у игрока #${sid}`;
      const extra = (gid === 'ny_blizzard' || gid === 'ny_frozen_gem' || gid === 'ny_gudetama')
        ? ' (включая крафтовые)'
        : ((getUpgradeSystem(gid)) ? ' (включая улучшенные)' : '');
      CasinoApp.toast(
        `🔒 Лимит «${baseDef.name}»${extra}: макс. ${cap} шт. (10% тиража) на аккаунт (${who} уже учтено ${h.total}/${cap}: инвентарь, вклады, маркет, офферы, промо и почта)!`,
        'error'
      );
      return { ok: false, cap, holdings: h };
    }
    return { ok: true, cap, holdings: h };
  }

  function activeNftView(){
    if(document.getElementById('nftModal')?.classList.contains('hidden'))return '';
    if(!ui('marketNav').hidden)return ui('marketNav').querySelector('.active')?.dataset.sub||'market';
    return document.querySelector('#nftSubtabs .active')?.dataset.sub || 'shop';
  }
  let shopVersion='';
  function renderShop() {
    if(activeNftView()!=='shop')return;
    const isFounder = Boolean(CasinoApp.isFounder && CasinoApp.isFounder());
    const counts=new Map();
    getGlobalUsedSerials(null,counts);
    const shopItems = NFT_CATALOG
      .filter(n => !n.custom && !n.crafted && !isUpgradedModel(n))
      .map((nft, idx) => {
        const rem = getLimitedRemaining(nft);
        const regCap = !nft.maxSupply ? getSerialCap(nft) : null;
        const regUsedCount = counts.get(getSerialPoolKey(nft.id))||0;
        const regRem = regCap !== null ? Math.max(0, regCap - regUsedCount) : null;
        const isSoldOut = (rem !== null && rem <= 0) || (regRem !== null && regRem <= 0);
        return { nft, idx, rem, regCap, regRem, isSoldOut };
      });
    const version=JSON.stringify([CasinoApp.getBalance(),isFounder,shopItems.map(({nft,rem,regRem})=>[nft.id,rem,regRem,nft.maxSupply?getLimitedAccountCount(nft):0])]);
    if(shopVersion===version&&shopGrid.childElementCount)return;
    shopVersion=version;
    shopGrid.innerHTML='';
    // Move sold-out limiteds (and any sold-out items) to the very end while keeping original order
    shopItems.sort((a, b) => {
      if (a.isSoldOut !== b.isSoldOut) return a.isSoldOut ? 1 : -1;
      return a.idx - b.idx;
    });

    shopItems.forEach(({ nft, rem, regCap, regRem, isSoldOut }) => {
      const cap = getLimitedPerAccountCap(nft);
      const myCnt = cap !== null ? getLimitedAccountCount(nft) : 0;
      const isAtCap = cap !== null && myCnt >= cap;
      const isBlocked = isSoldOut || isAtCap;
      const card = document.createElement('div');
      card.className = `nft-card rarity-${nft.rarity}${isSoldOut ? ' sold-out' : ''}`;
      card.style.setProperty('--nft-c1', nft.c1);
      card.style.setProperty('--nft-c2', nft.c2);
      const btnText = isSoldOut ? 'Раскуплено' : (isAtCap ? `Лимит ${myCnt}/${cap}` : 'Купить');
      const byBalance = Math.floor(CasinoApp.getBalance() / Math.max(1, nft.price));
      const byStock = rem !== null ? rem : (regRem !== null ? regRem : 10000);
      const byCap = cap !== null ? Math.max(0, cap - myCnt) : 10000;
      const maxBuy = isBlocked ? 1 : Math.max(1, Math.min(byBalance, byStock, byCap));
      const stockTagHtml = rem !== null
        ? `<span class="nft-stock-tag${isSoldOut ? ' out' : ''}">${isSoldOut ? 'Раскуплено' : `Осталось: ${rem}/${nft.maxSupply}`}</span>`
        : `<span class="nft-stock-tag${isSoldOut ? ' out' : ''}" title="Уникальные номера #1–#${CasinoApp.formatNum(regCap)} (освобождаются при моментальной продаже)">${isSoldOut ? `Раскуплено (0/${CasinoApp.formatNum(regCap)})` : `Осталось: ${CasinoApp.formatNum(regRem)}/${CasinoApp.formatNum(regCap)}`}</span>`;
      const qtyControlsHtml = !isBlocked ? `
        <div class="shop-qty-wrap">
          <button type="button" class="shop-qty-step shop-qty-minus" ${maxBuy <= 1 ? 'disabled' : ''}>−</button>
          <input type="range" class="shop-qty-slider" min="1" max="${maxBuy}" value="1" ${maxBuy <= 1 ? 'disabled' : ''} />
          <button type="button" class="shop-qty-step shop-qty-plus" ${maxBuy <= 1 ? 'disabled' : ''}>+</button>
          <span class="shop-qty-val">×1</span>
        </div>
      ` : '';
      card.innerHTML = `
        <span class="nft-rarity-tag">${RARITY_LABELS[nft.rarity]}</span>
        ${stockTagHtml}
        ${BRONZE_UPGRADE_ENABLED && getUpgradeSystem(nft.id) ? `<span class="nft-upgradable-tag">⚒️ Можно улучшать</span>` : ''}
        ${renderNftSVG(nft, 72)}
        <div class="nft-name">${nft.name}</div>
        <div class="nft-price">${CasinoApp.formatNum(nft.price)}</div>
        ${cap !== null ? `<div style="font-size:0.72rem;color:var(--text-muted);margin-top:-2px">Лимит: ${myCnt}/${cap} на акк</div>` : ''}
        ${qtyControlsHtml}
        <div class="nft-card-actions">
          <button type="button" class="btn-primary btn-sm buy-btn" ${isBlocked ? 'disabled' : ''}>${btnText}</button>
        </div>
      `;

      let selectedQty = 1;
      const qtyWrap = card.querySelector('.shop-qty-wrap');
      const qtySlider = card.querySelector('.shop-qty-slider');
      const qtyMinus = card.querySelector('.shop-qty-minus');
      const qtyPlus = card.querySelector('.shop-qty-plus');
      const qtyValEl = card.querySelector('.shop-qty-val');
      const buyBtnEl = card.querySelector('.buy-btn');

      const setSelectedQty = next => {
        selectedQty = Math.max(1, Math.min(maxBuy, Math.floor(Number(next) || 1)));
        if (qtySlider) qtySlider.value = String(selectedQty);
        if (qtyValEl) qtyValEl.textContent = `×${selectedQty}`;
        if (buyBtnEl && !isBlocked) {
          buyBtnEl.textContent = selectedQty > 1
            ? `Купить ×${selectedQty} (${CasinoApp.formatNum(selectedQty * nft.price)})`
            : 'Купить';
        }
      };
      if (qtyWrap) {
        qtyWrap.addEventListener('click', e => e.stopPropagation());
        qtyWrap.addEventListener('pointerdown', e => e.stopPropagation());
      }
      qtySlider?.addEventListener('input', () => setSelectedQty(qtySlider.value));
      qtyMinus?.addEventListener('click', e => {
        e.stopPropagation();
        if (selectedQty > 1) { CasinoAudio.tick(); setSelectedQty(selectedQty - 1); }
      });
      qtyPlus?.addEventListener('click', e => {
        e.stopPropagation();
        if (selectedQty < maxBuy) { CasinoAudio.tick(); setSelectedQty(selectedQty + 1); }
      });

      card.addEventListener('click', e => {
        if (e.target.closest('.buy-btn:not(:disabled)') || e.target.closest('.shop-qty-wrap')) return;
        CasinoAudio.chip();
        openHoloInspector(nft);
      });
      buyBtnEl.addEventListener('click', async e => {
        e.stopPropagation();
        const btn = e.currentTarget;
        if (btn.disabled) return;
        const qty = Math.max(1, Math.min(maxBuy, selectedQty));
        const totalCost = qty * nft.price;
        if (cap !== null && getLimitedAccountCount(nft) + qty > cap) {
          CasinoApp.toast(`🔒 Лимит покупки «${nft.name}»: максимум ${cap} шт. на аккаунт (10% тиража)`, 'error');
          renderShop();
          return;
        }
        btn.disabled = true;
        try {
          if (cap !== null) {
            const capCheck = await checkLimitedCapAsync(nft.id, qty, 0);
            if (!capCheck.ok) {
              renderShop();
              return;
            }
          }
          if (nft.maxSupply) {
            await fetchLimitedStock();
            const freshRem = getLimitedRemaining(nft);
            if (freshRem < qty) {
              CasinoApp.toast(freshRem <= 0 ? 'Лимитное NFT-яйцо уже распродано!' : `Осталось всего ${freshRem} шт.!`, 'error');
              renderShop();
              return;
            }
          }
          if (CasinoApp.getBalance() < totalCost) {
            CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(totalCost)} 🥚)`, 'error');
            return;
          }
          const assignedSerials = [];
          if (!nft.maxSupply) {
            const maxN = getSerialCap(nft);
            const usedSet = getGlobalUsedSerials(nft.id);
            const avail = Math.max(0, maxN - Math.max(usedSet.size, usedSet.totalActive || 0));
            if (avail < qty) {
              CasinoApp.toast(`Свободно только ${CasinoApp.formatNum(avail)} шт. «${nft.name}»!`, 'error');
              renderShop();
              return;
            }
            for (let k = 0; k < qty; k++) {
              let chosen = null;
              for (let t = 0; t < 80; t++) {
                const cand = 1 + Math.floor(Math.random() * maxN);
                if (!usedSet.has(cand)) { chosen = cand; break; }
              }
              if (chosen === null) {
                for (let s = 1; s <= maxN; s++) {
                  if (!usedSet.has(s)) { chosen = s; break; }
                }
              }
              if (chosen === null) break;
              usedSet.add(chosen);
              assignedSerials.push(chosen);
            }
            if (assignedSerials.length < qty) {
              CasinoApp.toast(`Недостаточно свободных номеров «${nft.name}»!`, 'error');
              renderShop();
              return;
            }
          } else if (nft.maxSupply) {
            const rec = limitedStockCache[nft.id] || {};
            const curSold = Number(rec.sold) || 0;
            const usedArr = Array.isArray(rec.usedSerials)
              ? rec.usedSerials.map(Number).filter(n => n >= 1 && n <= nft.maxSupply)
              : [];
            const usedSet = new Set(usedArr);
            const pool = [];
            for (let s = 1; s <= nft.maxSupply; s++) {
              if (!usedSet.has(s)) pool.push(s);
            }
            if (pool.length < qty) {
              CasinoApp.toast(pool.length === 0 ? 'Лимитное NFT-яйцо уже распродано!' : `Осталось всего ${pool.length} шт.!`, 'error');
              renderShop();
              return;
            }
            for (let k = 0; k < qty; k++) {
              const pIdx = Math.floor(Math.random() * pool.length);
              const ser = pool.splice(pIdx, 1)[0];
              assignedSerials.push(ser);
              usedArr.push(ser);
            }
            const nextSold = Math.max(curSold + qty, usedArr.length);
            const putRes = await fetch(`${getDbBase()}/limited_stock/${encodeURIComponent(nft.id)}.json`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sold: nextSold, maxSupply: nft.maxSupply, usedSerials: usedArr, updatedAt: Date.now() })
            });
            if (!putRes.ok) {
              CasinoApp.toast('Ошибка резерва лимитного NFT (проверьте Firebase Rules для limited_stock)', 'error');
              return;
            }
            limitedStockCache[nft.id] = { sold: nextSold, maxSupply: nft.maxSupply, usedSerials: usedArr };
          }
          // Spend + push NFTs synchronously with ZERO awaits in between so cloud sync can NEVER upload -price without the NFTs!
          if (!CasinoApp.spend(totalCost)) {
            CasinoApp.toast('Недостаточно золотых яиц', 'error');
            return;
          }
          const st = CasinoApp.getState();
          const created = [];
          assignedSerials.forEach(ser => {
            const inst = createNftInstance(nft.id, ser);
            st.nfts.push(inst);
            created.push(inst);
          });
          if (nft.maxSupply) {
            if (!st.limitedBought || typeof st.limitedBought !== 'object') st.limitedBought = {};
            const ownedAfter = (st.nfts || []).filter(x => x && x.id === nft.id).length;
            st.limitedBought[nft.id] = Math.max((Number(st.limitedBought[nft.id]) || 0) + qty, ownedAfter);
          }
          const opDetail = qty === 1 ? `${nft.name} #${created[0].serial}` : `${nft.name} ×${qty}`;
          CasinoApp.logOperation('Покупка NFT', opDetail, -totalCost);
          CasinoApp.saveState();
          if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
          CasinoAudio.winTier(nft.maxSupply ? 10 : 30);
          if (nft.maxSupply && window.CasinoCloud && window.CasinoCloud.postFeed) {
            window.CasinoCloud.postFeed(
              qty === 1
                ? `❄️ купил лимитное NFT «${nft.name}» #${created[0].serial}!`
                : `❄️ купил ${qty}× лимитных NFT «${nft.name}»!`,
              'nft'
            );
          }
          CasinoApp.toast(
            qty === 1
              ? `Куплено NFT: ${nft.name} #${created[0].serial}`
              : `Куплено ${qty}× «${nft.name}» за ${CasinoApp.formatNum(totalCost)} 🥚!`,
            'win'
          );
          renderShop();
          renderInventory();
          renderExplorer();
        } finally {
          btn.disabled = false;
        }
      });
      shopGrid.appendChild(card);
    });
  }

  // ==================== INVENTORY FILTERS, MULTI-SELECT & BACKDROP SELL BONUS ====================
  let invUpgradeFilter = 'all'; // 'all' | 'upgraded' | 'regular'
  let invCollectionFilter = 'all';
  let invBackdropFilter = 'all';
  let invSelectMode = false;
  const selectedInvUids = new Set();
  let lastFilteredInvItems = [];

  const invUpgradeFilterEl = document.getElementById('invUpgradeFilter');
  const invCollectionFilterEl = document.getElementById('invCollectionFilter');
  const invBackdropFilterEl = document.getElementById('invBackdropFilter');
  const invSelectModeBtn = document.getElementById('invSelectModeBtn');
  const invBulkBarEl = document.getElementById('invBulkBar');
  const invBulkCountEl = document.getElementById('invBulkCount');
  const invBulkSelectAllBtn = document.getElementById('invBulkSelectAllBtn');
  const invBulkClearBtn = document.getElementById('invBulkClearBtn');
  const invBulkUpgradeBtn = document.getElementById('invBulkUpgradeBtn');
  const invBulkMarketBtn = document.getElementById('invBulkMarketBtn');
  const invBulkSellBtn = document.getElementById('invBulkSellBtn');

  function getNftCollectionGroupKey(def) {
    if (!def) return 'other';
    if (def.custom) return '__custom__';
    if (def.upgradeBase) return def.upgradeBase;
    if (def.crafted) return def.craftBase || 'ny_blizzard';
    return def.id;
  }

  function getNftCollectionGroupLabel(key) {
    if (key === '__custom__') return '✨ Эксклюзив от Желтка';
    const base = getNftDef(key);
    return base ? base.name : key;
  }

  function cardPriceText(nft, quote) {
    return nft.custom ? 'Эксклюзив' : `${CasinoApp.formatNum(quote.grossPrice)} 🥚`;
  }

  function bonusCaption(nft, quote) {
    const b = quote.bgBonus;
    return !nft.custom && b.pct > 0 ? ` · ${b.label} ${b.tag}` : '';
  }

  function priceDetails(nft, quote) {
    if (nft.custom) return 'Коллекционное яйцо';
    const base = CasinoApp.formatNum(quote.basePrice);
    return quote.bonusEggs ? `База ${base} + ${CasinoApp.formatNum(quote.bonusEggs)} за фон` : `База ${base}`;
  }

  function getInstantSellQuote(item, nft) {
    const basePrice = Math.max(0, Number(nft && nft.price) || 0);
    const bgBonus = (item && item.backdropId && window.CasinoNftBackdrops && window.CasinoNftBackdrops.getBackdropSellBonus)
      ? window.CasinoNftBackdrops.getBackdropSellBonus(item.backdropId, nft)
      : { pct: 0, label: '', tag: '' };
    const bonusEggs = bgBonus.pct > 0 ? Math.round(basePrice * (bgBonus.pct / 100)) : 0;
    const grossPrice = basePrice + bonusEggs;
    const sellFee = 0;
    const sellPrice = Math.max(1, grossPrice - sellFee);
    return { basePrice, bonusEggs, grossPrice, sellFee, sellPrice, bgBonus };
  }

  function syncInvFilterDropdowns(allNfts) {
    if (invCollectionFilterEl) {
      const colCounts = new Map();
      allNfts.forEach(item => {
        const def = getNftDef(item.id);
        if (!def) return;
        const k = getNftCollectionGroupKey(def);
        colCounts.set(k, (colCounts.get(k) || 0) + 1);
      });
      const prev = invCollectionFilter;
      let html = `<option value="all">Все коллекции (${allNfts.length})</option>`;
      [...colCounts.entries()].sort((a, b) => b[1] - a[1]).forEach(([k, cnt]) => {
        html += `<option value="${k}">${getNftCollectionGroupLabel(k)} (${cnt})</option>`;
      });
      invCollectionFilterEl.innerHTML = html;
      if (prev !== 'all' && colCounts.has(prev)) invCollectionFilterEl.value = prev;
      else { invCollectionFilter = 'all'; invCollectionFilterEl.value = 'all'; }
    }
    if (invBackdropFilterEl) {
      const bgCounts = new Map();
      let blackCnt = 0, monoCnt = 0, noneCnt = 0;
      allNfts.forEach(item => {
        if (!item.backdropId) { noneCnt++; return; }
        bgCounts.set(item.backdropId, (bgCounts.get(item.backdropId) || 0) + 1);
        const def = getNftDef(item.id);
        const bonus = window.CasinoNftBackdrops?.getBackdropSellBonus?.(item.backdropId, def);
        if (bonus && (bonus.isBlack || bonus.label === 'Блэк')) blackCnt++;
        if (bonus && (bonus.isMonochrome || bonus.label === 'Монохром')) monoCnt++;
      });
      const prev = invBackdropFilter;
      let html = `<option value="all">Все фоны</option>`;
      if (blackCnt > 0) html += `<option value="__black__">🖤 Блэк (${blackCnt})</option>`;
      if (monoCnt > 0) html += `<option value="__monochrome__">✨ Монохром (${monoCnt})</option>`;
      if (noneCnt > 0) html += `<option value="__none__">Без фона (${noneCnt})</option>`;
      [...bgCounts.entries()].sort((a, b) => b[1] - a[1]).forEach(([bgId, cnt]) => {
        const bgDef = window.CasinoNftBackdrops?.getBackdrop?.(bgId);
        const name = bgDef ? bgDef.name : bgId;
        html += `<option value="${bgId}">🎨 ${name} (${cnt})</option>`;
      });
      invBackdropFilterEl.innerHTML = html;
      const valid = prev === 'all' || (prev === '__black__' && blackCnt > 0) || (prev === '__monochrome__' && monoCnt > 0) || (prev === '__none__' && noneCnt > 0) || bgCounts.has(prev);
      if (valid) invBackdropFilterEl.value = prev;
      else { invBackdropFilter = 'all'; invBackdropFilterEl.value = 'all'; }
    }
  }

  function updateInvBulkBar() {
    if (!invBulkBarEl) return;
    invBulkBarEl.classList.toggle('hidden', !invSelectMode);
    if (invSelectModeBtn) {
      invSelectModeBtn.classList.toggle('active', invSelectMode);
      invSelectModeBtn.textContent = invSelectMode ? '✕ Готово' : '☑ Выбрать';
    }
    if (!invSelectMode) return;
    const st = CasinoApp.getState();
    const selItems = (st.nfts || []).filter(x => selectedInvUids.has(x.uid));
    const bronzeCnt = selItems.filter(x => Boolean(getUpgradeSystem(x.id))).length;
    const marketCnt = selItems.filter(x => { const d = getNftDef(x.id); return d && !d.custom; }).length;
    const sellCnt = selItems.filter(x => { const d = getNftDef(x.id); return d && !d.custom && !d.maxSupply && d.rarity !== 'limited' && !d.crafted; }).length;
    if (invBulkCountEl) invBulkCountEl.textContent = `Выбрано: ${selItems.length}`;
    if (invBulkUpgradeBtn) {
      const showUpg = BRONZE_UPGRADE_ENABLED && bronzeCnt > 0;
      invBulkUpgradeBtn.classList.toggle('hidden', !showUpg);
      invBulkUpgradeBtn.textContent = `⚒️ Улучшить (${bronzeCnt})`;
    }
    if (invBulkMarketBtn) {
      invBulkMarketBtn.disabled = marketCnt === 0;
      invBulkMarketBtn.textContent = marketCnt > 0 ? `На маркет (${marketCnt})` : 'На маркет';
    }
    if (invBulkSellBtn) {
      invBulkSellBtn.disabled = sellCnt === 0;
      invBulkSellBtn.textContent = sellCnt > 0 ? `Продать сразу (${sellCnt})` : 'Продать сразу';
    }
  }

  const ui=id=>document.getElementById(id);
  const fields=['invQuery','invSort','invRarity','invState','invMin','invMax'];
  const rarityOrder=['common','bronze_upg','amethyst_upg','obsidian_upg','rare','epic','legendary','mythic','immortal','divine','secret','limited','custom'];
  ui('invRarity').add(new Option('Все редкости',''));
  for(const key of rarityOrder)ui('invRarity').add(new Option(RARITY_LABELS[key]||({bronze_upg:'Бронза',amethyst_upg:'Аметист',obsidian_upg:'Обсидиан'})[key],key));
  function preferences(key,fallback){
    try{return JSON.parse(localStorage.getItem('jelta.'+key))??fallback}catch{return fallback}
  }
  function remember(key,value){try{localStorage.setItem('jelta.'+key,JSON.stringify(value))}catch{}}
  const prefs=preferences('filters',{});
  for(const id of fields)if(prefs[id]!=null)ui(id).value=prefs[id];
  invUpgradeFilter=prefs.upgrade||'all';invCollectionFilter=prefs.collection||'all';invBackdropFilter=prefs.bg||'all';
  function paintFilters(){
    const values=Object.fromEntries(fields.map(id=>[id,ui(id).value]));
    remember('filters',{...values,upgrade:invUpgradeFilter,collection:invCollectionFilter,bg:invBackdropFilter});
    const count=[invUpgradeFilter,invCollectionFilter,invBackdropFilter,...fields.slice(2).map(id=>values[id])].filter(x=>x&&x!=='all').length;
    ui('invToggle').textContent=count?'Фильтры · '+count:'Фильтры';
    ui('invUpgradeFilter').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.invUpg===invUpgradeFilter));
  }
  ui('invToggle').onclick=()=>{
    ui('invFilters').hidden=!ui('invFilters').hidden;
    ui('invToggle').setAttribute('aria-expanded',String(!ui('invFilters').hidden));
  };
  ui('invReset').onclick=()=>{
    for(const id of fields)ui(id).value=id==='invSort'?'manual':'';
    invUpgradeFilter=invCollectionFilter=invBackdropFilter='all';renderInventory();
  };
  for(const id of fields)if(ui(id).tagName==='INPUT')onSearch(ui(id),renderInventory);else ui(id).onchange=renderInventory;
  const received=item=>Number(item.receivedAt)||Number(String(item.uid).match(/(?:^|_)(\d{13})(?:_|$)/)?.[1])||0;
  function inspectOwned(item){
    if(!item?.unseen)return;
    delete item.unseen;CasinoApp.saveState();
    if(activeNftView()==='inventory'){
      if(ui('invState').value==='fresh')renderInventory();
      else invGrid.querySelector('[data-uid="'+CSS.escape(item.uid)+'"] .jl-ribbon')?.remove();
    }
  }
  invUpgradeFilterEl?.querySelectorAll('[data-inv-upg]').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      invUpgradeFilter = btn.dataset.invUpg || 'all';
      invUpgradeFilterEl.querySelectorAll('[data-inv-upg]').forEach(b => b.classList.toggle('active', b === btn));
      renderInventory();
    });
  });
  invCollectionFilterEl?.addEventListener('change', () => {
    invCollectionFilter = invCollectionFilterEl.value || 'all';
    renderInventory();
  });
  invBackdropFilterEl?.addEventListener('change', () => {
    invBackdropFilter = invBackdropFilterEl.value || 'all';
    renderInventory();
  });
  const invReorderModeBtn = document.getElementById('invReorderModeBtn');
  const invReorderHintEl = document.getElementById('invReorderHint');
  let invReorderMode = false;
  let invSwapFirstUid = null;

  function swapInvNftsByUid(uidA, uidB) {
    if (!uidA || !uidB || uidA === uidB) return false;
    const st = CasinoApp.getState();
    if (!Array.isArray(st.nfts)) return false;
    const idxA = st.nfts.findIndex(x => x && x.uid === uidA);
    const idxB = st.nfts.findIndex(x => x && x.uid === uidB);
    if (idxA === -1 || idxB === -1) return false;
    const tmp = st.nfts[idxA];
    st.nfts[idxA] = st.nfts[idxB];
    st.nfts[idxB] = tmp;
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.sync) window.CasinoCloud.sync();
    return true;
  }

  function moveInvNftToTop(uid) {
    const st = CasinoApp.getState();
    if (!Array.isArray(st.nfts)) return false;
    const idx = st.nfts.findIndex(x => x && x.uid === uid);
    if (idx <= 0) return false;
    const [moved] = st.nfts.splice(idx, 1);
    st.nfts.unshift(moved);
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.sync) window.CasinoCloud.sync();
    return true;
  }

  invSelectModeBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    invSelectMode = !invSelectMode;
    if (invSelectMode && invReorderMode) {
      invReorderMode = false;
      invSwapFirstUid = null;
      invReorderModeBtn?.classList.remove('active');
      invReorderHintEl?.classList.add('hidden');
    }
    if (!invSelectMode) selectedInvUids.clear();
    renderInventory();
  });
  invReorderModeBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    invReorderMode = !invReorderMode;
    if(invReorderMode)ui('invSort').value='manual';
    invSwapFirstUid = null;
    if (invReorderMode && invSelectMode) {
      invSelectMode = false;
      selectedInvUids.clear();
    }
    invReorderModeBtn.classList.toggle('active', invReorderMode);
    if (invReorderHintEl) {
      invReorderHintEl.classList.toggle('hidden', !invReorderMode);
      invReorderHintEl.textContent = '⇅ Режим сортировки: нажмите на два яйца (или перетащите), чтобы поменять их местами';
    }
    renderInventory();
  });
  invBulkSelectAllBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    lastFilteredInvItems.forEach(it => {selectedInvUids.add(it.uid)});
    invGrid.querySelectorAll('.nft-card[data-uid]').forEach(card => {
      const sel = selectedInvUids.has(card.dataset.uid);
      card.classList.toggle('inv-selected', sel);
      const badge = card.querySelector('.inv-check-badge');
      if (badge) badge.textContent = sel ? '✓' : '';
    });
    updateInvBulkBar();
  });
  invBulkClearBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    selectedInvUids.clear();
    invGrid.querySelectorAll('.nft-card.inv-selected').forEach(card => {
      card.classList.remove('inv-selected');
      const badge = card.querySelector('.inv-check-badge');
      if (badge) badge.textContent = '';
    });
    updateInvBulkBar();
  });

  const INV_PAGE_SIZE = 12;
  let invRenderCursor = 0;
  let invScrollObserver = null;

  function buildInvCard(item, isFounder) {
    const nft = getNftDef(item.id);
    if (!nft) return null;
    const quote = getInstantSellQuote(item, nft);
    const { sellPrice, bgBonus } = quote;
    const isSelected = invSelectMode && selectedInvUids.has(item.uid);
    const isSwapFirst = invReorderMode && invSwapFirstUid === item.uid;

    const card = document.createElement('div');
    card.dataset.uid = item.uid;
    card.className = `nft-card rarity-${nft.rarity}${nft.crafted ? ' is-crafted-ultra craft-theme-' + nft.pat : (isUpgradedModel(nft) ? ' is-crafted-ultra' : '')}${invSelectMode ? ' inv-selectable' : ''}${isSelected ? ' inv-selected' : ''}${invReorderMode ? ' inv-reorderable' : ''}${isSwapFirst ? ' inv-swap-first' : ''}`;
    if (invReorderMode) card.draggable = true;
    card.style.setProperty('--nft-c1', nft.c1);
    card.style.setProperty('--nft-c2', nft.c2);
    if (nft.cardBg) card.style.background = `linear-gradient(160deg, ${nft.cardBg}, ${nft.cardBg2 || '#12100e'})`;
    const isCustom = Boolean(nft.custom);
    if (isCustom) card.style.setProperty('--custom-border', nft.borderColor || '#e2e8f0');
    if (nft.crafted && nft.borderColor) {
      card.style.borderColor = nft.borderColor;
      card.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.35)';
    } else if (isUpgradedModel(nft) && nft.borderColor) {
      card.style.borderColor = nft.borderColor;
      card.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.32)';
    }
    const itemBackdrop = (item.backdropId && window.CasinoNftBackdrops)
      ? window.CasinoNftBackdrops.applyBackdropToElement(card, item.backdropId)
      : null;
    const isLimited = Boolean(nft.maxSupply || nft.rarity === 'limited' || nft.crafted);
    const rarityCol = isCustom ? (nft.rarityColor || nft.textColor || '') : '';
    const nameCol = isCustom ? (nft.nameColor || nft.textColor || '') : '';
    const subCol = isCustom ? (nft.subColor || nft.textColor || '') : '';
    card.innerHTML = `
      ${invSelectMode ? `<span class="inv-check-badge">${isSelected ? '✓' : ''}</span>` : ''}
      ${invReorderMode ? `<button type="button" class="inv-reorder-top-btn" title="Переместить в самое начало">⬆</button>` : ''}
      <span class="nft-rarity-tag" ${rarityCol ? `style="color:${rarityCol}"` : ''}>${getRarityLabel(nft)}</span>
      <span class="nft-serial-tag">#${item.serial}</span>
      ${renderNftSVG(nft, 72)}
      <div class="nft-name" ${nameCol ? `style="color:${nameCol}"` : ''}>${nft.name}</div>
      ${itemBackdrop ? `<div class="nft-backdrop-pill">${!isCustom && bgBonus.pct > 0 ? bgBonus.tag + ' · ' : '🎨 '}${itemBackdrop.name}</div>` : ''}
      <div class="nft-price" title="${priceDetails(nft, quote)}" ${subCol ? `style="color:${subCol}"` : ''}>${cardPriceText(nft, quote)}</div>
      ${nft.crafted ? `<small>+${CasinoApp.formatNum(Math.round(nft.price * 0.05))} 🥚/день</small>` : ''}
      <div class="nft-card-actions">
        ${isCustom
          ? (isFounder ? `<button type="button" class="btn-secondary btn-sm delete-custom-btn" style="color:#fca5a5;border-color:rgba(248,113,113,0.45)">Удалить</button>` : '')
          : `
          ${BRONZE_UPGRADE_ENABLED && getUpgradeSystem(item.id) ? `<button type="button" class="btn-primary btn-sm bronze-upg-btn" title="Улучшить в одну из 100 уникальных моделей">⚒️ Улучшить</button>` : ''}
          <button type="button" class="btn-secondary btn-sm market-list-btn" title="Выставить на маркет игроков">На маркет</button>
          ${isLimited
            ? ''
            : `<button type="button" class="btn-secondary btn-sm sell-btn" title="Продать за ${CasinoApp.formatNum(sellPrice)} (без комиссии${bgBonus.pct > 0 ? `, наценка за фон ${bgBonus.tag}` : ''})">Продать сразу</button>`}
        `}
      </div>
    `;

    if(!invReorderMode&&!invSelectMode){

      if(isHolidayLimited(item.id))card.querySelector('.market-list-btn')?.remove();
      if(item.unseen)card.insertAdjacentHTML('beforeend','<small class="jl-ribbon">Новое</small>');
    }
    const topMoveBtn = card.querySelector('.inv-reorder-top-btn');
    topMoveBtn?.addEventListener('click', e => {
      e.stopPropagation();
      CasinoAudio.chip();
      if (moveInvNftToTop(item.uid)) {
        invSwapFirstUid = null;
        CasinoApp.toast(`⬆ «${nft.name}» #${item.serial} перемещено в начало`, 'win');
        renderInventory();
      }
    });

    if (invReorderMode) {
      card.addEventListener('dragstart', e => {
        e.dataTransfer?.setData('text/plain', item.uid);
        invSwapFirstUid = item.uid;
        card.classList.add('inv-swap-first');
      });
      card.addEventListener('dragover', e => {
        e.preventDefault();
        card.classList.add('inv-drag-over');
      });
      card.addEventListener('dragleave', () => card.classList.remove('inv-drag-over'));
      card.addEventListener('drop', e => {
        e.preventDefault();
        card.classList.remove('inv-drag-over');
        const fromUid = e.dataTransfer?.getData('text/plain') || invSwapFirstUid;
        invSwapFirstUid = null;
        if (fromUid && fromUid !== item.uid && swapInvNftsByUid(fromUid, item.uid)) {
          CasinoAudio.chip();
          renderInventory();
        }
      });
      card.addEventListener('dragend', () => {
        invSwapFirstUid = null;
        invGrid?.querySelectorAll('.inv-swap-first,.inv-drag-over').forEach(el => el.classList.remove('inv-swap-first', 'inv-drag-over'));
      });
    }

    card.addEventListener('click', e => {
      if (invReorderMode) {
        if (e.target.closest('.inv-reorder-top-btn')) return;
        e.stopPropagation();
        CasinoAudio.chip();
        if (!invSwapFirstUid) {
          invSwapFirstUid = item.uid;
          card.classList.add('inv-swap-first');
          if (invReorderHintEl) invReorderHintEl.textContent = `⇅ Выбрано «${nft.name}» #${item.serial} — нажмите на второе яйцо для обмена`;
        } else if (invSwapFirstUid === item.uid) {
          invSwapFirstUid = null;
          card.classList.remove('inv-swap-first');
          if (invReorderHintEl) invReorderHintEl.textContent = '⇅ Режим сортировки: нажмите на два яйца (или перетащите), чтобы поменять их местами';
        } else {
          const ok = swapInvNftsByUid(invSwapFirstUid, item.uid);
          invSwapFirstUid = null;
          if (invReorderHintEl) invReorderHintEl.textContent = '⇅ Режим сортировки: нажмите на два яйца (или перетащите), чтобы поменять их местами';
          if (ok) renderInventory();
        }
        return;
      }
      if (invSelectMode) {
        e.stopPropagation();
        CasinoAudio.chip();
        if (selectedInvUids.has(item.uid)) selectedInvUids.delete(item.uid);
        else selectedInvUids.add(item.uid);
        const nowSel = selectedInvUids.has(item.uid);
        card.classList.toggle('inv-selected', nowSel);
        const badge = card.querySelector('.inv-check-badge');
        if (badge) badge.textContent = nowSel ? '✓' : '';
        updateInvBulkBar();
        return;
      }
      if (e.target.closest('button')) return;
      CasinoAudio.chip();
      inspectOwned(item);
      openHoloInspector(nft, item.serial, item.backdropId || null);
    });

    // Attach 3D tilt hover FX lazily only when the user actually hovers this card
    if (nft.crafted || isUpgradedModel(nft)) {
      card.addEventListener('mouseenter', () => attachUltraCardFX(card, nft), { once: true });
    }

    const bronzeUpgBtn = card.querySelector('.bronze-upg-btn');
    bronzeUpgBtn?.addEventListener('click', e => {
      if (invSelectMode) return;
      e.stopPropagation();
      CasinoAudio.chip();
      openBronzeUpgradeModal(item);
    });

    const delCustomBtn = card.querySelector('.delete-custom-btn');
    delCustomBtn?.addEventListener('click', async e => {
      if (invSelectMode) return;
      e.stopPropagation();
      if (!(CasinoApp.isFounder && CasinoApp.isFounder())) return;
      if (!confirm(`Удалить кастомное NFT «${nft.name}» #${item.serial}?`)) return;
      delCustomBtn.disabled = true;
      const curSt = CasinoApp.getState();
      curSt.nfts = (curSt.nfts || []).filter(x => x.uid !== item.uid);
      curSt.profile.pinnedNfts = (curSt.profile.pinnedNfts || []).filter(u => u !== item.uid);
      CasinoApp.logOperation('Студия NFT', `Удалено «${nft.name}» #${item.serial}`, 0);
      CasinoApp.saveState();
      CasinoAudio.chip();
      CasinoApp.toast(`Удалено NFT «${nft.name}» #${item.serial}`, 'info');
      renderProfileHeader();
      renderInventory();
      renderExplorer();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
    });

    const marketBtn = card.querySelector('.market-list-btn');
    const sellBtn = card.querySelector('.sell-btn');

    marketBtn?.addEventListener('click', async e => {
      if (invSelectMode) return;
      e.stopPropagation();
      if (isCustom) {
        CasinoApp.toast('✨ Кастомные NFT из Студии нельзя продавать на маркете!', 'error');
        return;
      }
      if (marketBtn.disabled || (!isLimited && sellBtn && sellBtn.disabled)) return;
      marketBtn.disabled = true;
      if (sellBtn) sellBtn.disabled = true;
      try {
        await listNftOnMarket(item, nft);
      } finally {
        marketBtn.disabled = false;
        if (sellBtn && !isLimited) sellBtn.disabled = false;
      }
    });

    sellBtn?.addEventListener('click', e => {
      if (invSelectMode) return;
      e.stopPropagation();
      if (isCustom || isLimited) {
        CasinoAudio.lose();
        CasinoApp.toast(isCustom ? '✨ Кастомные NFT нельзя продавать!' : '❄️ Новогодние лимитки нельзя продать автоматически — выставляйте их на Маркет!', 'error');
        return;
      }
      if (sellBtn.disabled || (marketBtn && marketBtn.disabled)) return;
      CasinoAudio.chip();
      openSellConfirmModal(item, nft, quote);
    });

    return card;
  }

  function appendNextInvBatch() {
    if (invScrollObserver) {
      invScrollObserver.disconnect();
      invScrollObserver = null;
    }
    const oldMore = invGrid.querySelector('.inv-load-more-wrap');
    if (oldMore) oldMore.remove();

    const isFounder = Boolean(CasinoApp.isFounder && CasinoApp.isFounder());
    const end = Math.min(invRenderCursor + INV_PAGE_SIZE, lastFilteredInvItems.length);
    const frag = document.createDocumentFragment();
    for (let i = invRenderCursor; i < end; i++) {
      const card = buildInvCard(lastFilteredInvItems[i], isFounder);
      if (card) frag.appendChild(card);
    }
    invRenderCursor = end;

    if (invRenderCursor < lastFilteredInvItems.length) {
      const remaining = lastFilteredInvItems.length - invRenderCursor;
      const wrap = document.createElement('div');
      wrap.className = 'inv-load-more-wrap';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-secondary btn-sm';
      btn.textContent = `Показать ещё (${Math.min(INV_PAGE_SIZE, remaining)} из ${remaining})`;
      btn.addEventListener('click', () => {
        CasinoAudio.chip();
        appendNextInvBatch();
      });
      wrap.appendChild(btn);
      frag.appendChild(wrap);
      invGrid.appendChild(frag);

      if (typeof IntersectionObserver !== 'undefined') {
        invScrollObserver = new IntersectionObserver((entries) => {
          if (entries.some(e => e.isIntersecting)) {
            appendNextInvBatch();
          }
        }, { rootMargin: '450px 0px' });
        invScrollObserver.observe(wrap);
      }
    } else {
      invGrid.appendChild(frag);
    }
  }

  function renderInventory() {
    ensureAllSerials();
    const st = CasinoApp.getState();
    ownedCountEl.textContent = String(st.nfts.length);
    if(activeNftView()!=='inventory')return;
    if (invScrollObserver) {
      invScrollObserver.disconnect();
      invScrollObserver = null;
    }
    const previousCount=invRenderCursor;
    const scroller=invGrid.closest('.modal-box'),oldScroll=scroller.scrollTop;
    invGrid.innerHTML = '';
    invRenderCursor = 0;

    // Prune stale selected UIDs
    const liveUids = new Set((st.nfts || []).map(x => x.uid));
    for (const u of [...selectedInvUids]) {
      if (!liveUids.has(u)) selectedInvUids.delete(u);
    }

    syncInvFilterDropdowns(st.nfts || []);
    paintFilters();
    const meta=new Map(),pins=new Set(st.nfts.slice(0,6).map(x=>x.uid));
    let sum=0,daily=0;
    for(const item of st.nfts){
      const def=getNftDef(item.id);if(!def)continue;
      const price=getInstantSellQuote(item,def).grossPrice;
      const income=def.avatarOnly||def.custom?0:def.price*0.05;
      sum+=price;daily+=income;
      meta.set(item,{price,income,rarity:rarityOrder.indexOf(def.rarity),date:received(item)});
    }
    ui('invTotal').textContent='Стоимость коллекции · '+CasinoApp.formatNum(sum)+' 🥚';
    const query=ui('invQuery').value.trim().toLowerCase(),state=ui('invState').value;
    ui('invMatches').textContent='0 из '+st.nfts.length;
    updateInvBulkBar();

    if (st.nfts.length === 0) {
      lastFilteredInvItems = [];
      invGrid.innerHTML = '<p class="subtle-hint" style="grid-column:1/-1">У вас пока нет NFT яиц. Купите в магазине, на маркете или откройте кейс.</p>';
      renderPinnedNftPicker(false);
      return;
    }

    const filteredItems = st.nfts.filter(item => {
      const nft = getNftDef(item.id);
      if (!nft) return false;
      if(query&&!(query.startsWith('#')?String(item.serial)===query.slice(1):nft.name.toLowerCase().includes(query)||String(item.serial).includes(query)))return false;
      if(ui('invRarity').value&&ui('invRarity').value!==nft.rarity)return false;
      if(state==='fresh'&&!item.unseen||state==='pinned'&&!pins.has(item.uid))return false;
      const price=meta.get(item).price;
      if(price<Number(ui('invMin').value)||ui('invMax').value&&price>Number(ui('invMax').value))return false;
      const isUpgraded = Boolean(isUpgradedModel(nft) || nft.crafted);
      if (invUpgradeFilter === 'upgraded' && !isUpgraded) return false;
      if (invUpgradeFilter === 'regular' && isUpgraded) return false;
      if (invCollectionFilter !== 'all' && getNftCollectionGroupKey(nft) !== invCollectionFilter) return false;
      if (invBackdropFilter !== 'all') {
        if (invBackdropFilter === '__none__') {
          if (item.backdropId) return false;
        } else if (invBackdropFilter === '__black__') {
          const b = window.CasinoNftBackdrops?.getBackdropSellBonus?.(item.backdropId, nft);
          if (!b || !(b.isBlack || b.label === 'Блэк')) return false;
        } else if (invBackdropFilter === '__monochrome__') {
          const b = window.CasinoNftBackdrops?.getBackdropSellBonus?.(item.backdropId, nft);
          if (!b || !(b.isMonochrome || b.label === 'Монохром')) return false;
        } else if (item.backdropId !== invBackdropFilter) {
          return false;
        }
      }
      return true;
    });
    const sort=ui('invSort').value;
    if(sort!=='manual'&&!invReorderMode)filteredItems.sort((a,b)=>{
      const x=meta.get(a),y=meta.get(b);
      switch(sort){
        case 'new':return y.date-x.date;
        case 'old':return (x.date||Infinity)-(y.date||Infinity);
        case 'expensive':return y.price-x.price;
        case 'cheap':return x.price-y.price;
        case 'income':return y.income-x.income;
        case 'rare':return y.rarity-x.rarity||y.price-x.price;
        default:return a.serial-b.serial;
      }
    });
    const visible=new Set(filteredItems.map(x=>x.uid));
    for(const id of selectedInvUids)if(!visible.has(id))selectedInvUids.delete(id);
    updateInvBulkBar();
    ui('invMatches').textContent=filteredItems.length+' из '+st.nfts.length;
    lastFilteredInvItems = filteredItems;

    if (filteredItems.length === 0) {
      invGrid.innerHTML = '<p class="subtle-hint" style="grid-column:1/-1">По выбранному фильтру нет NFT яиц.</p>';
      renderPinnedNftPicker(false);
      return;
    }

    appendNextInvBatch();
    while(oldScroll>400&&invRenderCursor<Math.min(previousCount,lastFilteredInvItems.length))appendNextInvBatch();
    scroller.scrollTop=oldScroll;
    renderPinnedNftPicker(false);
  }

  // ---- BULK ACTION MODAL (MULTI-SELL / MULTI-MARKET / MULTI-UPGRADE) ----
  const bulkModalEl = document.getElementById('nftBulkActionModal');
  const bulkTitleEl = document.getElementById('nftBulkActionTitle');
  const bulkBodyEl = document.getElementById('nftBulkActionBody');
  const bulkFooterEl = document.getElementById('nftBulkActionFooter');
  const bulkCancelBtn = document.getElementById('nftBulkActionCancelBtn');
  const bulkConfirmBtn = document.getElementById('nftBulkActionConfirmBtn');
  let bulkConfirmHandler = null;

  bulkCancelBtn?.addEventListener('click', () => {
    bulkConfirmHandler = null;
    CasinoAudio.chip();
    CasinoApp.closeModal('nftBulkActionModal');
  });
  bulkConfirmBtn?.addEventListener('click', async () => {
    if (!bulkConfirmHandler || bulkConfirmBtn.disabled) return;
    bulkConfirmBtn.disabled = true;
    try {
      await bulkConfirmHandler();
    } finally {
      bulkConfirmBtn.disabled = false;
    }
  });

  function openBulkActionModal(title, bodyHtml, confirmLabel, onConfirm) {
    if (!bulkModalEl) return;
    if (bulkTitleEl) bulkTitleEl.textContent = title;
    if (bulkBodyEl) bulkBodyEl.innerHTML = bodyHtml;
    if (bulkFooterEl) bulkFooterEl.classList.remove('hidden');
    if (bulkCancelBtn) bulkCancelBtn.textContent = 'Отмена';
    if (bulkConfirmBtn) {
      bulkConfirmBtn.classList.toggle('hidden', !onConfirm);
      bulkConfirmBtn.disabled = false;
      bulkConfirmBtn.textContent = confirmLabel || 'Подтвердить';
    }
    bulkConfirmHandler = onConfirm || null;
    CasinoApp.openModal('nftBulkActionModal');
  }

  invBulkSellBtn?.addEventListener('click', () => {
    const st = CasinoApp.getState();
    const sellable = (st.nfts || []).filter(x => {
      if (!selectedInvUids.has(x.uid)) return false;
      const d = getNftDef(x.id);
      return d && !d.custom && !d.maxSupply && d.rarity !== 'limited' && !d.crafted;
    });
    if (sellable.length === 0) {
      CasinoApp.toast('Среди выбранных нет NFT, доступных для моментальной продажи', 'error');
      return;
    }
    let totalNet = 0, totalFee = 0, totalBonus = 0, bonusCount = 0;
    const sellRows = sellable.map(it => {
      const def = getNftDef(it.id);
      const q = getInstantSellQuote(it, def);
      totalNet += q.sellPrice;
      totalFee += q.sellFee;
      totalBonus += q.bonusEggs;
      if (q.bonusEggs > 0) bonusCount++;
      const bgDef = (it.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(it.backdropId) : null;
      const bgGrad = bgDef ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : '';
      const bonusBadge = q.bgBonus.pct > 0 ? `<span class="bg-bonus-tag">${q.bgBonus.tag}</span>` : '';
      return `
        <div class="bulk-sell-row">
          <div class="bulk-sell-thumb" style="${bgGrad ? `background:${bgGrad};border-color:${bgDef.border}` : ''}">
            ${renderNftSVG(def, 34)}
          </div>
          <div class="bulk-sell-info">
            <div class="bulk-sell-name">${def.name} <span class="bulk-sell-serial">#${it.serial}</span></div>
            ${bgDef ? `<div class="bulk-sell-bg">🎨 ${bgDef.name}${bonusBadge}</div>` : ''}
          </div>
          <div class="bulk-sell-price">+${CasinoApp.formatNum(q.sellPrice)} 🥚</div>
        </div>
      `;
    });
    CasinoAudio.chip();
    const bodyHtml = `
      <div class="bulk-sell-list">${sellRows.join('')}</div>
      <div class="bulk-summary-box" style="margin-top:10px">
        <div>Выбрано к продаже: <strong>${sellable.length} шт.</strong></div>
        <div style="font-size:1.08rem;color:#4ade80;font-weight:800;margin-top:6px">Итого вы получите: +${CasinoApp.formatNum(totalNet)} 🥚</div>
        ${totalBonus > 0 ? `<div style="font-size:0.8rem;color:#fde047;margin-top:4px">✨ Наценка за Блэк/Монохром фон (${bonusCount} шт.): +${CasinoApp.formatNum(totalBonus)} 🥚</div>` : ''}

      </div>
      <p class="subtle-hint" style="margin:10px 0 0">Все выбранные NFT исчезнут из инвентаря и вернутся в магазин, а яйца сразу зачислятся на баланс.</p>
    `;
    openBulkActionModal(`Продать ${sellable.length} NFT?`, bodyHtml, `Продать (+${CasinoApp.formatNum(totalNet)} 🥚)`, async () => {
      const curSt = CasinoApp.getState();
      const sellSet = new Set(sellable.map(x => x.uid));
      let actualNet = 0, actualFee = 0, soldCnt = 0;
      const kept = [];
      (curSt.nfts || []).forEach(it => {
        if (sellSet.has(it.uid)) {
          const def = getNftDef(it.id);
          if (def) {
            const q = getInstantSellQuote(it, def);
            actualNet += q.sellPrice;
            actualFee += q.sellFee;
            soldCnt++;
            return;
          }
        }
        kept.push(it);
      });
      if (soldCnt === 0) { CasinoApp.closeModal('nftBulkActionModal'); return; }
      curSt.nfts = kept;
      curSt.profile.pinnedNfts = (curSt.profile.pinnedNfts || []).filter(u => !sellSet.has(u));
      sellSet.forEach(u => selectedInvUids.delete(u));
      CasinoApp.credit(actualNet, false);
      CasinoApp.logOperation('Продажа NFT', `Массовая продажа: ${soldCnt} шт.`, actualNet);
      CasinoApp.saveState();
      CasinoApp.closeModal('nftBulkActionModal');
      CasinoAudio.chip();
      CasinoApp.toast(`Продано ${soldCnt} NFT за +${CasinoApp.formatNum(actualNet)} 🥚`, 'win');
      renderProfileHeader();
      renderInventory();
      renderExplorer();
      renderShop();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();

    });
  });

  invBulkMarketBtn?.addEventListener('click', () => {
    if (!checkTradeUnlock('Выставление NFT на маркет')) return;
    const st = CasinoApp.getState();
    const listable = (st.nfts || []).filter(x => {
      if(isHolidayLimited(x.id))return false;
      if (!selectedInvUids.has(x.uid)) return false;
      const d = getNftDef(x.id);
      return d && !d.custom;
    });
    if (listable.length === 0) {
      CasinoApp.toast('Среди выбранных нет NFT, которые можно выставить на маркет', 'error');
      return;
    }
    const firstDef = getNftDef(listable[0].id);
    const defaultPrice = firstDef ? (getInstantSellQuote(listable[0], firstDef).grossPrice || 1000) : 1000;
    CasinoAudio.chip();
    const bodyHtml = `
      <div class="bulk-summary-box">
        <div>Будет выставлено: <strong>${listable.length} NFT</strong></div>
        <div class="subtle-hint" style="margin:4px 0 0;font-size:0.78rem">Укажите цену за каждое выбранное NFT (от 10 до 1 000 000 000 🥚).</div>
      </div>
      <div class="control-block" style="margin-top:10px">
        <label class="control-label">Цена за 1 шт. (золотые яйца)</label>
        <div class="input-currency-row">
          <svg width="18" height="18"><use href="#icon-crystal"/></svg>
          <input type="number" id="bulkMarketPriceInput" value="${defaultPrice}" min="10" max="1000000000" step="100" inputmode="numeric" />
        </div>
      </div>
    `;
    openBulkActionModal(`Выставить ${listable.length} NFT на маркет`, bodyHtml, `Выставить (${listable.length})`, async () => {
      const inp = document.getElementById('bulkMarketPriceInput');
      const price = Math.floor(Number(String(inp ? inp.value : '').replace(/\s+/g, '')) || 0);
      if (!Number.isFinite(price) || price < 10) {
        CasinoApp.toast('Минимальная цена на маркете — 10 золотых яиц', 'error');
        return;
      }
      if (price > 1000000000) {
        CasinoApp.toast('Максимальная цена на маркете — 1 000 000 000 золотых яиц', 'error');
        return;
      }
      const curSt = CasinoApp.getState();
      const targetSet = new Set(listable.map(x => x.uid));
      const toList = (curSt.nfts || []).filter(x => targetSet.has(x.uid));
      if (toList.length === 0) { CasinoApp.closeModal('nftBulkActionModal'); return; }

      // Deduct synchronously first
      curSt.nfts = (curSt.nfts || []).filter(x => !targetSet.has(x.uid));
      curSt.profile.pinnedNfts = (curSt.profile.pinnedNfts || []).filter(u => !targetSet.has(u));
      CasinoApp.saveState();

      const failed = [];
      const listedMeta = [];
      let listedCnt = 0;
      const mySid = getMyShortId();
      const myNick = getMyNick();
      for (const item of toList) {
        const def = getNftDef(item.id);
        if (!def) { failed.push(item); continue; }
        const listingId = `mkt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
        const listing = {
          id: listingId,
          nftId: def.id,
          serial: Number(item.serial) || 0,
          backdropId: item.backdropId || null,
          price,
          sellerShortId: mySid,
          sellerNick: myNick,
          listedAt: Date.now(),
          status: 'active'
        };
        try {
          const res = await fetch(`${getDbBase()}/market/${listingId}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(listing)
          });
          if (res.ok) {
            listedCnt++;
            listedMeta.push(buildMarketNotifyMeta(listingId, def, item));
          } else {
            failed.push(item);
          }
        } catch (_) {
          failed.push(item);
        }
      }
      if (listedMeta.length > 0) {
        notifyMarketChannel(listedMeta);
      }
      if (failed.length > 0) {
        curSt.nfts.push(...failed);
      }
      targetSet.forEach(u => selectedInvUids.delete(u));
      if (listedCnt > 0) {
        CasinoApp.logOperation('Маркет NFT', `Выставлено ${listedCnt} NFT по ${CasinoApp.formatNum(price)} 🥚`, 0);
      }
      CasinoApp.saveState();
      CasinoApp.closeModal('nftBulkActionModal');
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.chip();
      CasinoApp.toast(
        failed.length > 0
          ? `Выставлено ${listedCnt} NFT (${failed.length} не удалось — возвращены в инвентарь)`
          : `Выставлено ${listedCnt} NFT на маркет по ${CasinoApp.formatNum(price)} 🥚!`,
        listedCnt > 0 ? 'win' : 'error'
      );
      renderProfileHeader();
      renderInventory();
      await fetchMarket();
    });
  });

  invBulkUpgradeBtn?.addEventListener('click', () => {
    if (!BRONZE_UPGRADE_ENABLED || !upgradeSystems.size) return;
    if (bronzeUpgSpinning) {
      CasinoApp.toast('Дождитесь завершения текущего улучшения!', 'info');
      return;
    }
    const st = CasinoApp.getState();
    const upgradables = (st.nfts || []).filter(x => selectedInvUids.has(x.uid) && Boolean(getUpgradeSystem(x.id)));
    if (upgradables.length === 0) {
      CasinoApp.toast('Выберите хотя бы одно улучшаемое NFT (Бронзовая полоска, Аметистовый витраж или Обсидиан и золото)', 'error');
      return;
    }
    const baseByUid = new Map(upgradables.map(x => [x.uid, x.id]));
    const totalCost = upgradables.reduce((sum, it) => sum + getUpgradeSystem(it.id).UPGRADE_COST, 0);
    const canAfford = CasinoApp.getBalance() >= totalCost;
    CasinoAudio.chip();
    const bodyHtml = `
      <div class="bulk-summary-box">
        <div>Яиц к улучшению: <strong>${upgradables.length} шт.</strong></div>
        <div style="font-size:1.05rem;color:${canAfford ? '#fde047' : '#f87171'};font-weight:800;margin-top:6px">Стоимость: ${CasinoApp.formatNum(totalCost)} 🥚</div>
        <div class="subtle-hint" style="margin:4px 0 0;font-size:0.76rem">Номера сохранятся, каждому выпадет модель (1 из 100) и фон (1 из 50)</div>
      </div>
      ${canAfford ? '' : '<p style="color:#f87171;font-size:0.82rem;margin:10px 0 0">Недостаточно золотых яиц на балансе.</p>'}
    `;
    openBulkActionModal(`⚒️ Улучшить ${upgradables.length} NFT?`, bodyHtml, canAfford ? `Улучшить (${CasinoApp.formatNum(totalCost)} 🥚)` : 'Недостаточно яиц', async () => {
      if (bronzeUpgSpinning) return;
      const available = CasinoApp.getState().nfts.filter(it => baseByUid.has(it.uid) && baseByUid.get(it.uid) === it.id);
      if (available.length !== baseByUid.size) {
        CasinoApp.toast('Инвентарь изменился. Выберите яйца заново.', 'error');
        CasinoApp.closeModal('nftBulkActionModal');
        return;
      }
      if (!CasinoApp.spend(totalCost)) {
        CasinoApp.toast('Недостаточно золотых яиц!', 'error');
        return;
      }
      const curSt = CasinoApp.getState();
      const targetSet = new Set(upgradables.map(x => x.uid));
      const results = [];
      let totalValue = 0;
      (curSt.nfts || []).forEach(it => {
        const upgSys = getUpgradeSystem(it.id);
        if (!targetSet.has(it.uid) || !upgSys) return;
        const cardEl = invGrid ? invGrid.querySelector(`.nft-card[data-uid="${CSS.escape(it.uid)}"]`) : null;
        const winner = upgSys.rollModel();
        const bg = window.CasinoNftBackdrops ? window.CasinoNftBackdrops.rollBackdrop() : null;
        it.id = winner.id;
        if (bg) it.backdropId = bg.id;
        const q = getInstantSellQuote(it, winner);
        totalValue += q.grossPrice;
        results.push({ item: it, def: winner, bg, q, cardEl });
      });
      targetSet.forEach(u => selectedInvUids.delete(u));
      if (results.length === 0) {
        CasinoApp.credit(totalCost, false);
        CasinoApp.closeModal('nftBulkActionModal');
        return;
      }

      const bases = new Set(baseByUid.values());
      const bulkOpTitle = bases.size === 1 ? upgradeTitle([...bases][0]) : 'Улучшение NFT';
      CasinoApp.logOperation(bulkOpTitle, `Массовое улучшение: ${results.length} шт. (оценка ${CasinoApp.formatNum(totalValue)} 🥚)`, -totalCost);
      CasinoApp.saveState();

      // Close modal & exit selection UI without re-rendering grid so cards stay in DOM for live rolling
      CasinoApp.closeModal('nftBulkActionModal');
      invSelectMode = false;
      selectedInvUids.clear();
      if (invSelectModeBtn) invSelectModeBtn.textContent = '☑ Выбрать';
      if (invBulkBarEl) invBulkBarEl.classList.add('hidden');
      if (invGrid) {
        invGrid.querySelectorAll('.nft-card.inv-selected').forEach(c => c.classList.remove('inv-selected'));
        invGrid.querySelectorAll('.inv-check-badge').forEach(b => b.remove());
      }

      bronzeUpgSpinning = true;
      CasinoApp.setGameActive('bronzeupg', true);
      CasinoAudio.chip();

      try {
        const animPromises = results.map((r, idx) =>
          animateCardBronzeUpgrade(r.cardEl, r.def, r.bg ? r.bg.id : null, {
            scroll: idx === 0,
            playTicks: idx === 0
          })
        );
        await Promise.all(animPromises);
      } finally {
        bronzeUpgSpinning = false;
        CasinoApp.setGameActive('bronzeupg', false);
      }

      const best = results.reduce((a, b) => (b.def.price > a.def.price ? b : a), results[0]);
      if (best && best.def.chanceNum <= 0.3) CasinoApp.celebrateWin(best.def.chanceNum);
      else CasinoAudio.winTier(results.some(r => r.def.price >= 50000) ? 5 : 25);
      CasinoApp.burstCrystals(results.some(r => r.def.price >= 50000) ? 45 : 24);
      CasinoApp.toast(`⚒️ Улучшено ${results.length} шт.! Общая ценность: ${CasinoApp.formatNum(totalValue)} 🥚`, 'win');
      renderProfileHeader();
      renderInventory();
      renderExplorer();
      if (window.CasinoUpgrader && window.CasinoUpgrader.refreshNftMode) window.CasinoUpgrader.refreshNftMode();
      if (window.CasinoEggCrash && window.CasinoEggCrash.refresh) window.CasinoEggCrash.refresh();
      if (window.CasinoDeposits && window.CasinoDeposits.refresh) window.CasinoDeposits.refresh();
      if (window.CasinoCups && window.CasinoCups.refresh) window.CasinoCups.refresh();
      if (window.CasinoCoinFlip && window.CasinoCoinFlip.refresh) window.CasinoCoinFlip.refresh();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
    });
  });

  let pendingSellAction = null;
  const sellConfirmModalEl = document.getElementById('nftSellConfirmModal');
  const sellConfirmArtEl = document.getElementById('nftSellConfirmArt');
  const sellConfirmNameEl = document.getElementById('nftSellConfirmName');
  const sellConfirmPriceEl = document.getElementById('nftSellConfirmPrice');
  const sellConfirmFeeEl = document.getElementById('nftSellConfirmFee');
  const sellConfirmBtnEl = document.getElementById('nftSellConfirmBtn');
  const sellCancelBtnEl = document.getElementById('nftSellCancelBtn');

  sellCancelBtnEl?.addEventListener('click', () => {
    pendingSellAction = null;
    CasinoAudio.chip();
    CasinoApp.closeModal('nftSellConfirmModal');
  });

  function openSellConfirmModal(item, nft, quote) {
    const q = quote || getInstantSellQuote(item, nft);
    const { sellPrice, sellFee, bonusEggs, bgBonus } = q;
    pendingSellAction = { item, nft, sellPrice, sellFee };
    const bgDef = (item.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(item.backdropId) : null;
    const bgGrad = bgDef ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : '';
    if (sellConfirmArtEl) {
      sellConfirmArtEl.innerHTML = bgDef
        ? `<div style="background:${bgGrad};border:1px solid ${bgDef.border};border-radius:12px;padding:6px;display:inline-flex">${renderNftSVG(nft, 54)}</div>`
        : renderNftSVG(nft, 62);
    }
    if (sellConfirmNameEl) sellConfirmNameEl.textContent = `${nft.name} #${item.serial}${bgDef ? ` • ${bgDef.name}` : ''}`;
    if (sellConfirmPriceEl) sellConfirmPriceEl.textContent = `+${CasinoApp.formatNum(sellPrice)} 🥚`;
    if (sellConfirmFeeEl) {
      sellConfirmFeeEl.textContent = bgBonus.pct > 0
        ? `✨ Фон ${bgBonus.label} (${bgBonus.tag}: +${CasinoApp.formatNum(bonusEggs)} 🥚)`
        : `Без комиссии`;
    }
    if (sellConfirmBtnEl) {
      sellConfirmBtnEl.disabled = false;
      sellConfirmBtnEl.textContent = `Продать (+${CasinoApp.formatNum(sellPrice)} 🥚)`;
    }
    if (sellConfirmModalEl) CasinoApp.openModal('nftSellConfirmModal');
  }

  sellConfirmBtnEl?.addEventListener('click', async () => {
    if (!pendingSellAction || sellConfirmBtnEl.disabled) return;
    const { item, nft, sellPrice, sellFee } = pendingSellAction;
    pendingSellAction = null;
    sellConfirmBtnEl.disabled = true;
    try {
      const curSt = CasinoApp.getState();
      const itemIdx = (curSt.nfts || []).findIndex(x => x.uid === item.uid);
      if (itemIdx === -1) {
        CasinoApp.closeModal('nftSellConfirmModal');
        renderInventory();
        return;
      }
      curSt.nfts.splice(itemIdx, 1);
      curSt.profile.pinnedNfts = (curSt.profile.pinnedNfts || []).filter(u => u !== item.uid);
      CasinoApp.credit(sellPrice, false);
      CasinoApp.logOperation('Продажа NFT', `${nft.name} #${item.serial}`, sellPrice);
      CasinoApp.saveState();
      CasinoApp.closeModal('nftSellConfirmModal');
      CasinoAudio.chip();
      CasinoApp.toast(`Продано ${nft.name} #${item.serial} за +${CasinoApp.formatNum(sellPrice)} 🥚`);
      renderProfileHeader();
      renderInventory();
      renderExplorer();
      if (window.CasinoUpgrader && window.CasinoUpgrader.refreshNftMode) window.CasinoUpgrader.refreshNftMode();
      if (window.CasinoEggCrash && window.CasinoEggCrash.refresh) window.CasinoEggCrash.refresh();
      if (window.CasinoDeposits && window.CasinoDeposits.refresh) window.CasinoDeposits.refresh();
      if (window.CasinoCups && window.CasinoCups.refresh) window.CasinoCups.refresh();
      if (window.CasinoCoinFlip && window.CasinoCoinFlip.refresh) window.CasinoCoinFlip.refresh();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();

    } finally {
      sellConfirmBtnEl.disabled = false;
    }
  });

  // ==================== BRONZE STRIPE 100-MODEL UPGRADE MODAL & IN-CARD ROULETTE ====================
  let pendingBronzeUpgItem = null;
  let bronzeUpgSpinning = false;
  const bronzeUpgModalEl = document.getElementById('bronzeUpgradeModal');
  const bronzeUpgModalBox = document.getElementById('bronzeUpgModalBox');
  const bronzeUpgBackBtn = document.getElementById('bronzeUpgBackBtn');
  const bronzeUpgTitleEl = document.getElementById('bronzeUpgTitle');
  const bronzeUpgConfirmView = document.getElementById('bronzeUpgConfirmView');
  const bronzeUpgModelsView = document.getElementById('bronzeUpgModelsView');
  const bronzeUpgBackdropsView = document.getElementById('bronzeUpgBackdropsView');
  const bronzeUpgSourceEl = document.getElementById('bronzeUpgSourcePreview');
  const bronzeShowModelsBtn = document.getElementById('bronzeShowModelsBtn');
  const bronzeShowBackdropsBtn = document.getElementById('bronzeShowBackdropsBtn');
  const bronzeUpgCancelBtn = document.getElementById('bronzeUpgCancelBtn');
  const bronzeUpgRollBtn = document.getElementById('bronzeUpgRollBtn');
  const bronzeUpgCatalogGrid = document.getElementById('bronzeUpgCatalogGrid');
  const bronzeUpgBackdropsGrid = document.getElementById('bronzeUpgBackdropsGrid');
  let renderedCatalogBaseId = '';
  let bronzeBackdropsRendered = false;

  function renderBronzeCatalogPreview() {
    const baseId = (pendingBronzeUpgItem && pendingBronzeUpgItem.id) || 'bronze_stripe';
    const upgSys = getUpgradeSystem(baseId) || window.CasinoBronzeUpgrades;
    if (!bronzeUpgCatalogGrid || !upgSys || renderedCatalogBaseId === baseId) return;
    renderedCatalogBaseId = baseId;
    const list = upgSys.CATALOG_ENTRIES;
    const hint = document.getElementById('upgradeChanceHint');
    const odds = list.map(m => m.chanceNum);
    if (hint) hint.textContent = `Нажмите на модель для 3D-осмотра • Шансы от ${+Math.min(...odds).toFixed(5)}% до ${+Math.max(...odds).toFixed(5)}%`;
    bronzeUpgCatalogGrid.innerHTML = list.map(m => {
      const tierNum = m.obsidianTier || m.amethystTier || m.bronzeTier || 1;
      return `
      <div class="bronze-cat-item tier-${tierNum}" data-bz-id="${m.id}" title="${m.name} (${m.chancePct}) • ${CasinoApp.formatNum(m.price)} 🥚">
        <span class="bronze-cat-pct">${m.chancePct}</span>
        ${upgSys.renderSvg(m, 52)}
        <div class="bronze-cat-name">${m.name}</div>
        <div class="bronze-cat-price">${CasinoApp.formatNum(m.price)} 🥚</div>
      </div>
    `;
    }).join('');
    bronzeUpgCatalogGrid.querySelectorAll('.bronze-cat-item').forEach(el => {
      el.addEventListener('click', () => {
        const def = getNftDef(el.dataset.bzId);
        if (def) {
          CasinoAudio.chip();
          openHoloInspector(def);
        }
      });
    });
  }

  function renderBronzeBackdropsPreview() {
    if (!bronzeUpgBackdropsGrid || bronzeBackdropsRendered || !window.CasinoNftBackdrops) return;
    bronzeBackdropsRendered = true;
    bronzeUpgBackdropsGrid.innerHTML = window.CasinoNftBackdrops.BACKDROPS.map(bg => {
      const txtCol = bg.lightText ? '#ffffff' : '#1b1410';
      const pctBg = bg.lightText ? 'rgba(0,0,0,0.32)' : 'rgba(27,20,16,0.14)';
      const grad = window.CasinoNftBackdrops.getBackdropGradient
        ? window.CasinoNftBackdrops.getBackdropGradient(bg)
        : `linear-gradient(145deg, ${bg.c1} 0%, ${bg.c2} 100%)`;
      return `
        <div class="bronze-bg-item" style="background:${grad};border-color:${bg.border};color:${txtCol}">
          <span class="bronze-bg-item-pct" style="background:${pctBg};color:${txtCol}">${bg.chancePct}</span>
          <div class="bronze-bg-item-name">${bg.name}</div>
        </div>
      `;
    }).join('');
  }

  function setBronzeUpgView(view) {
    if (!bronzeUpgConfirmView || !bronzeUpgModelsView || !bronzeUpgBackdropsView) return;
    bronzeUpgConfirmView.classList.toggle('hidden', view !== 'confirm');
    bronzeUpgModelsView.classList.toggle('hidden', view !== 'models');
    bronzeUpgBackdropsView.classList.toggle('hidden', view !== 'backdrops');
    if (bronzeUpgBackBtn) bronzeUpgBackBtn.classList.toggle('hidden', view === 'confirm');
    if (bronzeUpgModalBox) {
      bronzeUpgModalBox.classList.toggle('modal-sm', view === 'confirm');
      bronzeUpgModalBox.classList.toggle('modal-lg', view !== 'confirm');
    }
    if (bronzeUpgTitleEl) {
      bronzeUpgTitleEl.textContent = view === 'models'
        ? '🔍 Все 100 моделей'
        : (view === 'backdrops' ? '🔍 Все 50 фонов' : '⚒️ Улучшение');
    }
    if (view === 'models') renderBronzeCatalogPreview();
    if (view === 'backdrops') renderBronzeBackdropsPreview();
  }

  bronzeShowModelsBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    setBronzeUpgView('models');
  });
  bronzeShowBackdropsBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    setBronzeUpgView('backdrops');
  });
  bronzeUpgBackBtn?.addEventListener('click', () => {
    CasinoAudio.chip();
    setBronzeUpgView('confirm');
  });
  bronzeUpgCancelBtn?.addEventListener('click', () => {
    pendingBronzeUpgItem = null;
    CasinoAudio.chip();
    CasinoApp.closeModal('bronzeUpgradeModal');
  });

  function openBronzeUpgradeModal(item) {
    const upgSys = item ? getUpgradeSystem(item.id) : null;
    if (!BRONZE_UPGRADE_ENABLED || !bronzeUpgModalEl || !upgSys) return;
    if (bronzeUpgSpinning) {
      CasinoApp.toast('Дождитесь завершения текущего улучшения!', 'info');
      return;
    }
    pendingBronzeUpgItem = item;
    const baseDef = getNftDef(item.id);
    const cost = upgSys.UPGRADE_COST || 10000;
    const isAmethyst = item.id === 'amethyst_glass';
    const titleCol = isAmethyst ? '#d8b4fe' : '#f5c518';
    const modelsLabel = upgSys.CATALOG_ENTRIES.length + ' моделей';
    if (bronzeUpgSourceEl && baseDef) {
      bronzeUpgSourceEl.innerHTML = `
        <div style="flex-shrink:0">${renderNftSVG(baseDef, 54)}</div>
        <div style="min-width:0">
          <div style="font-weight:800;font-size:0.96rem;color:${titleCol}">${baseDef.name} #${item.serial}</div>
          <div class="subtle-hint" style="margin:3px 0 0;font-size:0.78rem">Спишется <strong>${CasinoApp.formatNum(cost)} 🥚</strong>. Выпадет случайный фон и одна из ${modelsLabel} с сохранением <strong>#${item.serial}</strong>.</div>
        </div>
      `;
    }
    if (bronzeUpgRollBtn) {
      bronzeUpgRollBtn.disabled = false;
      bronzeUpgRollBtn.textContent = `⚒️ Улучшить (${CasinoApp.formatNum(cost)} 🥚)`;
    }
    setBronzeUpgView('confirm');
    CasinoApp.openModal('bronzeUpgradeModal');
  }

  function animateCardBronzeUpgrade(cardEl, winner, winBgId, opts) {
    const scroll = !opts || opts.scroll !== false;
    const playTicks = !opts || opts.playTicks !== false;
    return new Promise(resolve => {
      if (!cardEl || !window.CasinoNftBackdrops || !window.CasinoBronzeUpgrades) {
        resolve();
        return;
      }

      cardEl.classList.add('bronze-upgrading-card');
      if (scroll) cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const actionsEl = cardEl.querySelector('.nft-card-actions');
      if (actionsEl) {
        actionsEl.innerHTML = '<button type="button" class="btn-secondary btn-sm" disabled>🎨 Подбор фона...</button>';
      }
      let bgPill = cardEl.querySelector('.nft-backdrop-pill');
      const nameEl = cardEl.querySelector('.nft-name');
      const rarityEl = cardEl.querySelector('.nft-rarity-tag');
      const priceEl = cardEl.querySelector('.nft-price');
      if (!bgPill && nameEl) {
        bgPill = document.createElement('div');
        bgPill.className = 'nft-backdrop-pill';
        nameEl.insertAdjacentElement('afterend', bgPill);
      }

      const allBgs = window.CasinoNftBackdrops.BACKDROPS;
      const modelSys = getUpgradeSystem(winner.upgradeBase || 'bronze_stripe');
      const allModels = modelSys.CATALOG_ENTRIES;
      const winBg = window.CasinoNftBackdrops.getBackdrop(winBgId) || allBgs[0];
      const getGrad = bg => window.CasinoNftBackdrops.getBackdropGradient
        ? window.CasinoNftBackdrops.getBackdropGradient(bg)
        : `linear-gradient(145deg, ${bg.c1} 0%, ${bg.c2} 100%)`;

      // Stage 1: Smooth RIGHT-TO-LEFT horizontal backdrop roulette inside the card
      const bgCount = 22;
      const bgSeq = [];
      for (let i = 0; i < bgCount - 1; i++) {
        bgSeq.push(allBgs[Math.floor(Math.random() * allBgs.length)]);
      }
      bgSeq.push(winBg);

      const bgTrack = document.createElement('div');
      bgTrack.className = 'card-bg-track';
      const bgStrip = document.createElement('div');
      bgStrip.className = 'card-bg-strip';
      bgStrip.innerHTML = bgSeq.map(bg => `<div class="card-bg-slide" style="background:${getGrad(bg)}"></div>`).join('');
      bgTrack.appendChild(bgStrip);
      cardEl.prepend(bgTrack);

      const bgDur = 2350;
      const bgStartT = performance.now();
      let lastBgIdx = -1;
      bgStrip.style.transition = 'none';
      bgStrip.style.transform = 'translateX(0%)';
      void bgStrip.offsetWidth;
      bgStrip.style.transition = `transform ${bgDur}ms cubic-bezier(0.08, 0.86, 0.16, 1)`;
      bgStrip.style.transform = `translateX(-${(bgCount - 1) * 100}%)`;

      const startModelRoulette = () => {
        const mCount = 24;
        const mSeq = [];
        for (let i = 0; i < mCount - 1; i++) {
          mSeq.push(allModels[Math.floor(Math.random() * allModels.length)]);
        }
        mSeq.push(winner);

        const eggTrack = document.createElement('div');
        eggTrack.className = 'card-egg-track';
        const eggStrip = document.createElement('div');
        eggStrip.className = 'card-egg-strip';
        eggStrip.innerHTML = mSeq.map(m => `<div class="card-egg-slide">${renderNftSVG(m, 72)}</div>`).join('');
        eggTrack.appendChild(eggStrip);

        const oldSvg = cardEl.querySelector(':scope > svg');
        if (oldSvg) oldSvg.replaceWith(eggTrack);

        const mDur = 2600;
        const mStartT = performance.now();
        let lastMIdx = -1;
        eggStrip.style.transition = 'none';
        eggStrip.style.transform = 'translateX(0%)';
        void eggStrip.offsetWidth;
        eggStrip.style.transition = `transform ${mDur}ms cubic-bezier(0.08, 0.86, 0.16, 1)`;
        eggStrip.style.transform = `translateX(-${(mCount - 1) * 100}%)`;

        const trackModelTicks = () => {
          const p = Math.min(1, (performance.now() - mStartT) / mDur);
          const eased = 1 - Math.pow(1 - p, 3.3);
          const idx = Math.min(mCount - 1, Math.floor(eased * mCount));
          if (idx !== lastMIdx) {
            lastMIdx = idx;
            const curM = mSeq[idx];
            if (rarityEl) rarityEl.textContent = curM.chancePct;
            if (nameEl) nameEl.textContent = curM.name;
            if (priceEl) priceEl.textContent = cardPriceText(curM, getInstantSellQuote({ backdropId: winBgId }, curM));
            if (playTicks && idx < mCount - 1) CasinoAudio.tick();
          }
          if (p < 1) {
            requestAnimationFrame(trackModelTicks);
          } else {
            if (rarityEl) rarityEl.textContent = winner.chancePct;
            if (nameEl) nameEl.textContent = winner.name;
            if (priceEl) priceEl.textContent = cardPriceText(winner, getInstantSellQuote({ backdropId: winBgId }, winner));
            cardEl.classList.add('bronze-lock-pop');
            setTimeout(() => {
              cardEl.classList.remove('bronze-lock-pop');
              resolve();
            }, 420);
          }
        };
        requestAnimationFrame(trackModelTicks);
      };

      const trackBgTicks = () => {
        const p = Math.min(1, (performance.now() - bgStartT) / bgDur);
        const eased = 1 - Math.pow(1 - p, 3.2);
        const idx = Math.min(bgCount - 1, Math.floor(eased * bgCount));
        if (idx !== lastBgIdx) {
          lastBgIdx = idx;
          const curBg = bgSeq[idx];
          if (bgPill) bgPill.textContent = `🎨 ${curBg.name}`;
          cardEl.classList.toggle('light-backdrop', !curBg.lightText);
          if (playTicks && idx < bgCount - 1) CasinoAudio.tick();
        }
        if (p < 1) {
          requestAnimationFrame(trackBgTicks);
        } else {
          window.CasinoNftBackdrops.applyBackdropToElement(cardEl, winBg.id);
          bgTrack.remove();
          if (bgPill) bgPill.textContent = `🎨 ${winBg.name}`;
          if (playTicks) CasinoAudio.chip();
          cardEl.classList.add('bronze-lock-pop');
          setTimeout(() => cardEl.classList.remove('bronze-lock-pop'), 220);
          if (actionsEl) {
            actionsEl.innerHTML = '<button type="button" class="btn-secondary btn-sm" disabled>⚒️ Подбор модели...</button>';
          }
          setTimeout(startModelRoulette, 360);
        }
      };
      requestAnimationFrame(trackBgTicks);
    });
  }

  function runInCardBronzeUpgradeAnimation(cardEl, burnedBronze, winner, upgradedInst, cost) {
    animateCardBronzeUpgrade(cardEl, winner, upgradedInst.backdropId || null, { scroll: true, playTicks: true }).then(() => {
      renderProfileHeader();
      renderInventory();
      renderExplorer();
      if (window.CasinoUpgrader && window.CasinoUpgrader.refreshNftMode) window.CasinoUpgrader.refreshNftMode();
      if (window.CasinoEggCrash && window.CasinoEggCrash.refresh) window.CasinoEggCrash.refresh();
      if (window.CasinoDeposits && window.CasinoDeposits.refresh) window.CasinoDeposits.refresh();
      if (window.CasinoCups && window.CasinoCups.refresh) window.CasinoCups.refresh();
      if (window.CasinoCoinFlip && window.CasinoCoinFlip.refresh) window.CasinoCoinFlip.refresh();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) window.CasinoCloud.syncNow();

      if (winner.chanceNum <= 0.3) CasinoApp.celebrateWin(winner.chanceNum);
      else CasinoAudio.winTier(25);

      const base = getNftDef(burnedBronze.id);
      const baseCost = base.price;
      const baseLabel = base.name;
      const gameLabel = upgradeTitle(base.id);
      const quote = getInstantSellQuote(upgradedInst, winner);
      CasinoApp.recordGame(gameLabel, `${baseLabel} #${burnedBronze.serial} → ${winner.name} (${winner.chancePct})`, cost + baseCost, quote.grossPrice);
      CasinoApp.toast(`⚒️ Улучшено! ${winner.name} #${burnedBronze.serial} (${winner.chancePct} • ${cardPriceText(winner, quote)})`, 'win');
      openHoloInspector(winner, burnedBronze.serial, upgradedInst.backdropId || null);
      pendingBronzeUpgItem = null;
      bronzeUpgSpinning = false;
      CasinoApp.setGameActive('bronzeupg', false);
    });
  }

  bronzeUpgRollBtn?.addEventListener('click', () => {
    const upgSys = pendingBronzeUpgItem ? getUpgradeSystem(pendingBronzeUpgItem.id) : null;
    if (!BRONZE_UPGRADE_ENABLED || bronzeUpgSpinning || !pendingBronzeUpgItem || !upgSys) return;
    const baseId = pendingBronzeUpgItem.id;
    const cost = upgSys.UPGRADE_COST || 10000;
    const st = CasinoApp.getState();
    const itemIdx = (st.nfts || []).findIndex(x => x.uid === pendingBronzeUpgItem.uid && x.id === baseId);
    if (itemIdx === -1) {
      CasinoApp.toast('Это NFT больше не найдено в инвентаре', 'error');
      CasinoApp.closeModal('bronzeUpgradeModal');
      return;
    }
    if (!CasinoApp.spend(cost)) {
      CasinoApp.toast(`Недостаточно золотых яиц (нужно ${CasinoApp.formatNum(cost)} 🥚)!`, 'error');
      return;
    }

    const cardEl = invGrid ? invGrid.querySelector(`.nft-card[data-uid="${CSS.escape(pendingBronzeUpgItem.uid)}"]`) : null;

    // Deduct base egg & replace in-place synchronously BEFORE animation so refresh never loses or dupes
    const burnedBronze = st.nfts[itemIdx];
    const wasPinned = (st.profile.pinnedNfts || []).includes(burnedBronze.uid);
    st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => u !== burnedBronze.uid);
    const winner = upgSys.rollModel();
    const upgradedInst = createNftInstance(winner.id, burnedBronze.serial);
    st.nfts.splice(itemIdx, 1, upgradedInst);
    if (wasPinned && !st.profile.pinnedNfts.length) {
      st.profile.pinnedNfts.push(upgradedInst.uid);
    }
    CasinoApp.saveState();

    bronzeUpgSpinning = true;
    CasinoApp.setGameActive('bronzeupg', true);
    CasinoApp.closeModal('bronzeUpgradeModal');
    CasinoAudio.chip();

    runInCardBronzeUpgradeAnimation(cardEl, burnedBronze, winner, upgradedInst, cost);
  });

  function renderCaseSVG(caseId, size = 114) {
    const uid = `cs_${caseId}_${Math.floor(Math.random() * 99999)}`;
    if (caseId === 'basic_case') {
      return `
        <svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 0.84)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_b" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#6b4a2b"/>
              <stop offset="50%" stop-color="#442d18"/>
              <stop offset="100%" stop-color="#24160b"/>
            </linearGradient>
            <linearGradient id="${uid}_m" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#e7d2b4"/>
              <stop offset="100%" stop-color="#8b6b43"/>
            </linearGradient>
            <radialGradient id="${uid}_g" cx="50%" cy="45%" r="50%">
              <stop offset="0%" stop-color="#f5c518" stop-opacity="0.24"/>
              <stop offset="100%" stop-color="#f5c518" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="54" rx="54" ry="38" fill="url(#${uid}_g)"/>
          <rect x="14" y="38" width="92" height="48" rx="9" fill="url(#${uid}_b)" stroke="url(#${uid}_m)" stroke-width="2.6"/>
          <path d="M12 38 C12 20 26 14 60 14 C94 14 108 20 108 38 Z" fill="#52361c" stroke="url(#${uid}_m)" stroke-width="2.6"/>
          <rect x="28" y="16" width="8" height="70" fill="url(#${uid}_m)" opacity="0.72"/>
          <rect x="84" y="16" width="8" height="70" fill="url(#${uid}_m)" opacity="0.72"/>
          <line x1="12" y1="38" x2="108" y2="38" stroke="#fde68a" stroke-width="2.4"/>
          <rect x="49" y="30" width="22" height="19" rx="5" fill="#d4a345" stroke="#24160b" stroke-width="2"/>
          <circle cx="60" cy="39.5" r="3.5" fill="#24160b"/>
          <ellipse cx="60" cy="65" rx="9" ry="12" fill="#e0a96d" stroke="#fef3c7" stroke-width="1.6"/>
          <ellipse cx="57" cy="61" rx="2.3" ry="4" fill="#fff" opacity="0.65" transform="rotate(-18 57 61)"/>
        </svg>
      `;
    }
    if (caseId === 'aristocrat_case') {
      return `
        <svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 0.84)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_a" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#2563eb"/>
              <stop offset="55%" stop-color="#1e3a8a"/>
              <stop offset="100%" stop-color="#0f172a"/>
            </linearGradient>
            <radialGradient id="${uid}_g" cx="50%" cy="45%" r="52%">
              <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.38"/>
              <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="52" rx="56" ry="40" fill="url(#${uid}_g)"/>
          <rect x="14" y="38" width="92" height="48" rx="10" fill="url(#${uid}_a)" stroke="#f5c518" stroke-width="2.6"/>
          <path d="M12 38 C12 19 26 13 60 13 C94 13 108 19 108 38 Z" fill="#1d4ed8" stroke="#f5c518" stroke-width="2.6"/>
          <rect x="28" y="15" width="7" height="71" fill="#f5c518" opacity="0.62"/>
          <rect x="85" y="15" width="7" height="71" fill="#f5c518" opacity="0.62"/>
          <path d="M14 74 L14 86 L28 86 M106 74 L106 86 L92 86" fill="none" stroke="#fde047" stroke-width="3.6" stroke-linecap="round"/>
          <line x1="13" y1="38" x2="107" y2="38" stroke="#7dd3fc" stroke-width="2.8"/>
          <polygon points="60,24 72,38 60,52 48,38" fill="#38bdf8" stroke="#fef08a" stroke-width="2.2"/>
          <polygon points="60,30 66,38 60,46 54,38" fill="#e0f2fe"/>
          <ellipse cx="60" cy="68" rx="9" ry="11.5" fill="#38bdf8" stroke="#fef08a" stroke-width="1.8"/>
          <circle cx="57" cy="63" r="2.2" fill="#fff" opacity="0.8"/>
        </svg>
      `;
    }
    if (caseId === 'imperial_case') {
      return `
        <svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 0.84)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_i" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#991b1b"/>
              <stop offset="50%" stop-color="#450a0a"/>
              <stop offset="100%" stop-color="#1c0a0a"/>
            </linearGradient>
            <radialGradient id="${uid}_g" cx="50%" cy="46%" r="54%">
              <stop offset="0%" stop-color="#f5c518" stop-opacity="0.46"/>
              <stop offset="100%" stop-color="#f5c518" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="52" rx="56" ry="42" fill="url(#${uid}_g)"/>
          <rect x="14" y="40" width="92" height="46" rx="10" fill="url(#${uid}_i)" stroke="#f5c518" stroke-width="2.8"/>
          <path d="M12 40 C12 22 26 16 60 16 C94 16 108 22 108 40 Z" fill="#7f1d1d" stroke="#f5c518" stroke-width="2.8"/>
          <polygon points="44,18 48,5 55,13 60,3 65,13 72,5 76,18" fill="#f5c518" stroke="#450a0a" stroke-width="1.8" stroke-linejoin="round"/>
          <rect x="27" y="18" width="8" height="68" fill="#f5c518" opacity="0.78"/>
          <rect x="85" y="18" width="8" height="68" fill="#f5c518" opacity="0.78"/>
          <line x1="13" y1="40" x2="107" y2="40" stroke="#fef08a" stroke-width="3"/>
          <rect x="50" y="31" width="20" height="19" rx="5" fill="#f5c518" stroke="#450a0a" stroke-width="2"/>
          <circle cx="60" cy="40.5" r="4.5" fill="#ef4444" stroke="#fff" stroke-width="1"/>
          <ellipse cx="60" cy="68" rx="9.5" ry="12" fill="#f5c518" stroke="#fff8d6" stroke-width="1.6"/>
          <ellipse cx="57" cy="63" rx="2.4" ry="4.2" fill="#fff" opacity="0.8" transform="rotate(-18 57 63)"/>
        </svg>
      `;
    }
    if (caseId === 'immortal_case') {
      return `
        <svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 0.84)}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_im" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#581c87"/>
              <stop offset="50%" stop-color="#1e1b4b"/>
              <stop offset="100%" stop-color="#09090b"/>
            </linearGradient>
            <radialGradient id="${uid}_g" cx="50%" cy="48%" r="55%">
              <stop offset="0%" stop-color="#fb923c" stop-opacity="0.52"/>
              <stop offset="60%" stop-color="#a855f7" stop-opacity="0.22"/>
              <stop offset="100%" stop-color="#a855f7" stop-opacity="0"/>
            </radialGradient>
          </defs>
          <ellipse cx="60" cy="52" rx="58" ry="44" fill="url(#${uid}_g)"/>
          <!-- Flame wings -->
          <path d="M14 54 Q2 32 18 22 M106 54 Q118 32 102 22" fill="none" stroke="#fb923c" stroke-width="4" stroke-linecap="round"/>
          <rect x="14" y="40" width="92" height="46" rx="10" fill="url(#${uid}_im)" stroke="#fb923c" stroke-width="2.8"/>
          <path d="M12 40 C12 22 26 16 60 16 C94 16 108 22 108 40 Z" fill="#3b0764" stroke="#fb923c" stroke-width="2.8"/>
          <rect x="27" y="18" width="7" height="68" fill="#fb923c" opacity="0.72"/>
          <rect x="86" y="18" width="7" height="68" fill="#fb923c" opacity="0.72"/>
          <line x1="13" y1="40" x2="107" y2="40" stroke="#fef08a" stroke-width="3"/>
          <polygon points="60,26 71,40 60,54 49,40" fill="#f97316" stroke="#fef08a" stroke-width="2.2"/>
          <circle cx="60" cy="40" r="4.5" fill="#fff"/>
          <ellipse cx="60" cy="68" rx="9.5" ry="12" fill="#a855f7" stroke="#fef08a" stroke-width="1.8"/>
        </svg>
      `;
    }
    // divine_case
    return `
      <svg viewBox="0 0 120 100" width="${size}" height="${Math.round(size * 0.84)}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="${uid}_d" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef08a"/>
            <stop offset="45%" stop-color="#d97706"/>
            <stop offset="100%" stop-color="#4c1d95"/>
          </linearGradient>
          <radialGradient id="${uid}_g" cx="50%" cy="46%" r="56%">
            <stop offset="0%" stop-color="#fef08a" stop-opacity="0.65"/>
            <stop offset="65%" stop-color="#38bdf8" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="52" rx="58" ry="44" fill="url(#${uid}_g)"/>
        <!-- Celestial Halo -->
        <ellipse cx="60" cy="9" rx="28" ry="5" fill="none" stroke="#fef08a" stroke-width="3"/>
        <rect x="14" y="40" width="92" height="46" rx="11" fill="url(#${uid}_d)" stroke="#ffffff" stroke-width="2.8"/>
        <path d="M12 40 C12 22 26 16 60 16 C94 16 108 22 108 40 Z" fill="#f59e0b" stroke="#ffffff" stroke-width="2.8"/>
        <polygon points="44,18 48,7 55,14 60,5 65,14 72,7 76,18" fill="#ffffff" stroke="#f5c518" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="26" y="18" width="8" height="68" fill="#ffffff" opacity="0.62"/>
        <rect x="86" y="18" width="8" height="68" fill="#ffffff" opacity="0.62"/>
        <line x1="13" y1="40" x2="107" y2="40" stroke="#67e8f9" stroke-width="3.2"/>
        <path d="M60 25 L64 36 L75 40 L64 44 L60 55 L56 44 L45 40 L56 36 Z" fill="#ffffff"/>
        <ellipse cx="60" cy="69" rx="10" ry="12" fill="#67e8f9" stroke="#ffffff" stroke-width="2"/>
        <circle cx="57" cy="64" r="2.5" fill="#fff"/>
      </svg>
    `;
  }

  function renderCases() {
    casesGrid.innerHTML = '';
    NFT_CASES.forEach(c => {
      const allowedRarities = new Set(c.weights.map(w => w.rarity));
      const possibleDrops = NFT_CATALOG.filter(n => allowedRarities.has(n.rarity) && !n.crafted && !n.custom && !n.maxSupply && !isUpgradedModel(n));

      const card = document.createElement('div');
      card.className = 'case-card';
      card.innerHTML = `
        <div class="case-art">${renderCaseSVG(c.id, 118)}</div>
        <div class="case-title">${c.name}</div>
        <div class="case-odds">${c.oddsText}</div>
        <button type="button" class="btn-secondary btn-sm case-drops-toggle" style="margin:6px 0 8px">🎁 Что внутри (${possibleDrops.length}) ▾</button>
        <div class="case-drops-preview hidden"></div>
        <div class="case-qty" role="group" aria-label="Количество кейсов">
          ${[1,2,3,5,10].map(n=>`<button type="button" aria-pressed="${n===1}" data-count="${n}">×${n}</button>`).join('')}
        </div>
        <div class="nft-price" aria-live="polite">${CasinoApp.formatNum(c.price)} золотых яиц</div>
        <button type="button" class="btn-primary btn-large open-case-btn">ОТКРЫТЬ КЕЙС</button>
        <div class="case-results" aria-live="polite"></div>
      `;

      const dropsWrap = card.querySelector('.case-drops-preview');
      const dropsToggleBtn = card.querySelector('.case-drops-toggle');
      let dropsPopulated = false;
      dropsToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        CasinoAudio.chip();
        if (!dropsPopulated) {
          dropsPopulated = true;
          possibleDrops.forEach(drop => {
            const pill = document.createElement('button');
            pill.type = 'button';
            pill.className = `case-drop-pill rarity-${drop.rarity}`;
            pill.title = `${drop.name} • ${CasinoApp.formatNum(drop.price)} 🥚 (${RARITY_LABELS[drop.rarity]})`;
            pill.innerHTML = renderNftSVG(drop, 26);
            pill.addEventListener('click', ev => {
              ev.stopPropagation();
              CasinoAudio.chip();
              openHoloInspector(drop);
            });
            dropsWrap.appendChild(pill);
          });
        }
        const isNowHidden = dropsWrap.classList.toggle('hidden');
        dropsToggleBtn.textContent = `🎁 Что внутри (${possibleDrops.length}) ${isNowHidden ? '▾' : '▴'}`;
      });

      const open = card.querySelector('.open-case-btn');
      const choices = card.querySelectorAll('.case-qty button');
      let count = 1;
      choices.forEach(btn=>btn.addEventListener('click',()=>{
        if(caseOpening)return;
        count=Number(btn.dataset.count);
        choices.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
        card.querySelector('.nft-price').textContent=CasinoApp.formatNum(c.price*count)+' золотых яиц';
        open.textContent=count===1?'ОТКРЫТЬ КЕЙС':`ОТКРЫТЬ ${count} ${count<5?'КЕЙСА':'КЕЙСОВ'}`;
      }));
      open.addEventListener('click', () => openCase(c, card, count));
      casesGrid.appendChild(card);
    });
  }

  function openCase(caseDef, cardEl, count) {
    if (caseOpening || ![1,2,3,5,10].includes(count)) return;
    const cost=caseDef.price*count, st=CasinoApp.getState();
    if (st.balance<cost) {
      CasinoApp.toast(`Не хватает ${CasinoApp.formatNum(cost-st.balance)} 🥚`, 'error');
      return;
    }
    // Reserve serials in sequence. spend() saves the entire batch with the debit.
    const start=st.nfts.length, drops=[];
    try {
      for(let i=0;i<count;i++){
        const nft=rollCaseNft(caseDef), item=createNftInstance(nft.id);
        st.nfts.push(item);
        drops.push({nft,item});
      }
    } catch (_) {
      st.nfts.length=start;
      CasinoApp.toast('Не удалось подготовить кейсы. Списаний нет.', 'error');
      return;
    }
    if(!CasinoApp.spend(cost)){st.nfts.length=start;return;}
    caseOpening = true;
    CasinoApp.setGameActive('nftcase', true);
    const finish=()=>{
      caseOpening=false;
      CasinoApp.setGameActive('nftcase',false);
      casesGrid.querySelectorAll('.open-case-btn,.case-qty button').forEach(b=>b.disabled=false);
    };
    const results=cardEl.querySelector('.case-results');
    const {nft:winner,item:inst}=drops[0];
    try {
    casesGrid.querySelectorAll('.open-case-btn,.case-qty button').forEach(b=>b.disabled=true);
    results.replaceChildren();
    caseStage.classList.add('hidden');
    for(const {nft} of drops) CasinoApp.recordGame('Кейс NFT', `${caseDef.name} → ${nft.name}`, caseDef.price, nft.price);
    if(count>1){
      const best=drops.reduce((a,b)=>a.nft.price>=b.nft.price?a:b);
      const total=drops.reduce((sum,d)=>sum+d.nft.price,0);
      const title=document.createElement('strong');
      title.textContent=`Выпало ${count} NFT на ${CasinoApp.formatNum(total)} 🥚`;
      results.append(title);
      drops.forEach(({nft,item},i)=>{
        const btn=document.createElement('button');
        btn.type='button';
        btn.className='case-result rarity-'+nft.rarity;
        btn.style.animationDelay=i*65+'ms';
        btn.innerHTML=`${renderNftSVG(nft,52)}<span>${nft.name} #${item.serial}</span><b>${CasinoApp.formatNum(nft.price)} 🥚</b>`;
        btn.onclick=()=>{inspectOwned(item);openHoloInspector(nft,item.serial,item.backdropId||null)};
        results.append(btn);
      });
      CasinoAudio.chip();
      setTimeout(()=>{
        finish();
        renderInventory();
        if(['legendary','mythic','immortal','divine','secret'].includes(best.nft.rarity))CasinoApp.celebrateWin(4);
        else CasinoAudio.winTier(30);
        if(caseDef.weights.some(w=>w.rarity===best.nft.rarity&&w.w<10))
          window.CasinoCloud?.postFeed?.(`получил NFT «${best.nft.name}» из ${caseDef.name} ×${count}!`,'nft');
      },400+65*count);
      return;
    }
    const totalSlots = 42;
    const winIdx = 34;

    // Place spinning roulette strip directly UNDER the clicked case's "ОТКРЫТЬ КЕЙС" button!
    if (cardEl && caseStage) {
      cardEl.appendChild(caseStage);
      caseStage.style.marginTop = '12px';
      caseStage.style.width = '100%';
    }

    caseStrip.innerHTML = '';
    for (let i = 0; i < totalSlots; i++) {
      const item = i === winIdx ? winner : rollCaseNft(caseDef);
      const slot = document.createElement('div');
      slot.className = `case-item rarity-${item.rarity}`;
      slot.innerHTML = `${renderNftSVG(item, 56)}<span>${item.name}</span>`;
      caseStrip.appendChild(slot);
    }

    caseStage.classList.remove('hidden');
    const itemStep = 120; // 112px + 8px margin
    const winCenter = caseStage.querySelector('.case-strip-window').clientWidth / 2;
    const jitter = (Math.random() - 0.5) * 60;
    const targetX = winIdx * itemStep + 60 - winCenter + jitter;

    caseStrip.style.transition = 'none';
    caseStrip.style.transform = 'translateX(0px)';
    void caseStrip.offsetWidth;
    caseStrip.style.transition = 'transform 4.1s cubic-bezier(0.12, 0.85, 0.2, 1)';
    caseStrip.style.transform = `translateX(-${targetX}px)`;
    CasinoAudio.chip();

    setTimeout(() => {
      try {
        try { renderInventory(); } catch (_) {}

        const isBig = winner.rarity === 'legendary' || winner.rarity === 'mythic' || winner.rarity === 'immortal' || winner.rarity === 'divine' || winner.rarity === 'secret';
        if (isBig) CasinoApp.celebrateWin(winner.rarity === 'mythic' ? 0.5 : 4);
        else CasinoAudio.winTier(30);

        const dropWeight = caseDef.weights.find(w => w.rarity === winner.rarity)?.w ?? 100;
        if (dropWeight < 10) {
          const m = winner.price / Math.max(1, caseDef.price);
          const mStr = m >= 100 ? Math.round(m) : m >= 10 ? parseFloat(m.toFixed(1)) : parseFloat(m.toFixed(2));
          window.CasinoCloud?.postFeed?.(`залутал ×${mStr} — NFT «${winner.name}» из ${caseDef.name}!`, 'nft');
        }
        CasinoApp.toast(`Выпало NFT: ${winner.name} (${CasinoApp.formatNum(winner.price)} 🥚)`, 'win');
        openHoloInspector(winner, inst.serial, inst.backdropId || null);
      } finally {
        finish();
      }
    }, 4250);
    } catch (_) {
      finish();
      CasinoApp.toast('Награды сохранены в инвентаре', 'win');
    }
  }

  // ==================== P2P NFT MARKET, COLLECTIONS EXPLORER & OFFERS ====================
  const explorerListEl = document.getElementById('nftExplorerList');
  const explorerSearchEl = document.getElementById('nftExplorerSearch');
  const collectionFilterEl = document.getElementById('nftCollectionFilter');
  const explorerRefreshBtn = document.getElementById('nftExplorerRefreshBtn');
  let explorerModel='',explorerScroll=0,explorerLimit=30,collectionScroll=0;
  const collectionNames={bronze_stripe:'Бронза',amethyst_glass:'Аметист',obsidian_gold:'Обсидиан'};
  const collectionName=id=>collectionNames[id]||getNftCollectionGroupLabel(id);

  const marketListEl = document.getElementById('nftMarketList');
  const marketSearchEl = document.getElementById('nftMarketSearch');
  const marketRefreshBtn = document.getElementById('nftMarketRefreshBtn');

  const offersListEl = document.getElementById('nftOffersList');
  const offersRefreshBtn = document.getElementById('nftOffersRefreshBtn');
  const offersBadgeEl = document.getElementById('nftOffersBadge');
  let activeOffersSub = 'incoming';

  let cachedMarket = [];
  let cachedOffers = [];

  // Populate collection filter dropdown once
  if (collectionFilterEl) {
    collectionFilterEl.innerHTML = '<option value="all">Все коллекции</option>' +
      NFT_CATALOG.filter(n => !n.crafted && !isUpgradedModel(n) && !n.custom).map(n => `<option value="${n.id}">${collectionName(n.id)}</option>`).join('');

  }

  function getPlayerNickColorId(sid, fallbackColorId = '') {
    const mySid = getMyShortId();
    if (mySid && Number(sid) === mySid) {
      return CasinoApp.getState().profile.nickColor || '';
    }
    const players = window.CasinoCloud?.getLeaderboardPlayers?.() || [];
    const found = players.find(p => Number(p && p.shortId) === Number(sid));
    if (found && found.nickColor) return found.nickColor;
    return fallbackColorId || '';
  }

  function renderPlayerNickHTML(nickText, sid, fallbackColorId = '') {
    const isF = Number(sid) === FOUNDER_SID;
    return renderColoredNickHTML(nickText, getPlayerNickColorId(sid, fallbackColorId), isF);
  }

  function renderProfileAll() {
    renderProfileHeader();
    renderNickColorPicker();
  }

  function getMyShortId() {
    return (window.CasinoCloud && window.CasinoCloud.getShortId) ? Number(window.CasinoCloud.getShortId()) : 0;
  }

  function getMyNick() {
    const st = CasinoApp.getState();
    const sid = getMyShortId();
    return (st.profile && st.profile.nick && st.profile.nick.trim()) ? st.profile.nick.trim() : `Игрок ${sid}`;
  }

  async function deliverViaMail(toShortId, payload) {
    const txId = `sys_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const msg = {
      txId,
      kind: payload.kind || '',...(payload.sale?{sale:payload.sale}:{}),
      fromShortId: getMyShortId(),
      fromNick: getMyNick(),
      toShortId: Number(toShortId),
      amount: Math.max(0, Math.floor(Number(payload.amount) || 0)),
      nfts: Array.isArray(payload.nfts) ? payload.nfts : [],
      note: payload.note || '',
      t: Date.now()
    };
    const delivered=await fetch(`${getDbBase()}/mail/${encodeURIComponent(toShortId)}/inbox/${txId}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(msg)
    });
    if(!delivered.ok)throw Error('Inbox unavailable');
    window.CasinoCloud?.notifyGameEvent?.('mail',toShortId,txId);
    if (window.CasinoCloud && window.CasinoCloud.applyInstantLeaderboardDelta) {
      await window.CasinoCloud.applyInstantLeaderboardDelta(toShortId, msg.amount, msg.nfts);
    }
  }

  // ---- P2P MARKET ----
  const busyTxIds = new Set();
  const MIN_GAMES_FOR_TRADE = 100;

  function checkTradeUnlock(actionLabel) {
    if (CasinoApp.isFounder && CasinoApp.isFounder()) return true;
    const played = Number(CasinoApp.getState().gamesPlayed) || 0;
    if (played < MIN_GAMES_FOR_TRADE) {
      CasinoApp.toast(`🔒 ${actionLabel} доступно после ${MIN_GAMES_FOR_TRADE} сыгранных игр (сейчас: ${played}/${MIN_GAMES_FOR_TRADE})`, 'error');
      return false;
    }
    return true;
  }

  const marketListTargetPreview = document.getElementById('marketListTargetPreview');
  const marketListPriceInput = document.getElementById('marketListPriceInput');
  const marketListConfirmBtn = document.getElementById('marketListConfirmBtn');
  let pendingMarketList = null;

  async function listNftOnMarket(item, nft) {
    if (!checkTradeUnlock('Выставление NFT на маркет')) return;
    if (!nft || nft.custom) {
      CasinoApp.toast('✨ Кастомные NFT нельзя выставлять на маркет!', 'error');
      return;
    }
    if (busyTxIds.has(item.uid)) return;

    const estimate = getInstantSellQuote(item, nft).grossPrice;
    if (marketListConfirmBtn && marketListPriceInput) {
      pendingMarketList = { item, nft };
      if (marketListTargetPreview) {
        marketListTargetPreview.innerHTML = `
          ${renderNftSVG(nft, 44)}
          <div>
            <strong>${nft.name} <span class="nft-exp-serial">#${item.serial}</span></strong>
            <div class="subtle-hint" style="margin:2px 0 0">Оценка · ${CasinoApp.formatNum(estimate)} 🥚</div>
          </div>
        `;
      }
      marketListPriceInput.value = String(estimate || 1000);
      CasinoApp.openModal('nftMarketListModal');
      return;
    }

    const raw = prompt(`Выставить «${nft.name}» #${item.serial} на маркет.\nУкажите цену продажи в золотых яйцах:`, String(estimate));
    if (raw === null) return;
    await confirmListNftOnMarket(item, nft, raw);
  }

  marketListConfirmBtn?.addEventListener('click', async () => {
    if (!pendingMarketList || marketListConfirmBtn.disabled) return;
    const { item, nft } = pendingMarketList;
    const raw = marketListPriceInput ? marketListPriceInput.value : '';
    marketListConfirmBtn.disabled = true;
    try {
      const ok = await confirmListNftOnMarket(item, nft, raw);
      if (ok) {
        pendingMarketList = null;
        CasinoApp.closeModal('nftMarketListModal');
      }
    } finally {
      marketListConfirmBtn.disabled = false;
    }
  });

  const MARKET_NOTIFY_URL = 'https://jelta.makarminkov2010.workers.dev/api/market-notify';
  const MARKET_UPDATE_URL = 'https://jelta.makarminkov2010.workers.dev/api/market-update';

  function notifyMarketStatusChange(listingId, action) {
    try {
      if (!listingId) return;
      fetch(MARKET_UPDATE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ listingId, action })
      }).catch(() => {});
    } catch (_) {}
  }

  function dedupeOwnNfts() {
    const st = CasinoApp.getState();
    if (!st || !Array.isArray(st.nfts) || st.nfts.length < 2) return 0;
    const seen = new Map();
    const cleaned = [];
    let removed = 0;
    for (const item of st.nfts) {
      if (!item || !item.id) continue;
      const ser = Number(item.serial) || 0;
      if (ser <= 0) {
        cleaned.push(item);
        continue;
      }
      const key = `${item.id}#${ser}`;
      if (seen.has(key)) {
        const prevIdx = seen.get(key);
        // Prefer keeping the copy that has a backdropId if the earlier one didn't
        if (!cleaned[prevIdx].backdropId && item.backdropId) {
          cleaned[prevIdx] = item;
        }
        removed++;
      } else {
        seen.set(key, cleaned.length);
        cleaned.push(item);
      }
    }
    if (removed > 0) {
      st.nfts = cleaned;
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) {
        window.CasinoCloud.syncNow().catch?.(() => {});
      }
    }
    return removed;
  }

  function buildMarketNotifyMeta(listingId, def, item) {
    try {
      const bd = (item && item.backdropId && window.CasinoNftBackdrops && window.CasinoNftBackdrops.getBackdrop)
        ? window.CasinoNftBackdrops.getBackdrop(item.backdropId)
        : null;
      const bonus = (item && item.backdropId && window.CasinoNftBackdrops && window.CasinoNftBackdrops.getBackdropSellBonus)
        ? window.CasinoNftBackdrops.getBackdropSellBonus(item.backdropId, def)
        : null;
      const isBlackBg = Boolean((bd && bd.isBlack) || (bonus && bonus.isBlack));
      const isMono = Boolean(bonus && (bonus.isMonochrome || bonus.label === 'Монохром'));
      const dailyIncome = (typeof getNftDailyIncome === 'function') ? Number(getNftDailyIncome(def, item) || 0) : 0;
      return {
        listingId,
        nftName: (def && (def.name || def.id)) || 'NFT Яйцо',
        rarityLabel: (def && RARITY_LABELS[def.rarity]) || (def && def.rarity) || '',
        backdropName: bd ? bd.name : '',
        isBlackBg,
        isMonochrome: isMono,
        dailyIncome
      };
    } catch (_) {
      return { listingId, nftName: (def && (def.name || def.id)) || 'NFT Яйцо' };
    }
  }

  function notifyMarketChannel(itemsMeta) {
    try {
      const list = Array.isArray(itemsMeta) ? itemsMeta : [itemsMeta];
      if (!list.length) return;
      fetch(MARKET_NOTIFY_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: list })
      }).catch(() => {});
    } catch (_) {}
  }

  async function confirmListNftOnMarket(item, nft, rawPrice) {
    if(isHolidayLimited(item.id))return noHolidayTrade();
    if (!checkTradeUnlock('Выставление NFT на маркет')) return false;
    if (busyTxIds.has(item.uid)) return false;
    const MAX_MARKET_PRICE = 1000000000;
    const price = Math.floor(Number(String(rawPrice).replace(/\s+/g, '')) || 0);
    if (!Number.isFinite(price) || price < 10) {
      CasinoApp.toast('Минимальная цена на маркете — 10 золотых яиц', 'error');
      return false;
    }
    if (price > MAX_MARKET_PRICE) {
      CasinoApp.toast('Максимальная цена на маркете — 1 000 000 000 золотых яиц', 'error');
      return false;
    }
    const st = CasinoApp.getState();
    const idx = st.nfts.findIndex(x => x.uid === item.uid);
    if (idx === -1) return false;

    busyTxIds.add(item.uid);
    // Deduct NFT synchronously BEFORE network PUT so it can NEVER be duped concurrently
    const [removedItem] = st.nfts.splice(idx, 1);
    const wasPinned = (st.profile.pinnedNfts || []).includes(item.uid);
    st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => u !== item.uid);
    CasinoApp.saveState();
    renderProfileHeader();
    renderInventory();

    const listingId = `mkt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const listing = {
      id: listingId,
      nftId: nft.id,
      serial: Number(item.serial) || 0,
      backdropId: item.backdropId || null,
      price,
      sellerShortId: getMyShortId(),
      sellerNick: getMyNick(),
      listedAt: Date.now(),
      status: 'active'
    };

    let putSucceeded = false;
    try {
      const res = await fetch(`${getDbBase()}/market/${listingId}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(listing)
      });
      if (!res.ok) {
        st.nfts.push(removedItem);
        if (wasPinned && !st.profile.pinnedNfts.includes(removedItem.uid)) {
          st.profile.pinnedNfts = [...st.profile.pinnedNfts, removedItem.uid].slice(0, 1);
        }
        CasinoApp.saveState();
        renderProfileHeader();
        renderInventory();
        CasinoApp.toast('Ошибка маркета (проверьте Firebase Rules для ветки market)', 'error');
        return false;
      }
      putSucceeded = true;
      CasinoApp.logOperation('Маркет NFT', `Выставлено ${nft.name} #${item.serial} за ${CasinoApp.formatNum(price)} 🥚`, 0);
      notifyMarketChannel([buildMarketNotifyMeta(listingId, nft, item)]);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.chip();
      CasinoApp.toast(`Выставлено на маркет: ${nft.name} #${item.serial} за ${CasinoApp.formatNum(price)} 🥚`, 'win');
      await fetchMarket();
      return true;
    } catch (_) {
      if (!putSucceeded) {
        st.nfts.push(removedItem);
        if (wasPinned && !st.profile.pinnedNfts.includes(removedItem.uid)) {
          st.profile.pinnedNfts = [...st.profile.pinnedNfts, removedItem.uid].slice(0, 1);
        }
        CasinoApp.saveState();
        renderProfileHeader();
        renderInventory();
        CasinoApp.toast('Ошибка сети при выставлении на маркет', 'error');
      }
      return putSucceeded;
    } finally {
      busyTxIds.delete(item.uid);
    }
  }

  async function fetchMarket() {
    try {
      const res = await fetch(`${getDbBase()}/market.json`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data && typeof data === 'object' && !data.error) {
        cachedMarket = Object.values(data).filter(x => x && x.status === 'active' && x.nftId).sort((a, b) => (b.listedAt || 0) - (a.listedAt || 0));
      } else {
        cachedMarket = [];
      }
    } catch (_) {
      cachedMarket = [];
    }
    renderMarket();
  }

  function showRows(container,rows,render){
    let cursor=0;
    function append(){
      const end=Math.min(cursor+12,rows.length);
      while(cursor<end)render(rows[cursor++]);
      if(cursor>=rows.length)return;
      const more=document.createElement('button');
      more.type='button';more.className='btn-secondary btn-sm';
      more.textContent='Показать ещё · '+(rows.length-cursor);
      more.onclick=()=>{more.remove();append()};
      container.appendChild(more);
    }
    append();
  }
  function onSearch(input,render){
    let timer;
    input?.addEventListener('input',()=>{
      clearTimeout(timer);
      timer=setTimeout(render,140);
    });
  }
  const favoriteLots=new Set(preferences('favorites',[]));
  const onlyStars=ui('marketStars');
  onlyStars.setAttribute('aria-pressed',String(preferences('onlyStars',false)));
  onlyStars.onclick=()=>{
    const active=onlyStars.getAttribute('aria-pressed')!=='true';
    onlyStars.setAttribute('aria-pressed',String(active));remember('onlyStars',active);renderMarket();
  };
  marketSearchEl.value=preferences('marketQuery','');
  marketSearchEl.addEventListener('input',()=>remember('marketQuery',marketSearchEl.value));
  function renderMarket() {
    if (!marketListEl || activeNftView()!=='market') return;
    const mySid = getMyShortId();
    const q = (marketSearchEl ? marketSearchEl.value : '').trim().toLowerCase();
    const filtered = cachedMarket.filter(m => {
      if(onlyStars.getAttribute('aria-pressed')==='true'&&!favoriteLots.has(m.id))return false;
      const def = getNftDef(m.nftId);
      if (!def) return false;
      if (!q) return true;
      return def.name.toLowerCase().includes(q) ||
        `#${m.serial}`.includes(q) ||
        String(m.serial).includes(q) ||
        String(m.sellerNick || '').toLowerCase().includes(q) ||
        `#${m.sellerShortId}`.includes(q);
    });

    marketListEl.innerHTML = '';
    if (filtered.length === 0) {
      marketListEl.innerHTML = `<div class="activity-empty">${cachedMarket.length === 0 ? 'На маркете пока нет лотов. Выставите своё NFT из вкладки «Мои NFT»!' : 'Ничего не найдено.'}</div>`;
      return;
    }

    showRows(marketListEl,filtered,m => {
      const def = getNftDef(m.nftId);
      if (!def) return;
      const isMine = Number(m.sellerShortId) === mySid;
      const row = document.createElement('div');
      row.className = `nft-exp-row rarity-${def.rarity}`;
      row.style.setProperty('--nft-c1', def.c1);
      const bgDef = (m.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(m.backdropId) : null;
      const bgGrad = bgDef
        ? (window.CasinoNftBackdrops.getBackdropGradient ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : `linear-gradient(145deg, ${bgDef.c1}, ${bgDef.c2})`)
        : '';
      const bgPillStyle = bgDef ? `background:${bgGrad};border-color:${bgDef.border};color:${bgDef.lightText ? '#ffffff' : '#1b1410'}` : '';
      const rawPriceNum = Number(m.price) || 0;
      const fullPriceStr = Number.isFinite(rawPriceNum) ? CasinoApp.formatNum(rawPriceNum) : String(m.price);
      const dispPriceStr = !Number.isFinite(rawPriceNum) || rawPriceNum >= 1e12
        ? '>1 трлн'
        : rawPriceNum > 1e9
          ? `${(rawPriceNum / 1e9).toFixed(1)} млрд`
          : fullPriceStr;
      row.innerHTML = `
        <div class="nft-exp-art" ${bgDef ? `style="background:${bgGrad};border:1px solid ${bgDef.border};border-radius:10px;padding:3px"` : ''}>${renderNftSVG(def, 42)}</div>
        <div class="nft-exp-main">
          <div class="nft-exp-title">
            <strong>${def.name}</strong>
            <span class="nft-exp-serial">#${m.serial || '—'}</span>
            ${bgDef ? `<span class="nft-exp-serial" style="${bgPillStyle}">🎨 ${bgDef.name}</span>` : ''}
          </div>
          <div class="nft-exp-sub">
            <span style="color:${def.c1}">${getRarityLabel(def)}</span>
            <span>•</span>
            <span>Продавец: <strong>${renderPlayerNickHTML(m.sellerNick || ('Игрок ' + m.sellerShortId), m.sellerShortId, m.sellerNickColor)}</strong> #${m.sellerShortId}</span>
          </div>
        </div>
        <div class="nft-exp-actions">
          <strong class="mono-gold mkt-price-tag" title="${fullPriceStr} 🥚">${dispPriceStr} 🥚</strong>
          ${isMine
            ? `<button type="button" class="btn-secondary btn-sm mkt-cancel-btn">Снять</button>`
            : `<button type="button" class="btn-secondary btn-sm mkt-offer-btn">Оффер</button>
               <button type="button" class="btn-primary btn-sm mkt-buy-btn">Купить</button>`}
        </div>
      `;
      const fav=document.createElement('button');
      fav.className='jl-star';fav.textContent=favoriteLots.has(m.id)?'★':'☆';fav.ariaLabel='Избранное';
      fav.onclick=()=>{
        if(!favoriteLots.delete(m.id))favoriteLots.add(m.id);
        remember('favorites',[...favoriteLots]);renderMarket();
      };
      row.querySelector('.nft-exp-title').append(fav);
      const delta=rawPriceNum-getInstantSellQuote(m,def).grossPrice;
      const diff=document.createElement('small');
      diff.textContent=(delta>0?'+':'')+CasinoApp.formatNum(delta)+' к оценке';
      row.querySelector('.nft-exp-main').append(diff);
      row.addEventListener('click', e => {
        if (e.target.closest('button')) return;
        CasinoAudio.chip();
        openHoloInspector(def, m.serial || null, m.backdropId || null);
      });
      if (isMine) {
        row.querySelector('.mkt-cancel-btn').addEventListener('click', async e => {
          e.stopPropagation();
          e.currentTarget.disabled = true;
          await cancelMarketListing(m, def);
        });
      } else {
        row.querySelector('.mkt-offer-btn').addEventListener('click', e => {
          e.stopPropagation();
          CasinoAudio.chip();
          openOfferModal({
            def,
            serial: Number(m.serial) || 0,
            ownerNick: m.sellerNick || ('Игрок ' + m.sellerShortId),
            ownerSid: Number(m.sellerShortId) || 0,
            marketListingId: m.id
          });
        });
        row.querySelector('.mkt-buy-btn').addEventListener('click', e => {
          e.stopPropagation();
          CasinoAudio.chip();
          openMarketBuyConfirm(m, def);
        });
      }
      if(!isMine&&isHolidayLimited(m.nftId))return;
      marketListEl.appendChild(row);
    });
  }

  let pendingMarketBuy = null;
  const mktBuyArtEl = document.getElementById('nftMarketBuyConfirmArt');
  const mktBuyNameEl = document.getElementById('nftMarketBuyConfirmName');
  const mktBuyPriceEl = document.getElementById('nftMarketBuyConfirmPrice');
  const mktBuySellerEl = document.getElementById('nftMarketBuyConfirmSeller');
  const mktBuyConfirmBtn = document.getElementById('nftMarketBuyConfirmBtn');
  const mktBuyCancelBtn = document.getElementById('nftMarketBuyCancelBtn');

  function openMarketBuyConfirm(m, def) {
    pendingMarketBuy = { m, def };
    const bgDef = (m.backdropId && window.CasinoNftBackdrops) ? window.CasinoNftBackdrops.getBackdrop(m.backdropId) : null;
    const bgGrad = bgDef
      ? (window.CasinoNftBackdrops.getBackdropGradient ? window.CasinoNftBackdrops.getBackdropGradient(bgDef) : `linear-gradient(145deg, ${bgDef.c1}, ${bgDef.c2})`)
      : '';
    if (mktBuyArtEl) {
      mktBuyArtEl.innerHTML = bgDef
        ? `<div style="background:${bgGrad};border:1px solid ${bgDef.border};border-radius:12px;padding:6px;display:inline-flex">${renderNftSVG(def, 52)}</div>`
        : renderNftSVG(def, 52);
    }
    if (mktBuyNameEl) {
      mktBuyNameEl.textContent = `${def.name} #${m.serial || '—'}${bgDef ? ` • ${bgDef.name}` : ''}`;
    }
    const rawP = Number(m.price) || 0;
    if (mktBuyPriceEl) {
      mktBuyPriceEl.textContent = `Цена: ${Number.isFinite(rawP) ? CasinoApp.formatNum(rawP) : m.price} 🥚`;
    }
    if (mktBuySellerEl) {
      mktBuySellerEl.textContent = `Продавец: ${m.sellerNick || ('Игрок ' + m.sellerShortId)} #${m.sellerShortId}`;
    }
    if (mktBuyConfirmBtn) mktBuyConfirmBtn.disabled = false;
    CasinoApp.openModal('nftMarketBuyConfirmModal');
  }

  mktBuyCancelBtn?.addEventListener('click', () => {
    pendingMarketBuy = null;
    CasinoAudio.chip();
    CasinoApp.closeModal('nftMarketBuyConfirmModal');
  });

  mktBuyConfirmBtn?.addEventListener('click', async () => {
    if (!pendingMarketBuy || mktBuyConfirmBtn.disabled) return;
    const { m, def } = pendingMarketBuy;
    pendingMarketBuy = null;
    mktBuyConfirmBtn.disabled = true;
    CasinoApp.closeModal('nftMarketBuyConfirmModal');
    try {
      await buyMarketListing(m, def);
    } finally {
      mktBuyConfirmBtn.disabled = false;
    }
  });

  async function cancelMarketListing(m, def) {
    if (busyTxIds.has(m.id)) return;
    busyTxIds.add(m.id);
    try {
      const checkRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(m.id)}.json`, { cache: 'no-store' });
      const fresh = await checkRes.json();
      if (!fresh || fresh.status !== 'active') {
        CasinoApp.toast('Лот уже продан или снят', 'info');
        await fetchMarket();
        return;
      }
      const myCancelToken = `cancel_${getMyShortId()}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const patchRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(m.id)}.json`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled', resolveToken: myCancelToken })
      });
      if (!patchRes.ok) {
        CasinoApp.toast('Не удалось снять лот — попробуйте ещё раз', 'error');
        renderMarket();
        return;
      }
      await new Promise(r => setTimeout(r, 120));
      const verRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(m.id)}.json`, { cache: 'no-store' });
      const verLot = await verRes.json().catch(() => null);
      if (!verLot || verLot.resolveToken !== myCancelToken) {
        CasinoApp.toast('Лот уже был куплен или снят!', 'info');
        await fetchMarket();
        return;
      }
      const st = CasinoApp.getState();
      st.nfts.push(createNftInstance(m.nftId, m.serial, m.backdropId || null));
      dedupeOwnNfts();
      CasinoApp.logOperation('Маркет NFT', `Снято с продажи ${def.name} #${m.serial}`, 0);
      notifyMarketStatusChange(m.id, 'cancelled');
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.chip();
      CasinoApp.toast(`Лот снят: ${def.name} #${m.serial} возвращён в Мои NFT`, 'win');
      renderInventory();
      await fetchMarket();
      renderShop();
    } catch (_) {
      CasinoApp.toast('Ошибка при снятии лота', 'error');
      renderMarket();
    } finally {
      busyTxIds.delete(m.id);
    }
  }

  async function buyMarketListing(m, def) {
    if(isHolidayLimited(m.nftId))return noHolidayTrade();
    if (!checkTradeUnlock('Покупка на маркете')) {
      renderMarket();
      return;
    }
    if (def && getLimitedGroupId(def)) {
      const capCheck = await checkLimitedCapAsync(m.nftId, 1, 0);
      if (!capCheck.ok) {
        renderMarket();
        return;
      }
    }
    if (busyTxIds.has(m.id)) return;
    busyTxIds.add(m.id);
    try {
      const checkRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(m.id)}.json`, { cache: 'no-store' });
      const fresh = await checkRes.json();
      if (!fresh || fresh.status !== 'active') {
        CasinoApp.toast('Этот лот уже купили или сняли!', 'error');
        await fetchMarket();
        return;
      }
      if (!CasinoApp.spend(m.price)) {
        CasinoApp.toast('Недостаточно золотых яиц!', 'error');
        renderMarket();
        return;
      }
      const myBuyToken = `buy_${getMyShortId()}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const patchRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(m.id)}.json`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sold', buyerShortId: getMyShortId(), soldAt: Date.now(), resolveToken: myBuyToken })
      });
      if (!patchRes.ok) {
        CasinoApp.credit(m.price, false);
        CasinoApp.toast('Ошибка покупки на маркете — средства возвращены', 'error');
        renderMarket();
        return;
      }
      await new Promise(r => setTimeout(r, 120));
      const verRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(m.id)}.json`, { cache: 'no-store' });
      const verLot = await verRes.json().catch(() => null);
      if (!verLot || verLot.resolveToken !== myBuyToken) {
        CasinoApp.credit(m.price, false);
        CasinoApp.toast('Этот лот успел купить кто-то другой — яйца возвращены!', 'error');
        await fetchMarket();
        return;
      }

      const st = CasinoApp.getState();
      st.nfts.push(createNftInstance(m.nftId, m.serial, m.backdropId || null));
      dedupeOwnNfts();
      CasinoApp.logOperation('Маркет NFT', `Куплено ${def.name} #${m.serial} у #${m.sellerShortId}`, -m.price);
      notifyMarketStatusChange(m.id, 'sold');
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();

      const sellerGets = m.price;

      await deliverViaMail(m.sellerShortId, {
        kind: 'market_sale',sale:{nftId:m.nftId,serial:m.serial,backdropId:m.backdropId||null,listingId:m.id},
        amount: sellerGets,
        note: `Продажа на маркете: ${def.name} #${m.serial}`
      });

      CasinoAudio.winTier(25);
      CasinoApp.toast(`Куплено на маркете: ${def.name} #${m.serial}!`, 'win');
      renderInventory();
      renderExplorer();
      await fetchMarket();
      renderShop();
    } catch (_) {
      CasinoApp.toast('Ошибка покупки на маркете', 'error');
    } finally {
      busyTxIds.delete(m.id);
    }
  }

  onSearch(marketSearchEl,renderMarket);
  marketRefreshBtn?.addEventListener('click', () => { CasinoAudio.chip(); fetchMarket(); });

  // ---- COLLECTIONS-GROUPED EXPLORER + OFFERS TRIGGER ----
  function renderExplorer() {
    if(activeNftView()!=='explorer')return;
    if (!explorerListEl) return;
    ensureAllSerials();
    const players = (window.CasinoCloud && window.CasinoCloud.getLeaderboardPlayers)
      ? window.CasinoCloud.getLeaderboardPlayers()
      : [];
    const mySid = getMyShortId();
    const st = CasinoApp.getState();

    const rows = [];
    const seenMySid = new Set();

    players.forEach(p => {
      if (!p || typeof p !== 'object') return;
      const pSid = Number(p.shortId) || 0;
      const isMe = mySid > 0 && pSid === mySid;
      const ownerNick = (isMe ? (st.profile.nick || p.nick) : p.nick) || `Игрок ${pSid}`;
      let list = [];
      if (isMe) {
        list = (st.nfts || []).map(x => ({ id: x.id, serial: Number(x.serial) || 0, backdropId: x.backdropId || null }));
      } else if (Array.isArray(p.ownedNfts)) {
        list = p.ownedNfts;
      } else if (p.ownedNfts && typeof p.ownedNfts === 'object') {
        list = p.ownedNfts.id ? [p.ownedNfts] : Object.values(p.ownedNfts);
      }
      if (isMe) seenMySid.add(pSid);

      list.forEach(item => {
        if (!item || !item.id) return;
        const def = getNftDef(item.id);
        if (!def||def.custom) return;
        rows.push({ def, serial: Number(item.serial) || 0, backdropId: item.backdropId || null, ownerNick, ownerSid: pSid, isMe });
      });
    });

    if (mySid && !seenMySid.has(mySid) && Array.isArray(st.nfts)) {
      const ownerNick = getMyNick();
      st.nfts.forEach(item => {
        const def = getNftDef(item.id);
        if (!def||def.custom) return;
        rows.push({ def, serial: Number(item.serial) || 0, backdropId: item.backdropId || null, ownerNick, ownerSid: mySid, isMe: true });
      });
    }

    const q = (explorerSearchEl ? explorerSearchEl.value : '').trim().toLowerCase();
    const colId = collectionFilterEl ? collectionFilterEl.value : 'all';
    const filtered = rows.filter(r => {
      if (colId !== 'all') {
        const isInCraftGroup = r.def.crafted && (r.def.craftBase || 'ny_blizzard') === colId;
        if (r.def.id !== colId && !isInCraftGroup && r.def.upgradeBase !== colId) return false;
      }
      if (!q) return true;
      return collectionName(getNftCollectionGroupKey(r.def)).toLowerCase().includes(q) || r.def.name.toLowerCase().includes(q) ||
        `#${r.serial}`.includes(q) ||
        String(r.serial).includes(q) ||
        r.ownerNick.toLowerCase().includes(q) ||
        `#${r.ownerSid}`.includes(q);
    });

    const totals=new Map(),groups=new Map();
    for(const r of rows)totals.set(r.def.id,(totals.get(r.def.id)||0)+1);
    for(const r of filtered){
      if(!groups.has(r.def.id))groups.set(r.def.id,[]);
      groups.get(r.def.id).push(r);
    }
    const box=explorerListEl.closest('.modal-box');
    const total=ui('nftExplorerTotalCount');
    const catalog=NFT_CATALOG.filter(def=>!def.custom);
    const matches=def=>!q||groups.has(def.id)||def.name.toLowerCase().includes(q)||collectionName(getNftCollectionGroupKey(def)).toLowerCase().includes(q);
    const collections=colId==='all'&&!q;
    const items=explorerModel?(groups.get(explorerModel)||[]).sort((a,b)=>a.serial-b.serial)
      :collections?catalog.filter(def=>getNftCollectionGroupKey(def)===def.id)
        .sort((a,b)=>Number(!!collectionNames[b.id])-Number(!!collectionNames[a.id]))
      :catalog.filter(def=>(colId==='all'||getNftCollectionGroupKey(def)===colId)&&matches(def));
    total.replaceChildren();explorerListEl.replaceChildren();
    if(explorerModel||colId!=='all'||q){
      const back=document.createElement('button');back.className='btn-secondary btn-sm';
      back.textContent=explorerModel?'← Модели':'← Коллекции';
      back.onclick=()=>{
        if(explorerModel){explorerModel='';renderExplorer();box.scrollTop=explorerScroll}
        else {explorerSearchEl.value='';collectionFilterEl.value='all';collectionFilterEl.dispatchEvent(new Event('change'));box.scrollTop=collectionScroll}
      };
      total.append(back,document.createTextNode((explorerModel?getNftDef(explorerModel).name:colId==='all'?'Найдено':collectionName(colId))+' · '+items.length));
    }else total.textContent='Коллекции · '+rows.length+' NFT в открытых инвентарях';
    if(!items.length){explorerListEl.innerHTML='<div class="activity-empty">'+(explorerModel?'В открытых инвентарях таких яиц пока нет':'Ничего не найдено')+'</div>';return}
    let pos=0;
    function page(limit){
      const frag=document.createDocumentFragment();
      while(pos<Math.min(limit,items.length)){
        const value=items[pos++],r=explorerModel?value:null,def=r?r.def:value;
        const tile=document.createElement('article');
        tile.className='jl-tile';
        const art=document.createElement('button');
        art.className='jl-art';
        art.innerHTML=renderNftSVG(def,76);
        const title=document.createElement('strong');
        title.textContent=explorerModel?'#'+r.serial:collections?collectionName(def.id):def.name;art.append(title);tile.append(art);
        if(collections){
          const models=catalog.filter(x=>getNftCollectionGroupKey(x)===def.id);
          const count=document.createElement('small');
          count.textContent='Моделей · '+models.length+' · '+models.reduce((n,x)=>n+(totals.get(x.id)||0),0)+' шт.';
          art.append(count);
          art.onclick=()=>{collectionScroll=box.scrollTop;collectionFilterEl.value=def.id;collectionFilterEl.dispatchEvent(new Event('change'));box.scrollTop=0};
        }else if(!explorerModel){
          const n=totals.get(def.id)||0,count=document.createElement('small');
          count.textContent=n+' шт.';art.append(count);
          art.onclick=()=>{explorerScroll=box.scrollTop;explorerModel=def.id;renderExplorer();box.scrollTop=0};
        }else{
          if(r.backdropId)window.CasinoNftBackdrops?.applyBackdropToElement(art,r.backdropId);
          art.onclick=()=>openHoloInspector(def,r.serial,r.backdropId);
          const owner=document.createElement('button');owner.className='jl-owner';
          owner.textContent=r.ownerNick+' #'+r.ownerSid;
          owner.dataset.profileSid=r.ownerSid;tile.append(owner);
          const offer=document.createElement('button');offer.className='btn-secondary btn-sm';
          offer.textContent=r.isMe?'Ваше':'Оффер';offer.disabled=r.isMe||isHolidayLimited(def.id);if(!r.isMe&&offer.disabled)offer.textContent='Лимитка';
          offer.onclick=()=>openOfferModal(r);tile.append(offer);
        }
        frag.append(tile);
      }
      if(pos<items.length){
        const more=document.createElement('button');more.className='btn-secondary jl-more';
        more.textContent='Ещё · '+(items.length-pos);
        more.onclick=()=>{more.remove();if(!explorerModel)explorerLimit=pos+30;page(pos+30)};
        frag.append(more);
      }
      explorerListEl.append(frag);
    }
    page(explorerModel?30:explorerLimit);
  }

  // ---- NFT OFFERS MODAL & TAB (MULTI-NFT SUPPORT) ----
  let offerTarget = null;
  const selectedOfferNftUids = new Set();
  const offerTargetPreviewEl = document.getElementById('offerTargetPreview');
  const offerEggsInput = document.getElementById('offerEggsInput');
  const offerNftPickerEl = document.getElementById('offerNftPicker');
  const sendOfferConfirmBtn = document.getElementById('sendOfferConfirmBtn');

  function getOfferNftsList(o) {
    if (!o) return [];
    if (Array.isArray(o.offerNfts) && o.offerNfts.length > 0) {
      return o.offerNfts.filter(x => x && x.id);
    }
    if (o.offerNfts && typeof o.offerNfts === 'object') {
      return Object.values(o.offerNfts).filter(x => x && x.id);
    }
    if (o.offerNft && o.offerNft.id) return [o.offerNft];
    return [];
  }

  function renderOfferNftPicker() {
    if (!offerNftPickerEl) return;
    const st = CasinoApp.getState();
    const available = (st.nfts || []).filter(item => {
      const def = getNftDef(item.id);
      return def && !def.custom;
    });
    renderStakePicker(offerNftPickerEl,available.filter(x=>!isHolidayLimited(x.id)),selectedOfferNftUids,()=>false,false,uid=>{
      CasinoAudio.chip();
      if(!selectedOfferNftUids.delete(uid))selectedOfferNftUids.add(uid);
      renderOfferNftPicker();
    },'У вас нет NFT для обмена (можно предложить только яйца)');
  }

  function openOfferModal(row) {
    if(isHolidayLimited(row.def.id))return noHolidayTrade();
    if (!checkTradeUnlock('Отправка офферов')) return;
    offerTarget = row;
    selectedOfferNftUids.clear();
    if (offerEggsInput) offerEggsInput.value = '0';
    if (offerTargetPreviewEl) {
      offerTargetPreviewEl.innerHTML = `
        ${renderNftSVG(row.def, 44)}
        <div>
          <strong>${escapeNickHtml(row.def.name)} <span class="nft-exp-serial">#${Number(row.serial) || 0}</span></strong>
          <div class="subtle-hint" style="margin:2px 0 0">Владелец: ${escapeNickHtml(row.ownerNick || 'Игрок')} #${Number(row.ownerSid) || 0}</div>
        </div>
      `;
    }
    renderOfferNftPicker();
    CasinoApp.openModal('nftOfferModal');
  }

  sendOfferConfirmBtn?.addEventListener('click', async () => {
    if (!offerTarget || sendOfferConfirmBtn.disabled) return;
    if (!checkTradeUnlock('Отправка офферов')) return;
    const offerEggs = Math.max(0, Math.floor(Number(offerEggsInput?.value) || 0));
    const st = CasinoApp.getState();
    const offerNftItems = (st.nfts || []).filter(x => {
      if (isHolidayLimited(x.id)||!selectedOfferNftUids.has(x.uid)) return false;
      const d = getNftDef(x.id);
      return d && !d.custom;
    });

    if (offerEggs <= 0 && offerNftItems.length === 0) {
      CasinoApp.toast('Укажите сумму золотых яиц и/или выберите свои NFT!', 'error');
      return;
    }
    if (offerEggs > 0 && offerEggs > CasinoApp.getBalance()) {
      CasinoApp.toast('Недостаточно золотых яиц на балансе!', 'error');
      return;
    }

    sendOfferConfirmBtn.disabled = true;
    try {
      const tgtGid = getLimitedGroupId(offerTarget.def);
      if (tgtGid) {
        const givingSame = offerNftItems.filter(x => getLimitedGroupId(x.id) === tgtGid).length;
        const capCheck = await checkLimitedCapAsync(offerTarget.def.id, 1, givingSame);
        if (!capCheck.ok) return;
      }
      if (offerEggs > 0 && !CasinoApp.spend(offerEggs)) {
        CasinoApp.toast('Недостаточно золотых яиц!', 'error');
        return;
      }
      const offerNftsPayload = offerNftItems.map(item => {
        const d = getNftDef(item.id);
        const o = { id: item.id, name: d ? d.name : item.id, serial: Number(item.serial) || 0 };
        if (item.backdropId) o.backdropId = item.backdropId;
        return o;
      });
      if (offerNftItems.length > 0) {
        const removeSet = new Set(offerNftItems.map(x => x.uid));
        st.nfts = st.nfts.filter(x => !removeSet.has(x.uid));
        st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !removeSet.has(u));
      }

      const offerId = `off_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const offerObj = {
        id: offerId,
        fromShortId: getMyShortId(),
        fromNick: getMyNick(),
        toShortId: offerTarget.ownerSid,
        toNick: offerTarget.ownerNick,
        targetNftId: offerTarget.def.id,
        targetSerial: offerTarget.serial,
        marketListingId: offerTarget.marketListingId || null,
        offerEggs,
        offerNft: offerNftsPayload[0] || null,
        offerNfts: offerNftsPayload,
        status: 'pending',
        createdAt: Date.now()
      };

      const res = await fetch(`${getDbBase()}/offers/${offerId}.json`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(offerObj)
      });
      if (!res.ok) {
        // Refund on rule error
        if (offerEggs > 0) CasinoApp.credit(offerEggs, false);
        offerNftsPayload.forEach(n => st.nfts.push(createNftInstance(n.id, n.serial, n.backdropId || null)));
        CasinoApp.toast('Ошибка оффера (проверьте Firebase Rules для ветки offers)', 'error');
        return;
      }

      window.CasinoCloud?.notifyGameEvent?.('offer',offerTarget.ownerSid,offerId);
      selectedOfferNftUids.clear();
      CasinoApp.logOperation('Оффер NFT', `Отправлен #${offerTarget.ownerSid} за ${offerTarget.def.name} #${offerTarget.serial}`, -offerEggs);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      CasinoAudio.chip();
      CasinoApp.closeModal('nftOfferModal');
      CasinoApp.toast(`Оффер отправлен игроку ${offerTarget.ownerNick} #${offerTarget.ownerSid}!`, 'win');
      renderInventory();
      await fetchOffers();
    } finally {
      sendOfferConfirmBtn.disabled = false;
    }
  });

  async function fetchOffers() {
    try {
      const res = await fetch(`${getDbBase()}/offers.json`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data && typeof data === 'object' && !data.error) {
        cachedOffers = Object.values(data).filter(x => x && x.id).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      } else {
        cachedOffers = [];
      }
    } catch (_) {
      cachedOffers = [];
    }
    renderOffers();
  }

  function renderOffers() {
    const mySid = getMyShortId();
    const incomingPending = cachedOffers.filter(o => Number(o.toShortId) === mySid && o.status === 'pending');
    if (offersBadgeEl) {
      offersBadgeEl.textContent = String(incomingPending.length);
      offersBadgeEl.classList.toggle('hidden', incomingPending.length <= 0);
    }
    if (!offersListEl || activeNftView()!=='offers') return;

    const list = activeOffersSub === 'incoming'
      ? cachedOffers.filter(o => Number(o.toShortId) === mySid)
      : cachedOffers.filter(o => Number(o.fromShortId) === mySid);

    offersListEl.innerHTML = '';
    if (list.length === 0) {
      offersListEl.innerHTML = `<div class="activity-empty">${activeOffersSub === 'incoming' ? 'Входящих офферов пока нет.' : 'Вы ещё не отправляли офферы.'}</div>`;
      return;
    }

    showRows(offersListEl,list,o => {
      const targetDef = getNftDef(o.targetNftId);
      if (!targetDef) return;
      const offerNftsList = getOfferNftsList(o);
      const offerParts = [];
      if (o.offerEggs > 0) offerParts.push(`${CasinoApp.formatNum(o.offerEggs)} 🥚`);
      offerNftsList.forEach(n => {
        const d = getNftDef(n.id);
        offerParts.push(`${d ? d.name : (n.name || n.id)} #${n.serial || '—'}`);
      });

      const statusMap = { pending: 'Ожидает', accepted: '✅ Принят', declined: '✕ Отклонён', cancelled: 'Отменён' };
      const row = document.createElement('div');
      row.className = 'nft-exp-row';
      row.innerHTML = `
        <div class="nft-exp-art">${renderNftSVG(targetDef, 38)}</div>
        <div class="nft-exp-main">
          <div class="nft-exp-title">
            <strong>${activeOffersSub === 'incoming' ? `За ваше ${targetDef.name}` : `На ${targetDef.name}`}</strong>
            <span class="nft-exp-serial">#${o.targetSerial}</span>
          </div>
          <div class="nft-exp-sub">
            <span>Предложение: <strong class="mono-gold">${offerParts.join(' + ') || '—'}</strong></span>
            <span>•</span>
            <span>${activeOffersSub === 'incoming'
              ? `От <strong>${renderPlayerNickHTML(o.fromNick, o.fromShortId)}</strong> #${o.fromShortId}`
              : `Кому: <strong>${renderPlayerNickHTML(o.toNick, o.toShortId)}</strong> #${o.toShortId}`}</span>
          </div>
        </div>
        <div class="nft-exp-actions">
          ${o.status === 'pending' && activeOffersSub === 'incoming' ? `
            <button type="button" class="btn-success btn-sm off-accept-btn">Принять</button>
            <button type="button" class="btn-secondary btn-sm off-decline-btn">✕</button>
          ` : o.status === 'pending' && activeOffersSub === 'outgoing' ? `
            <button type="button" class="btn-secondary btn-sm off-cancel-btn">Отменить</button>
          ` : `<span class="meta-chip">${statusMap[o.status] || o.status}</span>`}
        </div>
      `;

      row.querySelector('.off-accept-btn')?.addEventListener('click', async e => {
        e.currentTarget.disabled = true;
        await acceptOffer(o, targetDef);
      });
      row.querySelector('.off-decline-btn')?.addEventListener('click', async e => {
        e.currentTarget.disabled = true;
        await declineOrCancelOffer(o, 'declined');
      });
      row.querySelector('.off-cancel-btn')?.addEventListener('click', async e => {
        e.currentTarget.disabled = true;
        await declineOrCancelOffer(o, 'cancelled');
      });

      offersListEl.appendChild(row);
    });
  }

  async function acceptOffer(o, targetDef) {
    if(isHolidayLimited(o.targetNftId)||getOfferNftsList(o).some(x=>isHolidayLimited(x.id)))return noHolidayTrade();
    if (busyTxIds.has(o.id)) return;
    busyTxIds.add(o.id);
    try {
    const st = CasinoApp.getState();
    const mySid = getMyShortId();
    let myItem = st.nfts.find(x => x.id === o.targetNftId && Number(x.serial) === Number(o.targetSerial));
    let activeMarketId = null;
    let listedBackdropId = null;

    if (!myItem && o.marketListingId) {
      const mRes = await fetch(`${getDbBase()}/market/${encodeURIComponent(o.marketListingId)}.json`, { cache: 'no-store' });
      const mFresh = await mRes.json();
      if (mFresh && mFresh.status === 'active' && Number(mFresh.sellerShortId) === mySid) {
        activeMarketId = o.marketListingId;
        listedBackdropId = mFresh.backdropId || null;
      }
    }

    if (!myItem && !activeMarketId) {
      CasinoApp.toast('У вас уже нет этого NFT-яйца (или лот уже продан)!', 'error');
      renderOffers();
      return;
    }
    // Enforce 10% limited cap for BOTH acceptor (receiving offeredNfts) and sender (receiving targetNftId)
    const incomingOfferNfts = getOfferNftsList(o);
    const incomingGroupCounts = {};
    incomingOfferNfts.forEach(n => {
      if (!n || !n.id) return;
      const g = getLimitedGroupId(n.id);
      if (g) incomingGroupCounts[g] = (incomingGroupCounts[g] || 0) + 1;
    });
    const targetGroupId = getLimitedGroupId(o.targetNftId);
    for (const [incGid, incCnt] of Object.entries(incomingGroupCounts)) {
      const givingSame = (targetGroupId === incGid) ? 1 : 0;
      const capCheck = await checkLimitedCapAsync(incGid, incCnt, givingSame);
      if (!capCheck.ok) {
        renderOffers();
        return;
      }
    }
    if (targetGroupId) {
      const senderGivingSame = incomingGroupCounts[targetGroupId] || 0;
      const senderCap = await checkLimitedCapAsync(targetGroupId, 1, senderGivingSame, o.fromShortId);
      if (!senderCap.ok) {
        renderOffers();
        return;
      }
    }
    const checkRes = await fetch(`${getDbBase()}/offers/${encodeURIComponent(o.id)}.json`, { cache: 'no-store' });
    const fresh = await checkRes.json();
    if (!fresh || fresh.status !== 'pending') {
      CasinoApp.toast('Оффер уже неактивен', 'info');
      await fetchOffers();
      return;
    }

    if (activeMarketId) {
      const mPatch = await fetch(`${getDbBase()}/market/${encodeURIComponent(activeMarketId)}.json`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'sold', buyerShortId: o.fromShortId, soldAt: Date.now() })
      });
      if (!mPatch.ok) {
        CasinoApp.toast('Не удалось закрыть лот на маркете — попробуйте ещё раз', 'error');
        renderOffers();
        return;
      }
    }

    const myResolveToken = `${mySid}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const patchRes = await fetch(`${getDbBase()}/offers/${encodeURIComponent(o.id)}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'accepted', resolvedAt: Date.now(), resolveToken: myResolveToken })
    });
    if (!patchRes.ok) {
      CasinoApp.toast('Не удалось принять оффер — попробуйте ещё раз', 'error');
      renderOffers();
      return;
    }
    await new Promise(r => setTimeout(r, 120));
    const verRes = await fetch(`${getDbBase()}/offers/${encodeURIComponent(o.id)}.json`, { cache: 'no-store' });
    const verOffer = await verRes.json().catch(() => null);
    if (!verOffer || verOffer.resolveToken !== myResolveToken) {
      CasinoApp.toast('Оффер уже был обработан или отменён!', 'info');
      await fetchOffers();
      return;
    }

    // Remove my target NFT (if it was in inventory) & grant offered eggs/NFT
    const targetBackdropId = (myItem && myItem.backdropId) || listedBackdropId || o.targetBackdropId || null;
    if (myItem) {
      st.nfts = st.nfts.filter(x => x.uid !== myItem.uid);
      st.profile.pinnedNfts = st.profile.pinnedNfts.filter(u => u !== myItem.uid);
    }
    if (o.offerEggs > 0) CasinoApp.credit(o.offerEggs, false);
    getOfferNftsList(o).forEach(n => {
      st.nfts.push(createNftInstance(n.id, n.serial, n.backdropId || null));
    });
    CasinoApp.logOperation('Оффер принят', `Отдано ${targetDef.name} #${o.targetSerial} игроку #${o.fromShortId}`, o.offerEggs || 0);
    CasinoApp.saveState();
    if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow({ force: true });

    // Deliver target NFT to sender via mail (preserving exact backdropId!)
    const mailNftObj = { id: targetDef.id, name: targetDef.name, serial: Number(o.targetSerial) || 0 };
    if (targetBackdropId) mailNftObj.backdropId = targetBackdropId;
    await deliverViaMail(o.fromShortId, {
      kind:'offer_accepted',
      amount: 0,
      nfts: [mailNftObj],
      note: `Ваш оффер принят! Получено ${targetDef.name} #${o.targetSerial}`
    });

    CasinoAudio.winTier(25);
    CasinoApp.toast(`Оффер принят! Обмен завершён.`, 'win');
    renderProfileHeader();
    renderInventory();
    renderExplorer();
    if (activeMarketId) await fetchMarket();
    await fetchOffers();
    } finally {
      busyTxIds.delete(o.id);
    }
  }

  async function declineOrCancelOffer(o, nextStatus) {
    if (busyTxIds.has(o.id)) return;
    busyTxIds.add(o.id);
    try {
    const checkRes = await fetch(`${getDbBase()}/offers/${encodeURIComponent(o.id)}.json`, { cache: 'no-store' });
    const fresh = await checkRes.json();
    if (!fresh || fresh.status !== 'pending') {
      await fetchOffers();
      return;
    }
    const myResolveToken = `${getMyShortId()}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const patchRes = await fetch(`${getDbBase()}/offers/${encodeURIComponent(o.id)}.json`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus, resolvedAt: Date.now(), resolveToken: myResolveToken })
    });
    if (!patchRes.ok) {
      CasinoApp.toast('Не удалось обновить оффер — попробуйте ещё раз', 'error');
      renderOffers();
      return;
    }
    await new Promise(r => setTimeout(r, 120));
    const verRes = await fetch(`${getDbBase()}/offers/${encodeURIComponent(o.id)}.json`, { cache: 'no-store' });
    const verOffer = await verRes.json().catch(() => null);
    if (!verOffer || verOffer.resolveToken !== myResolveToken) {
      CasinoApp.toast('Оффер уже был обработан!', 'info');
      await fetchOffers();
      return;
    }

    // Refund sender (either directly if I'm the sender cancelling, or via mail if declining)
    const offeredNfts = getOfferNftsList(o);
    if (nextStatus === 'cancelled' && Number(o.fromShortId) === getMyShortId()) {
      const st = CasinoApp.getState();
      if (o.offerEggs > 0) CasinoApp.credit(o.offerEggs, false);
      offeredNfts.forEach(n => st.nfts.push(createNftInstance(n.id, n.serial, n.backdropId || null)));
      CasinoApp.logOperation('Оффер отменён', `Возврат за ${o.targetNftId} #${o.targetSerial}`, o.offerEggs || 0);
      CasinoApp.saveState();
      if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
      renderInventory();
    } else {
      await deliverViaMail(o.fromShortId, {
        kind:'offer_declined',
        amount: o.offerEggs || 0,
        nfts: offeredNfts,
        note: `Оффер отклонён — возврат ваших средств`
      });
    }

    CasinoAudio.chip();
    CasinoApp.toast(nextStatus === 'cancelled' ? 'Оффер отменён, средства возвращены' : 'Оффер отклонён', 'info');
    await fetchOffers();
    } finally {
      busyTxIds.delete(o.id);
    }
  }

  document.querySelectorAll('#offersSubtabs .subtab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      CasinoAudio.chip();
      activeOffersSub = btn.dataset.offsub || 'incoming';
      document.querySelectorAll('#offersSubtabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
      renderOffers();
    });
  });

  offersRefreshBtn?.addEventListener('click', () => { CasinoAudio.chip(); fetchOffers(); });
  onSearch(explorerSearchEl,()=>{explorerModel='';explorerLimit=30;renderExplorer()});
  collectionFilterEl?.addEventListener('change',()=>{explorerModel='';explorerLimit=30;renderExplorer()});
  explorerRefreshBtn?.addEventListener('click', async () => {
    CasinoAudio.chip();
    if (window.CasinoCloud && window.CasinoCloud.refresh) await window.CasinoCloud.refresh();
    renderExplorer();
  });

  document.querySelectorAll('#nftSubtabs .subtab-btn,#marketNav .subtab-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      CasinoAudio.chip();
      const sub = btn.dataset.sub;
      const market=sub==='market'||sub==='offers';
      ui('marketNav').hidden=!market;
      ui('marketNav').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.sub===sub));
      document.querySelectorAll('#nftSubtabs .subtab-btn').forEach(b=>b.classList.toggle('active',b.dataset.sub===(market?'market':sub)));
      document.querySelectorAll('.nft-subpanel').forEach(p => p.classList.toggle('active', p.id === `nft-sub-${sub}`));
      if (sub === 'inventory') renderInventory();
      if (sub === 'shop') renderShop();
      if (sub === 'shop') { await Promise.all([fetchLimitedStock(), fetchMarket(), fetchOffers()]); renderShop(); }
      if (sub === 'market') { await fetchMarket(); }
      if (sub === 'offers') { await fetchOffers(); }
      if (sub === 'craft') { renderMandarinCraftUI(); }
      if (sub === 'explorer') {
        renderExplorer();
        if (window.CasinoCloud && window.CasinoCloud.refresh) {
          await window.CasinoCloud.refresh();
          renderExplorer();
        }
      }
    });
  });

  // ==================== FOUNDER CUSTOM NFT STUDIO (EXCLUSIVE) ====================
  const CUSTOM_NFTS_LOCAL_KEY = 'jelta_custom_nfts_v1';
  const studioTabBtn = document.getElementById('nftStudioTabBtn');
  const studioBgCanvas = document.getElementById('studioBgCanvas');
  const studioDrawCanvas = document.getElementById('studioDrawCanvas');
  const studioPreviewEl = document.getElementById('studioCardPreview');
  const studioPreviewRarity = document.getElementById('studioPreviewRarity');
  const studioPreviewSerial = document.getElementById('studioPreviewSerial');
  const studioPreviewName = document.getElementById('studioPreviewName');
  const studioPreviewPrice = document.getElementById('studioPreviewPrice');
  const studioNameInput = document.getElementById('studioNameInput');
  const studioRarityInput = document.getElementById('studioRarityInput');
  const studioSerialInput = document.getElementById('studioSerialInput');
  const studioPriceInput = document.getElementById('studioPriceInput');
  const studioPatternSelect = document.getElementById('studioPatternSelect');
  const studioCardBgInput = document.getElementById('studioCardBgInput');
  const studioCardBg2Input = document.getElementById('studioCardBg2Input');
  const studioBorderColorInput = document.getElementById('studioBorderColorInput');
  const studioOutlineColorInput = document.getElementById('studioOutlineColorInput');
  const studioRarityColorInput = document.getElementById('studioRarityColorInput');
  const studioNameColorInput = document.getElementById('studioNameColorInput');
  const studioSubColorInput = document.getElementById('studioSubColorInput');
  const studioEggC1Input = document.getElementById('studioEggC1Input');
  const studioEggC2Input = document.getElementById('studioEggC2Input');
  const studioPatColInput = document.getElementById('studioPatColInput');
  const studioBrushColor = document.getElementById('studioBrushColor');
  const studioBrushSize = document.getElementById('studioBrushSize');
  const studioBrushSwatches = document.getElementById('studioBrushSwatches');
  const studioEraserBtn = document.getElementById('studioEraserBtn');
  const studioUndoBtn = document.getElementById('studioUndoBtn');
  const studioClearBtn = document.getElementById('studioClearBtn');
  const studioCreateBtn = document.getElementById('studioCreateBtn');

  function registerCustomNftDef(def) {
    if (!def?.custom || !/^custom_[a-z0-9_]+$/i.test(def.id)) return;
    nftById.set(def.id, def);
  }

  function loadCustomNftsLocal() {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOM_NFTS_LOCAL_KEY));
      if (saved && typeof saved === 'object') {
        Object.values(saved).forEach(registerCustomNftDef);
      }
    } catch (_) {}
  }

  function saveCustomNftLocal(def) {
    try {
      const saved = JSON.parse(localStorage.getItem(CUSTOM_NFTS_LOCAL_KEY)) || {};
      saved[def.id] = def;
      localStorage.setItem(CUSTOM_NFTS_LOCAL_KEY, JSON.stringify(saved));
    } catch (_) {}
  }

  async function fetchCustomNftsCloud() {
    try {
      const res = await fetch(`${getDbBase()}/custom_nfts.json`, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data && typeof data === 'object' && !data.error) {
        Object.values(data).forEach(def => {
          if (def && def.id) {
            registerCustomNftDef(def);
            saveCustomNftLocal(def);
          }
        });
        renderInventory();
        renderExplorer();
        renderProfileHeader();
        renderAvatarPicker();
        window.CasinoCloud?.refreshStudioArt?.();
        if (window.CasinoDeposits && window.CasinoDeposits.refresh) window.CasinoDeposits.refresh();
      }
    } catch (_) {}
  }

  function syncStudioVisibility() {
    if (!studioTabBtn) return;
    const allowed = getMyShortId()===716 && Boolean(CasinoApp.isFounder?.());
    studioTabBtn.classList.toggle('hidden', !allowed);
  }

  if (studioDrawCanvas && studioBgCanvas) {
    const drawCtx = studioDrawCanvas.getContext('2d');
    const bgCtx = studioBgCanvas.getContext('2d');
    const undoStack = [];
    let isDrawing = false;
    let isEraser = false;
    let lastPos = null;

    function clipToEggPath(ctx2d) {
      // Exact scaled path of viewBox 64x78 -> 160x196 (scale 2.5x)
      ctx2d.beginPath();
      ctx2d.moveTo(80, 25);
      ctx2d.bezierCurveTo(120, 25, 142.5, 67.5, 142.5, 117.5);
      ctx2d.bezierCurveTo(142.5, 155, 116.25, 180, 80, 180);
      ctx2d.bezierCurveTo(43.75, 180, 17.5, 155, 17.5, 117.5);
      ctx2d.bezierCurveTo(17.5, 67.5, 40, 25, 80, 25);
      ctx2d.closePath();
    }

    function pushUndoSnapshot() {
      if (undoStack.length >= 25) undoStack.shift();
      undoStack.push(drawCtx.getImageData(0, 0, studioDrawCanvas.width, studioDrawCanvas.height));
    }

    function renderStudioBg() {
      const tmpDef = {
        id: 'studio_prev',
        name: studioNameInput?.value.trim() || 'Моя аватарка',
        rarity: 'custom',
        rarityLabel: studioRarityInput?.value.trim() || 'Эксклюзив',
        price: 0,
        c1: '#ffffff',
        c2: '#e2e8f0',
        pat: 'none',
        patCol: '#ffffff',
        cardBg: studioCardBgInput?.value || '#1e1b4b',
        cardBg2: studioCardBg2Input?.value || '#12100e',
        borderColor: studioBorderColorInput?.value || '#e2e8f0',
        outlineColor: studioOutlineColorInput?.value || '#ffffff',
        custom: true
      };
      const rarityColor = studioRarityColorInput?.value || '#ffffff';
      const nameColor = studioNameColorInput?.value || '#ffffff';
      const subColor = studioSubColorInput?.value || '#e2e8f0';
      if (studioPreviewEl) {
        studioPreviewEl.style.setProperty('--studio-bg', `linear-gradient(160deg, ${tmpDef.cardBg}, ${tmpDef.cardBg2})`);
        studioPreviewEl.style.setProperty('--studio-border', tmpDef.borderColor);
      }
      if (studioPreviewRarity) {
        studioPreviewRarity.textContent = tmpDef.rarityLabel.toUpperCase();
        studioPreviewRarity.style.color = rarityColor;
      }
      if (studioPreviewSerial) studioPreviewSerial.textContent = `#${Math.max(1, Math.min(10000, Math.floor(Number(studioSerialInput?.value) || 1)))}`;
      if (studioPreviewName) {
        studioPreviewName.textContent = tmpDef.name;
        studioPreviewName.style.color = nameColor;
      }
      if (studioPreviewPrice) {
        studioPreviewPrice.textContent = 'Эксклюзив';
        studioPreviewPrice.style.color = subColor;
      }

      const svgMarkup = renderNftSVG(tmpDef, 160);
      const img = new Image();
      img.onload = () => {
        bgCtx.clearRect(0, 0, studioBgCanvas.width, studioBgCanvas.height);
        bgCtx.drawImage(img, 0, 0, studioBgCanvas.width, studioBgCanvas.height);
      };
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;
    }

    const BRUSH_SWATCHES = ['#ffffff', '#12100e', '#facc15', '#ef4444', '#38bdf8', '#4ade80', '#c084fc', '#fb923c', '#f472b6', '#94a3b8'];
    if (studioBrushSwatches) {
      studioBrushSwatches.innerHTML = '';
      BRUSH_SWATCHES.forEach((hex, idx) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `studio-swatch${idx === 0 ? ' active' : ''}`;
        b.style.background = hex;
        b.addEventListener('click', () => {
          isEraser = false;
          studioEraserBtn?.classList.remove('active');
          if (studioBrushColor) studioBrushColor.value = hex;
          studioBrushSwatches.querySelectorAll('.studio-swatch').forEach(x => x.classList.toggle('active', x === b));
        });
        studioBrushSwatches.appendChild(b);
      });
    }

    function getCanvasPt(e) {
      const r = studioDrawCanvas.getBoundingClientRect();
      return {
        x: (e.clientX - r.left) * (studioDrawCanvas.width / r.width),
        y: (e.clientY - r.top) * (studioDrawCanvas.height / r.height)
      };
    }

    function drawSegment(p1, p2) {
      drawCtx.save();
      clipToEggPath(drawCtx);
      drawCtx.clip();
      drawCtx.globalCompositeOperation = isEraser ? 'destination-out' : 'source-over';
      drawCtx.strokeStyle = studioBrushColor?.value || '#ffffff';
      drawCtx.fillStyle = studioBrushColor?.value || '#ffffff';
      drawCtx.lineWidth = Number(studioBrushSize?.value) || 6;
      drawCtx.lineCap = 'round';
      drawCtx.lineJoin = 'round';
      drawCtx.beginPath();
      drawCtx.moveTo(p1.x, p1.y);
      drawCtx.lineTo(p2.x, p2.y);
      drawCtx.stroke();
      drawCtx.restore();
    }

    studioDrawCanvas.addEventListener('pointerdown', e => {
      e.preventDefault();
      pushUndoSnapshot();
      isDrawing = true;
      lastPos = getCanvasPt(e);
      drawSegment(lastPos, { x: lastPos.x + 0.1, y: lastPos.y + 0.1 });
      try { studioDrawCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    });

    studioDrawCanvas.addEventListener('pointermove', e => {
      if (!isDrawing || !lastPos) return;
      e.preventDefault();
      const pt = getCanvasPt(e);
      drawSegment(lastPos, pt);
      lastPos = pt;
    });

    function endDraw() { isDrawing = false; lastPos = null; }
    studioDrawCanvas.addEventListener('pointerup', endDraw);
    studioDrawCanvas.addEventListener('pointercancel', endDraw);

    studioEraserBtn?.addEventListener('click', () => {
      isEraser = !isEraser;
      studioEraserBtn.classList.toggle('active', isEraser);
    });
    studioUndoBtn?.addEventListener('click', () => {
      if (undoStack.length === 0) return;
      drawCtx.putImageData(undoStack.pop(), 0, 0);
    });
    studioClearBtn?.addEventListener('click', () => {
      pushUndoSnapshot();
      drawCtx.clearRect(0, 0, studioDrawCanvas.width, studioDrawCanvas.height);
    });

    [
      studioNameInput, studioRarityInput, studioSerialInput,
      studioCardBgInput, studioCardBg2Input, studioBorderColorInput, studioOutlineColorInput,
      studioRarityColorInput, studioNameColorInput, studioSubColorInput
    ].forEach(el => el?.addEventListener('input', renderStudioBg));

    studioCreateBtn?.addEventListener('click', async () => {
      if (!(CasinoApp.isFounder && CasinoApp.isFounder())) {
        CasinoApp.toast('Мастерская аватарок доступна только основателю!', 'error');
        return;
      }
      const name = (studioNameInput?.value || '').trim().slice(0, 26);
      if (!name) {
        CasinoApp.toast('Введите название аватарки!', 'error');
        return;
      }
      const rarityLabel = (studioRarityInput?.value || '').trim().slice(0, 20) || 'Эксклюзив';
      const price = 0;
      const serial = Math.max(1, Math.min(10000, Math.floor(Number(studioSerialInput?.value) || (1 + Math.floor(Math.random() * 10000)))));
      const id = `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;

      const def = {
        id,
        name,
        rarity: 'custom',
        rarityLabel,
        price,
        avatarOnly: true,
        c1: '#ffffff',
        c2: '#e2e8f0',
        pat: 'none',
        patCol: '#ffffff',
        cardBg: studioCardBgInput?.value || '#1e1b4b',
        cardBg2: studioCardBg2Input?.value || '#12100e',
        borderColor: studioBorderColorInput?.value || '#e2e8f0',
        rarityColor: studioRarityColorInput?.value || '#ffffff',
        nameColor: studioNameColorInput?.value || '#ffffff',
        subColor: studioSubColorInput?.value || '#e2e8f0',
        outlineColor: studioOutlineColorInput?.value || '#ffffff',
        artDataUrl: studioDrawCanvas.toDataURL('image/png'),
        custom: true,
        createdAt: Date.now()
      };

      studioCreateBtn.disabled = true;
      try {
        const res = await fetch(`${getDbBase()}/custom_nfts/${encodeURIComponent(id)}.json`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(def)
        });
        if (!res.ok) throw Error('Avatar upload failed');
        registerCustomNftDef(def);
        saveCustomNftLocal(def);

        const st = CasinoApp.getState();
        (st.studioAvatars ||= []).push({id,uid:id,serial});
        CasinoApp.logOperation('Аватарки', `Создана «${def.name}» #${serial}`, 0);
        CasinoApp.saveState();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
        CasinoAudio.winTier(10);
        CasinoApp.burstCrystals(35);
        CasinoApp.toast(`✨ Аватарка «${def.name}» добавлена в профиль`, 'win');
        refreshAll();
        renderAvatarPicker();
      } catch (_) {
        CasinoApp.toast('Не удалось сохранить аватарку. Рисунок оставлен в мастерской.', 'error');
      } finally {
        studioCreateBtn.disabled = false;
      }
    });

    renderStudioBg();
  }

  function openNftModalFast() {
    dedupeOwnNfts();
    syncStudioVisibility();
    const pid = activeNftView();
    ownedCountEl.textContent=String(CasinoApp.getState().nfts.length);
    if (pid === 'shop') {
      renderShop();
      fetchLimitedStock().then(renderShop);
    } else if (pid === 'inventory') {
      renderInventory();
    } else if (pid === 'market') {
      renderMarket();
      fetchMarket();
    } else if (pid === 'explorer') {
      renderExplorer();
    } else if (pid === 'offers') {
      fetchOffers();
    } else if(pid==='craft') renderMandarinCraftUI();
  }

  function refreshAll() {
    window.NovaBox?.check();
    CasinoApp.migrateStudioAvatars?.();
    try { dedupeOwnNfts(); } catch (_) {}
    try { syncStudioVisibility(); } catch (_) {}
    try { renderProfileHeader(); } catch (_) {}
    const profModalNode = document.getElementById('profileModal');
    const profOpen = Boolean(profModalNode && !profModalNode.classList.contains('hidden'));
    if (profOpen) {
      try { renderNickColorPicker(); } catch (_) {}
      try { renderAvatarPicker(); } catch (_) {}
    }
    const nftModalEl = document.getElementById('nftModal');
    const nftOpen = Boolean(nftModalEl && !nftModalEl.classList.contains('hidden'));
    if (nftOpen) {
      try { openNftModalFast(); } catch (_) {}
    } else {
      fetchLimitedStock();
    }
    const upgPanel = document.getElementById('panel-upgrader');
    if (upgPanel && upgPanel.classList.contains('active') && window.CasinoUpgrader && window.CasinoUpgrader.refreshNftMode) {
      try { window.CasinoUpgrader.refreshNftMode(); } catch (_) {}
    }
    if (window.CasinoDeposits && window.CasinoDeposits.refresh) {
      try { window.CasinoDeposits.refresh(); } catch (_) {}
    }
    if (window.CasinoCups && window.CasinoCups.refresh) {
      try { window.CasinoCups.refresh(); } catch (_) {}
    }
    if (window.CasinoCoinFlip && window.CasinoCoinFlip.refresh) {
      try { window.CasinoCoinFlip.refresh(); } catch (_) {}
    }
  }

  // ---- MULTI-NFT CRAFTING ALTAR (MANDARIN + FROZEN GEM + GUDETAMA • GIANT EGG + 3 SOCKETS + 3D SPIN/WIN/FAIL FX) ----
  const CRAFT_RECIPES = {
    ny_blizzard: {
      emoji: '🍊',
      shortName: 'Мандарин',
      genitive: 'Новогодних мандаринов',
      opLabel: 'Крафт мандарина',
      pool: [
        { id: 'craft_champagne', weight: 40 },
        { id: 'craft_synthwave', weight: 28 },
        { id: 'craft_cat',       weight: 18 },
        { id: 'craft_angel',     weight: 10 },
        { id: 'craft_vampire',   weight: 4 }
      ]
    },
    ny_frozen_gem: {
      emoji: '💎',
      shortName: 'Самоцвет',
      genitive: 'Замёрзших самоцветов',
      opLabel: 'Крафт самоцвета',
      pool: [
        { id: 'craft_gem_rose',      weight: 40 },
        { id: 'craft_gem_d20',       weight: 28 },
        { id: 'craft_gem_banana',    weight: 18 },
        { id: 'craft_gem_eye',       weight: 10 },
        { id: 'craft_gem_blackhole', weight: 4 }
      ]
    },
    ny_gudetama: {
      emoji: '🍳',
      shortName: 'Гудетама',
      genitive: 'Новогодних Гудетама',
      opLabel: 'Крафт Гудетамы',
      pool: [
        { id: 'craft_gude_cocoa',     weight: 40 },
        { id: 'craft_gude_snowboard', weight: 28 },
        { id: 'craft_gude_cyber',     weight: 18 },
        { id: 'craft_gude_angel',     weight: 10 },
        { id: 'craft_gude_darklord',  weight: 4 }
      ]
    }
  };
  // Match expected instant-sale value, including all equally likely backdrop bonuses.
  function balanceDrops(entries, target, weightKey) {
    const backgrounds = window.CasinoNftBackdrops?.BACKDROPS || [];
    const values = entries.map(e => {
      const def = getNftDef(e.id);
      if (!backgrounds.length) return def.price;
      return backgrounds.reduce((sum,bg) =>
        sum + getInstantSellQuote({backdropId:bg.id},def).grossPrice,0) / backgrounds.length;
    });
    let low=-8, high=8;
    const weights = entries.map(e=>e[weightKey]);
    for(let i=0;i<54;i++){
      const tilt=(low+high)/2;
      let total=0, gross=0;
      for(let j=0;j<entries.length;j++){
        weights[j]=entries[j][weightKey]*Math.pow(values[j]/target,tilt);
        total+=weights[j];
        gross+=weights[j]*values[j];
      }
      if(gross/total<target)low=tilt;else high=tilt;
    }
    const total = weights.reduce((sum,v)=>sum+v,0);
    entries.forEach((entry,i)=>{entry[weightKey]=weights[i]*100/total});
  }
  for(const [baseId,system] of upgradeSystems){
    const models=system.CATALOG_ENTRIES;
    balanceDrops(models,getNftDef(baseId).price+system.UPGRADE_COST,'chanceNum');
    for(const entry of models){
      entry.chancePct=Number(entry.chanceNum.toFixed(5))+'%';
      Object.assign(getNftDef(entry.id),{chancePct:entry.chancePct,chanceNum:entry.chanceNum});
    }
    system.rollModel=()=>{
      let ticket=Math.random()*100;
      for(const entry of models) if((ticket-=entry.chanceNum)<0)return entry;
      return models[models.length-1];
    };
  }
  for(const [baseId,recipe] of Object.entries(CRAFT_RECIPES)){
    balanceDrops(recipe.pool,3*getNftDef(baseId).price,'weight');
  }
  let activeCraftBaseId = 'ny_blizzard';
  const craftModeTabsEl = document.getElementById('craftModeTabs');
  const craftAltarEgg = document.getElementById('craftAltarEgg');
  const craftCoreEgg = document.getElementById('craftCoreEgg');
  const craftSlotEls = [
    document.getElementById('craftSlot0'),
    document.getElementById('craftSlot1'),
    document.getElementById('craftSlot2')
  ];
  const craftBeamEls = [
    document.getElementById('craftBeam0'),
    document.getElementById('craftBeam1'),
    document.getElementById('craftBeam2')
  ];
  const craftSelectedCountEl = document.getElementById('craftSelectedCount');
  const craftChancePctEl = document.getElementById('craftChancePct');
  const craftMandarinPicker = document.getElementById('craftMandarinPicker');
  const craftPoolPreview = document.getElementById('craftPoolPreview');
  const craftPoolNotice = document.getElementById('craftPoolNotice');
  const craftConfirmBtn = document.getElementById('craftConfirmBtn');
  let craftSlotUids = [null, null, null]; // slot 0 (TOP) determines the output #serial!
  let isCraftingNow = false;

  craftModeTabsEl?.querySelectorAll('.craft-mode-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      if (isCraftingNow) return;
      const nextBase = btn.dataset.craftBase;
      if (!nextBase || !CRAFT_RECIPES[nextBase] || nextBase === activeCraftBaseId) return;
      activeCraftBaseId = nextBase;
      craftSlotUids = [null, null, null];
      craftModeTabsEl.querySelectorAll('.craft-mode-pill').forEach(b => b.classList.toggle('active', b === btn));
      if (craftPoolPreview) delete craftPoolPreview.dataset.built;
      CasinoAudio.chip();
      renderMandarinCraftUI();
    });
  });

  function pickWeightedCraftResult(baseId) {
    const recipe = CRAFT_RECIPES[baseId] || CRAFT_RECIPES.ny_blizzard;
    const pool = recipe.pool || [];
    if (!pool.length) return null;
    const totalW = pool.reduce((s, x) => s + (Number(x.weight) || 1), 0);
    let r = Math.random() * totalW;
    for (const entry of pool) {
      r -= (Number(entry.weight) || 1);
      if (r <= 0) return entry.id;
    }
    return pool[0].id;
  }

  function renderMandarinCraftUI() {
    if (!craftAltarEgg || !craftMandarinPicker) return;
    const recipe = CRAFT_RECIPES[activeCraftBaseId] || CRAFT_RECIPES.ny_blizzard;
    const st = CasinoApp.getState();
    const myItems = (st.nfts || []).filter(x => x && x.id === activeCraftBaseId);
    const byUid = new Map(myItems.map(x => [x.uid, x]));
    craftSlotUids = craftSlotUids.map(u => (u && byUid.has(u) ? u : null));

    const slotItems = craftSlotUids.map(u => (u ? byUid.get(u) : null));
    const filledItems = slotItems.filter(Boolean);
    const def = getNftDef(activeCraftBaseId);
    const cnt = filledItems.length;
    const chance = cnt * 100 / 3;
    const inheritedSerial = slotItems[0] ? Number(slotItems[0].serial) : (filledItems[0] ? Number(filledItems[0].serial) : null);

    if (craftSelectedCountEl) {
      craftSelectedCountEl.textContent = inheritedSerial
        ? `Выбрано: ${cnt} / 3 • Номер: #${inheritedSerial}`
        : `Выбрано: ${cnt} / 3`;
    }
    if (craftChancePctEl) {
      craftChancePctEl.textContent = `${+chance.toFixed(2)}%`;
      craftChancePctEl.style.color = chance >= 99 ? '#4ade80' : (chance >= 66 ? '#fde047' : '#fb923c');
    }

    if (!isCraftingNow && craftCoreEgg) {
      craftCoreEgg.innerHTML = (cnt > 0 && def) ? renderNftSVG(def, 64) : `<span style="opacity:0.45;font-size:2.1rem">${recipe.emoji}</span>`;
    }

    for (let i = 0; i < 3; i++) {
      const slotEl = craftSlotEls[i];
      const beamEl = craftBeamEls[i];
      const it = slotItems[i];
      if (beamEl) beamEl.classList.toggle('active', Boolean(it));
      if (!slotEl) continue;
      slotEl.classList.toggle('filled', Boolean(it));
      if (it && def) {
        const crown = i === 0 ? '👑 ' : '';
        slotEl.innerHTML = `${renderNftSVG(def, 40)}<span class="craft-socket-serial">${crown}#${it.serial}</span>`;
        slotEl.title = i === 0 ? 'Верхний слот задаёт #номер крафта (нажмите, чтобы убрать)' : 'Нажмите, чтобы убрать';
        slotEl.onclick = () => {
          if (isCraftingNow) return;
          craftSlotUids[i] = null;
          CasinoAudio.chip();
          renderMandarinCraftUI();
        };
      } else {
        slotEl.innerHTML = i === 0
          ? '<span class="craft-socket-plus">+</span><span class="craft-socket-serial" style="opacity:0.85">👑 #номер</span>'
          : '<span class="craft-socket-plus">+</span>';
        slotEl.title = i === 0 ? 'Верхний слот определяет #номер нового яйца' : `Слот ${i + 1} (+33⅓%)`;
        slotEl.onclick = null;
      }
    }

    craftMandarinPicker.innerHTML = '';
    if (myItems.length === 0) {
      craftMandarinPicker.innerHTML = `<div class="activity-empty" style="grid-column:1/-1">У вас нет ${recipe.genitive} для крафта.</div>`;
    } else {
      myItems.forEach(item => {
        const slotIdx = craftSlotUids.indexOf(item.uid);
        const isSel = slotIdx !== -1;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `craft-egg-card${isSel ? ' selected' : ''}`;
        const tag = slotIdx === 0 ? '👑 ' : '';
        btn.innerHTML = `${def ? renderNftSVG(def, 44) : recipe.emoji}<span>${tag}${recipe.shortName} #${item.serial}</span>`;
        btn.addEventListener('click', () => {
          if (isCraftingNow) return;
          if (isSel) {
            craftSlotUids[slotIdx] = null;
            CasinoAudio.chip();
          } else {
            const emptyIdx = craftSlotUids.indexOf(null);
            if (emptyIdx === -1) {
              CasinoApp.toast('В алтарь помещается максимум 3 яйца (100%)', 'info');
              return;
            }
            craftSlotUids[emptyIdx] = item.uid;
            const nowFilled = craftSlotUids.filter(Boolean).length;
            if (CasinoAudio.craftSlot) CasinoAudio.craftSlot(nowFilled);
            else CasinoAudio.chip();
          }
          renderMandarinCraftUI();
        });
        craftMandarinPicker.appendChild(btn);
      });
    }

    const pool = recipe.pool || [];
    const poolReady = pool.length > 0;
    if (craftPoolNotice) {
      craftPoolNotice.textContent = `👑 Верхний слот задаёт #номер нового яйца • каждое яйцо +33⅓%`;
    }
    if (craftConfirmBtn) {
      craftConfirmBtn.textContent = `${recipe.emoji} СКРАФТИТЬ (${+chance.toFixed(2)}%)`;
      craftConfirmBtn.disabled = isCraftingNow || cnt === 0;
    }

    if (craftPoolPreview && craftPoolPreview.dataset.built !== activeCraftBaseId && poolReady) {
      craftPoolPreview.dataset.built = activeCraftBaseId;
      craftPoolPreview.innerHTML = '';
      const sortedPool = [...pool].sort((a, b) => a.weight - b.weight);
      sortedPool.forEach(entry => {
        const cDef = getNftDef(entry.id);
        if (!cDef) return;
        const tile = document.createElement('button');
        tile.type = 'button';
        tile.className = `craft-drop-tile is-crafted-ultra craft-theme-${cDef.pat}`;
        tile.style.background = `linear-gradient(160deg, ${cDef.cardBg}, ${cDef.cardBg2 || '#09090b'})`;
        tile.style.borderColor = cDef.borderColor || cDef.c1;
        tile.style.boxShadow = `0 0 16px ${cDef.craftGlow || 'rgba(245,197,24,0.35)'}`;
        tile.innerHTML = `
          <span class="craft-drop-pct" style="color:${cDef.borderColor || '#fde047'}">${+entry.weight.toFixed(4)}%</span>
          ${renderNftSVG(cDef, 48)}
          <span class="craft-drop-name">${cDef.name}</span>
        `;
        tile.addEventListener('click', () => {
          CasinoAudio.chip();
          openHoloInspector(cDef);
        });
        attachUltraCardFX(tile, cDef);
        craftPoolPreview.appendChild(tile);
      });
    }
  }

  craftConfirmBtn?.addEventListener('click', async () => {
    if (isCraftingNow || craftConfirmBtn.disabled) return;
    const baseId = activeCraftBaseId;
    const recipe = CRAFT_RECIPES[baseId] || CRAFT_RECIPES.ny_blizzard;
    const st = CasinoApp.getState();
    const byUid = new Map((st.nfts || []).filter(x => x && x.id === baseId).map(x => [x.uid, x]));
    const slotItems = craftSlotUids.map(u => (u ? byUid.get(u) : null));
    const chosen = slotItems.filter(Boolean);
    if (chosen.length < 1 || chosen.length > 3) {
      CasinoApp.toast(`Вставьте в алтарь от 1 до 3 ${recipe.genitive}!`, 'error');
      return;
    }

    const topSerial = slotItems[0] ? Number(slotItems[0].serial) : Number(chosen[0].serial);

    isCraftingNow = true;
    craftConfirmBtn.disabled = true;
    const chance = chosen.length * 100 / 3;
    const burnedUids = new Set(chosen.map(x => x.uid));
    const burnedSerials = chosen.map(x => `#${x.serial}`).join(', ');

    // Deduct synchronously before animation so items can never be duped mid-spin
    st.nfts = (st.nfts || []).filter(x => !burnedUids.has(x.uid));
    if (st.profile) st.profile.pinnedNfts = (st.profile.pinnedNfts || []).filter(u => !burnedUids.has(u));
    CasinoApp.saveState();

    // Start 2.45s 3D Spin & Convergence Animation + custom Craft Spin Sound
    craftAltarEgg.classList.remove('is-success', 'is-fail');
    void craftAltarEgg.offsetWidth;
    craftAltarEgg.classList.add('is-spinning');
    if (CasinoAudio.craftSpin) CasinoAudio.craftSpin();

    try {
      await new Promise(r => setTimeout(r, 2450));
      craftAltarEgg.classList.remove('is-spinning');
      craftSlotUids = [null, null, null];

      const success = Math.random() * 100 < chance;
      if (success) {
        const resultId = pickWeightedCraftResult(baseId);
        const resultDef = getNftDef(resultId);
        const inst = createNftInstance(resultId, topSerial);
        st.nfts.push(inst);
        if (craftCoreEgg && resultDef) craftCoreEgg.innerHTML = renderNftSVG(resultDef, 72);
        craftAltarEgg.classList.add('is-success');
        if (CasinoAudio.craftSuccess) CasinoAudio.craftSuccess();
        else CasinoAudio.winTier(10);
        CasinoApp.burstCrystals(65);
        CasinoApp.logOperation(recipe.opLabel, `Успех (${+chance.toFixed(2)}%): ${burnedSerials} → ${resultDef ? resultDef.name : resultId} #${inst.serial}`, 0);
        CasinoApp.saveState();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
        if (window.CasinoCloud && window.CasinoCloud.postFeed && resultDef) {
          window.CasinoCloud.postFeed(`${recipe.emoji} скрафтил «${resultDef.name}» #${inst.serial} (шанс ${+chance.toFixed(2)}%)!`, 'nft');
        }
        CasinoApp.toast(`🎉 КРАФТ УСПЕШЕН! Получено: ${resultDef ? resultDef.name : resultId} #${inst.serial}`, 'win');
        renderShop();
        renderInventory();
        renderExplorer();
        await new Promise(r => setTimeout(r, 1100));
        craftAltarEgg.classList.remove('is-success');
        if (resultDef) openHoloInspector(resultDef, inst.serial, inst.backdropId || null);
      } else {
        if (craftCoreEgg) craftCoreEgg.innerHTML = '<span style="font-size:2.4rem">💥</span>';
        craftAltarEgg.classList.add('is-fail');
        if (CasinoAudio.craftFail) CasinoAudio.craftFail();
        else CasinoAudio.lose();
        CasinoApp.logOperation(recipe.opLabel, `Неудача (${+chance.toFixed(2)}%): сгорело ${burnedSerials}`, 0);
        CasinoApp.saveState();
        if (window.CasinoCloud && window.CasinoCloud.syncNow) await window.CasinoCloud.syncNow();
        CasinoApp.toast(`💨 Крафт (${+chance.toFixed(2)}%) не удался — яйца сгорели!`, 'error');
        renderShop();
        renderInventory();
        renderExplorer();
        await new Promise(r => setTimeout(r, 1000));
        craftAltarEgg.classList.remove('is-fail');
      }
    } finally {
      isCraftingNow = false;
      renderMandarinCraftUI();
    }
  });

  window.CasinoNFTs = {
    catalog: NFT_CATALOG,
    inspectOwned,openOfferModal,isHolidayLimited,
    getInstantSellQuote,
    rarityLabels: RARITY_LABELS,
    getNftDef,
    renderStakePicker,
    watchPreviews,
    getNickColorHex,
    renderColoredNickHTML,
    createNftInstance,
    getRemainingSupply,
    ensureAllSerials,
    renderNftSVG,
    renderAvatarSVG,
    renderProfileHeader,
    refreshAll,
    openNftModalFast,
    openCosmetics,
    applyProfileColor,
    refreshProfileModal,
    renderAvatarPicker,
    openHoloInspector,
    getLimitedGroupId,
    countLimitedHoldingsAsync,
    checkLimitedCapAsync
  };

  loadCustomNftsLocal();
  syncStudioVisibility();
  renderProfileHeader();
  window.NovaBox?.check();
  fetchCustomNftsCloud();
  Promise.all([fetchLimitedStock(), fetchMarket(), fetchOffers()]).then(renderShop);
  renderInventory();
  renderCases();
})();
