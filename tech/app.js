/* The page is complete without this file. With it come the sphere, the console, the screenshot tour
   and the scroll effects. Every effect is tied to the scroll position, so it plays both ways. */
import { startSphere } from "./sphere.js";

const $ = (id) => document.getElementById(id);
const root = document.documentElement;
root.classList.add("js");

const calm = matchMedia("(prefers-reduced-motion: reduce)");
const phone = matchMedia("(max-width: 620px)");
const roomy = matchMedia("(min-width: 961px) and (min-height: 620px)");
const halt = $("halt");
let stopped = false;
const moving = () => !stopped && !calm.matches;
const still = () => !moving() || phone.matches;
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => value * value * (3 - 2 * value);

/* ---------- sphere ---------- */
let sphere = null;
try {
  sphere = startSphere($("art"), { still });
} catch (error) {
  console.error("The sphere could not start:", error);
}

/* ---------- screenshot tour ---------- */
const bar = document.querySelector(".bar");
const hero = document.querySelector(".hero");
const stage = $("stage");
const list = document.querySelector("#tour .shots");
const figures = [...document.querySelectorAll("#tour figure")];
const pinned = () => root.classList.contains("pinned");
let current = 0;

const docTop = (element) => {
  let y = 0;
  for (; element; element = element.offsetParent) y += element.offsetTop;
  return y;
};
// where the pinned tour starts, and how far you scroll to get through it
const track = () => ({
  from: docTop(stage) - bar.offsetHeight,
  span: Math.max(1, stage.offsetHeight - (innerHeight - bar.offsetHeight)),
});

const buttons = figures.map((figure, i) => {
  const button = document.createElement("button");
  button.type = "button";
  for (const [tag, text] of [["b", figure.dataset.tab], ["span", figure.dataset.note]]) {
    const part = document.createElement(tag);
    part.textContent = text;
    button.append(part);
  }
  button.id = `shot-tab-${i}`;
  button.setAttribute("role", "tab");
  button.setAttribute("aria-controls", (figure.id = `shot-${i}`));
  figure.setAttribute("role", "tabpanel");
  figure.setAttribute("aria-labelledby", button.id);
  button.addEventListener("click", () => turnTo(i));
  button.addEventListener("keydown", (event) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (i + step + figures.length) % figures.length;
    turnTo(next);
    buttons[next].focus();
  });
  list.append(button);
  return button;
});
function pick(at) {
  current = at;
  figures.forEach((figure, i) => {
    figure.hidden = !pinned() && i !== at;
    figure.inert = i !== at;
    buttons[i].setAttribute("aria-selected", String(i === at));
    buttons[i].tabIndex = i === at ? 0 : -1;
  });
}
function turnTo(at) {
  if (!pinned()) return pick(at);
  const { from, span } = track();
  scrollTo({ top: from + (at / (figures.length - 1)) * span });
}
list.hidden = false;

/* ---------- things that fly into place ---------- */
// fx, fy: where each piece starts from, in px. fr: its starting tilt. gap: how far apart they arrive.
const presets = {
  words: { fy: -70, fr: -12, gap: 0.2 },
  lede: { fy: 60 },
  left: { fx: -160 },
  job: { fx: -110 },
  right: { fx: 160 },
  drop: { fy: -190, fr: 10, gap: 0.45 },
  rise: { fy: 110, gap: 0.3 },
  cardLeft: { fx: -260, fy: 120, fr: -12 },
  cardUp: { fy: 260 },
  cardRight: { fx: 260, fy: 120, fr: 12 },
  rows: { fx: 240, gap: 0.35 },
  chips: { gap: 0.05 },
  pipe: { fy: 34, gap: 1 },
};
const scatter = (seed) => {
  const x = Math.sin(seed * 91.7) * 43758.5453;
  return x - Math.floor(x);
};

