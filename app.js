const zones = [
  {
    key: "architect",
    name: "The Architect",
    focus: "structure, frameworks, clarity, decision systems",
    color: "#355c7d",
    statements: [
      "I turn messy ideas into clear plans quickly.",
      "People ask me to simplify complex decisions.",
      "I naturally create frameworks others can follow.",
      "I enjoy designing repeatable systems.",
      "I prioritize strategic clarity before action."
    ]
  },
  {
    key: "oracle",
    name: "The Oracle",
    focus: "intuition, insight, pattern-reading, energy intelligence",
    color: "#6c5b7b",
    statements: [
      "I can sense deeper patterns others miss.",
      "I trust intuitive signals in important decisions.",
      "People come to me for perspective and meaning.",
      "I read emotional or team dynamics accurately.",
      "I often connect dots before clear evidence appears."
    ]
  },
  {
    key: "alchemist",
    name: "The Alchemist",
    focus: "transformation, healing, mindset shifts, integration",
    color: "#c06c84",
    statements: [
      "I help people reframe limiting beliefs effectively.",
      "I am drawn to deep personal transformation work.",
      "I can hold difficult conversations with care.",
      "I integrate emotional and practical growth well.",
      "People report meaningful shifts after speaking with me."
    ]
  },
  {
    key: "artist",
    name: "The Artist",
    focus: "visual intelligence, aesthetics, storytelling, creation",
    color: "#f67280",
    statements: [
      "I express ideas best through story, visuals, or design.",
      "I notice details of tone, style, and aesthetics quickly.",
      "I enjoy creating content that moves people emotionally.",
      "I can make abstract ideas feel relatable and vivid.",
      "People recognize my distinct creative voice."
    ]
  },
  {
    key: "amplifier",
    name: "The Amplifier",
    focus: "visibility, communication, teaching, community leadership",
    color: "#f8b195",
    statements: [
      "I communicate ideas clearly in public settings.",
      "I feel energized when teaching or guiding groups.",
      "I can make others feel seen and included.",
      "I am comfortable becoming visible for my message.",
      "I naturally build momentum around a shared mission."
    ]
  },
  {
    key: "operator",
    name: "The Operator",
    focus: "execution, consistency, systems, follow-through",
    color: "#99b898",
    statements: [
      "I execute plans reliably without constant motivation.",
      "I break big goals into practical daily actions.",
      "I maintain routines that sustain long-term progress.",
      "People trust me to follow through on commitments.",
      "I optimize workflows for speed and consistency."
    ]
  }
];

const stageIds = ["stage-landing", "stage-basics", "stage-assessment", "stage-results"];

const el = {
  sliderContainer: document.getElementById("slider-container"),
  resultCard: document.getElementById("result-card"),
  copySummary: document.getElementById("copy-summary"),
  whatsappShare: document.getElementById("whatsapp-share"),
  downloadCard: document.getElementById("download-card"),
  canvas: document.getElementById("share-canvas")
};

const inputs = {
  name: document.getElementById("name"),
  ageBand: document.getElementById("ageBand"),
  role: document.getElementById("role"),
  mbti: document.getElementById("mbti"),
  evidence: document.getElementById("evidence"),
  constraints: document.getElementById("constraints"),
  goals: document.getElementById("goals")
};

