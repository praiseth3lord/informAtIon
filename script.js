const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (id) => document.getElementById(id);

// ===== MGA AI TOOLS KASAMA YUNG MGA INFO AT URL =====
const TOOLS = [
  { name: "ChatGPT", img: "chatgpt.webp", url: "https://chatgpt.com",
    tag: "AI assistant for questions, writing, brainstorming, coding and learning",
    overview: "ChatGPT is a conversational AI assistant from OpenAI. You type a question or task, and it replies in plain language, so you can keep refining the answer with follow-up messages.",
    features: ["Chat-style answers with follow-up questions", "Writing, brainstorming and summarizing", "Code help and debugging", "Can work with files and images on supported plans"],
    pros: ["Flexible across many subjects", "Easy to improve an answer by chatting"],
    cons: ["Can state wrong facts confidently", "Some features need a paid plan"],
    examples: ["Ask it to explain a hard topic in simpler words", "Brainstorm an outline for a report", "Have it quiz you before an exam"],
    rules: ["Check important facts against reliable sources", "Write your own final work", "Follow your school’s AI policy and cite AI help when required"] },

  { name: "Claude", img: "claude.png", url: "https://claude.ai",
    tag: "AI assistant for writing, reasoning, analysis and working with documents",
    overview: "Claude is an AI assistant from Anthropic. It is often used for careful writing, step-by-step reasoning and reading long documents.",
    features: ["Reads and summarizes long documents", "Writing, editing and analysis", "Coding help", "Asks clarifying questions when a task is unclear"],
    pros: ["Handles long text well", "Clear, well-organized answers"],
    cons: ["Can still make mistakes", "Usage limits apply to free access"],
    examples: ["Summarize a long article before reading it closely", "Get feedback on a draft paragraph", "Walk through an error in your code"],
    rules: ["Verify claims and numbers before using them", "Use it to understand, not to replace your own thinking", "Do not upload private or confidential files"] },

    { name: "Gemini", img: "gemini.png", url: "https://gemini.google.com",
    tag: "Google’s AI assistant for research, content, problem-solving and multimodal tasks",
    overview: "Gemini is Google’s AI assistant. It works with text, images and other inputs, and it connects with Google services.",
    features: ["Works with text, images and other inputs", "Connects with Google apps such as Docs and Gmail", "Research help and summaries", "Brainstorming and explanations"],
    pros: ["Fits well into a Google account and its tools", "Handles several kinds of input"],
    cons: ["Answers can be inaccurate or outdated", "Some features depend on region and plan"],
    examples: ["Explain a diagram from your notes", "Compare sources for a research topic", "Plan a weekly study schedule"],
    rules: ["Double-check facts and dates", "Name the sources you actually used", "Keep personal information out of your prompts"] },

    { name: "Grammarly", img: "grammarly.png", url: "https://www.grammarly.com",
    tag: "AI writing assistant for grammar, spelling, clarity and improvement",
    overview: "Grammarly checks what you write and suggests fixes for grammar, spelling, clarity and tone. It works in browsers and many writing apps.",
    features: ["Grammar and spelling checks", "Clarity and tone suggestions", "Works in browsers and many apps", "Generative writing help in some plans"],
    pros: ["Catches small errors quickly", "Explains why a change is suggested"],
    cons: ["May miss context or suggest awkward wording", "Advanced features are paid"],
    examples: ["Proofread an essay before submitting it", "Adjust the tone of a formal email", "Learn why a sentence is incorrect"],
    rules: ["Review each suggestion instead of accepting all", "Keep your own voice", "Avoid pasting private or sensitive text"] },

    { name: "DeepSeek", img: "deepseek.png", url: "https://www.deepseek.com",
    tag: "AI assistant for reasoning, coding, math problem-solving and analysis",
    overview: "DeepSeek is an AI assistant focused on reasoning, coding and math. Its reasoning mode can show the steps it took to reach an answer.",
    features: ["Step-by-step reasoning", "Coding help", "Math problem-solving", "General questions and analysis"],
    pros: ["Strong on logic, math and code tasks", "Shows its working in reasoning mode"],
    cons: ["Answers still need checking", "Read the privacy policy before sharing personal data"],
    examples: ["Check each step of a math solution", "Find the bug in a short program", "Break a hard problem into smaller parts"],
    rules: ["Verify results yourself, especially in math and code", "Do not share personal or school-private data", "Say when AI helped with your work"] },

    { name: "QuillBot", img: "quillbot.png", url: "https://quillbot.com",
    tag: "AI writing tool for paraphrasing, summarizing and grammar checking",
    overview: "QuillBot helps you rewrite, shorten and check text. It is best known for its paraphrasing and summarizing tools.",
    features: ["Paraphrasing with different modes", "Summarizer for long text", "Grammar checker", "Citation generator"],
    pros: ["Helps rephrase hard sentences", "Quick summaries for review"],
    cons: ["Paraphrasing can change the meaning", "Free use has limits"],
    examples: ["Simplify a hard sentence from your notes", "Summarize a reading to review key points", "Check grammar in a draft"],
    rules: ["Always cite the original source", "Never paraphrase to hide copied work", "Confirm the meaning stayed the same"] },

    { name: "Canva", img: "canva.png", url: "https://www.canva.com",
    tag: "Visual design platform for presentations, graphics, documents and creative content",
    overview: "Canva is a drag-and-drop design platform with templates for slides, posters, documents and social posts, plus built-in AI tools.",
    features: ["Templates for slides, posters and documents", "Drag-and-drop editor", "Built-in AI tools for text and images", "Team collaboration"],
    pros: ["Easy for beginners", "Large template library"],
    cons: ["Some assets and AI features need a paid plan", "Templates look alike if left unchanged"],
    examples: ["Design slides for a class report", "Make an infographic for a project", "Create a poster for a school event"],
    rules: ["Check licenses for images and music", "Credit your sources", "Label AI-generated images when required"] },

    { name: "CapCut", img: "capcut.png", url: "https://www.capcut.com",
    tag: "Video editing platform for creating, editing and enhancing videos",
    overview: "CapCut is a video editor for phones and computers. It offers trimming, effects, captions and AI-assisted tools for short videos.",
    features: ["Timeline editing, trimming and effects", "Automatic captions", "Templates and transitions", "AI-assisted editing tools"],
    pros: ["Beginner-friendly on phone and desktop", "Fast for short videos"],
    cons: ["Some effects and exports need a paid plan", "Large projects can be heavy on a phone"],
    examples: ["Edit a video presentation for class", "Add captions to a recorded report", "Make a short explainer clip"],
    rules: ["Use music and clips you have the right to use", "Ask permission before filming or posting others", "Say when a video was AI-edited if required"] }
];
const N = TOOLS.length;

// ===== POPUP (links with href="#", like Journey) =====
const popup = $("popup");
document.querySelectorAll('a[href="#"]').forEach((a) =>
  a.addEventListener("click", (e) => { e.preventDefault(); popup.classList.add("show"); }));
$("popupClose").addEventListener("click", () => popup.classList.remove("show"));
// ===== PERSISTENT STARFIELD (canvas) =====
const canvas = $("stars"), ctx = canvas.getContext("2d");
let W = 0, H = 0, stars = [], streaks = [];
function seedSky() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.round(Math.min(160, Math.max(50, (W * H) / 9000))); // scales with device
  // keep existing stars on resize (rescale), only add/remove the difference
  while (stars.length < count) stars.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + .3, v: Math.random() * .012 + .003, p: Math.random() * 6.28, s: Math.random() * 1.5 + .5 });
  stars.length = count;
  while (streaks.length < 3) streaks.push(newStreak(true));
}
function newStreak(init) {
  return { x: Math.random() * 1.2 - .1, y: init ? Math.random() : -.1, len: Math.random() * 90 + 60, sp: Math.random() * .25 + .2, a: Math.random() * .25 + .15 };
}
function drawSky(t, dt) {
  ctx.clearRect(0, 0, W, H);
  for (const s of stars) {
    s.y += s.v * dt; s.x += s.v * .4 * dt; // slow drift, wraps so positions stay consistent
    if (s.y > 1) s.y -= 1; if (s.x > 1) s.x -= 1;
    const a = .35 + .4 * Math.sin(t * .001 * s.s + s.p);
    ctx.fillStyle = "rgba(255,235,230," + a.toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.r, 0, 6.283); ctx.fill();
  }
  for (let i = 0; i < streaks.length; i++) { // faint light streaks
    const k = streaks[i];
    k.x += k.sp * .35 * dt; k.y += k.sp * dt;
    const x = k.x * W, y = k.y * H, g = ctx.createLinearGradient(x, y, x - k.len * .5, y - k.len);
    g.addColorStop(0, "rgba(255,170,150," + k.a + ")"); g.addColorStop(1, "rgba(255,170,150,0)");
    ctx.strokeStyle = g; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - k.len * .5, y - k.len); ctx.stroke();
    if (k.y > 1.15 || k.x > 1.2) streaks[i] = newStreak(false);
  }
}

