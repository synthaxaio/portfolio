// Cute Interactive Pixel Pet Companion (Bouncy Slime / Kitty)
// Bounces, squishes, and looks at cursor next to the character

class PixelCompanion {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;
        this.ctx = this.canvas.getContext('2d');
        this.ctx.imageSmoothingEnabled = false;

        this.gridSize = 32;
        this.pixelScale = 4;

        this.mouseX = window.innerWidth / 2;
        this.mouseY = window.innerHeight / 2;

        this.timer = 0;
        this.squishX = 1;
        this.squishY = 1;
        this.jumpPhase = 0;
        this.type = 'slime'; // slime, cat, ghost

        window.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        this.canvas.addEventListener('click', () => {
            this.jump();
        });

        this.resize();
        this.loop = this.loop.bind(this);
        requestAnimationFrame(this.loop);
    }

    resize() {
        const dpr = window.devicePixelRatio || 1;
        this.canvas.width = this.gridSize * this.pixelScale * dpr;
        this.canvas.height = this.gridSize * this.pixelScale * dpr;
        this.ctx.setTransform(1, 0, 0, 1, 0, 0);
        this.ctx.scale(this.pixelScale * dpr, this.pixelScale * dpr);
        this.ctx.imageSmoothingEnabled = false;
    }

    jump() {
        this.jumpPhase = 1;
        if (window.pixelAudio) window.pixelAudio.playChirp(600);
    }

    update() {
        this.timer += 0.08;

        // Slime gentle breathing / squish
        if (this.jumpPhase > 0) {
            this.jumpPhase += 0.12;
            if (this.jumpPhase > Math.PI * 2) {
                this.jumpPhase = 0;
            }
        }

        const jumpOffset = this.jumpPhase > 0 ? Math.sin(this.jumpPhase) * -6 : 0;
        this.curY = 24 + jumpOffset;
    }

    render() {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.gridSize, this.gridSize);

        const rect = this.canvas.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = this.mouseX - centerX;
        const dy = this.mouseY - centerY;
        const lookX = Math.max(-1, Math.min(1, Math.round(dx / 80)));
        const lookY = Math.max(-1, Math.min(1, Math.round(dy / 80)));

        const bx = 16;
        const by = Math.round(this.curY);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(bx, 27, 8, 2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Slime body (Kawaii blue jelly slime)
        ctx.fillStyle = '#2dd4bf'; // teal cyan
        ctx.fillRect(bx - 6, by - 5, 12, 7);
        ctx.fillRect(bx - 5, by - 7, 10, 2);
        ctx.fillRect(bx - 2, by - 8, 4, 1);
        ctx.fillRect(bx - 7, by - 2, 14, 4);

        // Highlight glint
        ctx.fillStyle = '#99f6e4';
        ctx.fillRect(bx - 4, by - 6, 2, 2);
        ctx.fillRect(bx - 2, by - 6, 1, 1);

        // Cute Eyes
        ctx.fillStyle = '#0f172a';
        const ex1 = bx - 3 + lookX;
        const ey = by - 2 + lookY;
        const ex2 = bx + 2 + lookX;

        ctx.fillRect(ex1, ey, 2, 2);
        ctx.fillRect(ex2, ey, 2, 2);
        // Eye shines
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ex1, ey, 1, 1);
        ctx.fillRect(ex2, ey, 1, 1);

        // Rosy cheeks
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(bx - 5, by, 1, 1);
        ctx.fillRect(bx + 4, by, 1, 1);
    }

    loop() {
        this.update();
        this.render();
        requestAnimationFrame(this.loop);
    }
}

window.PixelCompanion = PixelCompanion;
