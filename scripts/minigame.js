// Playable Retro Arcade Minigame: "Pixel Star Catcher"
// Pure canvas arcade fun with score counter, particles, and chiptune sound

class PixelMinigame {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        this.width = 240;
        this.height = 160;
        this.scale = 2;

        this.isPlaying = false;
        this.score = 0;
        this.highScore = parseInt(localStorage.getItem('pixel_highscore') || '0', 10);
        this.lives = 3;

        // Player
        this.player = {
            x: 120,
            y: 145,
            w: 16,
            h: 8,
            speed: 4,
            vx: 0
        };

        // Items falling
        this.items = [];
        this.particles = [];
        this.spawnTimer = 0;
        this.keys = {};

        this.setupEvents();
        this.resize();
    }

    setupEvents() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            if (['ArrowLeft', 'ArrowRight', 'a', 'd'].includes(e.key) && this.isPlaying) {
                e.preventDefault();
            }
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Mouse/Touch control inside canvas
        const handleMove = (clientX) => {
            if (!this.isPlaying) return;
            const rect = this.canvas.getBoundingClientRect();
            const relX = (clientX - rect.left) / (rect.width / this.width);
            this.player.x = Math.max(10, Math.min(this.width - 26, relX - 8));
        };

        this.canvas.addEventListener('mousemove', (e) => handleMove(e.clientX));
        this.canvas.addEventListener('touchmove', (e) => {
            if (e.touches && e.touches.length > 0) {
                handleMove(e.touches[0].clientX);
            }
        }, { passive: true });

        const startBtn = document.getElementById('minigame-start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.start();
                startBtn.blur();
            });
        }
    }

    resize() {
        this.canvas.width = this.width * this.scale;
        this.canvas.height = this.height * this.scale;
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(this.scale, this.scale);
        this.ctx.imageSmoothingEnabled = false;
        this.drawTitle();
    }

    start() {
        this.isPlaying = true;
        this.score = 0;
        this.lives = 3;
        this.items = [];
        this.particles = [];
        this.player.x = this.width / 2 - 8;

        if (window.pixelAudio) window.pixelAudio.playLevelUp();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    gameOver() {
        this.isPlaying = false;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('pixel_highscore', this.highScore);
        }
        if (window.pixelAudio) window.pixelAudio.playWindowClose();
        this.drawGameOver();
    }

    update() {
        if (!this.isPlaying) return;

        // Player keyboard motion
        if (this.keys['ArrowLeft'] || this.keys['a']) {
            this.player.x -= this.player.speed;
        }
        if (this.keys['ArrowRight'] || this.keys['d']) {
            this.player.x += this.player.speed;
        }
        this.player.x = Math.max(2, Math.min(this.width - 18, this.player.x));

        // Spawn items
        this.spawnTimer++;
        if (this.spawnTimer > 35) {
            this.spawnTimer = 0;
            const isBug = Math.random() < 0.35; // 35% chance hazard bug
            this.items.push({
                x: 10 + Math.random() * (this.width - 20),
                y: -10,
                speed: 1.5 + Math.random() * 1.5,
                type: isBug ? 'bug' : 'star',
                size: 6
            });
        }

        // Update items
        for (let i = this.items.length - 1; i >= 0; i--) {
            const item = this.items[i];
            item.y += item.speed;

            // Collision check with player
            if (
                item.x < this.player.x + this.player.w &&
                item.x + item.size > this.player.x &&
                item.y < this.player.y + this.player.h &&
                item.y + item.size > this.player.y
            ) {
                if (item.type === 'star') {
                    this.score += 10;
                    if (window.pixelAudio) window.pixelAudio.playChirp(700);
                    this.spawnParticles(item.x, item.y, '#ffd700');
                } else {
                    this.lives--;
                    if (window.pixelAudio) window.pixelAudio.playClick();
                    this.spawnParticles(item.x, item.y, '#ff0055');
                    if (this.lives <= 0) {
                        this.gameOver();
                        return;
                    }
                }
                this.items.splice(i, 1);
                continue;
            }

            // Off screen
            if (item.y > this.height + 10) {
                this.items.splice(i, 1);
            }
        }

        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.05;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }

    spawnParticles(x, y, color) {
        for (let i = 0; i < 6; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 3,
                vy: (Math.random() - 0.5) * 3,
                color: color,
                life: 1.0
            });
        }
    }

    render() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, this.width, this.height);

        // Retro grid line background
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1;
        for (let x = 0; x < this.width; x += 16) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, this.height);
            ctx.stroke();
        }

        // Draw Player Cart
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(Math.round(this.player.x), Math.round(this.player.y), this.player.w, this.player.h);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(Math.round(this.player.x + 4), Math.round(this.player.y - 2), 8, 3);

        // Draw Items
        this.items.forEach(item => {
            const ix = Math.round(item.x);
            const iy = Math.round(item.y);
            if (item.type === 'star') {
                ctx.fillStyle = '#fbbf24'; // Golden Star
                ctx.fillRect(ix + 1, iy, 4, 6);
                ctx.fillRect(ix, iy + 1, 6, 4);
                ctx.fillStyle = '#fff';
                ctx.fillRect(ix + 2, iy + 2, 2, 2);
            } else {
                ctx.fillStyle = '#ef4444'; // Red Bug Glitch
                ctx.fillRect(ix, iy, 6, 6);
                ctx.fillStyle = '#000';
                ctx.fillRect(ix + 1, iy + 1, 1, 1);
                ctx.fillRect(ix + 4, iy + 1, 1, 1);
            }
        });

        // Draw Particles
        this.particles.forEach(p => {
            ctx.fillStyle = p.color;
            ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
        });

        // UI overlay
        ctx.fillStyle = '#ffffff';
        ctx.font = '8px monospace';
        ctx.fillText(`SCORE: ${this.score}`, 8, 12);
        ctx.fillText(`BEST: ${this.highScore}`, 80, 12);

        // Lives as hearts
        for (let i = 0; i < 3; i++) {
            ctx.fillStyle = i < this.lives ? '#f43f5e' : '#475569';
            ctx.fillText('♥', this.width - 32 + i * 10, 12);
        }
    }

    drawTitle() {
        const ctx = this.ctx;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, this.width, this.height);

        ctx.fillStyle = '#38bdf8';
        ctx.font = '10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('★ PIXEL STAR CATCHER ★', this.width / 2, 50);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '7px monospace';
        ctx.fillText('Catch Stars (★) - Dodge Glitches (■)', this.width / 2, 75);
        ctx.fillText('Use A / D or Arrow Keys or Mouse', this.width / 2, 95);

        ctx.fillStyle = '#fbbf24';
        ctx.fillText('CLICK "START GAME" TO PLAY', this.width / 2, 125);
        ctx.textAlign = 'left';
    }

    drawGameOver() {
        const ctx = this.ctx;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.fillRect(0, 0, this.width, this.height);

        ctx.fillStyle = '#ef4444';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', this.width / 2, 60);

        ctx.fillStyle = '#ffffff';
        ctx.font = '8px monospace';
        ctx.fillText(`FINAL SCORE: ${this.score}`, this.width / 2, 85);
        ctx.fillText(`HIGH SCORE: ${this.highScore}`, this.width / 2, 100);

        ctx.fillStyle = '#38bdf8';
        ctx.fillText('CLICK "START GAME" TO RETRY', this.width / 2, 130);
        ctx.textAlign = 'left';
    }

    loop() {
        if (!this.isPlaying) return;
        this.update();
        this.render();
        requestAnimationFrame(this.loop);
    }
}

window.PixelMinigame = PixelMinigame;