// ===== ORBITING DOTS =====
const orbits = [];
const SLOW = 0.65; // 1 = original speed, lower = slower
document.querySelectorAll(".arc").forEach((arc) => {
  const dot = arc.querySelector(".dot"), outer = arc.classList.contains("arc-outer");
  orbits.push({ el: dot, arc: arc, rect: null, angle: outer ? -39.1 : -108.5, speed: (outer ? 8 : -12) * SLOW });
});
function placeDot(el, deg) {
  const r = deg * Math.PI / 180;
  el.style.left = 50 + 50 * Math.cos(r) + "%";
  el.style.top = 50 + 50 * Math.sin(r) + "%";
}
// When a dot leaves the screen, it jumps ahead along its orbit to where it comes back in
function measureOrbits() { orbits.forEach((o) => { o.rect = o.arc.getBoundingClientRect(); }); }
function dotVisible(o, deg) {
  const r = o.rect, a = deg * Math.PI / 180;
  const x = r.left + r.width * (.5 + .5 * Math.cos(a)), y = r.top + r.height * (.5 + .5 * Math.sin(a));
  return x >= 0 && x <= window.innerWidth && y >= 0 && y <= window.innerHeight;
}
function wrapOrbit(o) {
  if (!o.rect || dotVisible(o, o.angle)) return;
  const dir = o.speed > 0 ? 1 : -1;
  for (let i = 1; i <= 720; i++) {
    const a = o.angle + dir * i * .5;
    if (dotVisible(o, a)) { o.angle = a; return; }
  }
}

// ===== 3D CAROUSEL =====
const stage = $("stage"), dotsEl = $("dots");
const cards = TOOLS.map((t, i) => {
  const c = document.createElement("div");
  c.className = "card"; c.dataset.i = i;
  c.innerHTML = '<div class="in glass"><img src="' + t.img + '" alt="' + t.name + '" draggable="false"><span class="name">' + t.name + "</span></div>";
  stage.appendChild(c);
  const d = document.createElement("i"); dotsEl.appendChild(d);
  return c;
});
const dotEls = dotsEl.children;

let pos = 0, vel = 0, target = 0;   // start on the first tool; pos is a float
let dragging = false, lastWheel = 0, sel = -1, lastPos = NaN;
const stepPx = () => cards[0].offsetWidth * 0.62; // pixels of drag = one card

function layout() {
  for (let i = 0; i < N; i++) {
    let o = i - pos;
    o = ((o % N) + N + N / 2) % N - N / 2;          // wrap to [-2.5, 2.5)
    const ab = Math.abs(o), w = cards[0].offsetWidth;
    const op = ab <= 2 ? 1 - ab * .3 : Math.max(0, (2.5 - ab) / .5 * .4);
    const c = cards[i];
    c.style.transform = "translate3d(" + (o * w * .62).toFixed(1) + "px,0," + (-ab * 150).toFixed(1) + "px) rotateY(" + (-o * 36).toFixed(1) + "deg) scale(" + (1 - Math.min(ab, 2) * .1).toFixed(3) + ")";
    c.style.opacity = op.toFixed(3);
    c.style.zIndex = 100 - Math.round(ab * 10);
    c.style.visibility = op < .02 ? "hidden" : "visible";
    c.style.pointerEvents = op < .05 ? "none" : "auto";
    c.firstChild.style.filter = ab > .35 ? "blur(" + Math.min(ab, 2).toFixed(2) + "px)" : "none";
  }
  const s = ((Math.round(pos) % N) + N) % N;
  if (s !== sel) {
    sel = s;
    cards.forEach((c, i) => c.classList.toggle("sel", i === s));
    for (let i = 0; i < N; i++) dotEls[i].classList.toggle("on", i === s);
  }
}

// drag / swipe (mouse, touch, pen)
let startX = 0, lastX = 0, lastT = 0, moved = 0, downCard = null;
stage.addEventListener("pointerdown", (e) => {
  dragging = true; moved = 0; startX = lastX = e.clientX; lastT = e.timeStamp; vel = 0;
  downCard = e.target.closest(".card"); stage.classList.add("drag");
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener("pointermove", (e) => {
  if (!dragging) { tilt(e); return; }
  const dx = e.clientX - lastX, dt = Math.max(e.timeStamp - lastT, 1) / 1000;
  moved += Math.abs(dx);
  pos -= dx / stepPx();
  vel = vel * .6 + (-dx / stepPx() / dt) * .4;  // smoothed velocity in cards/second
  lastX = e.clientX; lastT = e.timeStamp;
});
function endDrag(e) {
  if (!dragging) return;
  dragging = false; stage.classList.remove("drag");
  if (moved < 6 && downCard) {                    // tap
    const i = +downCard.dataset.i;
    if (i === sel) { go("#info"); return; }
    let d = i - pos; d = ((d % N) + N + N / 2) % N - N / 2;
    target = Math.round(pos + d); vel = 0; return;
  }
  const v = Math.max(-8, Math.min(8, vel));
  target = Math.round(pos + v * .22);             // momentum, then snap
}
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);

// trackpad / wheel (horizontal gestures)
stage.addEventListener("wheel", (e) => {
  if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
  e.preventDefault();
  lastWheel = performance.now(); vel = 0;
  pos += e.deltaX / (stepPx() * 1.6);
  target = Math.round(pos);
}, { passive: false });

// keyboard
stage.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") { target = Math.round(target) + 1; e.preventDefault(); }
  else if (e.key === "ArrowLeft") { target = Math.round(target) - 1; e.preventDefault(); }
  else if (e.key === "Enter" || e.key === " ") { go("#info"); e.preventDefault(); }
});

// light tilt on the selected card (pointer only)
function tilt(e) {
  if (reduceMotion || e.pointerType === "touch") return;
  const r = cards[sel].getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
  const k = Math.max(-1, Math.min(1, Math.hypot(px, py) * 2)) < 1 ? 1 : 0;
  cards[sel].firstChild.style.setProperty("--ry", (px * 14 * k).toFixed(1) + "deg");
  cards[sel].firstChild.style.setProperty("--rx", (-py * 14 * k).toFixed(1) + "deg");
}
stage.addEventListener("pointerleave", () => cards.forEach((c) => { c.firstChild.style.setProperty("--rx", "0deg"); c.firstChild.style.setProperty("--ry", "0deg"); }));

// ===== GAMES: shared helpers =====
const shuffle = (a) => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const MARK = { ok: "✓", mid: "•", bad: "✗" };

// final score screen shared by all three activities
function showResult(body, o) {
  body.textContent = "";
  const r = mk("div", "res");
  r.appendChild(mk("div", "big", o.score + " / " + o.max));
  r.appendChild(mk("h4", "res-title", o.title));
  r.appendChild(mk("p", "res-msg", o.msg));
  body.appendChild(r);
  if (o.items && o.items.length) {
    const ul = mk("ul", "review");
    o.items.forEach((it) => {
      const li = mk("li");
      li.appendChild(mk("span", "mark " + it.k, MARK[it.k]));
      li.appendChild(document.createTextNode(" " + it.text));
      ul.appendChild(li);
    });
    body.appendChild(ul);
  }
  const act = mk("div", "actions");
  const again = mk("button", "pill-btn", o.againLabel || "Play again"); again.type = "button";
  again.addEventListener("click", o.again);
  const back = mk("a", "pill-btn ghost", "Back to activities"); back.href = "#features";
  act.append(again, back);
  body.appendChild(act);
  body.scrollTop = 0;
}

// ===== QUESTION BANKS =====
// To add a question, add one line/object to the right bank below. Nothing else needs to change.
//   Matching:   ["Term", "Meaning"]
//   Quiz:       { q: "Question", o: ["A", "B", "C", "D"], a: indexOfTheCorrectOption, why: "Explanation" }
//   Simulator:  { n: "Title", s: "Situation", c: [ { t: "Choice", p: 2 | 1 | 0, r: "Feedback" }, ... ] }
//               p: 2 = responsible, 1 = risky, 0 = irresponsible (give each scenario exactly one p: 2)
// How many items each play session uses:
const SET_SIZE = 6;   // pairs in one Matching set
const QUIZ_LEN = 7;   // questions in one quiz session
const SIM_LEN = 6;    // scenarios in one simulator session

