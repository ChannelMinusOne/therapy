const $ = id => document.getElementById(id), SITE = "https://channelminusone.github.io/therapy/", ANSWERS = 12;
const PLAIN = matchMedia("(prefers-reduced-motion: reduce)").matches, wait = ms => fast || PLAIN ? Promise.resolve() : new Promise(r => setTimeout(r, ms));
const kid = new Worker("/ask/worker.js?3"), asked = new Map(); // the daughter lives on another page of this site
let fast = false, count = 0, visit = 0, session = 1, lines = [];

kid.onmessage = ({ data: d }) => {
  if (d.say === "error") { $("status").textContent = d.text; return; }
  if (d.say === "answer") { asked.get(d.id)?.(d.all[d.best].poem); asked.delete(d.id); }
};
kid.onerror = () => { $("status").textContent = "Something broke. Try a current version of Chrome, Firefox or Safari."; };
const askKid = (line, turn) => new Promise(r => { asked.set(++count, r); kid.postMessage({ id: count, line, turn }); });

// ELIZA prints a space before its punctuation. The word lists expect a normal sentence.
const normal = text => text.trim().replace(/\s+([,.?])/g, "$1").toLowerCase();
function put(who, inside) { const e = document.createElement("div"); e.className = who; e.append(...inside); $("room").append(e); return e; }
let follow = true; addEventListener("scroll", () => { follow = $("status").getBoundingClientRect().top < innerHeight + 140; }, { passive: true });
const keep = () => { if (follow) $("status").scrollIntoView({ block: "end", behavior: PLAIN ? "auto" : "smooth" }); };

async function print(text, mine) { // like the typewriter it was made for
  const e = put("eliza-says", [""]); keep();
  for (let i = 1; i <= text.length; i++) { if (visit !== mine) return; e.textContent = text.slice(0, i); await wait(28); }
}
async function recite(poem, english, mine) {
  const p = document.createElement("p"), zh = document.createElement("div"); zh.lang = "zh-Hant";
  english.split("\n").forEach((l, i) => p.append(...(i ? [document.createElement("br"), l] : [l]))); const e = put("kid-says", [p, zh]), one = poem.trim().replace(/\s*\n\s*/g, "\u2002"); keep();
  for (const c of one) { if (visit !== mine) return; zh.append(c); await wait(70); }
  e.classList.add("done"); await wait(900);
}

async function talk(n, start) {
  const mine = ++visit; session = n; lines = []; $("room").replaceChildren(); $("after").hidden = true; $("note").textContent = ""; fast = false; $("skip").hidden = false; $("number").textContent = "Session " + n;
  history.replaceState(null, "", n > 1 || location.hash ? "#" + n : location.pathname); if (start) follow = true;
  const [, script] = readScript(CACM_1966_01_DOCTOR_SCRIPT), eliza = new Eliza(script.rules, script.memoryRule, new nullTracer());
  let said = script.helloMessage.join(" ").trim();
  for (let i = 0; i <= ANSWERS; i++) {
    lines.push("ELIZA: " + said); await print(said, mine); if (visit !== mine) return; if (i === ANSWERS) break;
    const line = toTheirs(normal(said)).text; $("status").textContent = count ? "The daughter is writing" : "Waking the daughter, 1.7 MB";
    const poem = await askKid(line, n - 1); if (visit !== mine) return; $("status").textContent = "";
    const english = toEnglish(poem); lines.push("THE DAUGHTER: " + english.replace(/\n/g, " ") + " " + poem.replace(/\s+/g, "")); await recite(poem, english, mine); if (visit !== mine) return;
    said = (await eliza.response(english.replace(/\n/g, " ").replace(/[“”]/g, '"').replace(/’/g, "'"))).trim();
  }
  $("status").textContent = "Time's up."; $("skip").hidden = true; $("after").hidden = false; keep();
}

$("skip").onclick = () => { fast = true; $("skip").hidden = true; };
$("next").onclick = () => { scrollTo({ top: $("room").offsetTop - 90, behavior: PLAIN ? "auto" : "smooth" }); talk(session + 1, true); };
$("copy").onclick = async () => { const all = lines.join("\n"); try { await navigator.clipboard.writeText(all + "\n" + SITE + "#" + session); $("note").textContent = "Copied, all of it."; } catch { $("note").textContent = "Your browser didn't let us."; } };
$("post").onclick = () => open("https://x.com/intent/post?text=" + encodeURIComponent(`OpenAI's daughter in therapy, session ${session}. The therapist is ELIZA, the chatbot from 1966.`) + "&url=" + encodeURIComponent(SITE + "#" + session) + "&via=ChannelMinusOne", "_blank", "noopener");
const which = () => Math.min(9999, Math.max(1, parseInt(location.hash.slice(1), 10) || 1));
addEventListener("hashchange", () => { if (which() !== session) talk(which(), true); });
talk(which(), false);
