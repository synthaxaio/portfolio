// Interactive Retro Terminal for Pixel Portfolio

class PixelTerminal {
    constructor(terminalId) {
        this.container = document.getElementById(terminalId);
        if (!this.container) return;

        this.output = this.container.querySelector('.terminal-output');
        this.input = this.container.querySelector('.terminal-input');
        this.history = [];
        this.historyIndex = -1;

        this.setupEvents();
        this.printWelcome();
    }

    setupEvents() {
        if (!this.input) return;

        this.input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const cmd = this.input.value.trim();
                if (cmd) {
                    this.history.push(cmd);
                    this.historyIndex = this.history.length;
                    this.execute(cmd);
                }
                this.input.value = '';
                if (window.pixelAudio) window.pixelAudio.playClick();
            } else if (e.key === 'ArrowUp') {
                if (this.historyIndex > 0) {
                    this.historyIndex--;
                    this.input.value = this.history[this.historyIndex];
                }
            } else if (e.key === 'ArrowDown') {
                if (this.historyIndex < this.history.length - 1) {
                    this.historyIndex++;
                    this.input.value = this.history[this.historyIndex];
                } else {
                    this.historyIndex = this.history.length;
                    this.input.value = '';
                }
            }
        });

        // Click anywhere inside terminal focuses input
        this.container.addEventListener('click', () => {
            if (this.input) this.input.focus();
        });
    }

    printWelcome() {
        this.printLine("<span class='term-highlight'>PixelOS v2.6.4 (tty1) - Interactive Shell</span>");
        this.printLine("Type <span class='term-cmd'>help</span> to list available commands.");
        this.printLine("--------------------------------------------------");
    }

    printLine(html) {
        if (!this.output) return;
        const line = document.createElement('div');
        line.className = 'terminal-line';
        line.innerHTML = html;
        this.output.appendChild(line);
        this.output.scrollTop = this.output.scrollHeight;
    }

    execute(cmdStr) {
        this.printLine(`<span class='term-prompt'>guest@pixel-os:~$</span> ${this.escapeHTML(cmdStr)}`);

        const parts = cmdStr.split(' ');
        const cmd = parts[0].toLowerCase();
        const args = parts.slice(1);

        switch (cmd) {
            case 'help':
                this.printLine("<span class='term-cyan'>Available Commands:</span>");
                this.printLine("  <span class='term-cmd'>about</span>     - Display RPG stats & bio");
                this.printLine("  <span class='term-cmd'>projects</span>  - List featured software & games");
                this.printLine("  <span class='term-cmd'>skills</span>    - List equipment & tech proficiencies");
                this.printLine("  <span class='term-cmd'>neofetch</span>  - Show retro system specs & ASCII avatar");
                this.printLine("  <span class='term-cmd'>contact</span>   - Show transmission coordinates");
                this.printLine("  <span class='term-cmd'>theme</span>     - Cycle retro color palette (pico8, cyber, gameboy, dracula)");
                this.printLine("  <span class='term-cmd'>crt</span>       - Toggle scanline and CRT phosphor effect");
                this.printLine("  <span class='term-cmd'>clear</span>     - Clear terminal buffer");
                this.printLine("  <span class='term-cmd'>matrix</span>    - Enter retro cyber rain mode");
                this.printLine("  <span class='term-cmd'>sudo</span>      - Gain root superpowers");
                break;

            case 'about':
                const p = window.portfolioData?.profile;
                this.printLine(`[NAME]: ${p?.name} | [CLASS]: ${p?.class} | [LVL]: ${p?.level}`);
                this.printLine(`[BIO]: ${p?.bio}`);
                this.printLine(`[GUILD]: ${p?.guild} | [LOCATION]: ${p?.location}`);
                break;

            case 'projects':
                const projs = window.portfolioData?.projects || [];
                this.printLine("<span class='term-cyan'>[LOADED CARTRIDGES]:</span>");
                projs.forEach((pr, i) => {
                    this.printLine(`  #${i + 1} <span class='term-yellow'>${pr.title}</span> (${pr.genre}) - ${pr.shortDesc}`);
                    this.printLine(`      ${pr.repoUrl}`);
                });
                break;

            case 'skills':
                const sk = window.portfolioData?.skills || [];
                this.printLine("<span class='term-cyan'>[INVENTORY / TECH TREE]:</span>");
                sk.forEach(s => {
                    this.printLine(`  ${s.icon} <span class='term-green'>${s.name}</span> [${s.tier}] - ${s.power}: ${s.desc}`);
                });
                break;

            case 'neofetch':
                this.printLine(`
<span class='term-green'>  ▲   ▲  </span>   sina@bio-chaos
<span class='term-green'> ( o.o ) </span>   --------------
<span class='term-green'>  > ^ <  </span>   USER: Sina Chaos / Sina Gohar
<span class='term-green'> (     ) </span>   ROLE: B.Sc. Biotechnologist • Vibe Coder
<span class='term-green'>  " " "  </span>   FOCUS: Game Design & Workflow Automations
            CERTS: DataCamp (Git, Data Analysis), Network+
            SYSTEM: PC Diagnostics (HW/SW) • 100% Pixel Art
`);
                break;

            case 'contact':
                this.printLine("<span class='term-cyan'>[COMMUNICATION FREQUENCIES]:</span>");
                this.printLine("  Email:    sina.chaos@example.com");
                this.printLine(`  GitHub:   ${window.portfolioData?.github?.handle || 'github.com/synthaxaio'}`);
                this.printLine("  Twitter:  @sina_chaos");
                this.printLine("  Discord:  sina_chaos#0001");
                break;

            case 'clear':
                if (this.output) this.output.innerHTML = '';
                break;

            case 'matrix':
                this.printLine("<span class='term-green'>Waking up inside the matrix... Look at your cursor!</span>");
                document.body.classList.toggle('matrix-glow');
                break;

            case 'theme':
                if (window.toggleTheme) {
                    const next = window.toggleTheme(args[0]);
                    this.printLine(`Theme switched to: <span class='term-yellow'>${next}</span>`);
                }
                break;

            case 'crt':
                const crtToggle = document.getElementById('crt-toggle-btn');
                if (crtToggle) crtToggle.click();
                this.printLine("CRT filter toggled.");
                break;

            case 'sudo':
                this.printLine("<span class='term-red'>Permission Denied: Only the live character possesses root privileges! Try petting them first.</span>");
                break;

            case 'konami':
                if (window.triggerKonamiCode) window.triggerKonamiCode();
                this.printLine("<span class='term-yellow'>★ 30 EXTRA LIVES & GOLDEN AURA GRANTED! ★</span>");
                break;

            default:
                this.printLine(`<span class='term-red'>Command not recognized: '${cmd}'. Type 'help' for available commands.</span>`);
                break;
        }
    }

    escapeHTML(str) {
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
    }
}

window.PixelTerminal = PixelTerminal;