const MATCH_BANK = [
  ["Artificial Intelligence", "Computer systems that do tasks that normally need human intelligence"],
  ["Machine Learning", "A way for computers to learn patterns from data instead of following only fixed rules"],
  ["Generative AI", "AI that creates new text, images, music or video"],
  ["Prompt", "The instruction or question you type to tell an AI what to do"],
  ["Chatbot", "A program that talks with people using text or voice"],
  ["Training Data", "The examples an AI learns from"],
  ["Algorithm", "A set of step-by-step instructions a computer follows"],
  ["Neural Network", "A computer model loosely inspired by how brain cells connect"],
  ["Natural Language Processing", "AI that helps computers understand and use human language"],
  ["Bias", "Unfair patterns in AI results that come from the data or the design"],
  ["Deepfake", "A fake image, video or audio made with AI to look real"],
  ["AI Literacy", "Understanding what AI can do, its limits, and how to use it wisely"],
  ["Fact-checking", "Verifying information with reliable sources"],
  ["Citation", "A note that credits the original source of an idea or fact"],
  ["Privacy", "Keeping personal information safe and not sharing it without permission"],
  ["Copyright", "Legal protection for the creator of an original work"],
  ["Plagiarism", "Presenting someone else’s work as your own"],
  ["ChatGPT", "A conversational AI assistant made by OpenAI"],
  ["Claude", "An AI assistant made by Anthropic, often used for long documents and careful writing"],
  ["Gemini", "Google’s AI assistant that works with text, images and other inputs"],
  ["DeepSeek", "An AI assistant focused on reasoning, coding and math"],
  ["Grammarly", "Checks grammar, spelling, clarity and tone in your writing"],
  ["QuillBot", "Paraphrases and summarizes text"],
  ["Canva", "Drag-and-drop design for slides, posters and graphics"],
  ["CapCut", "Video editor with automatic captions"]
];

const QUIZ_BANK = [
  { q: "What does “AI” stand for?", o: ["Automated Internet", "Artificial Intelligence", "Advanced Interface", "Applied Information"], a: 1,
    why: "AI means Artificial Intelligence: computer systems that perform tasks that normally need human intelligence." },
  { q: "An AI chatbot gives you a statistic that sounds convincing. What should you do first?", o: ["Use it right away", "Ask a friend if it sounds right", "Check it against a reliable source", "Add it to your report without a source"], a: 2,
    why: "AI can state wrong facts confidently. Always verify important facts with reliable sources before using them." },
  { q: "Which tool is mainly used to check grammar, spelling and tone?", o: ["CapCut", "Canva", "DeepSeek", "Grammarly"], a: 3,
    why: "Grammarly checks writing for grammar, spelling, clarity and tone. CapCut edits video and Canva is for design." },
  { q: "Your teacher says AI help must be disclosed. You used AI to brainstorm ideas. What is the best move?", o: ["Say nothing, since you wrote the final work", "Tell your teacher how you used AI", "Delete your chat history", "Blame a classmate"], a: 1,
    why: "Being open about how you used AI follows school policy and keeps your work honest." },
  { q: "Which is the most responsible way to use AI for homework?", o: ["Copy its answer and submit it", "Ask it to explain a hard topic, then write your own answer", "Let it finish the whole assignment", "Change a few words in its answer"], a: 1,
    why: "Use AI to understand a topic, not to replace your own thinking. The final work should be yours." },
  { q: "Why should you avoid pasting private details (full name, address, school records) into AI tools?", o: ["It makes the AI slower", "The details may be stored or seen by others", "AI cannot read names", "It uses up your internet data"], a: 1,
    why: "Information you share with an AI tool may be stored or reviewed. Keep personal and private data out of your prompts." },
  { q: "You paraphrased a paragraph with QuillBot. What must you still do?", o: ["Nothing. It is now your own idea", "Cite the original source", "Delete the original", "Add more synonyms"], a: 1,
    why: "Paraphrasing changes the wording, not the source of the idea. Always credit the original author." },
  { q: "What is a “prompt” when you use an AI tool?", o: ["The instruction or question you give the AI", "A warning message from the AI", "The AI’s final answer", "A password for your account"], a: 0,
    why: "A prompt is what you type to tell the AI what you want. Clear, specific prompts usually get more useful answers." },
  { q: "Which of these is an example of generative AI?", o: ["A calculator adding two numbers", "A tool that writes a new poem from your prompt", "A clock showing the time", "A flashlight app"], a: 1,
    why: "Generative AI creates new content, such as text, images, music or video, based on what you ask for." },
  { q: "How does machine learning mostly work?", o: ["Humans type in every answer by hand", "It finds patterns in large amounts of data", "It copies the first website it finds", "It works without any data"], a: 1,
    why: "Machine learning systems learn patterns from many examples, called training data, instead of following only fixed rules." },
  { q: "Why can an AI answer be wrong even when it sounds confident?", o: ["AI tools never use data", "AI predicts likely answers, so it can make mistakes or make things up", "Confident answers are always correct", "The internet was turned off"], a: 1,
    why: "AI writes the answer it predicts is most likely, not one it has verified. That is why you must double-check important facts." },
  { q: "You see a shocking video of a public figure that might be a deepfake. What should you do before sharing it?", o: ["Share it quickly so others see it first", "Check trusted news sources to see if it is real", "Assume it is true because it looks real", "Repost it with a funny caption"], a: 1,
    why: "Deepfakes can look very real. Verify with trusted sources first, because sharing fake content can harm real people." },
  { q: "You made a poster image with an AI image tool. What is the honest way to use it?", o: ["Say you drew it by hand", "Label it as AI-generated and follow the tool’s usage rules", "Hide the name of the tool", "Remove your name from the poster"], a: 1,
    why: "Being open about AI-made visuals, and checking the tool’s license, keeps your work honest and safe to use." },
  { q: "An AI tool was trained mostly on data from one group of people. What problem can this cause?", o: ["Bias: its results may be unfair to people who were left out", "The AI will become faster", "The AI will stop needing electricity", "Nothing, because AI is always fair"], a: 0,
    why: "AI learns from its training data. If the data leaves people out, the results can be biased or unfair." },
  { q: "Which tool is mainly used to design slides, posters and graphics?", o: ["Canva", "CapCut", "DeepSeek", "QuillBot"], a: 0,
    why: "Canva is a drag-and-drop design platform with templates for slides, posters and documents." },
  { q: "Which tool is mainly used to edit videos and add automatic captions?", o: ["Grammarly", "CapCut", "Canva", "Gemini"], a: 1,
    why: "CapCut is a video editor with trimming, effects and automatic captions." },
  { q: "Which company makes the AI assistant Claude?", o: ["Google", "OpenAI", "Anthropic", "Microsoft"], a: 2,
    why: "Claude is made by Anthropic. ChatGPT is made by OpenAI and Gemini is made by Google." },
  { q: "Which company makes ChatGPT?", o: ["Anthropic", "OpenAI", "Canva", "Grammarly"], a: 1,
    why: "ChatGPT is a conversational AI assistant made by OpenAI." },
  { q: "Which AI assistant is made by Google and connects with Google apps such as Docs and Gmail?", o: ["Gemini", "QuillBot", "Grammarly", "CapCut"], a: 0,
    why: "Gemini is Google’s AI assistant. It works with text, images and other inputs and connects with Google services." },
  { q: "Which AI assistant is known for step-by-step reasoning in coding and math?", o: ["Canva", "DeepSeek", "CapCut", "Grammarly"], a: 1,
    why: "DeepSeek focuses on reasoning, coding and math, and its reasoning mode can show the steps it took." },
  { q: "What is plagiarism?", o: ["Presenting someone else’s work or ideas as your own", "Using a dictionary", "Reading a book twice", "Asking a teacher for help"], a: 0,
    why: "Plagiarism means using another person’s work or ideas without giving them credit. Changing a few words does not fix it." },
  { q: "Which of these is the safest to type into an AI chatbot?", o: ["Your home address and phone number", "A general question like “How does photosynthesis work?”", "A classmate’s private photo", "Your account passwords"], a: 1,
    why: "General questions are safe. Keep personal details, other people’s information and passwords out of your prompts." },
  { q: "Which prompt will most likely give a useful answer?", o: ["“Help”", "“Explain photosynthesis in simple words for a Grade 8 student, with one example.”", "“Do my homework”", "“Tell me everything”"], a: 1,
    why: "Clear, specific prompts that give context and say what you want lead to better answers." },
  { q: "An AI was trained on older data. What might happen when you ask about very recent events?", o: ["It may give outdated or incomplete answers", "It will always know the latest news", "It will refuse to answer anything", "It will answer faster"], a: 0,
    why: "AI learns from data collected up to a certain point, so it can miss newer information. Check current facts with reliable sources." },
  { q: "What does “AI literacy” mean?", o: ["Knowing how to build a robot", "Understanding what AI can and cannot do, and using it wisely", "Memorizing every AI tool", "Avoiding all technology"], a: 1,
    why: "AI literacy is knowing how AI works at a basic level, what its limits are, and how to use it responsibly." },
  { q: "An AI gives you a source link for a fact, but the link does not open. What should you do?", o: ["Cite it anyway", "Look for the source yourself and confirm it exists before citing it", "Ask the AI for a new link and trust it", "Delete the whole topic"], a: 1,
    why: "AI can invent sources. Only cite sources you have found and read yourself." },
  { q: "Why should you check your school’s AI policy before using AI for schoolwork?", o: ["Rules about when and how AI is allowed can differ between classes and schools", "Policies are only for teachers", "It makes the AI work faster", "AI is banned everywhere"], a: 0,
    why: "Some tasks allow AI help and some do not. Following the policy, and asking when unsure, keeps you honest." },
  { q: "Which habit keeps your own thinking strong when you use AI?", o: ["Accepting the first answer without reading it", "Questioning the answer and comparing it with other sources", "Letting AI make every decision", "Copying and pasting everything"], a: 1,
    why: "Critical thinking means checking, comparing and deciding for yourself. AI should support your thinking, not replace it." },
  { q: "What is an algorithm?", o: ["A set of step-by-step instructions a computer follows", "A type of keyboard", "A kind of internet cable", "A school rule"], a: 0,
    why: "An algorithm is a list of steps for solving a problem. AI systems use algorithms to learn from data and make predictions." },
  { q: "Why do we cite sources?", o: ["To credit the original creator and let readers check the facts", "To make the paper longer", "To hide where an idea came from", "Only because teachers like it"], a: 0,
    why: "Citations give credit to the people who created the ideas and let your readers verify what you wrote." },
  { q: "Grammarly suggests many changes to your essay. What is the best way to use it?", o: ["Accept every suggestion without reading", "Review each suggestion and keep your own voice", "Ignore it completely", "Paste your private diary into it"], a: 1,
    why: "Grammarly is a helper. Reviewing each suggestion lets you learn from it and keep your own writing style." },
  { q: "You want to use a popular song in a school video you are editing in CapCut. What should you check first?", o: ["Whether you have the right to use that music", "How long the song is", "How loud the song is", "Nothing, all music is free"], a: 0,
    why: "Music and clips are protected by copyright. Use media you have the right to use and credit it." },
  { q: "Which statement about AI is true?", o: ["AI never makes mistakes", "AI can help you learn, but you are still responsible for your work", "AI always knows your teacher’s rules", "AI can replace studying completely"], a: 1,
    why: "AI is a useful helper, but you are responsible for checking its answers and for the work you submit." },
  { q: "Which kind of AI helps computers understand and respond in human language?", o: ["Natural language processing", "A printer driver", "A battery saver", "A screen protector"], a: 0,
    why: "Natural language processing (NLP) is what lets chatbots read your message and reply in everyday language." }
];

