// Main Orchestrator for Pixel Art Portfolio

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Window Manager
    const winManager = new WindowManager();
    window.winManager = winManager;

    // 2. Initialize Live Character & Companion
    const char = new PixelCharacter('char-canvas');
    window.liveChar = char;

    const companion = new PixelCompanion('companion-canvas');
    window.companion = companion;

    // 3. Initialize Terminal & Minigame
    const terminal = new PixelTerminal('terminal-window');
    const minigame = new PixelMinigame('minigame-canvas');

    // 4. Populate Profile & Character Sheet
    populateProfile();

    // 5. Populate Projects Deck
    populateProjects();

    // 6. Populate Skills & Inventory
    populateSkills();

    // 7. Setup System Controls (Clock, Audio, CRT, Theme)
    setupSystemControls();

    // 8. Setup Wardrobe Controls
    setupWardrobeControls(char);

    // 9. Setup Contact Form
    setupContactForm();

    // 10. Konami Code Easter Egg
    setupKonamiCode(char);

    // 11. Desktop Icon Clicks
    setupDesktopIcons(winManager);

    // Open About Me window by default on load
    setTimeout(() => {
        winManager.open('win-about');
    }, 400);
});

// Toast notification helper
function showToast(message, duration = 3000) {
    const toast = document.getElementById('pixel-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    if (window.pixelAudio) window.pixelAudio.playClick();
    setTimeout(() => {
        toast.classList.remove('show');
    }, duration);
}
window.showToast = showToast;

// Populate Profile / Character Sheet
function populateProfile() {
    const data = window.portfolioData;
    if (!data) return;

    const p = data.profile;
    const nameEl = document.getElementById('profile-name');
    const classEl = document.getElementById('profile-class');
    const bioEl = document.getElementById('profile-bio');
    const statsList = document.getElementById('profile-stats-list');

    if (nameEl) nameEl.textContent = p.name;
    if (classEl) classEl.textContent = `LVL ${p.level} • ${p.class} • ${p.guild}`;
    if (bioEl) bioEl.textContent = p.bio;

    // HP Bar
    const hpLabel = document.querySelector('.bar-hp')?.parentElement?.previousElementSibling;
    if (hpLabel && p.hp) {
        hpLabel.innerHTML = `<span>${p.hp.label.toUpperCase()}</span><span>${p.hp.current} / ${p.hp.max}</span>`;
    }

    // MP Bar
    const mpLabel = document.querySelector('.bar-mp')?.parentElement?.previousElementSibling;
    if (mpLabel && p.mp) {
        mpLabel.innerHTML = `<span>${p.mp.label.toUpperCase()}</span><span>${p.mp.current} / ${p.mp.max}</span>`;
    }

    // EXP Bar
    const expLabel = document.querySelector('.bar-exp')?.parentElement?.previousElementSibling;
    if (expLabel && p.exp) {
        expLabel.innerHTML = `<span>EXP PROGRESS</span><span>${p.exp.current.toLocaleString()} / ${p.exp.next.toLocaleString()}</span>`;
    }

    if (statsList && data.stats) {
        statsList.innerHTML = '';
        data.stats.forEach(stat => {
            const row = document.createElement('div');
            row.className = 'stat-row';
            row.innerHTML = `
                <span>${stat.label}</span>
                <span class='stat-val'>${stat.val}%</span>
            `;
            statsList.appendChild(row);
        });
    }
}

// Populate Projects Deck from projects.json (data only, no code edit needed)
function populateProjects() {
    const deck = document.getElementById('projects-deck-container');
    if (!deck) return;

    fetch('projects.json', { cache: 'no-store' })
        .then(res => {
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            return res.json();
        })
        .then(file => {
            const list = Array.isArray(file) ? file : (file.projects || []);
            if (window.portfolioData) window.portfolioData.projects = list;
            renderProjects(deck, list);
        })
        .catch(err => {
            console.error('projects.json could not load:', err);
            deck.innerHTML = "<div class='cartridge-desc'>Could not load projects.json.</div>";
        });
}

function renderProjects(deck, projects) {
    deck.innerHTML = '';

    if (!projects.length) {
        deck.innerHTML = "<div class='cartridge-desc'>No projects yet. Add one in projects.json.</div>";
        return;
    }

    projects.forEach(pr => {
        const card = document.createElement('div');
        card.className = 'cartridge-card';

        const tagsHtml = (pr.tech || []).map(t => `<span class='cartridge-tag'>${t}</span>`).join('');
        const demoBtnHtml = pr.demoUrl
            ? `<button class='pixel-btn btn-cyan btn-demo' data-id='${pr.id}'>LAUNCH</button>`
            : '';

        card.innerHTML = `
            <div>
                <div class='cartridge-header'>
                    <span class='cartridge-title'>${pr.title}</span>
                    <span class='cartridge-badge'>${pr.badge}</span>
                </div>
                <div class='cartridge-genre'>${pr.genre} (${pr.year})</div>
                <div class='cartridge-desc'>${pr.shortDesc}</div>
                <div class='cartridge-tags'>${tagsHtml}</div>
            </div>
            <div class='cartridge-actions'>
                ${demoBtnHtml}
                ${pr.repoUrl ? `<button class='pixel-btn btn-gold btn-code' data-id='${pr.id}'>SOURCE</button>` : ''}
            </div>
        `;

        // Card action listeners
        card.querySelector('.btn-demo')?.addEventListener('click', () => {
            showToast(`Booting Cartridge: ${pr.title}...`);
            if (window.liveChar) window.liveChar.say(`Loading ${pr.title}! Check out the demo!`);
            window.open(pr.demoUrl, '_blank');
        });

        card.querySelector('.btn-code')?.addEventListener('click', () => {
            showToast(`Opening repository for ${pr.title}`);
            if (window.liveChar) window.liveChar.say(`The source for ${pr.title} is on GitHub!`);
            window.open(pr.repoUrl, '_blank');
        });

        deck.appendChild(card);
    });
}

// Populate Skills Inventory & Inspector
function populateSkills() {
    const data = window.portfolioData;
    const grid = document.getElementById('inventory-grid');
    const inspector = document.getElementById('item-inspector-content');
    if (!grid || !data?.skills) return;

    grid.innerHTML = '';
    data.skills.forEach((skill, idx) => {
        const slot = document.createElement('div');
        slot.className = `inventory-slot ${idx === 0 ? 'active' : ''}`;
        slot.innerHTML = `
            <div class='slot-icon'>${skill.icon}</div>
            <div class='slot-name'>${skill.name}</div>
        `;

        slot.addEventListener('click', () => {
            document.querySelectorAll('.inventory-slot').forEach(s => s.classList.remove('active'));
            slot.classList.add('active');
            if (window.pixelAudio) window.pixelAudio.playClick();
            displaySkillInspector(skill);
        });

        grid.appendChild(slot);
    });

    if (data.skills.length > 0) {
        displaySkillInspector(data.skills[0]);
    }
}

function displaySkillInspector(skill) {
    const inspector = document.getElementById('item-inspector-content');
    if (!inspector) return;

    inspector.innerHTML = `
        <div class='inspector-title'>${skill.icon} ${skill.name}</div>
        <div class='inspector-tier'>[TIER: ${skill.tier.toUpperCase()}] • ${skill.category}</div>
        <div class='inspector-power'>SPECIAL: ${skill.power}</div>
        <div class='inspector-desc'>${skill.desc}</div>
        <div style='margin-top: 12px;'>
            <button class='pixel-btn btn-primary' id='btn-equip-skill' style='width: 100%;'>EQUIP TO SPELLBAR</button>
        </div>
    `;

    document.getElementById('btn-equip-skill')?.addEventListener('click', () => {
        showToast(`Equipped ${skill.name} to active spell slot!`);
        if (window.pixelAudio) window.pixelAudio.playLevelUp();
        if (window.liveChar) window.liveChar.say(`I wield the power of ${skill.name}!`);
    });
}

// System controls (Clock, CRT, Sound, Themes)
function setupSystemControls() {
    // 1. Clock
    const clockEl = document.getElementById('system-clock');
    const updateClock = () => {
        const d = new Date();
        const h = String(d.getHours()).padStart(2, '0');
        const m = String(d.getMinutes()).padStart(2, '0');
        const s = String(d.getSeconds()).padStart(2, '0');
        if (clockEl) clockEl.textContent = `${h}:${m}:${s}`;
    };
    updateClock();
    setInterval(updateClock, 1000);

    // 2. CRT Toggle
    const crtBtn = document.getElementById('crt-toggle-btn');
    const crtOverlay = document.getElementById('crt-overlay');
    if (crtBtn && crtOverlay) {
        crtBtn.addEventListener('click', () => {
            const isOff = crtOverlay.classList.toggle('disabled');
            crtBtn.textContent = isOff ? 'CRT: OFF' : 'CRT: ON';
            if (window.pixelAudio) window.pixelAudio.playClick();
            showToast(isOff ? 'CRT Scanlines Disabled' : 'CRT Scanlines Enabled');
        });
    }

    // 3. Audio & BGM Toggle
    const audioBtn = document.getElementById('audio-toggle-btn');
    const bgmBtn = document.getElementById('bgm-toggle-btn');

    if (audioBtn) {
        audioBtn.addEventListener('click', () => {
            if (window.pixelAudio) {
                const muted = window.pixelAudio.toggleMute();
                audioBtn.textContent = muted ? 'SFX: MUTED' : 'SFX: ON';
                showToast(muted ? 'Sound Muted' : 'Sound Enabled');
            }
        });
    }

    if (bgmBtn) {
        bgmBtn.addEventListener('click', () => {
            if (window.pixelAudio) {
                const playing = window.pixelAudio.toggleBgm();
                bgmBtn.textContent = playing ? 'BGM: PLAYING' : 'BGM: OFF';
                showToast(playing ? 'Chiptune BGM Started' : 'Chiptune BGM Stopped');
            }
        });
    }

    // 4. Themes
    const themes = ['pico8', 'cyberpunk', 'gameboy', 'dracula'];
    let curThemeIndex = 0;

    const themeBtn = document.getElementById('theme-toggle-btn');
    window.toggleTheme = (themeName) => {
        document.body.classList.remove('theme-cyberpunk', 'theme-gameboy', 'theme-dracula');
        let selected = themeName;
        if (!selected) {
            curThemeIndex = (curThemeIndex + 1) % themes.length;
            selected = themes[curThemeIndex];
        }
        if (selected !== 'pico8') {
            document.body.classList.add(`theme-${selected}`);
        }
        if (themeBtn) themeBtn.textContent = `PALETTE: ${selected.toUpperCase()}`;
        showToast(`Loaded Palette: ${selected.toUpperCase()}`);
        if (window.pixelAudio) window.pixelAudio.playClick();
        return selected;
    };

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            window.toggleTheme();
        });
    }
}

