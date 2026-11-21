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

    projects: [
        {
            id: "geneflow-studio",
            title: "GeneFlow Studio",
            badge: "BIOTECH + AI",
            genre: "Bioinformatics / Vibe App",
            year: "2026",
            shortDesc: "Interactive DNA sequence analyzer and molecular visualizer created via task-oriented prompt vibe coding.",
            tech: ["Python", "Biotechnology", "AI Prompting", "Web Canvas"],
            stats: { accuracy: "99.4%", samples: "10k+", speed: "Real-time" },
            previewColor: "#10b981",
            demoUrl: "https://github.com",
            repoUrl: "https://github.com",
            highlights: [
                "Real-time DNA sequence alignment and mutation detection",
                "Built via AI vibe coding with zero boilerplate friction",
                "Integrates molecular biotechnology protocols with web visualization"
            ]
        },
        {
            id: "chaos-dungeon",
            title: "Chaos Dungeon 2D",
            badge: "GAME DESIGN",
            genre: "Retro Pixel Action",
            year: "2026",
            shortDesc: "Tactile retro dungeon adventure featuring custom pixel art, boss mechanics, and fluid physics.",
            tech: ["Game Design", "Pixel Art", "Canvas 2D", "Web Audio API"],
            stats: { levels: "16", fps: "60 FPS", rating: "5/5" },
            previewColor: "#f59e0b",
            demoUrl: "https://github.com",
            repoUrl: "https://github.com",
            highlights: [
                "Custom 2D collision engine with sub-pixel precision",
                "Chiptune audio synthesizer triggered by player action events",
                "Dynamic level hazard scripting and procedural loot generation"
            ]
        },
        {
            id: "syspulse-automator",
            title: "SysPulse Automator",
            badge: "HARDWARE / NET",
            genre: "Automation Tool",
            year: "2025",
            shortDesc: "Automated PC hardware and network diagnostics utility with real-time telemetry and self-healing scripts.",
            tech: ["Network+", "HW Diagnostics", "PowerShell", "Python"],
            stats: { resolved: "500+ Issues", uptime: "99.9%" },
            previewColor: "#3b82f6",
            demoUrl: "https://github.com",
            repoUrl: "https://github.com",
            highlights: [
                "Automated detection of faulty RAM sectors and drive SMART errors",
                "Network+ ping latency & packet loss isolation across local gateways",
                "One-click system optimization and scheduled cleanup automations"
            ]
        },
        {
            id: "biodata-lab",
            title: "BioData Analytics Lab",
            badge: "DATA ANALYSIS",
            genre: "Data Science Dashboard",
            year: "2025",
            shortDesc: "Statistical data analysis suite for biochemical assay benchmarks and lab experiment trend discovery.",
            tech: ["Data Analysis", "Git", "Pandas", "Matplotlib"],
            stats: { models: "12", certified: "DataCamp" },
            previewColor: "#8b5cf6",
            demoUrl: "https://github.com",
            repoUrl: "https://github.com",
            highlights: [
                "DataCamp-certified statistical modeling and regression pipelines",
                "Git version-controlled analysis notebooks with reproducible outputs",
                "Automated curve fitting for biological enzyme kinetics"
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