function setStage(id) {
  stageIds.forEach((stageId) => {
    const node = document.getElementById(stageId);
    node.classList.toggle("active", stageId === id);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function buildSliders() {
  zones.forEach((zone, zoneIndex) => {
    const group = document.createElement("div");
    group.className = "slider-group";

    const title = document.createElement("h4");
    title.textContent = zone.name;
    group.appendChild(title);

    zone.statements.forEach((statement, statementIndex) => {
      const id = `${zone.key}-${statementIndex}`;
      const row = document.createElement("div");
      row.className = "slider-row";

      const label = document.createElement("label");
      label.setAttribute("for", id);
      label.textContent = statement;

      const wrap = document.createElement("div");
      wrap.className = "range-wrap";

      const range = document.createElement("input");
      range.type = "range";
      range.id = id;
      range.min = "1";
      range.max = "5";
      range.value = "3";
      range.dataset.zone = zone.key;
      range.dataset.zoneIndex = String(zoneIndex);
      range.dataset.statementIndex = String(statementIndex);

      const output = document.createElement("output");
      output.textContent = "3";
      range.addEventListener("input", () => {
        output.textContent = range.value;
      });

      wrap.append(range, output);
      row.append(label, wrap);
      group.appendChild(row);
    });

    el.sliderContainer.appendChild(group);
  });
}

function computeScores() {
  const scores = zones.map((zone) => {
    const sliders = Array.from(document.querySelectorAll(`input[data-zone="${zone.key}"]`));
    const total = sliders.reduce((sum, slider) => sum + Number(slider.value), 0);
    return {
      key: zone.key,
      name: zone.name,
      focus: zone.focus,
      color: zone.color,
      score: total
    };
  });

  scores.sort((a, b) => b.score - a.score);
  return scores;
}

function extractThemes(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 3);

  const stopWords = new Set([
    "that", "this", "with", "from", "have", "been", "your", "into", "they", "them",
    "what", "where", "when", "then", "also", "will", "just", "want", "feel", "most",
    "more", "very", "about", "could", "should", "would", "their", "there", "while"
  ]);

  const freq = new Map();
  cleaned.forEach((word) => {
    if (!stopWords.has(word)) {
      freq.set(word, (freq.get(word) || 0) + 1);
    }
  });

  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([word]) => word);
}

function detectContradiction(constraints, goals) {
  const c = constraints.toLowerCase();
  const g = goals.toLowerCase();

  if ((c.includes("visibility") || c.includes("judgment") || c.includes("fear")) &&
      (g.includes("audience") || g.includes("grow") || g.includes("community") || g.includes("content"))) {
    return "You want bigger visibility but still carry fear of judgment. The edge is safe repetition, not perfection.";
  }

  if ((c.includes("time") || c.includes("overwhelm")) &&
      (g.includes("launch") || g.includes("scale") || g.includes("multiple"))) {
    return "Your goals are expansive, but your current time bandwidth is narrow. Sequence matters more than intensity.";
  }

  if ((c.includes("consistency") || c.includes("discipline")) &&
      (g.includes("revenue") || g.includes("business") || g.includes("clients"))) {
    return "You are aiming for business growth while consistency is unstable. Daily operating rhythm is the missing bridge.";
  }

  return "Your intention is strong; your next jump depends on choosing one clear priority and protecting it daily.";
}

function bestFitRoles(topZones) {
  const combo = topZones.map((z) => z.key).sort().join("-");
  const map = {
    "amplifier-architect-operator": ["Program Designer", "Cohort Facilitator", "Community-Led Educator"],
    "alchemist-amplifier-oracle": ["Transformational Coach", "Workshop Guide", "Mindset Mentor"],
    "architect-artist-amplifier": ["Brand Story Strategist", "Content Educator", "Creative Director"],
    "architect-operator-oracle": ["Strategic Advisor", "Operations Coach", "Decision Systems Consultant"],
    "alchemist-artist-oracle": ["Narrative Healing Facilitator", "Creative Reflection Coach", "Inner-Work Guide"]
  };

  if (map[combo]) return map[combo];
  return [
    `${topZones[0].name.replace("The ", "")} Coach`,
    `${topZones[1].name.replace("The ", "")} Consultant`,
    `${topZones[2].name.replace("The ", "")} Program Lead`
  ];
}

function actionSteps(topZones, goals, constraints) {
  const steps = [];

  if (topZones.some((z) => z.key === "architect")) {
    steps.push("Create a one-page decision framework for your current priority offer.");
  }
  if (topZones.some((z) => z.key === "amplifier")) {
    steps.push("Publish one concise teaching post that solves a specific problem for your audience.");
  }
  if (topZones.some((z) => z.key === "operator")) {
    steps.push("Block a 45-minute daily execution sprint at the same time for 7 days.");
  }
  if (topZones.some((z) => z.key === "artist")) {
    steps.push("Turn your core idea into one visual asset or carousel and share it.");
  }
  if (topZones.some((z) => z.key === "oracle")) {
    steps.push("Write a 10-minute insight note: patterns you keep seeing and what they mean for your work.");
  }
  if (topZones.some((z) => z.key === "alchemist")) {
    steps.push("Run one transformation conversation using before/after framing and capture the testimonial.");
  }

  if (constraints.toLowerCase().includes("time")) {
    steps.push("Cut one low-impact task this week and reassign that time to your highest-value action.");
  }
  if (goals.toLowerCase().includes("revenue")) {
    steps.push("Send 3 direct invitations for a paid pilot tied to your strongest zone.");
  }

  return steps.slice(0, 3);
}

function generateReport(scores) {
  const name = inputs.name.value.trim();
  const role = inputs.role.value.trim();
  const mbti = inputs.mbti.value.trim().toUpperCase();
  const evidence = inputs.evidence.value.trim();
  const constraints = inputs.constraints.value.trim();
  const goals = inputs.goals.value.trim();

  const top3 = scores.slice(0, 3);
  const hidden = scores[3];
  const keywords = extractThemes(`${evidence} ${goals} ${constraints}`);
  const contradiction = detectContradiction(constraints, goals);
  const roles = bestFitRoles(top3);
  const actions = actionSteps(top3, goals, constraints);

  const stackLine = top3.map((z) => z.name).join(" + ");
  const patternLine = `${name} (${role}${mbti ? `, ${mbti}` : ""}), your strongest mode is ${top3[0].name.toLowerCase()}, supported by ${top3[1].name.toLowerCase()} and ${top3[2].name.toLowerCase()}.`;
  const realLife = `You create impact when you combine ${top3[0].focus}, then reinforce it with ${top3[1].focus}. Evidence themes: ${keywords.slice(0, 5).join(", ") || "clarity, momentum, growth"}.`;

  const stopDoing = `Stop over-investing in tasks that do not use ${top3[0].name.toLowerCase()} strengths. Your results accelerate when your week is built around your top stack.`;
  const doubleDown = `Double down on one repeatable offer or workflow where ${top3.map((z) => z.name.replace("The ", "")).join(" + ")} are all visible.`;

  const mantra = `I build momentum by trusting my ${top3[0].name.replace("The ", "").toLowerCase()} and executing with precision.`;
  const ritual = "10 minutes each morning: choose one high-leverage move, ship it before noon, log the result.";

  return {
    name,
    stackLine,
    patternLine,
    top3,
    hidden,
    realLife,
    stopDoing,
    doubleDown,
    contradiction,
    roles,
    actions,
    mantra,
    ritual
  };
}

function renderReport(report) {
  const topZoneRows = report.top3
    .map((z, i) => `<li><strong>#${i + 1} ${z.name}</strong> (${z.score}/25) - ${z.focus}</li>`)
    .join("");

  const rolesRows = report.roles.map((r) => `<li>${r}</li>`).join("");
  const actionsRows = report.actions.map((a) => `<li>${a}</li>`).join("");

  el.resultCard.innerHTML = `
    <h3>${report.name}'s Skill Stack</h3>
    <p class="pill">${report.stackLine}</p>

    <h4>1. Your Skill Stack (Top 3)</h4>
    <ul>${topZoneRows}</ul>

    <h4>2. What This Looks Like In Real Life</h4>
    <p>${report.patternLine}</p>
    <p>${report.realLife}</p>

    <h4>3. Your Hidden Strength</h4>
    <p><strong>${report.hidden.name}</strong> (${report.hidden.score}/25): This is your underused superpower. Activate it intentionally in your weekly work design.</p>

    <h4>4. Best-Fit Roles / Offers (3)</h4>
    <ul>${rolesRows}</ul>

    <h4>5. Your Growth Edge</h4>
    <p>${report.contradiction}</p>
    <p><strong>Stop doing:</strong> ${report.stopDoing}</p>
    <p><strong>Double down:</strong> ${report.doubleDown}</p>

    <h4>6. Tomorrow's Actions (3 Steps)</h4>
    <ul>${actionsRows}</ul>

    <h4>7. Mantra + Micro-Ritual</h4>
    <p><strong>Mantra:</strong> ${report.mantra}</p>
    <p><strong>Micro-ritual:</strong> ${report.ritual}</p>
  `;
}

function summaryText(report) {
  return [
    `${report.name} - Skill Stack: ${report.top3.map((z) => z.name.replace("The ", "")).join(" + ")}`,
    `Hidden Strength: ${report.hidden.name.replace("The ", "")}`,
    `Best-fit roles: ${report.roles.join(", ")}`,
    `Growth Edge: ${report.contradiction}`,
    `Tomorrow:`,
    `1) ${report.actions[0] || "Pick one offer and define a clear outcome."}`,
    `2) ${report.actions[1] || "Share one public proof of work."}`,
    `3) ${report.actions[2] || "Schedule your next focused sprint."}`,
    `\nGenerated by SoulGrow Skill Clarity Diagnostic`
  ].join("\n");
}

async function copySummary(report) {
  const text = summaryText(report);
  await navigator.clipboard.writeText(text);
  el.copySummary.textContent = "Copied";
  setTimeout(() => {
    el.copySummary.textContent = "Copy Summary";
  }, 1200);
}

function setupWhatsApp(report) {
  const text = encodeURIComponent(summaryText(report));
  el.whatsappShare.href = `https://wa.me/?text=${text}`;
}

function drawShareCard(report) {
  const ctx = el.canvas.getContext("2d");
  ctx.fillStyle = "#f3f0ea";
  ctx.fillRect(0, 0, 1080, 1080);

  const gradient = ctx.createLinearGradient(0, 0, 1080, 1080);
  gradient.addColorStop(0, "#fef9f4");
  gradient.addColorStop(1, "#ece4d8");
  ctx.fillStyle = gradient;
  ctx.fillRect(40, 40, 1000, 1000);

  ctx.fillStyle = "#1f2937";
  ctx.font = "700 54px Georgia";
  ctx.fillText("SoulGrow Skill Stack", 100, 140);

  ctx.font = "600 44px Georgia";
  ctx.fillText(report.name, 100, 220);

  ctx.font = "400 34px Georgia";
  report.top3.forEach((z, idx) => {
    ctx.fillStyle = z.color;
    ctx.fillRect(100, 280 + idx * 120, 18, 18);
    ctx.fillStyle = "#1f2937";
    ctx.fillText(`#${idx + 1} ${z.name} (${z.score}/25)`, 140, 300 + idx * 120);
  });

  ctx.font = "400 30px Georgia";
  ctx.fillStyle = "#4b5563";
  ctx.fillText(`Hidden Strength: ${report.hidden.name}`, 100, 690);

  ctx.font = "500 30px Georgia";
  ctx.fillStyle = "#111827";
  ctx.fillText("Tomorrow:", 100, 760);

  ctx.font = "400 26px Georgia";
  report.actions.slice(0, 3).forEach((a, i) => {
    ctx.fillText(`${i + 1}. ${a.slice(0, 66)}`, 100, 810 + i * 48);
  });

  ctx.font = "400 24px Georgia";
  ctx.fillStyle = "#6b7280";
  ctx.fillText("soulgrow.skill-clarity", 100, 1000);
}

function downloadCard(report) {
  drawShareCard(report);
  const link = document.createElement("a");
  link.download = `${report.name.toLowerCase().replace(/\s+/g, "-")}-soulgrow-result.png`;
  link.href = el.canvas.toDataURL("image/png");
  link.click();
}

function validateBasics() {
  if (!inputs.name.value.trim() || !inputs.ageBand.value || !inputs.role.value.trim()) {
    alert("Please complete Name, Age Band, and Current Role.");
    return false;
  }
  return true;
}

function validateAssessment() {
  if (!inputs.evidence.value.trim() || !inputs.constraints.value.trim() || !inputs.goals.value.trim()) {
    alert("Please complete Evidence, Constraints, and Goals before generating results.");
    return false;
  }
  return true;
}

let currentReport = null;

document.body.addEventListener("click", (event) => {
  const next = event.target.getAttribute("data-next");
  const back = event.target.getAttribute("data-back");

  if (next) setStage(next);
  if (back) setStage(back);
});

document.getElementById("to-assessment").addEventListener("click", () => {
  if (validateBasics()) setStage("stage-assessment");
});

document.getElementById("generate").addEventListener("click", () => {
  if (!validateAssessment()) return;
  const scores = computeScores();
  currentReport = generateReport(scores);
  renderReport(currentReport);
  setupWhatsApp(currentReport);
  setStage("stage-results");
});

el.copySummary.addEventListener("click", async () => {
  if (!currentReport) return;
  try {
    await copySummary(currentReport);
  } catch {
    alert("Could not copy. Please copy from the result text manually.");
  }
});

el.downloadCard.addEventListener("click", () => {
  if (!currentReport) return;
  downloadCard(currentReport);
});

document.getElementById("restart").addEventListener("click", () => {
  window.location.reload();
});

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

buildSliders();