// Wardrobe / Character Customization
function setupWardrobeControls(char) {
    // Hats
    document.querySelectorAll('[data-hat]').forEach(btn => {
        btn.addEventListener('click', () => {
            char.hat = btn.dataset.hat;
            showToast(`Equipped Hat: ${btn.dataset.hat}`);
            if (window.pixelAudio) window.pixelAudio.playClick();
            char.jump();
        });
    });

    // Outfits
    document.querySelectorAll('[data-outfit]').forEach(btn => {
        btn.addEventListener('click', () => {
            char.outfit = btn.dataset.outfit;
            showToast(`Equipped Outfit: ${btn.dataset.outfit}`);
            if (window.pixelAudio) window.pixelAudio.playClick();
            char.jump();
        });
    });

    // Hair Colors
    document.querySelectorAll('[data-hair-color]').forEach(btn => {
        btn.addEventListener('click', () => {
            char.hairColor = btn.dataset.hairColor;
            showToast('Hair Color Altered');
            if (window.pixelAudio) window.pixelAudio.playClick();
        });
    });

    // Quick bar buttons under character
    document.getElementById('quick-headpat-btn')?.addEventListener('click', (e) => {
        char.triggerPet();
    });

    document.getElementById('quick-jump-btn')?.addEventListener('click', () => {
        char.jump();
    });

    document.getElementById('quick-wardrobe-btn')?.addEventListener('click', () => {
        window.winManager.open('win-wardrobe');
    });
}

