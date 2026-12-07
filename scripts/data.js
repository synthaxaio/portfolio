// Portfolio Data: Projects, Skills, Character Sheet, & Achievements
// Profile: Sina Chaos / Sina Gohar (BSc Biotechnology, Vibe Coder, Game Designer)

window.portfolioData = {
    profile: {
        name: "SINA CHAOS (SINA GOHAR)",
        title: "B.Sc. Biotechnologist • Vibe Coder • Game Designer",
        level: 50,
        class: "Biotechnologist & Tech Alchemist",
        hp: { current: 100, max: 100, label: "Cellular Vitality (B.Sc. Bio)" },
        mp: { current: 98, max: 100, label: "Vibe Coding & AI Mana" },
        exp: { current: 9450, next: 10000 },
        bio: "Biologist with a Bachelor's degree in Biotechnology combining molecular sciences with vibe coding, game design, and intelligent automations. Passionate about task-oriented prompt engineering, DataCamp-certified data analysis & Git, Network+, and PC hardware & software diagnostics.",
        location: "Bio-Digital Synthesis Lab / Earth",
        guild: "Bio-Informatics & Vibe Coding Guild",
        alignment: "Chaotic Creative / Bio-Hacker"
    },

    stats: [
        { label: "BIOTECHNOLOGY (B.Sc.)", val: 98, desc: "Molecular Biology, Genetic Engineering, Cell Research" },
        { label: "VIBE CODING & PROMPT ENG", val: 96, desc: "Task-Oriented Prompt Engineering, Rapid AI Prototyping" },
        { label: "GAME DESIGN & CRAFT", val: 91, desc: "Interactive Mechanics, Retro Loops, Systems Design" },
        { label: "DATA ANALYSIS (DATACAMP)", val: 93, desc: "DataCamp Certified, Statistical Modeling & Insights" },
        { label: "PC DIAGNOSTICS & HW/SW", val: 95, desc: "Component-Level Diagnosis, OS Repair & Optimization" },
        { label: "NETWORK+ INFRASTRUCTURE", val: 90, desc: "Network Protocols, Topologies, Subnets & Routing" },
        { label: "GIT & AUTOMATIONS", val: 94, desc: "DataCamp Certified Git, CI/CD, Scripted Pipelines" }
    ],

    skills: [
        { 
            id: "biotech", 
            name: "B.Sc. Biotechnology", 
            category: "Life Sciences", 
            tier: "Mythic", 
            icon: "🧬", 
            power: "Genetic Synthesis", 
            desc: "Bachelor of Science in Biotechnology. Expertise in molecular biology, biochemical pathways, genetic systems, and clinical/lab research protocols." 
        },
        { 
            id: "vibe-coding", 
            name: "Vibe Coding", 
            category: "Rapid Dev", 
            tier: "Legendary", 
            icon: "🪄", 
            power: "Flowstate Builder", 
            desc: "Rapid iterative creation turning concepts into production code leveraging state-of-the-art AI, sharp intuition, and agile architecture." 
        },
        { 
            id: "prompt-eng", 
            name: "Prompt Engineering", 
            category: "AI Alignment", 
            tier: "Mythic", 
            icon: "🧠", 
            power: "Task Alignment", 
            desc: "Task-oriented prompt engineering for razor-sharp model guidance, autonomous agent workflows, context pruning, and few-shot precision." 
        },
        { 
            id: "game-design", 
            name: "Game Design", 
            category: "Interactive", 
            tier: "Epic", 
            icon: "🎮", 
            power: "World Craft", 
            desc: "Designing engaging game loops, retro mechanics, responsive player feedback, tile systems, and immersive pixel art aesthetics." 
        },
        { 
            id: "data-analysis", 
            name: "Data Analysis", 
            category: "DataCamp Certified", 
            tier: "Epic", 
            icon: "📊", 
            power: "Insight Engine", 
            desc: "Certified by DataCamp. Statistical modeling, data cleansing, biological/technical exploratory analysis, and visualization." 
        },
        { 
            id: "git", 
            name: "Git Version Control", 
            category: "DataCamp Certified", 
            tier: "Rare", 
            icon: "🌿", 
            power: "Timeline Fork", 
            desc: "Certified by DataCamp. Advanced branching strategies, rebase workflows, merge conflict resolution, and versioning integrity." 
        },
        { 
            id: "network-plus", 
            name: "Network+", 
            category: "Infrastructure", 
            tier: "Rare", 
            icon: "🌐", 
            power: "Packet Weaver", 
            desc: "Comprehensive networking fundamentals: OSI model, TCP/IP stack, routing protocols, subnetting, DNS/DHCP, and network security." 
        },
        { 
            id: "pc-diagnostics", 
            name: "PC HW/SW Diagnostics", 
            category: "Hardware / OS", 
            tier: "Epic", 
            icon: "🛠️", 
            power: "System Healer", 
            desc: "Deep component-level diagnostics, hardware assembly, motherboard/GPU troubleshooting, OS kernel repairs, and performance tuning." 
        },
        { 
            id: "automations", 
            name: "Workflow Automations", 
            category: "Productivity", 
            tier: "Legendary", 
            icon: "⚡", 
            power: "Zero-Touch Flow", 
            desc: "Creating autonomous background scripts, scheduled cron bots, and seamless automated pipelines that eliminate repetitive friction." 
        }
    ],

    // GitHub hub for the Projects.rom deck and the contact channels.
    github: {
        profile: "https://github.com/synthaxaio",
        handle: "github.com/synthaxaio"
    },

    // Real projects, newest first. Add a new object here and it appears
    // automatically in the Projects.rom deck and the terminal 'projects' command.
    // demoUrl is optional: leave it out and only the SOURCE button is shown.
    projects: [
        {
            id: "proxyshare",
            title: "ProxyShare",
            badge: "ANDROID / NETWORKING",
            genre: "VPN & Proxy Sharing App",
            year: "2026",
            shortDesc: "Android app that shares your VPN or local internet connection with PCs, consoles and other phones over USB, Wi-Fi hotspot or Bluetooth.",
            tech: ["Kotlin", "Jetpack Compose", "HTTP / SOCKS5", "Robolectric"],
            previewColor: "#22d3ee",
            repoUrl: "https://github.com/synthaxaio/ProxyShare",
            highlights: [
                "Dual-protocol engine running HTTP (8080) and SOCKS5 (1080) proxy servers on-device",
                "Optional username/password auth shield plus live traffic and client connection monitoring",
                "Material 3 UI with Robolectric + Roborazzi screenshot test suite"
            ]
        },
        {
            id: "vpen",
            title: "VPEN",
            badge: "CHROME EXTENSION",
            genre: "Web Annotator & Scroll-Shot",
            year: "2026",
            shortDesc: "Chrome/Edge extension to draw, annotate and take sticky notes on any webpage with 100% scroll accuracy, plus Android-style full-page scroll shots exported as PNG or PDF.",
            tech: ["Manifest V3", "JavaScript", "Shadow DOM", "jsPDF"],
            previewColor: "#6366f1",
            repoUrl: "https://github.com/synthaxaio/VPEN",
            highlights: [
                "Sticky vector canvas keeps drawings locked to document coordinates while scrolling",
                "Floating Shadow DOM toolbar with pen, ballpoint, highlighter, text and eraser tools",
                "One-click full-page scroll shot that stitches viewports and bakes in annotations",
                "Export the captured page as PNG or a continuous-page PDF"
            ]
        }
    ],

    achievements: [
        { id: "visitor", title: "First Steps", desc: "Landed on Sina Chaos's portfolio hub.", unlocked: true, icon: "👟" },
        { id: "biologist", title: "Bachelor of Science", desc: "Inspected Sina's B.Sc. Biotechnology credentials.", unlocked: true, icon: "🧬" },
        { id: "vibe_coder", title: "Flowstate Master", desc: "Vibe coded through the projects deck.", unlocked: false, icon: "🪄" },
        { id: "arcade_gamer", title: "High Scorer", desc: "Played the arcade minigame.", unlocked: false, icon: "🕹️" },
        { id: "crt_master", title: "Retro Purist", desc: "Enabled CRT scanline mode.", unlocked: false, icon: "📺" },
        { id: "konami", title: "Cheat Code Master", desc: "Discovered the secret Konami code.", unlocked: false, icon: "⭐" }
    ]
};
