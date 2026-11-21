// High-Fidelity Pixel Art Interactive Character Canvas
// Tracks user cursor in real time with 8-way gaze, pupil tracking, breathing, emotions, & petting

class PixelCharacter {
    constructor(canvasId, options = {}) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        // Base virtual resolution (64x64 grid rendered scaled up)
        this.gridSize = 64;
        this.pixelScale = 4; // Display scale

        // Position & Tracking
        this.mouseX = window.innerWidth / 2;
        this.mouseY = window.innerHeight / 2;
        this.lastMouseX = this.mouseX;
        this.lastMouseY = this.mouseY;
        this.mouseSpeed = 0;
        this.lastMouseMoveTime = Date.now();
        this.isSleeping = false;

        // Character State
        this.gazeDirection = 'DOWN'; // UP, DOWN, LEFT, RIGHT, UP_LEFT, UP_RIGHT, DOWN_LEFT, DOWN_RIGHT
        this.pupilX = 0; // -1, 0, 1
        this.pupilY = 0; // -1, 0, 1
        this.headBob = 0; // breathing offset
        this.breathTimer = 0;
        this.blinkTimer = 0;
        this.isBlinking = false;
        this.jumpOffset = 0;
        this.jumpVelocity = 0;

        // Emotions & Reactions
        this.emotion = 'idle'; // idle, happy, surprised, dizzy, sleeping
        this.petCount = 0;
        this.isHovered = false;
        this.hearts = []; // Particle floating hearts
        this.floatingZzz = []; // Sleeping particles
        this.exclamation = false;
        this.exclamationTimer = 0;

        // Customization
        this.outfit = 'biologist'; // default: biologist suit!
        this.hat = 'none'; // none, goggles, wizard, cap, cat_ears, crown, headphones
        this.hairStyle = 'fluffy'; // fluffy, spiky, long, bob
        this.hairColor = '#3e2723'; // rich espresso brown
        this.skinColor = '#ffdfb9'; // warm peach
        this.eyeColor = '#6b8e23'; // authentic olive green
        this.eyePupilColor = '#283618'; // deep olive dark pupil core
        this.eyeHighlightColor = '#a8cf38'; // vibrant olive highlight
        this.clothPrimary = '#edf2f7'; // sterile biologist white/light grey
        this.clothSecondary = '#10b981'; // bio-green accent

        // Dialogue System
        this.dialogueQueue = [];
        this.currentDialogue = '';
        this.dialogueCharIndex = 0;
        this.dialogueTimer = 0;
        this.dialogueVisible = false;
        this.dialogueHideTimeout = null;

        this.quotes = [
            "Greetings! I'm Sina Chaos's live avatar! Welcome to my portfolio!",
            "First of all, I'm a biologist with a Bachelor's degree in Biotechnology!",
            "Currently vibe coding, crafting games, and building automations!",
            "Certified by DataCamp in Data Analysis & Git, plus Network+!",
            "PC hardware or software glitch? I diagnose and resolve issues fast.",
            "Task-oriented prompt engineering is my superpower. Precision prompts only!",
            "Look at my olive green eyes — they track your cursor wherever you move!",
            "*purr*... Thanks for the headpats! Biologists love them too!"
        ];