// Contact Form
function setupContactForm() {
    const form = document.getElementById('pixel-contact-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name')?.value || 'Adventurer';
        const msg = document.getElementById('contact-message')?.value || '';

        if (!msg.trim()) {
            showToast('Please compose a message first!');
            return;
        }

        showToast(`Transmission Sent! Thank you, ${name}!`);
        if (window.pixelAudio) window.pixelAudio.playLevelUp();
        if (window.liveChar) window.liveChar.say(`Message received from ${name}! I'll reply soon!`);

        form.reset();
    });

    // Copy Discord / Email buttons
    document.getElementById('copy-email-btn')?.addEventListener('click', () => {
        navigator.clipboard?.writeText('sina.chaos@example.com');
        showToast('Email address copied to clipboard!');
    });
}

// Desktop Icons Setup
function setupDesktopIcons(winManager) {
    document.querySelectorAll('.desktop-icon').forEach(icon => {
        const target = icon.dataset.target;
        if (!target) return;

        // Double click or single click opens
        icon.addEventListener('click', () => {
            winManager.open(target);
        });
    });
}

// Konami Code Easter Egg
function setupKonamiCode(char) {
    const konamiSequence = [
        'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
        'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
        'b', 'a'
    ];
    let konamiIndex = 0;

    window.triggerKonamiCode = () => {
        char.hat = 'crown';
        char.clothPrimary = '#ffd700';
        char.clothSecondary = '#ff0055';
        char.setEmotion('happy', 6000);
        char.jump();
        if (window.pixelAudio) window.pixelAudio.playSecretFanfare();
        showToast('★ SECRET UNLOCKED: 30 LIVES & GOLDEN CROWN! ★', 5000);
        char.say("WHOA! You know the secret Konami Code! You're an arcade legend!");
    };

    window.addEventListener('keydown', (e) => {
        if (e.key === konamiSequence[konamiIndex]) {
            konamiIndex++;
            if (konamiIndex === konamiSequence.length) {
                window.triggerKonamiCode();
                konamiIndex = 0;
            }
        } else {
            konamiIndex = 0;
        }
    });
}