// p: 2 = responsible, 1 = risky, 0 = irresponsible
const SIM_BANK = [
  { n: "Essay deadline", s: "Your essay is due tomorrow and you are stuck. You have an AI chatbot open.", c: [
    { t: "Paste the prompt and submit the AI’s essay as yours.", p: 0, r: "This is academic dishonesty. Your teacher may detect it, and you learned nothing. You could fail the task or face discipline." },
    { t: "Ask the AI to explain the topic and suggest an outline, then write the essay yourself and mention the AI help if required.", p: 2, r: "You used AI as a study helper, understood the topic, and the work is truly yours. Being open about it keeps trust with your teacher." },
    { t: "Have the AI write a draft, then rewrite it in your own words.", p: 1, r: "Better than copying, but the ideas and structure still came from the AI. You should check facts, cite help where required, and do more of the thinking yourself." }
  ] },
  { n: "Unverified fact", s: "The AI gives you a date and a statistic for your report, and they sound very convincing.", c: [
    { t: "Copy them into your report as they are.", p: 0, r: "AI can make up facts. A wrong statistic can ruin your report’s credibility." },
    { t: "Look the facts up in a reliable source and cite that source.", p: 2, r: "Checking facts protects your work from errors, and citing the real source makes your report stronger." },
    { t: "Ask the AI “are you sure?” and trust its answer.", p: 1, r: "The AI can repeat the same mistake with confidence. Asking again is not the same as verifying with a trustworthy source." }
  ] },
  { n: "Classmates’ photos", s: "Your group wants to upload classmates’ photos and personal details to an AI tool to make a fun presentation.", c: [
    { t: "Upload everything. It is quicker.", p: 0, r: "Sharing other people’s photos and details without permission risks their privacy, and the data may be stored by the tool." },
    { t: "Ask for permission first and leave out personal details.", p: 2, r: "Respecting consent and privacy is exactly how responsible users behave. You still finish the project safely." },
    { t: "Upload only first names and photos.", p: 1, r: "Less risky, but photos are still personal data. You still need permission from the people in them." }
  ] },
  { n: "AI-generated poster", s: "You made a poster image with an AI image tool for a school event.", c: [
    { t: "Present it as your own hand-drawn artwork.", p: 0, r: "This misleads everyone about who made it. Passing AI work off as your own is dishonest." },
    { t: "Use it, label it as AI-generated, and check the tool’s usage rules.", p: 2, r: "Being transparent and checking licenses is the responsible way to use AI-made visuals." },
    { t: "Use it without a label and only say so if someone asks.", p: 1, r: "Hiding it until asked is risky. Label AI-generated work upfront when rules or honesty require it." }
  ] },
  { n: "Math homework", s: "You have ten math problems and one is really hard.", c: [
    { t: "Have the AI solve all ten and copy the answers.", p: 0, r: "You get the answers but not the skill, and you will struggle on the test where AI is not allowed." },
    { t: "Try them yourself first, then ask the AI to check your steps and explain your mistakes.", p: 2, r: "You practiced, found your errors, and learned the method. That is AI used for understanding." },
    { t: "Ask the AI for the final answer to the hard one, then copy its steps.", p: 1, r: "You may finish faster, but copying steps you do not understand will not help you solve similar problems later." }
  ] },
  { n: "Paraphrasing a source", s: "You found a useful paragraph on a website and want to use a paraphrasing tool on it.", c: [
    { t: "Paraphrase it and submit it without any citation.", p: 0, r: "Changing the words does not make the idea yours. This is still plagiarism." },
    { t: "Paraphrase it, check that the meaning stayed the same, and cite the original source.", p: 2, r: "You respected the original author and kept your work accurate and honest." },
    { t: "Paraphrase it and cite only if your teacher asks.", p: 1, r: "Citations should be included from the start, not only when someone asks." }
  ] },
  { n: "Group presentation", s: "Your group is making a presentation. A teammate pasted AI-written text into the slides without reading or changing it.", c: [
    { t: "Leave it. It looks fine and saves time.", p: 0, r: "Unchecked AI text can contain errors, and the whole group is responsible for what is presented." },
    { t: "Read it together, fix mistakes, check the facts, and rewrite parts in your own words.", p: 2, r: "Reviewing and improving AI text makes it accurate, and the final work becomes truly yours." },
    { t: "Fix the spelling and keep the rest as it is.", p: 1, r: "Spelling is only one problem. You still need to check the facts and make sure the ideas are your group’s own." }
  ] },
  { n: "Broken source link", s: "The AI gave you three sources for your report, but you cannot find one of them anywhere online.", c: [
    { t: "Cite all three anyway.", p: 0, r: "AI can invent sources that do not exist. Citing something you cannot find misleads your readers." },
    { t: "Search for each source, cite only the ones you can find and read, and replace the rest.", p: 2, r: "You verified your sources and only cited real ones. That is honest and strong research." },
    { t: "Keep it in the list but do not mention it in the text.", p: 1, r: "A source you cannot confirm still should not be in your list. Remove it or replace it with a real one." }
  ] },
  { n: "Suspicious video", s: "A classmate shares a shocking video of a teacher saying something awful. It might be a deepfake made with AI.", c: [
    { t: "Forward it to everyone right away.", p: 0, r: "Sharing a possible fake can hurt a real person and spread false information quickly." },
    { t: "Do not share it. Check trusted sources, and tell a teacher or another adult if it looks harmful.", p: 2, r: "Verifying first and reporting harmful content protects people and stops false information from spreading." },
    { t: "Share it only with close friends and tell them it might be fake.", p: 1, r: "It is still spreading. It is better to wait until you know it is real, or not share it at all." }
  ] },
  { n: "Personal details request", s: "A new AI app asks for your full name, school, home address and photos so it can “personalize” your experience.", c: [
    { t: "Fill in everything. It says it is for you.", p: 0, r: "Sharing this much personal data is risky because it may be stored, shared or leaked." },
    { t: "Share only what is truly needed, or skip the app, and ask a parent or teacher if you are unsure.", p: 2, r: "Protecting your personal information and asking a trusted adult is the safe, responsible choice." },
    { t: "Use your real name but a fake address.", p: 1, r: "Your name and photos are still personal data. Share as little as possible, and check whether the app is safe first." }
  ] },
  { n: "Test preparation", s: "You have a test tomorrow, and your teacher says AI tools will not be allowed during the test.", c: [
    { t: "Skip studying. You can ask the AI during the test.", p: 0, r: "Using AI when it is not allowed is cheating, and you would not have learned the lesson." },
    { t: "Ask the AI for practice questions, answer them yourself, then check your answers with your notes.", p: 2, r: "You used AI to practice, tested your own knowledge, and verified it with your notes." },
    { t: "Memorize the AI’s summary without checking it.", p: 1, r: "The summary may contain mistakes. Compare it with your notes or textbook before you memorize it." }
  ] },
  { n: "Writing feedback", s: "You ask Grammarly to check your essay, and it suggests many changes.", c: [
    { t: "Ask an AI to rewrite the whole essay and submit that instead.", p: 0, r: "That replaces your own work with the AI’s work, which is not honest." },
    { t: "Read each suggestion, accept the ones that help, and keep your own voice.", p: 2, r: "You learned from the feedback and kept the essay yours. That is the best way to use a writing helper." },
    { t: "Accept every suggestion without reading them.", p: 1, r: "Some suggestions can change your meaning or tone. Review each one so you stay in control." }
  ] },
  { n: "Background music", s: "You are editing a school video in CapCut and want to use a popular song.", c: [
    { t: "Use it. Everyone does.", p: 0, r: "Popular songs are protected by copyright. Using them without permission can cause problems." },
    { t: "Use music you have the right to use, such as free-to-use tracks, and credit the creator.", p: 2, r: "Respecting copyright and crediting creators is responsible, and your video stays safe to share." },
    { t: "Use the song but keep it very short.", p: 1, r: "A short clip can still break copyright rules. Choose music you are allowed to use." }
  ] },
  { n: "One-sided results", s: "You ask an AI to give examples of scientists, and almost all of the results are from one group of people.", c: [
    { t: "Use them as they are. The AI must be right.", p: 0, r: "AI can be biased because of the data it learned from. Accepting results without questioning them can spread unfair ideas." },
    { t: "Notice the bias, search for more varied sources, and mention the limitation.", p: 2, r: "Recognizing bias and looking for a wider range of sources makes your work fairer and more accurate." },
    { t: "Use them, but add a note that the results may be limited.", p: 1, r: "The note helps, but you can do better by searching for more varied examples." }
  ] },
  { n: "Article summary", s: "You asked an AI to summarize a long article for your report.", c: [
    { t: "Use the summary as your main source without opening the article.", p: 0, r: "The summary may leave out or change important points. You should not rely on it alone." },
    { t: "Use the summary to understand the topic, then read the article and cite it.", p: 2, r: "You used AI to get started, checked the original, and credited the real source." },
    { t: "Quote the summary and cite only the AI tool.", p: 1, r: "The original author deserves credit, and the AI summary may not be accurate. Read and cite the original article." }
  ] }
];