const items = [...document.querySelectorAll("[data-fx]")];
let seed = 1;
for (const item of items) {
  const kind = item.dataset.fx;
  if (kind === "words") {
    const words = item.textContent.trim().split(/\s+/);
    item.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = word;
      item.append(...(i ? [" ", span] : [span]));
    });
  }
  const preset = presets[kind];
  if (!preset) continue; // "tilt" and "rail" are drawn by the stylesheet from --p alone
  const solo = !preset.gap;
  const pieces = solo ? [item] : [...item.children];
  if (preset.gap) item.style.setProperty("--gap", preset.gap);
  pieces.forEach((piece, i) => {
    let from = preset;
    if (kind === "drop") from = { fy: preset.fy, fr: i % 2 ? preset.fr : -preset.fr };
    if (kind === "chips") {
      from = { fx: (scatter(seed++) - 0.5) * 380, fy: -70 - scatter(seed++) * 220, fr: (scatter(seed++) - 0.5) * 90 };
    }
    piece.classList.add("fly");
    piece.style.setProperty("--i", solo ? 0 : i);
    piece.style.setProperty("--n", pieces.length);
    piece.style.setProperty("--fx", `${from.fx ?? 0}px`);
    piece.style.setProperty("--fy", `${from.fy ?? 0}px`);
    piece.style.setProperty("--fr", `${from.fr ?? 0}deg`);
  });
}

let marks = [];
function measure() {
  const vh = innerHeight;
  const max = root.scrollHeight - vh;
  marks = items.map((element) => {
    const top = docTop(element);
    const full = element.dataset.fx === "rail" ? top + element.offsetHeight - vh * 0.7 : top - vh * 0.52;
    const end = Math.min(full, max);
    return { element, start: Math.min(top - vh * 0.97, end - 1), end };
  });
}

let queued = false;
function frame() {
  queued = false;
  const y = scrollY;
  const vh = innerHeight;
  const max = root.scrollHeight - vh;
  bar.style.setProperty("--read", max > 0 ? clamp(y / max) : 0);
  if (!moving()) return;
  hero.style.setProperty("--q", clamp(y / (vh * 0.9)).toFixed(4));
  for (const mark of marks) {
    const p = clamp((y - mark.start) / (mark.end - mark.start)).toFixed(4);
    if (p !== mark.p) mark.element.style.setProperty("--p", (mark.p = p));
  }
  const { from, span } = track();
  stage.style.setProperty("--t", smooth(clamp((y - (from - vh * 0.85)) / (vh * 0.85))).toFixed(4));
  if (!pinned()) return;
  // each screen holds still for a while, then the next one slides up onto it
  const at = clamp((y - from) / span) * (figures.length - 1);
  const whole = Math.floor(at);
  const shown = whole + smooth(clamp((at - whole - 0.3) / 0.45));
  figures.forEach((figure, i) => figure.style.setProperty("--d", (shown - i).toFixed(4)));
  if (Math.round(shown) !== current) pick(Math.round(shown));
}
const ask = () => {
  if (!queued) queued = !!requestAnimationFrame(frame);
};

/* ---------- motion on or off ---------- */
function setMode() {
  root.classList.toggle("motion", moving());
  root.classList.toggle("pinned", moving() && roomy.matches);
  pick(current);
  halt.hidden = calm.matches;
  halt.setAttribute("aria-pressed", String(stopped));
  halt.textContent = stopped ? "Start motion" : "Stop motion";
  root.style.scrollBehavior = stopped ? "auto" : "";
  measure();
  frame();
}
function motion(on) {
  if (stopped === !on) return;
  const here = [...document.querySelectorAll("main > section")].findLast((s) => s.getBoundingClientRect().top < 120);
  stopped = !on;
  sphere?.set(stopped ? "stopped" : "idle");
  setMode();
  here?.scrollIntoView({ behavior: "instant" });
}
halt.addEventListener("click", () => motion(stopped));
for (const query of [calm, phone, roomy]) {
  query.addEventListener("change", () => {
    sphere?.update();
    setMode();
  });
}
addEventListener("scroll", ask, { passive: true });
addEventListener("resize", () => { measure(); ask(); });
new ResizeObserver(() => { measure(); ask(); }).observe(document.querySelector("main"));
setMode();

/* ---------- the numbers count up once ---------- */
if (moving()) {
  for (const figure of document.querySelectorAll(".proof b")) {
    const text = figure.textContent;
    const goal = Number(text.replace(/\D/g, ""));
    const plus = text.endsWith("+") ? "+" : "";
    const began = performance.now();
    const count = (now) => {
      const k = clamp((now - began - 500) / 1500);
      figure.textContent = k === 1 ? text : Math.round(goal * (1 - (1 - k) ** 3)).toLocaleString("en-CA") + plus;
      if (k < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
  }
}

/* ---------- section highlight ---------- */
{
  const links = [...document.querySelectorAll(".tabs a")];
  const spy = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = links.find((a) => a.hash === `#${target.id}`);
      if (isIntersecting) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
  }, { rootMargin: "-45% 0px -50% 0px" });
  for (const link of links) spy.observe(document.querySelector(link.hash));
}

