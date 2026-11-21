// Retro Pixel Desktop Window Manager
// Enables draggable, stackable, minimizable pixel art windows

class WindowManager {
    constructor() {
        this.windows = new Map();
        this.activeWindow = null;
        this.highestZ = 100;
        this.isDragging = false;
        this.draggedWin = null;
        this.dragOffset = { x: 0, y: 0 };

        this.init();
    }

    init() {
        // Register existing windows in DOM
        document.querySelectorAll('.pixel-window').forEach(el => {
            const id = el.id;
            el.dataset.defaultLeft = el.style.left || '80px';
            el.dataset.defaultTop = el.style.top || '48px';
            el.dataset.defaultWidth = el.style.width || '440px';

            this.windows.set(id, {
                el: el,
                minimized: false,
                maximized: false,
                origRect: null
            });

            this.setupWindowEvents(id, el);
        });

        // Global mouse drag events
        window.addEventListener('mousemove', (e) => this.onMouseMove(e));
        window.addEventListener('mouseup', () => this.onMouseUp());
        window.addEventListener('resize', () => this.handleResize());

        if (window.innerWidth <= 768) {
            this.handleResize();
        }

        // Global keyboard shortcut
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.activeWindow) {
                this.close(this.activeWindow);
            }
        });
    }

    handleResize() {
        const isMobile = window.innerWidth <= 768;
        this.windows.forEach((win) => {
            if (isMobile) {
                win.el.style.left = '';
                win.el.style.top = '';
                win.el.style.width = '';
                win.el.style.maxWidth = '';
            } else {
                if (win.el.dataset.defaultLeft && !win.maximized) {
                    win.el.style.left = win.el.dataset.defaultLeft;
                    win.el.style.top = win.el.dataset.defaultTop;
                    win.el.style.width = win.el.dataset.defaultWidth;
                    win.el.style.maxWidth = '';
                }
            }
        });
    }

    setupWindowEvents(id, winEl) {
        // Title bar dragging
        const titleBar = winEl.querySelector('.window-titlebar');
        if (titleBar) {
            titleBar.addEventListener('mousedown', (e) => {
                if (e.target.closest('.window-control-btn')) return;
                this.bringToFront(id);
                this.isDragging = true;
                this.draggedWin = winEl;

                const rect = winEl.getBoundingClientRect();
                this.dragOffset.x = e.clientX - rect.left;
                this.dragOffset.y = e.clientY - rect.top;
            });
        }

        // Click anywhere in window brings to front
        winEl.addEventListener('mousedown', () => {
            this.bringToFront(id);
        });

        // Controls
        const closeBtn = winEl.querySelector('.btn-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.close(id);
            });
        }

        const minBtn = winEl.querySelector('.btn-minimize');
        if (minBtn) {
            minBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.minimize(id);
            });
        }

        const maxBtn = winEl.querySelector('.btn-maximize');
        if (maxBtn) {
            maxBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleMaximize(id);
            });
        }
    }

    bringToFront(id) {
        const win = this.windows.get(id);
        if (!win) return;
        this.highestZ += 2;
        win.el.style.zIndex = this.highestZ;
        this.activeWindow = id;

        // Update taskbar active state
        document.querySelectorAll('.taskbar-item').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.window === id);
        });
    }

    open(id) {
        const win = this.windows.get(id);
        if (!win) return;

        if (window.innerWidth <= 768) {
            win.el.style.left = '';
            win.el.style.top = '';
            win.el.style.width = '';
            win.el.style.maxWidth = '';
        }

        win.el.classList.remove('hidden', 'minimized');
        win.minimized = false;
        this.bringToFront(id);

        if (window.pixelAudio) window.pixelAudio.playWindowOpen();
        this.updateTaskbar();
    }

    close(id) {
        const win = this.windows.get(id);
        if (!win) return;

        win.el.classList.add('hidden');
        if (window.pixelAudio) window.pixelAudio.playWindowClose();
        this.updateTaskbar();
    }

    minimize(id) {
        const win = this.windows.get(id);
        if (!win) return;

        win.minimized = true;
        win.el.classList.add('minimized');
        if (window.pixelAudio) window.pixelAudio.playClick();
        this.updateTaskbar();
    }

    toggleMaximize(id) {
        const win = this.windows.get(id);
        if (!win) return;

        if (win.maximized) {
            win.el.classList.remove('maximized');
            win.maximized = false;
            if (win.origRect) {
                win.el.style.left = win.origRect.left + 'px';
                win.el.style.top = win.origRect.top + 'px';
                win.el.style.width = win.origRect.width + 'px';
                win.el.style.height = win.origRect.height + 'px';
            }
        } else {
            const rect = win.el.getBoundingClientRect();
            win.origRect = {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height
            };
            win.el.classList.add('maximized');
            win.maximized = true;
            win.el.style.left = '10px';
            win.el.style.top = '36px';
            win.el.style.width = 'calc(100vw - 20px)';
            win.el.style.height = 'calc(100vh - 84px)';
        }
        if (window.pixelAudio) window.pixelAudio.playClick();
    }

    onMouseMove(e) {
        if (!this.isDragging || !this.draggedWin || window.innerWidth <= 768) return;
        const newX = Math.max(0, Math.min(window.innerWidth - 80, e.clientX - this.dragOffset.x));
        const newY = Math.max(30, Math.min(window.innerHeight - 80, e.clientY - this.dragOffset.y));

        this.draggedWin.style.left = `${newX}px`;
        this.draggedWin.style.top = `${newY}px`;
        this.draggedWin.style.transform = 'none'; // Clear center translate if present
    }

    onMouseUp() {
        this.isDragging = false;
        this.draggedWin = null;
    }

    updateTaskbar() {
        const container = document.getElementById('taskbar-windows');
        if (!container) return;

        container.innerHTML = '';
        this.windows.forEach((win, id) => {
            if (!win.el.classList.contains('hidden')) {
                const titleText = win.el.querySelector('.window-title')?.textContent || id;
                const btn = document.createElement('button');
                btn.className = `taskbar-item pixel-btn ${this.activeWindow === id && !win.minimized ? 'active' : ''}`;
                btn.dataset.window = id;
                btn.innerHTML = `<span class="taskbar-dot"></span>${titleText}`;

                btn.addEventListener('click', () => {
                    if (win.minimized) {
                        this.open(id);
                    } else if (this.activeWindow === id) {
                        this.minimize(id);
                    } else {
                        this.bringToFront(id);
                    }
                });

                container.appendChild(btn);
            }
        });
    }
}

window.WindowManager = WindowManager;