// ===== QUESTION DECKS: deal items without repeating =====
// Each bank is shuffled into a "deck" and dealt out, so questions never repeat inside a session,
// and a new session continues through the deck. It only reshuffles after every question was used.
const decks = {};
function deal(name, bank, n) {
  n = Math.min(n, bank.length);
  const out = [];
  while (out.length < n) {
    if (!decks[name] || !decks[name].length) {
      decks[name] = shuffle(bank.map((_, i) => i)).filter((i) => out.indexOf(i) < 0);
    }
    out.push(decks[name].pop());
  }
  return out.map((i) => bank[i]);
}

// ===== A. MATCHING TYPE =====
let matchSet = 0;   // which set the player is on (1, 2, 3 ...)
function initMatch() {
  const body = $("m-body"), stat = $("m-stat"), bar = $("m-bar");
  matchSet++;
  const pairs = deal("match", MATCH_BANK, SET_SIZE), total = pairs.length;
  const terms = shuffle(pairs.map((p, i) => ({ id: i, text: p[0] })));
  const defs = shuffle(pairs.map((p, i) => ({ id: i, text: p[1] })));
  let selBtn = null, done = 0, mistakes = 0, busy = false;
  const missed = new Set();
  body.textContent = "";
  const grid = mk("div", "m-grid"), cT = mk("div", "m-col"), cD = mk("div", "m-col");
  const fb = mk("p", "feedback", "Tap a term, then tap the meaning that matches it.");
  grid.append(cT, cD); body.append(grid, fb);
  const upd = () => { stat.textContent = "Set " + matchSet + " · Matched " + done + " / " + total + " · Mistakes " + mistakes; bar.style.width = (done / total * 100) + "%"; };
  const say = (cls, txt) => { fb.className = "feedback " + cls; fb.textContent = txt; };
  const mkBtn = (o, col) => { const b = mk("button", "m-item", o.text); b.type = "button"; b.dataset.id = o.id; col.appendChild(b); return b; };

  function finish() {
    const score = total - missed.size;
    stat.textContent = "Finished"; bar.style.width = "100%";
    showResult(body, {
      score: score, max: total,
      title: score === total ? "Perfect match!" : score >= 4 ? "Nice work!" : "Keep practicing!",
      msg: "You made " + mistakes + " mistake" + (mistakes === 1 ? "" : "s") + ". A pair counts toward your score only if you matched it correctly on the first try. Ready for a new set of terms?",
      again: initMatch, againLabel: "Next set"
    });
  }
  terms.forEach((o) => {
    const b = mkBtn(o, cT);
    b.addEventListener("click", () => {
      if (busy || b.disabled) return;
      if (selBtn) selBtn.classList.remove("sel");
      if (selBtn === b) { selBtn = null; say("", "Tap a term, then tap the meaning that matches it."); return; }
      selBtn = b; b.classList.add("sel"); say("", "Now tap the meaning that matches “" + o.text + "”.");
    });
  });
  defs.forEach((o) => {
    const b = mkBtn(o, cD);
    b.addEventListener("click", () => {
      if (busy || b.disabled) return;
      if (!selBtn) { say("", "Pick a term on the left first."); return; }
      const t = selBtn; selBtn = null;
      if (t.dataset.id === b.dataset.id) {
        t.classList.remove("sel"); t.classList.add("ok"); b.classList.add("ok"); t.disabled = true; b.disabled = true;
        done++; say("good", "Correct! That’s a match."); upd();
        if (done === total) setTimeout(finish, 800);
      } else {
        mistakes++; missed.add(+t.dataset.id); busy = true;
        t.classList.remove("sel"); t.classList.add("bad"); b.classList.add("bad");
        say("bad", "Not a match. Try again!"); upd();
        setTimeout(() => { t.classList.remove("bad"); b.classList.remove("bad"); busy = false; }, 650);
      }
    });
  });
  upd();
}

// ===== B. TAKE QUIZ =====
// shuffles the answer choices of one question and keeps track of where the correct one moved
const prepQuestion = (q) => {
  const o = shuffle(q.o.map((t, k) => ({ t: t, ok: k === q.a })));
  return { q: q.q, o: o.map((x) => x.t), a: o.findIndex((x) => x.ok), why: q.why };
};
function initQuiz() {
  const body = $("q-body"), stat = $("q-stat"), bar = $("q-bar");
  const QS = deal("quiz", QUIZ_BANK, QUIZ_LEN).map(prepQuestion);   // new random questions, new answer order
  let i = 0, score = 0;
  const log = [];
  function show() {
    const Q = QS[i];
    body.textContent = ""; body.scrollTop = 0;
    stat.textContent = "Question " + (i + 1) + " of " + QS.length + " · Score " + score;
    bar.style.width = (i / QS.length * 100) + "%";
    body.appendChild(mk("p", "q-text", Q.q));
    const expl = mk("div", "expl"); expl.hidden = true;
    const actions = mk("div", "actions"); actions.hidden = true;
    const nxt = mk("button", "pill-btn", i === QS.length - 1 ? "See results" : "Next question"); nxt.type = "button";
    actions.appendChild(nxt);
    const btns = Q.o.map((t, k) => {
      const b = mk("button", "opt", t); b.type = "button";
      b.addEventListener("click", () => answer(k));
      body.appendChild(b); return b;
    });
    body.append(expl, actions);
    function answer(k) {
      const ok = k === Q.a;
      btns.forEach((b, j) => { b.disabled = true; b.classList.add(j === Q.a ? "ok" : j === k ? "bad" : "dim"); });
      if (ok) score++;
      log.push({ k: ok ? "ok" : "bad", text: (i + 1) + ". " + Q.q + " Answer: " + Q.o[Q.a] + ". " + Q.why });
      expl.hidden = false; expl.className = "expl " + (ok ? "good" : "bad");
      expl.textContent = ""; expl.append(mk("b", null, ok ? "Correct!" : "Not quite."), document.createTextNode(Q.why));
      actions.hidden = false;
      stat.textContent = "Question " + (i + 1) + " of " + QS.length + " · Score " + score;
      bar.style.width = ((i + 1) / QS.length * 100) + "%";
      nxt.focus({ preventScroll: true });
      body.scrollTop = body.scrollHeight;
    }
    nxt.addEventListener("click", () => { i++; if (i < QS.length) show(); else finish(); });
  }
  function finish() {
    stat.textContent = "Finished"; bar.style.width = "100%";
    const r = score / QS.length;
    showResult(body, {
      score: score, max: QS.length,
      title: r === 1 ? "Perfect score!" : r >= .75 ? "Great job!" : r >= .5 ? "Good effort!" : "Keep learning!",
      msg: "Here is each question with the correct answer and why.",
      items: log, again: initQuiz
    });
  }
  show();
}