        this.setupEventListeners();
        this.resize();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);

        // Initial welcome speech after a brief delay
        setTimeout(() => {
            this.say("Hey! I'm Sina's avatar. Move your cursor to see my eyes track you!");
        }, 1200);
    }

    setupEventListeners() {
        window.addEventListener('resize', () => this.resize());

        window.addEventListener('mousemove', (e) => {
            const now = Date.now();
            const dt = Math.max(1, now - this.lastMouseMoveTime);
            const dist = Math.hypot(e.clientX - this.lastMouseX, e.clientY - this.lastMouseY);
            this.mouseSpeed = dist / dt;

            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
            this.lastMouseX = e.clientX;
            this.lastMouseY = e.clientY;
            this.lastMouseMoveTime = now;

            if (this.isSleeping) {
                this.isSleeping = false;
                this.emotion = 'idle';
                this.say("Wha-! I'm awake!");
            }
        });

        // Touch tracking for mobile/tablets
        const trackTouch = (e) => {
            if (e.touches && e.touches.length > 0) {
                this.mouseX = e.touches[0].clientX;
                this.mouseY = e.touches[0].clientY;
                this.lastMouseMoveTime = Date.now();
                if (this.isSleeping) {
                    this.isSleeping = false;
                    this.emotion = 'idle';
                }
            }
        };
        window.addEventListener('touchstart', trackTouch, { passive: true });
        window.addEventListener('touchmove', trackTouch, { passive: true });

        // Character element container interactions
        const wrapper = this.canvas.parentElement;
        if (wrapper) {
            wrapper.addEventListener('mouseenter', () => {
                this.isHovered = true;
                if (this.emotion === 'idle') {
                    this.setEmotion('surprised', 1200);
                    this.exclamation = true;
                    this.exclamationTimer = 40;
                }
            });

            wrapper.addEventListener('mouseleave', () => {
                this.isHovered = false;
                if (this.emotion === 'surprised') {
                    this.emotion = 'idle';
                }
            });

            // Touch interaction on character for phones
            wrapper.addEventListener('touchstart', (e) => {
                if (e.touches && e.touches.length > 0) {
                    this.jump();
                    this.triggerPet(e.touches[0].clientX, e.touches[0].clientY);
                    const randomQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
                    this.say(randomQuote);
                }
            }, { passive: true });

            // Petting / scratching by moving over character
            wrapper.addEventListener('mousemove', (e) => {
                this.petCount++;
                if (this.petCount % 12 === 0) {
                    this.triggerPet(e.clientX, e.clientY);
                }
            });

            // Click to jump and speak
            wrapper.addEventListener('click', (e) => {
                this.jump();
                this.triggerPet(e.clientX, e.clientY);
                const randomQuote = this.quotes[Math.floor(Math.random() * this.quotes.length)];
                this.say(randomQuote);
            });
        }
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        const displayWidth = rect.width || 256;
        const displayHeight = rect.height || 256;

        this.canvas.width = this.gridSize * this.pixelScale * dpr;
        this.canvas.height = this.gridSize * this.pixelScale * dpr;
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(this.pixelScale * dpr, this.pixelScale * dpr);
        this.ctx.imageSmoothingEnabled = false;
    }

    setEmotion(emotion, duration = 2000) {
        this.emotion = emotion;
        if (duration > 0) {
            clearTimeout(this.emotionTimeout);
            this.emotionTimeout = setTimeout(() => {
                if (this.emotion === emotion) {
                    this.emotion = 'idle';
                }
            }, duration);
        }
    }

    jump() {
        if (this.jumpOffset === 0) {
            this.jumpVelocity = -4.5;
            if (window.pixelAudio) window.pixelAudio.playClick();
        }
    }

    triggerPet(clientX, clientY) {
        this.setEmotion('happy', 2500);
        if (window.pixelAudio) window.pixelAudio.playHeart();
        
        // Spawn floating heart particle
        const rect = this.canvas.getBoundingClientRect();
        const x = clientX ? (clientX - rect.left) / (rect.width / this.gridSize) : 32;
        const y = clientY ? (clientY - rect.top) / (rect.height / this.gridSize) : 20;

        this.hearts.push({
            x: Math.min(Math.max(12, x), 52) + (Math.random() - 0.5) * 8,
            y: Math.min(Math.max(8, y), 36),
            vx: (Math.random() - 0.5) * 0.4,
            vy: -0.6 - Math.random() * 0.4,
            life: 1.0,
            scale: 0.8 + Math.random() * 0.5
        });
    }

    say(text) {
        this.currentDialogue = text;
        this.dialogueCharIndex = 0;
        this.dialogueVisible = true;
        this.dialogueTimer = 0;

        const bubbleEl = document.getElementById('char-speech-bubble');
        const textEl = document.getElementById('char-speech-text');
        if (bubbleEl && textEl) {
            bubbleEl.classList.remove('hidden');
            bubbleEl.classList.add('visible');
            textEl.textContent = '';
        }

        clearTimeout(this.dialogueHideTimeout);
        this.dialogueHideTimeout = setTimeout(() => {
            this.hideSpeech();
        }, 5500 + text.length * 50);
    }

    hideSpeech() {
        this.dialogueVisible = false;
        const bubbleEl = document.getElementById('char-speech-bubble');
        if (bubbleEl) {
            bubbleEl.classList.remove('visible');
            bubbleEl.classList.add('hidden');
        }
    }

    update() {
        // Sleep check (idle > 18 seconds)
        const now = Date.now();
        if (now - this.lastMouseMoveTime > 18000 && !this.isSleeping && this.emotion === 'idle') {
            this.isSleeping = true;
            this.emotion = 'sleeping';
        }

        // Jump physics
        if (this.jumpOffset !== 0 || this.jumpVelocity !== 0) {
            this.jumpOffset += this.jumpVelocity;
            this.jumpVelocity += 0.35; // gravity
            if (this.jumpOffset >= 0) {
                this.jumpOffset = 0;
                this.jumpVelocity = 0;
            }
        }

        // Breathing cycle
        this.breathTimer += 0.05;
        this.headBob = Math.round(Math.sin(this.breathTimer) * 0.8);

        // Blinking
        this.blinkTimer++;
        if (this.blinkTimer > 180 + Math.random() * 100) {
            this.isBlinking = true;
            if (this.blinkTimer > 195) {
                this.isBlinking = false;
                this.blinkTimer = 0;
            }
        }

        // Exclamation timer
        if (this.exclamation) {
            this.exclamationTimer--;
            if (this.exclamationTimer <= 0) {
                this.exclamation = false;
            }
        }

        // Calculate gaze angle and pupil offset
        const rect = this.canvas.getBoundingClientRect();
        const charCenterX = rect.left + rect.width / 2;
        const charCenterY = rect.top + rect.height * 0.38;

        const dx = this.mouseX - charCenterX;
        const dy = this.mouseY - charCenterY;
        const dist = Math.hypot(dx, dy);

        // Generous vertical cones so looking straight UP or DOWN triggers easily
        if (dy < -15 && Math.abs(dx) <= Math.abs(dy) * 0.75) {
            // Straight UP directly above head
            this.gazeDirection = 'UP';
            this.pupilX = 0;
            this.pupilY = -1;
        } else if (dy > 15 && Math.abs(dx) <= dy * 0.75) {
            // Straight DOWN
            this.gazeDirection = 'DOWN';
            this.pupilX = 0;
            this.pupilY = 1;
        } else if (dx > 20 && Math.abs(dy) <= dx * 0.45) {
            // Straight RIGHT
            this.gazeDirection = 'RIGHT';
            this.pupilX = 1;
            this.pupilY = 0;
        } else if (dx < -20 && Math.abs(dy) <= Math.abs(dx) * 0.45) {
            // Straight LEFT
            this.gazeDirection = 'LEFT';
            this.pupilX = -1;
            this.pupilY = 0;
        } else if (dx > 0 && dy < 0) {
            // UP_RIGHT
            this.gazeDirection = 'UP_RIGHT';
            this.pupilX = 1;
            this.pupilY = -1;
        } else if (dx < 0 && dy < 0) {
            // UP_LEFT
            this.gazeDirection = 'UP_LEFT';
            this.pupilX = -1;
            this.pupilY = -1;
        } else if (dx > 0 && dy > 0) {
            // DOWN_RIGHT
            this.gazeDirection = 'DOWN_RIGHT';
            this.pupilX = 1;
            this.pupilY = 1;
        } else {
            // DOWN_LEFT
            this.gazeDirection = 'DOWN_LEFT';
            this.pupilX = -1;
            this.pupilY = 1;
        }

        // Particle updates (hearts)
        for (let i = this.hearts.length - 1; i >= 0; i--) {
            const h = this.hearts[i];
            h.x += h.vx;
            h.y += h.vy;
            h.life -= 0.02;
            if (h.life <= 0) {
                this.hearts.splice(i, 1);
            }
        }

        // Sleeping Zzz particles
        if (this.isSleeping && Math.random() < 0.04) {
            this.floatingZzz.push({
                x: 42 + Math.random() * 4,
                y: 20,
                vx: 0.15 + Math.random() * 0.1,
                vy: -0.3,
                life: 1.0,
                char: Math.random() < 0.5 ? 'z' : 'Z'
            });
        }
        for (let i = this.floatingZzz.length - 1; i >= 0; i--) {
            const z = this.floatingZzz[i];
            z.x += z.vx;
            z.y += z.vy;
            z.life -= 0.015;
            if (z.life <= 0) {
                this.floatingZzz.splice(i, 1);
            }
        }

        // Speech typewriter effect
        if (this.dialogueVisible && this.dialogueCharIndex < this.currentDialogue.length) {
            this.dialogueTimer++;
            if (this.dialogueTimer % 2 === 0) {
                this.dialogueCharIndex++;
                const textEl = document.getElementById('char-speech-text');
                if (textEl) {
                    textEl.textContent = this.currentDialogue.slice(0, this.dialogueCharIndex);
                }
                if (this.dialogueCharIndex % 3 === 0 && window.pixelAudio) {
                    window.pixelAudio.playChirp(380);
                }
            }
        }
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.gridSize, this.gridSize);

        // Pedestal / Floating Platform Shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
        ctx.beginPath();
        ctx.ellipse(32, 58, 16, 4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Cozy floating island/rug base
        this.drawPixelTile(18, 55, 28, 4, '#2b3144');
        this.drawPixelTile(20, 56, 24, 2, '#3f4765');

        // Character Root (with breathing & jump offsets)
        const baseY = 32 + this.jumpOffset;
        const headY = baseY + this.headBob;
        const headX = 32;

        // --- 1. BODY & CLOTHING ---
        this.drawBody(headX, baseY);

        // --- 2. HEAD BASE & SKIN ---
        this.drawHead(headX, headY);

        // --- 3. EYES & GAZE ---
        this.drawEyes(headX, headY);

        // --- 4. HAIR & ACCESSORIES ---
        this.drawHairAndHat(headX, headY);

        // --- 5. EMOTION OVERLAYS ---
        this.drawEmotions(headX, headY);

        // --- 6. PARTICLES (Hearts, Zzz) ---
        this.drawParticles();
    }

    drawPixel(x, y, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
    }

    drawPixelTile(x, y, w, h, color) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    drawBody(cx, cy) {
        // Biologist Suit (Default Outfit)
        if (this.outfit === 'biologist') {
            const coatMain = '#f8fafc';    // Crisp lab coat white
            const coatShadow = '#cbd5e1';  // Coat shadow folds
            const coatDark = '#94a3b8';    // Outer seam
            const bioShirt = '#15803d';    // Deep bio-green collar shirt
            const bioFlask = '#06b6d4';    // Specimen reagent vial
            const beltBrown = '#5c4033';   // Field specimen utility belt
            const gloveColor = '#0ea5e9';  // Nitrile/latex protective field gloves

            // Lab Coat Torso
            this.drawPixelTile(cx - 7, cy + 8, 14, 11, coatMain);
            this.drawPixelTile(cx - 7, cy + 8, 1, 11, coatDark);
            this.drawPixelTile(cx + 6, cy + 8, 1, 11, coatDark);
            this.drawPixelTile(cx - 6, cy + 18, 12, 1, coatShadow);

            // V-neck open lapels showing biologist shirt
            this.drawPixelTile(cx - 2, cy + 8, 4, 3, bioShirt);
            this.drawPixel(cx - 3, cy + 8, coatShadow);
            this.drawPixel(cx - 2, cy + 10, coatShadow);
            this.drawPixel(cx + 2, cy + 10, coatShadow);
            this.drawPixel(cx + 3, cy + 8, coatShadow);

            // Left chest: Bio ID researcher badge with green leaf
            this.drawPixelTile(cx - 5, cy + 11, 2, 2, '#22c55e');
            this.drawPixel(cx - 5, cy + 10, '#ffffff'); // metallic clip

            // Right chest: Specimen glass vial clipped on pocket
            this.drawPixel(cx + 3, cy + 11, '#64748b'); // vial cap
            this.drawPixel(cx + 3, cy + 12, bioFlask);  // glowing sample
            this.drawPixel(cx + 3, cy + 13, bioFlask);

            // Specimen Field Belt
            this.drawPixelTile(cx - 6, cy + 15, 12, 2, beltBrown);
            this.drawPixelTile(cx - 1, cy + 15, 2, 2, '#eab308'); // gold buckle
            this.drawPixelTile(cx + 3, cy + 15, 2, 2, '#475569'); // pouch pouch

            // Coat Sleeves
            this.drawPixelTile(cx - 10, cy + 8, 3, 7, coatMain);
            this.drawPixelTile(cx - 10, cy + 8, 1, 7, coatShadow);
            this.drawPixelTile(cx + 7, cy + 8, 3, 7, coatMain);
            this.drawPixelTile(cx + 9, cy + 8, 1, 7, coatShadow);

            // Nitrile / Latex Bio Gloves
            this.drawPixelTile(cx - 10, cy + 15, 3, 4, gloveColor);
            this.drawPixelTile(cx + 7, cy + 15, 3, 4, gloveColor);

            // Field Bio Cargo Pants
            this.drawPixelTile(cx - 5, cy + 19, 4, 5, '#2f3e2e');
            this.drawPixelTile(cx + 1, cy + 19, 4, 5, '#2f3e2e');
            this.drawPixelTile(cx - 5, cy + 20, 1, 3, '#1c281c');
            this.drawPixelTile(cx + 4, cy + 20, 1, 3, '#1c281c');

            // Heavy Field/Lab Rubber Boots
            this.drawPixelTile(cx - 6, cy + 23, 5, 2, '#1e293b');
            this.drawPixelTile(cx + 1, cy + 23, 5, 2, '#1e293b');
            this.drawPixelTile(cx - 6, cy + 24, 5, 1, '#0f172a');
            this.drawPixelTile(cx + 1, cy + 24, 5, 1, '#0f172a');
            return;
        }

        // Torso / Shirt / Hoodie (Alternative styles)
        const shirtColor = this.clothPrimary;
        const darkColor = '#1d2a5a';
        const accent = this.clothSecondary;

        // Torso block (width 14, height 12)
        this.drawPixelTile(cx - 7, cy + 8, 14, 11, shirtColor);
        // Shadow on sides
        this.drawPixelTile(cx - 7, cy + 8, 1, 11, darkColor);
        this.drawPixelTile(cx + 6, cy + 8, 1, 11, darkColor);
        this.drawPixelTile(cx - 6, cy + 18, 12, 1, darkColor);

        // Hoodie collar / zipper / emblem
        if (this.outfit === 'hoodie') {
            // Zipper string
            this.drawPixel(cx - 2, cy + 11, accent);
            this.drawPixel(cx - 2, cy + 12, accent);
            this.drawPixel(cx + 2, cy + 11, accent);
            this.drawPixel(cx + 2, cy + 12, accent);
            // Pocket line
            this.drawPixelTile(cx - 4, cy + 14, 8, 3, darkColor);
            this.drawPixelTile(cx - 3, cy + 15, 6, 2, shirtColor);
        } else if (this.outfit === 'mage') {
            // Magical gem amulet
            this.drawPixel(cx, cy + 11, '#ff3b56');
            this.drawPixelTile(cx - 1, cy + 12, 3, 1, '#ffe066');
            this.drawPixel(cx, cy + 13, '#ffe066');
        } else if (this.outfit === 'cyber') {
            // Neon circuit stripes
            this.drawPixelTile(cx - 4, cy + 11, 8, 1, '#00f0ff');
            this.drawPixel(cx - 2, cy + 13, '#00f0ff');
            this.drawPixel(cx + 2, cy + 13, '#00f0ff');
        }

        // Arms (left and right)
        this.drawPixelTile(cx - 10, cy + 8, 3, 9, shirtColor);
        this.drawPixelTile(cx + 7, cy + 8, 3, 9, shirtColor);
        // Hands (skin color)
        this.drawPixelTile(cx - 10, cy + 17, 3, 2, this.skinColor);
        this.drawPixelTile(cx + 7, cy + 17, 3, 2, this.skinColor);

        // Legs / Pants
        this.drawPixelTile(cx - 5, cy + 19, 4, 5, '#1e2433');
        this.drawPixelTile(cx + 1, cy + 19, 4, 5, '#1e2433');
        // Shoes (pixel sneakers with white sole)
        this.drawPixelTile(cx - 6, cy + 23, 5, 2, '#e0e0e0');
        this.drawPixelTile(cx + 1, cy + 23, 5, 2, '#e0e0e0');
        this.drawPixelTile(cx - 6, cy + 24, 5, 1, '#ff3366'); // colored stripe
        this.drawPixelTile(cx + 1, cy + 24, 5, 1, '#ff3366');
    }

    drawHead(cx, cy) {
        // Head shifts subtly depending on look direction
        let hdx = 0;
        let hdy = 0;
        if (this.gazeDirection.includes('LEFT')) hdx = -1;
        if (this.gazeDirection.includes('RIGHT')) hdx = 1;
        if (this.gazeDirection === 'UP') hdy = -2; // Expressive upward head tilt
        else if (this.gazeDirection.includes('UP')) hdy = -1;
        if (this.gazeDirection.includes('DOWN')) hdy = 1;

        const hx = cx + hdx;
        const hy = cy + hdy;

        // Head Base Skin (Width 16, Height 14)
        this.drawPixelTile(hx - 8, hy - 7, 16, 14, this.skinColor);
        // Soft shading under chin
        this.drawPixelTile(hx - 6, hy + 6, 12, 1, '#e6be95');

        // Ears
        this.drawPixelTile(hx - 9, hy - 1, 1, 3, this.skinColor);
        this.drawPixelTile(hx + 8, hy - 1, 1, 3, this.skinColor);

        // Blushing cheeks
        if (this.emotion === 'happy' || this.isHovered) {
            this.drawPixelTile(hx - 6, hy + 2, 2, 1, '#ff7799');
            this.drawPixelTile(hx + 4, hy + 2, 2, 1, '#ff7799');
        } else {
            this.drawPixelTile(hx - 6, hy + 2, 2, 1, '#f5b09e');
            this.drawPixelTile(hx + 4, hy + 2, 2, 1, '#f5b09e');
        }

        // Mouth
        if (this.dialogueVisible && (this.dialogueTimer % 4 < 2)) {
            // Open talking mouth
            this.drawPixelTile(hx - 1, hy + 3, 3, 2, '#a12b3e');
        } else if (this.emotion === 'happy') {
            // Cute smile `v`
            this.drawPixel(hx - 1, hy + 3, '#73312e');
            this.drawPixel(hx, hy + 4, '#73312e');
            this.drawPixel(hx + 1, hy + 3, '#73312e');
        } else if (this.emotion === 'surprised') {
            // Small open mouth `o`
            this.drawPixelTile(hx - 1, hy + 3, 2, 2, '#66222b');
        } else {
            // Neutral calm smile
            this.drawPixelTile(hx - 1, hy + 4, 3, 1, '#944b43');
        }
    }

    drawEyes(cx, cy) {
        let hdx = 0;
        let hdy = 0;
        if (this.gazeDirection.includes('LEFT')) hdx = -1;
        if (this.gazeDirection.includes('RIGHT')) hdx = 1;
        if (this.gazeDirection.includes('UP')) hdy = -1;
        if (this.gazeDirection.includes('DOWN')) hdy = 1;

        const hx = cx + hdx;
        const hy = cy + hdy;

        // Eye positions (Left eye center: hx - 4, Right eye center: hx + 3)
        const leftEyeX = hx - 5;
        const rightEyeX = hx + 2;
        const eyeY = hy - 1;

        // 1. Sleeping Mode `_ _`
        if (this.emotion === 'sleeping' || this.isBlinking) {
            this.drawPixelTile(leftEyeX, eyeY + 1, 3, 1, '#3a1f18');
            this.drawPixelTile(rightEyeX, eyeY + 1, 3, 1, '#3a1f18');
            return;
        }

        // 2. Happy squinted curves `^ ^`
        if (this.emotion === 'happy') {
            this.drawPixel(leftEyeX, eyeY + 1, '#3a1f18');
            this.drawPixel(leftEyeX + 1, eyeY, '#3a1f18');
            this.drawPixel(leftEyeX + 2, eyeY + 1, '#3a1f18');

            this.drawPixel(rightEyeX, eyeY + 1, '#3a1f18');
            this.drawPixel(rightEyeX + 1, eyeY, '#3a1f18');
            this.drawPixel(rightEyeX + 2, eyeY + 1, '#3a1f18');
            return;
        }

        // 3. Surprised wide eyes `O O`
        if (this.emotion === 'surprised') {
            this.drawPixelTile(leftEyeX - 1, eyeY - 2, 4, 4, '#ffffff');
            this.drawPixelTile(rightEyeX, eyeY - 2, 4, 4, '#ffffff');
            // Centered small pupils with olive iris
            this.drawPixelTile(leftEyeX, eyeY - 1, 2, 2, this.eyeColor);
            this.drawPixelTile(rightEyeX + 1, eyeY - 1, 2, 2, this.eyeColor);
            // Olive pupil core
            this.drawPixel(leftEyeX, eyeY - 1, this.eyePupilColor);
            this.drawPixel(rightEyeX + 1, eyeY - 1, this.eyePupilColor);
            // Light catch glint
            this.drawPixel(leftEyeX, eyeY - 1, '#ffffff');
            this.drawPixel(rightEyeX + 1, eyeY - 1, '#ffffff');
            return;
        }

        // 4. Straight UP Look (Dedicated, expressive upward gaze directly at cursor above head)
        if (this.gazeDirection === 'UP') {
            // Sclera (White eye background: 3x3 pixels)
            this.drawPixelTile(leftEyeX, eyeY - 1, 3, 3, '#ffffff');
            this.drawPixelTile(rightEyeX, eyeY - 1, 3, 3, '#ffffff');

            // Left Eye: Olive Iris on top 2 rows, centered dark pupil core, glint
            this.drawPixelTile(leftEyeX, eyeY - 1, 3, 2, this.eyeColor);
            this.drawPixel(leftEyeX + 1, eyeY - 1, this.eyePupilColor);
            this.drawPixel(leftEyeX + 1, eyeY, this.eyePupilColor);
            this.drawPixel(leftEyeX + 2, eyeY, '#ffffff'); // Glint on lower-right so core stays dark

            // Right Eye: Olive Iris on top 2 rows, centered dark pupil core, glint
            this.drawPixelTile(rightEyeX, eyeY - 1, 3, 2, this.eyeColor);
            this.drawPixel(rightEyeX + 1, eyeY - 1, this.eyePupilColor);
            this.drawPixel(rightEyeX + 1, eyeY, this.eyePupilColor);
            this.drawPixel(rightEyeX + 2, eyeY, '#ffffff');

            // Raised expressive eyebrows when looking straight up!
            this.drawPixelTile(leftEyeX, eyeY - 4, 3, 1, this.hairColor);
            this.drawPixelTile(rightEyeX, eyeY - 4, 3, 1, this.hairColor);
            return;
        }

        // 5. Normal Direct Cursor Tracking (Crisp & Olive Green)
        // Sclera (White eye background: 3x3 pixels)
        this.drawPixelTile(leftEyeX, eyeY - 1, 3, 3, '#ffffff');
        this.drawPixelTile(rightEyeX, eyeY - 1, 3, 3, '#ffffff');

        // Dynamic pupil position inside the 3x3 white area
        // Clamped offsets based on this.pupilX and this.pupilY
        const px = Math.max(-1, Math.min(1, this.pupilX));
        const py = Math.max(-1, Math.min(1, this.pupilY));

        const pLeftX = leftEyeX + 1 + (px > 0 ? 1 : (px < 0 ? -1 : 0));
        const pLeftY = eyeY + (py > 0 ? 1 : (py < 0 ? -1 : 0));

        const pRightX = rightEyeX + 1 + (px > 0 ? 1 : (px < 0 ? -1 : 0));
        const pRightY = eyeY + (py > 0 ? 1 : (py < 0 ? -1 : 0));

        // Draw Olive Green Iris (2x2)
        this.drawPixelTile(Math.max(leftEyeX, Math.min(leftEyeX + 1, pLeftX)), Math.max(eyeY - 1, Math.min(eyeY + 1, pLeftY)), 2, 2, this.eyeColor);
        this.drawPixelTile(Math.max(rightEyeX, Math.min(rightEyeX + 1, pRightX)), Math.max(eyeY - 1, Math.min(eyeY + 1, pRightY)), 2, 2, this.eyeColor);

        // Pupil deep olive dark core
        this.drawPixel(pLeftX, pLeftY, this.eyePupilColor);
        this.drawPixel(pRightX, pRightY, this.eyePupilColor);

        // Glint highlight (crisp pixel gleam placed so it never overwrites pupil core)
        const glintX = px > 0 ? leftEyeX : leftEyeX + 2;
        const glintY = py > 0 ? eyeY - 1 : eyeY + 1;
        this.drawPixel(glintX, glintY, '#ffffff');
        this.drawPixel(px > 0 ? rightEyeX : rightEyeX + 2, glintY, '#ffffff');

        // Eyebrows
        this.drawPixelTile(leftEyeX, eyeY - 3, 3, 1, this.hairColor);
        this.drawPixelTile(rightEyeX, eyeY - 3, 3, 1, this.hairColor);
    }

    drawHairAndHat(cx, cy) {
        let hdx = 0;
        let hdy = 0;
        if (this.gazeDirection.includes('LEFT')) hdx = -1;
        if (this.gazeDirection.includes('RIGHT')) hdx = 1;
        if (this.gazeDirection.includes('UP')) hdy = -1;
        if (this.gazeDirection.includes('DOWN')) hdy = 1;

        const hx = cx + hdx;
        const hy = cy + hdy;

        const hair = this.hairColor;
        const hairLight = '#6b4030';
        const hairDark = '#301812';

        // --- HAIR BASE (Bangs and Back Hair) ---
        // Back hair behind head
        this.drawPixelTile(hx - 9, hy - 8, 18, 5, hairDark);
        this.drawPixelTile(hx - 10, hy - 4, 2, 8, hair);
        this.drawPixelTile(hx + 8, hy - 4, 2, 8, hair);

        // Forehead bangs (fluffy anime layers)
        this.drawPixelTile(hx - 8, hy - 7, 16, 4, hair);
        this.drawPixelTile(hx - 6, hy - 8, 12, 1, hairLight); // highlight shine line

        // Bang strands hanging down (trimmed clean above eye sockets)
        this.drawPixelTile(hx - 7, hy - 3, 2, 2, hair);
        this.drawPixelTile(hx - 3, hy - 3, 3, 2, hair);
        this.drawPixelTile(hx + 0, hy - 3, 2, 2, hair);
        this.drawPixelTile(hx + 5, hy - 3, 2, 2, hair);

        // --- HATS & ACCESSORIES ---
        if (this.hat === 'cat_ears') {
            // Left Ear
            this.drawPixelTile(hx - 7, hy - 11, 3, 4, '#382218');
            this.drawPixel(hx - 6, hy - 12, '#382218');
            this.drawPixel(hx - 6, hy - 10, '#ff99aa'); // Pink inside
            // Right Ear
            this.drawPixelTile(hx + 4, hy - 11, 3, 4, '#382218');
            this.drawPixel(hx + 5, hy - 12, '#382218');
            this.drawPixel(hx + 5, hy - 10, '#ff99aa'); // Pink inside
        } else if (this.hat === 'wizard') {
            // Big pointy purple wizard hat
            const purple = '#5c2d91';
            const purpleDark = '#3d1c63';
            const starGold = '#ffd700';

            // Brim
            this.drawPixelTile(hx - 11, hy - 8, 22, 2, purpleDark);
            // Hat cone
            this.drawPixelTile(hx - 7, hy - 12, 14, 4, purple);
            this.drawPixelTile(hx - 5, hy - 16, 10, 4, purple);
            this.drawPixelTile(hx - 3, hy - 20, 6, 4, purple);
            this.drawPixelTile(hx - 1, hy - 23, 3, 3, purple);
            // Bent tip
            this.drawPixel(hx + 2, hy - 24, purple);
            this.drawPixel(hx + 3, hy - 23, purple);
            // Gold star on hat
            this.drawPixel(hx - 1, hy - 13, starGold);
            this.drawPixel(hx, hy - 14, starGold);
            this.drawPixel(hx, hy - 12, starGold);
            this.drawPixel(hx + 1, hy - 13, starGold);
        } else if (this.hat === 'headphones') {
            // Retro chunky gamer headphones
            const bandColor = '#ff2a5f';
            // Headband arch
            this.drawPixelTile(hx - 8, hy - 9, 16, 2, bandColor);
            // Left earphone cup
            this.drawPixelTile(hx - 10, hy - 3, 3, 6, '#222');
            this.drawPixelTile(hx - 9, hy - 2, 2, 4, bandColor);
            // Right earphone cup
            this.drawPixelTile(hx + 7, hy - 3, 3, 6, '#222');
            this.drawPixelTile(hx + 7, hy - 2, 2, 4, bandColor);
        } else if (this.hat === 'crown') {
            // Golden RPG royalty crown
            const gold = '#ffcc00';
            const redGem = '#ff1744';
            this.drawPixelTile(hx - 6, hy - 10, 12, 2, gold);
            // Spikes
            this.drawPixelTile(hx - 6, hy - 13, 2, 3, gold);
            this.drawPixelTile(hx - 1, hy - 14, 2, 4, gold);
            this.drawPixelTile(hx + 4, hy - 13, 2, 3, gold);
            // Center Ruby
            this.drawPixel(hx - 1, hy - 10, redGem);
            this.drawPixel(hx, hy - 10, redGem);
        } else if (this.hat === 'cap') {
            // Retro baseball cap turned backwards/sideways
            this.drawPixelTile(hx - 8, hy - 9, 16, 3, '#00c3ff');
            this.drawPixelTile(hx + 6, hy - 7, 5, 2, '#008bb8'); // bill
        } else if (this.hat === 'goggles') {
            // Biologist Field Goggles on forehead
            const strap = '#334155';
            const rim = '#b45309';
            const lens = '#38bdf8';
            this.drawPixelTile(hx - 8, hy - 8, 16, 2, strap);
            // Left Lens
            this.drawPixelTile(hx - 5, hy - 10, 4, 4, rim);
            this.drawPixelTile(hx - 4, hy - 9, 2, 2, lens);
            this.drawPixel(hx - 4, hy - 9, '#ffffff'); // glare
            // Bridge
            this.drawPixelTile(hx - 1, hy - 8, 2, 1, rim);
            // Right Lens
            this.drawPixelTile(hx + 1, hy - 10, 4, 4, rim);
            this.drawPixelTile(hx + 2, hy - 9, 2, 2, lens);
            this.drawPixel(hx + 2, hy - 9, '#ffffff'); // glare
        }
    }

    drawEmotions(cx, cy) {
        // Exclamation mark over head
        if (this.exclamation) {
            this.drawPixelTile(cx - 1, cy - 20, 2, 5, '#ffea00');
            this.drawPixelTile(cx - 1, cy - 13, 2, 2, '#ffea00');
        }
    }

    drawParticles() {
        const ctx = this.ctx;

        // Floating Hearts
        this.hearts.forEach(h => {
            ctx.fillStyle = `rgba(255, 60, 110, ${h.life})`;
            const hx = Math.round(h.x);
            const hy = Math.round(h.y);

            // Mini 5x4 pixel heart
            ctx.fillRect(hx - 2, hy - 2, 2, 2);
            ctx.fillRect(hx + 1, hy - 2, 2, 2);
            ctx.fillRect(hx - 2, hy, 5, 2);
            ctx.fillRect(hx - 1, hy + 2, 3, 1);
            ctx.fillRect(hx, hy + 3, 1, 1);
        });

        // Floating Zzz
        this.floatingZzz.forEach(z => {
            ctx.fillStyle = `rgba(180, 210, 255, ${z.life})`;
            ctx.font = '6px monospace';
            ctx.fillText(z.char, Math.round(z.x), Math.round(z.y));
        });
    }

    loop() {
        this.update();
        this.render();
        requestAnimationFrame(this.loop);
    }
}

window.PixelCharacter = PixelCharacter;