/* ---------- console ---------- */
{
  const projects = {
    jarvis: ["AI command center for Linux", "Version 2.0, in daily development. 5,000+ tests, 94 design decisions."],
    money: ["Budgeting service with tested backups", "Private trial. 600+ tests, daily encrypted backup, weekly restore test."],
    certprep: ["Study app for AWS, Kubernetes and Terraform", "86 graded labs, six exams."],
    runlevel: ["Terminal labs and incident drills", "Preview 0.9. 600+ labs, 14 incidents."],
    echo: ["Local desktop assistant", "Version 2.9.0. 29 milestones shipped."],
    axiom: ["Multi-agent AI platform", "Seven agents, self-hosted."],
  };
  const go = (id) => document.getElementById(id).scrollIntoView();
  const commands = {
    help: () => "*whoami*  who I am\n*ls projects*  what I’ve built\n*status jarvis*  where a project stands\n*open jarvis*  go to a project\n*skills*, *experience*, *contact*  go to a section\n*stop*, *start*  the motion\n*clear*  empty this screen",
    whoami: () => "Yuri Hlebanja, Toronto. Systems Administrator / DevOps.\nI use Ubuntu every day and automate installs, services, backups and restores.",
    ls: () => Object.entries(projects).map(([name, [what]]) => `*${name}*  ${what}`).join("\n"),
    status: (name) => (projects[name] ? `*${name}*  ${projects[name][1]}` : "Which project? Try *status jarvis*."),
    open: (name) => (projects[name] ? (go(name), `Opening ${name}.`) : "Which project? Try *open jarvis*."),
    skills: () => (go("skills"), "Opening skills."),
    experience: () => (go("experience"), "Opening experience."),
    contact: () => "Email *yurihlebanja@gmail.com*, or use Book a quick call on this page.",
    resume: () => "Email yurihlebanja@gmail.com and I’ll send it.",
    stop: () => (motion(false), "Motion stopped."),
    start: () => (motion(true), calm.matches ? "Your device asks for reduced motion, so the page stays still." : "Motion started."),
    clear: () => null,
    sudo: () => "Permission denied. That needs an interview first.",
  };
  const out = $("out");
  const input = $("cmd");
  const past = [];
  let at = 0;
  // *word* is shown in colour; everything is added as text, never as HTML
  const print = (text) => {
    text.split("*").forEach((part, i) => {
      const node = i % 2 ? document.createElement("b") : document.createTextNode("");
      node.textContent = part;
      out.append(node);
    });
    out.append("\n");
    out.scrollTop = out.scrollHeight;
  };
  const run = (line) => {
    const [first = "", ...rest] = line.trim().toLowerCase().split(/\s+/);
    if (!first) return;
    past.push(line);
    at = past.length;
    const command = Object.hasOwn(commands, first) ? commands[first] : null;
    out.textContent = "";
    if (first === "clear") return;
    print(`$ ${line.replaceAll("*", "")}`);
    print(command ? command(rest[0]) : `${first.replaceAll("*", "")}: command not found. Try *help*.`);
    out.scrollTop = 0;
    if (!stopped && sphere && !["stop", "start"].includes(first)) {
      sphere.set("executing");
      clearTimeout(run.timer);
      run.timer = setTimeout(() => { if (!stopped) sphere.set("idle"); }, 1800);
    }
  };
  $("ask").addEventListener("submit", (event) => {
    event.preventDefault();
    run(input.value || "help");
    input.value = "";
  });
  input.addEventListener("keydown", (event) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step || !past.length) return;
    event.preventDefault();
    at = Math.max(0, Math.min(past.length, at + step));
    input.value = past[at] ?? "";
  });
  for (const button of document.querySelectorAll(".try button")) button.addEventListener("click", () => run(button.textContent));
  $("console").hidden = false;
  print(`$ whoami\n${commands.whoami()}`);
}

/* ---------- enlarge a screenshot ---------- */
{
  const viewer = $("viewer");
  const big = viewer.querySelector("img");
  for (const button of document.querySelectorAll(".zoom")) {
    button.addEventListener("click", () => {
      const small = button.querySelector("img");
      big.src = small.getAttribute("src");
      big.alt = small.alt;
      viewer.showModal();
    });
  }
  viewer.addEventListener("click", (event) => { if (event.target === viewer) viewer.close(); });
}