// ===== C. AI TEST SIMULATOR =====
const SIM_LABEL = { 2: "Responsible choice", 1: "Risky choice", 0: "Irresponsible choice" };
const SIM_CLS = { 2: "good", 1: "mid", 0: "bad" };
const SIM_OPT = { 2: "ok", 1: "mid", 0: "bad" };
function initSim() {
  const body = $("s-body"), stat = $("s-stat"), bar = $("s-bar");
  const QS = deal("sim", SIM_BANK, SIM_LEN);   // new random scenarios each session
  let i = 0, pts = 0;
  const log = [];
  function show() {
    const S = QS[i];
    body.textContent = ""; body.scrollTop = 0;
    stat.textContent = "Situation " + (i + 1) + " of " + QS.length + " · Points " + pts;
    bar.style.width = (i / QS.length * 100) + "%";
    body.appendChild(mk("div", "sc-name", S.n));
    body.appendChild(mk("p", "q-text", S.s));
    body.appendChild(mk("p", "feedback", "What would you do?")).style.textAlign = "left";
    const expl = mk("div", "expl"); expl.hidden = true;
    const actions = mk("div", "actions"); actions.hidden = true;
    const nxt = mk("button", "pill-btn", i === QS.length - 1 ? "See my summary" : "Next situation"); nxt.type = "button";
    actions.appendChild(nxt);
    const best = S.c.find((c) => c.p === 2);
    const btns = shuffle(S.c).map((c) => {
      const b = mk("button", "opt", c.t); b.type = "button";
      b.addEventListener("click", () => choose(c, b));
      body.appendChild(b); return b;
    });
    body.append(expl, actions);
    function choose(c, b) {
      btns.forEach((x) => { x.disabled = true; if (x !== b) x.classList.add("dim"); });
      b.classList.add(SIM_OPT[c.p]);
      pts += c.p;
      log.push({ k: SIM_OPT[c.p], text: S.n + ": " + SIM_LABEL[c.p] + ". " + c.r });
      expl.hidden = false; expl.className = "expl " + SIM_CLS[c.p];
      expl.textContent = ""; expl.append(mk("b", null, SIM_LABEL[c.p]), document.createTextNode(c.r));
      if (c.p < 2) expl.appendChild(mk("span", "best", "Best choice: " + best.t));
      actions.hidden = false;
      stat.textContent = "Situation " + (i + 1) + " of " + QS.length + " · Points " + pts;
      bar.style.width = ((i + 1) / QS.length * 100) + "%";
      nxt.focus({ preventScroll: true });
      body.scrollTop = body.scrollHeight;
    }
    nxt.addEventListener("click", () => { i++; if (i < QS.length) show(); else finish(); });
  }
  function finish() {
    const max = QS.length * 2, r = pts / max;
    stat.textContent = "Finished"; bar.style.width = "100%";
    showResult(body, {
      score: pts, max: max,
      title: r >= .85 ? "Responsible AI User" : r >= .5 ? "On the right track" : "Needs more practice",
      msg: r >= .85 ? "You made thoughtful, honest choices. Keep using AI to learn, not to shortcut."
        : r >= .5 ? "You made some good calls, but a few choices were risky. Review them below."
        : "Several choices could cause problems in school. Review each situation below and try again.",
      items: log, again: initSim
    });
  }
  show();
}

const GAMES = { match: { init: initMatch }, quiz: { init: initQuiz }, sim: { init: initSim } };

// ===== MOBILE MENU (hamburger) =====
const menuBtn = $("menuBtn"), menuNav = $("navLinks");
function setMenu(open) {
  document.body.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
menuNav.querySelectorAll(".nav-link").forEach((l) => l.addEventListener("click", () => setMenu(false)));
document.addEventListener("pointerdown", (e) => {
  if (document.body.classList.contains("menu-open") && !e.target.closest("#navLinks, #menuBtn")) setMenu(false);
});
window.addEventListener("keydown", (e) => {                       // Esc closes the menu first
  if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus({ preventScroll: true }); e.stopImmediatePropagation(); }
});
window.addEventListener("resize", () => { if (window.innerWidth > 767) setMenu(false); });

// ===== NAVIGATION (hash routes, no page reload, state is kept) =====
// #home -> #features (game hub) -> #match / #quiz / #sim
// #home -> #tools (AI tools carousel) -> #info      #about
// Back goes one step up. Carousel position is never reset.
const views = { home: $("v-home"), tools: $("v-tools"), features: $("v-features"), about: $("v-about") };
const navLinks = document.querySelectorAll(".nav-link[data-view]");
const GAME_IDS = ["match", "quiz", "sim"];
const VIEW_OF = { home: "home", tools: "tools", info: "tools", features: "features", match: "features", quiz: "features", sim: "features", about: "about" };
const NAV_OF  = { home: "home", tools: "home", info: "home", features: "features", match: "features", quiz: "features", sim: "features", about: "about" };
const BACK_OF = { tools: "#home", info: "#tools", features: "#home", match: "#features", quiz: "#features", sim: "#features", about: "#home" };
let current = "", swapTimer = 0;
const SWAP_MS = reduceMotion ? 0 : 220;   // how long the old page gets to fade out (keep in sync with --out in style.css)
function go(h) { if (location.hash !== h) location.hash = h; else render(); }
function route(h) { const k = h.slice(1); return k && VIEW_OF[k] ? k : "home"; }
function render() {
  setMenu(false);
  const v = route(location.hash);
  if (v === current) return;
  const prevView = current ? VIEW_OF[current] : "";
  current = v;
  const vw = VIEW_OF[v], game = GAME_IDS.includes(v);

  // 1) every other page starts leaving right now
  for (const k in views) if (k !== vw) { views[k].classList.remove("on"); views[k].inert = true; }
  // 2) the new page enters once the old one has faded (no wait on first load or when staying in the same page)
  clearTimeout(swapTimer);
  const show = () => { views[vw].classList.add("on"); views[vw].inert = false; };
  if (!prevView || prevView === vw || !SWAP_MS) show(); else swapTimer = setTimeout(show, SWAP_MS);

  document.body.classList.toggle("is-home", vw === "home");
  document.body.classList.toggle("is-tools", vw !== "home");
  document.body.classList.toggle("is-info", v === "info");
  document.body.classList.toggle("is-about", vw === "about");
  if (vw === "about") $("v-about").scrollTo({ top: 0, behavior: "instant" });
  $("hub").classList.toggle("off", game);
  GAME_IDS.forEach((id) => $("p-" + id).classList.toggle("on", id === v));
  navLinks.forEach((a) => a.classList.toggle("active", a.dataset.view === NAV_OF[v]));
  if (game) GAMES[v].init();
  if (v === "info") openInfo();
  else if (v === "tools") stage.focus({ preventScroll: true });
}
const li = (a) => a.map((x) => "<li>" + x + "</li>").join("");
const sec = (h, a) => "<section><h4>" + h + "</h4><ul>" + li(a) + "</ul></section>";
function openInfo() {
  const t = TOOLS[sel < 0 ? 0 : sel];
  $("infoLogo").src = t.img; $("infoLogo").alt = t.name + " logo";
  $("infoName").textContent = t.name; $("infoTag").textContent = t.tag;
  $("infoBody").innerHTML = '<p class="ov">' + t.overview + "</p>" + sec("Main features", t.features) + sec("Advantages", t.pros) +
    sec("Disadvantages", t.cons) + sec("How students can use it", t.examples) + sec("Use it responsibly", t.rules);
  $("infoBody").scrollTop = 0;
  $("infoLink").href = t.url;
}
document.querySelectorAll(".back-btn").forEach((b) => b.addEventListener("click", () => go(BACK_OF[current] || "#home")));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !searchOpen && current !== "home") go(BACK_OF[current] || "#home");
});
window.addEventListener("hashchange", render);

// ===== THE SINGLE ANIMATION LOOP =====
let last = performance.now();
function frame(now) {
  const dt = Math.min((now - last) / 1000, .05); // clamps tab-switch jumps
  last = now;

  if (!reduceMotion) {
    drawSky(now, dt);
    for (const o of orbits) {
      o.angle += o.speed * dt; wrapOrbit(o); placeDot(o.el, o.angle);
      // phones: hide any dot sitting in the top-left corner (uses its real on-screen position)
      const b = o.el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      o.el.style.visibility = (window.innerWidth <= 767 && cx < 100 && cy < 90) ? "hidden" : "";
    }
  }

  // carousel: critically damped spring toward the snap target
  if (!dragging && now - lastWheel > 140) {
    if (reduceMotion) { pos = target; vel = 0; }
    else {
      const k = 130, c = 21;
      vel += (k * (target - pos) - c * vel) * dt;
      pos += vel * dt;
      if (Math.abs(target - pos) < .0005 && Math.abs(vel) < .005) { pos = target; vel = 0; }
    }
  }
  if (pos !== lastPos) { lastPos = pos; layout(); }
  requestAnimationFrame(frame);
}

seedSky();
measureOrbits();
orbits.forEach((o) => placeDot(o.el, o.angle));
if (reduceMotion) drawSky(0, 0);
window.addEventListener("resize", () => { seedSky(); measureOrbits(); lastPos = NaN; if (reduceMotion) drawSky(0, 0); });
render();
layout();
requestAnimationFrame(frame);

// ===== SEARCH =====
// Index = the AI tools, their key points, the three activities, and the website sections.
function selectTool(i) { pos = target = i; vel = 0; lastPos = NaN; layout(); go("#info"); openInfo(); }
const SEARCH_ITEMS = [];
TOOLS.forEach((t, i) => {
  SEARCH_ITEMS.push({ type: "AI tool", title: t.name, desc: t.tag, kw: "ai tool assistant chatbot", run: () => selectTool(i) });
  t.features.forEach((p) => SEARCH_ITEMS.push({ type: "Topic", title: p, desc: "About " + t.name, kw: t.name + " learn learning materials", run: () => selectTool(i) }));
});
SEARCH_ITEMS.push(
  { type: "Activity", title: "Matching Type", desc: "Match AI terms and tools with their meanings", kw: "game match matching features activities terms definitions", run: () => go("#match") },
  { type: "Activity", title: "Take Quiz", desc: "Test your knowledge of AI and responsible use", kw: "game quiz test questions features activities score", run: () => go("#quiz") },
  { type: "Activity", title: "AI Test Simulator", desc: "Choose how to handle real situations with AI", kw: "game simulator simulation scenario responsible features activities", run: () => go("#sim") },
  { type: "Section", title: "Home", desc: "Back to the start", kw: "welcome landing start", run: () => go("#home") },
  { type: "Section", title: "Features", desc: "Games and learning activities", kw: "games activities matching quiz simulator practice", run: () => go("#features") },
  { type: "Section", title: "AI Tools", desc: "Swipe through all the AI tools", kw: "carousel compare tools learn", run: () => go("#tools") },
  { type: "Section", title: "About Us", desc: "Our purpose, learning approach and goal", kw: "about website purpose goal mission information", run: () => go("#about") },
  { type: "Section", title: "Journey", desc: "Lessons and simulations (coming soon)", kw: "journey activities learning materials lessons simulations practice",
    run: () => { popup.querySelector(".popup-text").textContent = "Coming soon"; popup.classList.add("show"); } }
);

const sBox = $("search"), sInput = $("searchInput"), sList = $("results"), sBtn = $("searchBtn"), sClear = $("searchClear");
const sPanel = sBox.querySelector(".search-panel");
let searchOpen = false, hits = [], active = 0;

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function runSearch(q) {
  const toks = norm(q).split(/\s+/).filter(Boolean);
  if (!toks.length) return [];
  return SEARCH_ITEMS.map((it) => {
    const title = norm(it.title), all = title + " " + norm(it.desc + " " + it.kw + " " + it.type);
    let score = 0;
    for (const t of toks) { if (!all.includes(t)) return null; score += title.startsWith(t) ? 4 : title.includes(t) ? 3 : 1; }
    return { it, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).slice(0, 8).map((x) => x.it);
}
function setActive(i) { active = i; Array.from(sList.children).forEach((li, j) => li.classList.toggle("on", j === i)); }
function pick(i) { const h = hits[i]; if (!h) return; closeSearch(false); h.run(); }
function renderResults() {
  const q = sInput.value;
  sPanel.classList.toggle("has-text", q.length > 0);
  hits = runSearch(q);
  sList.textContent = "";
  if (!q.trim()) { sList.classList.remove("show"); return; }
  sList.classList.add("show");
  if (!hits.length) {
    const li = document.createElement("li"); li.className = "empty";
    li.textContent = "No results for “" + q.trim() + "”. Try a tool name like Claude, or words like quiz.";
    sList.appendChild(li); return;
  }
  hits.forEach((h, i) => {
    const li = document.createElement("li"); li.setAttribute("role", "option"); li.style.animationDelay = i * 35 + "ms";
    [["r-title", h.title], ["r-desc", h.desc], ["r-type", h.type]].forEach(([c, txt]) => {
      const s = document.createElement("span"); s.className = c; s.textContent = txt; li.appendChild(s);
    });
    li.addEventListener("pointermove", () => { if (active !== i) setActive(i); });
    li.addEventListener("click", () => pick(i));
    sList.appendChild(li);
  });
  setActive(0);
}
function openSearch() {
  if (searchOpen) return;
  searchOpen = true; sInput.value = ""; renderResults();          // always starts blank
  sBox.inert = false; sBox.setAttribute("aria-hidden", "false"); sBtn.setAttribute("aria-expanded", "true");
  sBox.classList.add("open");
  sInput.focus({ preventScroll: true });
}
function closeSearch(refocus) {
  if (!searchOpen) return;
  searchOpen = false; sBox.classList.remove("open"); sBox.inert = true;
  sBox.setAttribute("aria-hidden", "true"); sBtn.setAttribute("aria-expanded", "false");
  sInput.blur(); if (refocus !== false) sBtn.focus({ preventScroll: true });
}
sBtn.addEventListener("click", () => (searchOpen ? closeSearch() : openSearch()));
$("searchDim").addEventListener("click", () => closeSearch());
sInput.addEventListener("input", renderResults);
sClear.addEventListener("click", () => { sInput.value = ""; renderResults(); sInput.focus({ preventScroll: true }); });
sInput.addEventListener("keydown", (e) => {
  if (e.key === "ArrowDown" && hits.length) { setActive((active + 1) % hits.length); e.preventDefault(); }
  else if (e.key === "ArrowUp" && hits.length) { setActive((active - 1 + hits.length) % hits.length); e.preventDefault(); }
  else if (e.key === "Enter") { pick(active); e.preventDefault(); }
});
sBox.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); closeSearch(); } });


// ===== ABOUT US: header fades while it scrolls away, copyright sits at the end of the page (all screen sizes) =====
(function () {
  const view = $("v-about"), head = view.querySelector(".tools-title");
  const mq = window.matchMedia("(max-width: 767px)");
  const foot = $("footer").cloneNode(true);       // same copyright + icons, placed after the last card
  foot.removeAttribute("id"); foot.classList.add("footer-inline");
  view.appendChild(foot);
  function update() {
    const st = view.scrollTop;
    const dist = Math.max(60, head.offsetTop + head.offsetHeight - (mq.matches ? 110 : 80));   // fully faded when it reaches the nav row
    head.style.setProperty("--hf", Math.max(0, 1 - st / dist).toFixed(3));
    document.body.classList.toggle("about-scrolled", st > 6);
  }
  view.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();


// ===== ABOUT US: MEET THE TEAM (scroll-based organizational chart) =====
// Built from the TEAM data below: edit names or roles here and the chart, connectors and search all follow.
// Styles live in style.css under "ABOUT US: MEET THE TEAM".
(function () {
  // Each member is either "Name" (shows the group's role) or { name, rank } (shows the rank instead, with a crown).
  // List members from highest rank to lowest: the order here is the order on the card.
  const TEAM = {
    leader: { name: "Kyle Andrei P. Malabanan", role: "Project Leader" },
    groups: [
      { title: "Developers", role: "Developer", icon: "code",
        members: [{ name: "Karl Russell A. Bunso", rank: "Lead Developer" },
                  { name: "Mark Jarome Yrreverre", rank: "CSS Developer" },
                  { name: "Kian Mark E. Gumba", rank: "HTML Developer" },
                  { name: "Cyrus M. Rosas", rank: "JavaScript Developer" }] },
      { title: "UI/UX Designers", role: "UI/UX Designer", icon: "pen",
        members: [{ name: "Kyle Andrei P. Malabanan", rank: "Lead Designer" },
                  { name: "Mark Jarome Yrreverre", rank: "UI/UX Designer" }] },
      { title: "Documentation Team", role: "Documentation", icon: "doc",
        members: [{ name: "Micaella M. Orellana", rank: "Documentation Lead" },
                  { name: "Fritz Aña V. Sarmiento", rank: "Documentation Specialist" },
                  { name: "Kylie A. Tasico", rank: "Assistant" }] },
      { title: "Presentation and Demonstration Team", role: "Presentation & Demonstration", icon: "screen",
        members: [{ name: "Kylie A. Tasico", rank: "Presentation Lead" },
                  { name: "Steven R. Necosia", rank: "Demonstration Specialist" }] }
    ]
  };

  // PHOTO LINKS: one link per person (used everywhere that person appears).
  // Replace each placeholder with a file in your project (e.g. "images/team/kyle.jpg") or a full URL (https://...).
  // Leave a link as "" (or if the image is missing) and the card shows the person's initials instead.
  const PHOTOS = {
    "Kyle Andrei P. Malabanan": "images/team/malabanan.jpg",
    "Kian Mark E. Gumba":       "images/team/gumba.jpg",
    "Mark Jarome Yrreverre":    "images/team/yrreverre.png",
    "Karl Russell A. Bunso":    "images/team/bunso.png",
    "Cyrus M. Rosas":           "images/team/rosas.jpeg",
    "Fritz Aña V. Sarmiento":   "images/team/sarmiento.png",
    "Micaella M. Orellana":     "images/team/orellana.png",
    "Kylie A. Tasico":          "images/team/tasico.jpeg",
    "Steven R. Necosia":        "images/team/necs.png"
  };

  const ICONS = {
    code:   '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    pen:    '<path d="M4 20l4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4zM14 7l3 3"/>',
    doc:    '<path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/>',
    screen: '<path d="M3 5h18v11H3zM8 21h8M12 16v5"/>',
    crown:  '<path d="M4 18h16M5 17 3 7l5 4 4-6 4 6 5-4-2 10z"/>',
    down:   '<path d="m6 9 6 6 6-6"/>'
  };
  const svg = (k) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[k] + "</svg>";

  // ---------- small reusable components ----------
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const HUES = [4, 10, 16, 22, 352, 358];           // coral-to-red range, matches the site palette
  const hueOf = (name) => { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return HUES[h % HUES.length]; };
  const initials = (name) => { const p = name.trim().split(/\s+/); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase(); };

  // Looks a person up in PHOTOS ignoring capitals, extra spaces and accents.
  const norm = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
  const PHOTO_BY_NAME = Object.fromEntries(Object.entries(PHOTOS).map(([k, v]) => [norm(k), v]));
  const warned = new Set();
  const warnOnce = (msg) => { if (!warned.has(msg)) { warned.add(msg); console.warn("[Meet the Team] " + msg); } };

  // ===== AVATAR (FIXED) =====
  // Fixes: no more loading="lazy" (hidden views can stop lazy images from ever loading),
  // cached images are detected right away, and the image has its own inline layout styles,
  // so the photo still shows even if the CSS for .tm-avatar img is missing.
  function Avatar(name) {                           // same person = same color + same photo everywhere
    const a = el("span", "tm-avatar", initials(name));
    a.style.setProperty("--h", hueOf(name)); a.setAttribute("aria-hidden", "true");
    a.style.position = "relative"; a.style.overflow = "hidden";
    const src = PHOTO_BY_NAME[norm(name)];
    if (src === undefined) warnOnce('No entry in PHOTOS for "' + name + '". The name in PHOTOS must match the name in TEAM exactly (middle initials included).');
    if (src) {                                      // photo sits on top of the initials; if it fails to load, the initials show
      const img = el("img"); img.alt = ""; img.decoding = "async";
      img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s;";
      const show = () => { img.classList.add("is-loaded"); img.style.opacity = "1"; };
      img.addEventListener("load", show);
      img.addEventListener("error", () => { warnOnce('Photo for "' + name + '" could not be loaded: ' + img.src + ' (wrong path, wrong file name, or not a real JPG/PNG)'); img.remove(); });
      img.src = src; a.appendChild(img);
      if (img.complete && img.naturalWidth) show();   // image was already cached
    }
    return a;
  }

  function MemberCard(name, role, lead, ranked) {
    const card = el("div", "tm-card" + (lead ? " glass" : ""));
    const txt = el("div", "tm-text");
    txt.appendChild(el("span", "tm-name", name));
    const r = el("span", "tm-role" + (ranked ? " tm-role--rank" : ""));
    if (lead || ranked) r.insertAdjacentHTML("afterbegin", svg("crown"));
    r.appendChild(document.createTextNode(role));
    txt.appendChild(r);
    card.append(Avatar(name), txt);
    return card;
  }
  function TeamPanel(group, index) {
    const team = el("div", "tm-team"); team.dataset.reveal = ""; team.dataset.i = index;
    const panel = el("div", "tm-panel glass");
    const head = el("div", "tm-head");
    const icon = el("span", "tm-icon"); icon.innerHTML = svg(group.icon);
    head.append(icon, el("h3", "tm-team-title", group.title));
    const list = el("ul", "tm-members");
    group.members.forEach((m, i) => {
      const { name, rank } = typeof m === "string" ? { name: m } : m;
      const li = el("li"); li.style.setProperty("--i", i);
      li.appendChild(MemberCard(name.trim(), rank || group.role, false, !!rank)); list.appendChild(li);
    });
    panel.append(head, list); team.appendChild(panel);
    return team;
  }

  // ---------- build and place inside About Us (before the copyright footer) ----------
  const view = $("v-about");
  if (!view) return;
  const root = el("section", "tm"); root.setAttribute("aria-labelledby", "tmTitle");

  const intro = el("header", "tm-intro"); intro.dataset.reveal = "";
  const h2 = el("h2", "tm-title", "Meet the People Behind the Website"); h2.id = "tmTitle";
  const cue = el("button", "scroll-cue glass"); cue.type = "button"; cue.setAttribute("aria-label", "Scroll down to the organizational chart");
  cue.dataset.scrollTarget = ".tm-chart"; cue.innerHTML = svg("down");
  intro.append(el("p", "tm-eyebrow", "The Team"), h2, cue);

  const leader = el("div", "tm-leader"); leader.dataset.reveal = "";
  leader.appendChild(MemberCard(TEAM.leader.name, TEAM.leader.role, true));

  const branches = el("div", "tm-branches");
  TEAM.groups.forEach((g, i) => branches.appendChild(TeamPanel(g, i)));

  const chart = el("div", "tm-chart");                // static wrapper = a stable scroll target (the cards inside animate)
  chart.append(leader, branches);
  root.append(intro, chart);
  view.insertBefore(root, view.querySelector(".footer-inline"));

  // ---------- scroll-triggered reveal, one level at a time ----------
  const wide = window.matchMedia("(min-width: 1024px)");
  const targets = root.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    targets.forEach((t) => t.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        const t = en.target;
        // side-by-side teams cascade left to right; stacked teams simply reveal as you reach them
        if (t.dataset.i != null) t.style.setProperty("--d", wide.matches ? t.dataset.i * 130 + "ms" : "0ms");
        t.classList.add("is-in"); io.unobserve(t);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    targets.forEach((t) => io.observe(t));
  }

  // ---------- smooth scrolling ----------
  // Every arrow carries data-scroll-target="<selector>". CSS scroll-margin-top on the targets keeps them clear of the fixed nav.
  const smooth = (node) => node.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  view.querySelectorAll("[data-scroll-target]").forEach((btn) =>
    btn.addEventListener("click", () => { const t = view.querySelector(btn.dataset.scrollTarget); if (t) smooth(t); }));

  // findable from the existing search box (by section name, role, or any member's name)
  const names = [...new Set([TEAM.leader.name].concat(...TEAM.groups.map((g) => g.members.map((m) => (typeof m === "string" ? m : m.name).trim()))))].join(" ");
  SEARCH_ITEMS.push({ type: "Section", title: "Meet the Team", desc: "The people who built this website",
    kw: "team members people developers designers documentation presentation leader organization chart " + names,
    run: () => { go("#about"); setTimeout(() => smooth(root), 350); } });
})();
