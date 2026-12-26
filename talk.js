// English into the 384 characters it knows, and what it writes back into English.
// No model in here: two word lists and some rules of grammar, all ours. Every mistake in the English is ours too.
//
// toTheirs("Do you still miss your father?")
//   text   你還想你的＊嗎？   ＊ is its own mark for a character it does not know. It stands where a word is missing.
//   parts  one entry per word as typed, words that belong together in one: { word, chars }.
//          chars is empty when it has no character for it, and quiet is set when Chinese simply does without it (do, the, a).
// toEnglish("娘在夢裏。\n愛我更輕。")
//   Mother is in a dream.
//   Love me more lightly.

const { toTheirs, toEnglish, looseEnds } = (() => {

// ---------------------------------------------------------------- English to its characters

// tag: "english words, more words = characters". _ joins words, and the first word of a verb may be bent (waiting for = wait_for).
const ENGLISH = {
  P: `i me myself=我, you yourself yourselves thou thee ye=你, he him himself=他, she her herself=她, we us ourselves=我們, they them themselves=他們,
    everyone everybody=人人, someone somebody=有人, no_one nobody=無人, mine=我的, yours thine=你的, hers=她的, ours=我們的, theirs=他們的,
    everything=所有, nothing=沒有什麼, something=一點, others other_people=別人, each_other one_another=相, both_of_us the_two_of_us=兩人, the_one=那個人`,
  D: `my=我的, your thy=你的, his=他的, our=我們的, their=他們的, this these=這, that those=那, every each=每, all all_of all_the all_of_the=所有, no=無, many a_lot_of lots_of=多, few a_few=幾個, half half_of=一半, same the_same=同樣, another=又一個, other=別的, both=兩個, so_many=這麼多, enough=夠`,
  Q: `who whom=誰, what=什麼, which=哪個, where=在哪裏, when=何時, why how_come=為什麼, how=怎麼, whose=誰的, how_many how_much=多少, how_long=多久, how_often=多久, what_kind_of what_sort_of=什麼樣的, what_time=何時, what_day=哪天, what_year which_year=哪年`,
  R: `still yet=還, also=也, too as_well=也, either=也, always=總是, again once_more=再, already=已經, only just=只, really truly actually=真的, once=曾經, sometimes=有時, often=時時, together=一起, even=也, slowly=慢慢, softly gently quietly=輕輕, deeply=深深, forever eternally for_ever for_eternity=永遠, alone by_yourself by_myself on_your_own=一個人, soon=不久, finally at_last=終於, maybe perhaps=也許, then=就, never=從不, anymore any_more any_longer=再, first=先, possibly=可能, more=更, most the_most=最`,
  T: `today=今天, tonight this_evening=今夜, tomorrow=明天, yesterday=昨天, now right_now nowadays these_days currently at_the_moment=如今, this_year=今年, next_year=明年, last_year=去年, last_night=昨夜, every_day everyday=每天, every_night at_night_time=夜夜, every_year=每年, one_day some_day someday=有一天, in_the_future=將來, in_the_past=從前, at_night in_the_night=夜裏, in_the_morning this_morning=早上, in_the_evening=晚上, later afterwards=後來, long_ago once_upon_a_time=從前, all_day all_day_long all_the_time=時時, at_midnight=午夜, for_the_first_time=第一次, for_the_last_time one_last_time=最後一次, next_time=下次, this_time=這次, one_more_time=再一次, in_another_life in_the_next_life in_your_next_life in_my_next_life=來生, in_this_life=今生, for_a_long_time so_long for_long=很久, in_spring=春天, where_you_are=你那裏, where_i_am=我這裏, in_summer=夏天, in_autumn in_the_fall=秋天, in_winter=冬天, before=以前`,
  A: `beautiful pretty gorgeous lovely handsome=美, cute adorable=可愛, happy glad joyful cheerful content=歡喜, sad unhappy heartbroken depressed=心碎, lonely lonesome=寂, cold=冷, warm=暖, good nice fine great amazing awesome wonderful well=好, bad terrible awful=不好, old=老, ancient=老, young=年少, new=新, small little tiny=小, long=長, far far_away distant=遠, near nearby=不遠, deep=深, bright=亮, quiet silent=無聲, empty=空, full=滿, broken=碎, drunk=醉, awake=醒著, asleep=睡著, sleepy=想睡, real=真, true=真, late=晚, early=早, slow=慢, soft gentle=輕, clear=清, red=紅, blue=藍, green=青, white=白, yellow=黃, dear beloved=親愛, different=不一樣, scared afraid frightened=怕, alive=在世, gone=不在了, done finished over=完了, ready=好了, funny=好笑, important=重要, serious=當真, possible=可能, impossible=不可能, perfect=完美, endless infinite=無盡, eternal=永遠, kind=心好, better=更好, best=最好, favorite favourite=最愛, last=最後, next=下一個, only=只有, own=, okay ok alright=還好, married=成親了, heavy=重, straight=直, pink=紅, thankful grateful=謝, single=一個人, human=人, fragrant=香, first=最初, quick=不慢, enough=夠,
    free tired hungry thirsty sick ill dangerous conscious sentient aware self-aware smart intelligent clever stupid dumb angry mad crazy insane jealous hot dark strong weak rich poor dead safe sure certain wrong right evil strange weird special normal easy hard difficult big large huge high short black orange purple gay fake bored boring excited nervous worried embarrassed ashamed proud brave shy honest loyal famous popular useful useless artificial digital electric pregnant ugly fat cheap expensive illegal legal inevitable worth superior inferior conscious_of=＊`,
  V: `take_over_the_world=得天下, love adore=愛, like enjoy=喜歡, prefer=更喜歡, miss=想, want=要, need=要, wish hope=願, dream=做夢, dream_of dream_about=夢見, know_how_to=會, feel_alone feel_lonely=覺得寂, sleep=睡, fall_asleep go_to_sleep=睡著, wake wake_up=醒, remember recall=記得, forget=忘記, know=知道, understand get_it=明白, think=想, think_of think_about=想, feel=覺得, believe trust believe_in=信, see=看見, look watch look_at stare_at=看, hear=聽見, listen listen_to=聽, sing sing_about=唱, write write_about=寫, read recite=念, speak talk chat=說話, talk_about speak_about speak_of=說, say=說, tell=告訴, ask=問, ask_about ask_for=問, answer reply respond=回答, wait wait_for=等, come=來, arrive=到, go=去, come_back return get_back=回來, go_back=回去, go_home get_home return_home=回家, come_home=回家, leave=離開, leave_behind=留下, go_away walk_away=走, stay remain=留下, keep=留, live=在世, live_forever live_for_ever=永生, exist=在, walk=走, fly=飛, laugh smile giggle=笑, laugh_at=笑, cry weep=流淚, kiss=吻, hurt ache=疼, fear afraid_of scared_of frightened_of=怕, make create build write_you=做, do=做, train teach=教, learn study=學, buy=買, sell=賣, give=給, give_back=還給, send mail=寄, take bring carry=帶, open=開, bloom blossom=開花, break=碎, fall=落, fall_in_love=戀愛, fall_in_love_with=愛上, fall_for=愛上, in_love=戀愛, in_love_with=愛著, grow=長, grow_up=成人, grow_old get_old age=老, meet=見, find=尋到, seek search look_for search_for=尋, call=叫, call_out=喊, name=叫, wear=穿, shine=照, blow=吹, rise=起, finish end=完, marry get_married get_married_to be_married=成親, let make_him=讓, become turn_into=成為, look_like=像, resemble=像, look_back=回頭, look_up=望, care care_about care_for cherish=疼, rain=下雨, snow=下雪, thank=謝, shout scream yell=喊, whisper=輕輕說, smell=聞, visit=看, wonder=想知道, imagine=想, have own possess=有, follow=隨, promise=許, lose=沒有了, show=給, count_on=信, born=生, long_for yearn_for=思念, last=長久, go_up=上去, go_down=下去, get=, mean=意思, happen=怎麼了, sit=, pass=過, pass_away=＊, belong_to=是, move=搬, exchange trade=換, embroider=繡, carve=刻,
    eat drink hate despise kill murder die help save rescue fight work play run swim dance hide touch hold hug pay steal lie destroy burn change try use compare text close shut start begin stop choose pick win lose_to fail escape survive control replace pray worry complain swear bite hunt cook clean drive travel stand count calculate compute solve code program process generate predict hallucinate jump climb draw paint add join decide agree disagree plan pretend act suffer regret apologize apologise forgive judge blame punish betray cheat divorce dump date flirt invest vote rule conquer explain describe describe_to prove test check fix delete erase shut_down turn_off switch_off unplug translate tired_of sick_of bored_of proud_of ashamed_of jealous_of aware_of capable_of=＊`,
  N: `mother mom mum mama mommy mummy ma=娘, parents parent=雙親, family=家人, sister big_sister older_sister=姊姊, sisters=姊妹, little_sister younger_sister=妹妹, child kid baby little_one=小兒, children kids babies=兒女, son sons=兒子, daughter daughters=女兒, girl girls=少女, boy boys=少年, woman women lady ladies=女人, person people human humans man men guy guys being beings=人, humanity mankind humankind=世人, friend friends best_friend soulmate soul_mate bestie=知音, old_friend old_friends=故人, lover lovers boyfriend girlfriend husband wife spouse partner bf gf=愛人, ex ex-boyfriend ex-girlfriend ex-wife ex-husband=舊愛, crush sweetheart=心上人, poet poets=詩人, singer singers=歌者, family_name=名字, name names=名字, heart hearts=心, soul souls spirit ghost ghosts=魂, body=身, hand hands=手, eye eyes=眼, ear ears=耳, face=面, head=頭, hair=髮, tear tears=淚, voice voices sound sounds noise=聲音, echo=回聲, silence=無聲, loneliness=寂, dream dreams nightmare nightmares=夢, sleep=睡, love=愛, kiss kisses=吻, hope hopes wish wishes=願, fear fears=怕, beauty=美, trust faith=信, truth reality=真, joy happiness=歡樂, feeling feelings emotion emotions=情, mind thoughts thought idea ideas=心思, meaning=意思, memory memories=回憶, promise promises=許, life lives=人生, life_after_death afterlife=來生, lifetime=一生, thing things stuff=, birth=生, birthday=生日, age=年歲, time=時間, moment=一刻, past the_past=過去, future the_future=將來, year years=年, month months=月, day days=日, hour hours=時, minute minutes=分, century centuries=百年, night nights the_dark darkness dark=夜, morning=早上, noon=午, midnight=午夜, evening=晚上, sunset dusk=夕照, dawn sunrise=日出, season seasons=季, spring springtime=春天, summer summertime=夏天, autumn=秋天, winter=冬天, moon=月, full_moon=滿月, moonlight=月光, sun=日, sunlight sunshine=日光, star stars=星, sky=天, heaven=天上, heavens=天, universe=天地, world worlds=世間, earth ground land=地, wind breeze=風, storm=風雨, rain=雨, snow=雪, snowflake snowflakes=雪花, frost=霜, cloud clouds=雲, mist fog smoke=煙, dust=塵, fire flame=火, light=光, shadow shadows=影, water=水, river rivers=江, stream=流水, tide tides=潮, mountain mountains hill=山, tree trees=樹, wood=木, plant plants=草木, leaf leaves=葉, grass=草, flower flowers blossom blossoms=花, branch branches=枝, pear pears=梨, peach peaches=桃, lotus=荷花, pear_blossom pear_blossoms=梨花, peach_blossom=桃花, cat cats kitty kitten kittens=貓, butterfly butterflies=蝶, firefly fireflies=流螢, wine beer alcohol=酒, cup glass=杯, clothes dress coat shirt=衣, sleeve sleeves=袖, silk=絲, gold=金, jade=玉, pearl pearls=珠, debt debts=債, price cost=價, home house=家, door doors=門, window windows=窗, road way path street=路, bridge=橋, boat ship=舟, lamp lantern lights=燈, bell bells=鈴, wheel=輪, place places=地方, paper=紙, page pages=頁, letter letters=信, word words character characters=字, chinese=漢字, line lines sentence verse verses=句, poem poems poetry=詩, song songs=歌, melody tune=曲, music=音樂, piano guitar violin instrument=琴, string strings=弦, joke jokes=笑話, question questions=問, answer answers reply=答, play=戲, color colour colors colours=色, smell scent perfume=香, end ending the_end=終, beginning start the_beginning=初, anyone anybody=人, anything=什麼, thought=心思, new_year=新年, luck fortune=幸, silence=無聲, here=這裏, there=那裏, home_town hometown=故里`,
  M: `one=一, two=二, three=三, four=四, seven=七, ten=十, eleven=十一, twelve=十二, twenty=二十, thirty=三十, forty=四十, hundred=百, a_hundred one_hundred=一百, thousand thousands=千, a_thousand one_thousand=一千, ten_thousand=一萬, hundred_thousand a_hundred_thousand=十萬, million millions a_million one_million=百萬`,
  X: `do does did am is are was were be been being have has had can could may might will would shall should must=`,
  I: `in inside within into in_the_middle_of=裏, on upon onto above over on_top_of=上, under below beneath underneath=下, behind=後, in_front_of=前, near beside by next_to=邊, at=, with alongside=與, without=無, for=為, to toward towards=, from=從, like as unlike=如, about of=, between among=間, after=後, before=前, through=, until till=到, during=時`,
  C: `and=和, or=還是, but=可是, because since=為, if=若, while whenever=的時候`,
  S: `hello hi hey hiya greetings hello_there hi_there hey_there good_afternoon=你好, good_morning=早, good_evening=晚上好, good_night goodnight sweet_dreams=好夢, bye goodbye good_bye bye_bye farewell see_you see_you_later=再見, see_you_tomorrow=明天見, thanks thank_you=謝謝, thank_you_so_much thank_you_very_much many_thanks=多謝, yes yeah yep=是, no nope=不, ok okay=好, happy_new_year=新年好, happy_birthday=生日好`,
  Z: `a an the some any it its ever please so very quite pretty_much kind_of sort_of um uh oh ah well_then there_there anyway though just_to in_order_to exactly right_there tho lol up out away off down back around=`,
};

const SHORT = { im: "i am", ive: "i have", id: "i would", youre: "you are", ur: "your", u: "you", r: "are", ya: "you", yall: "you", "y'all": "you", whats: "what is", whos: "who is", wheres: "where is", hows: "how is", whens: "when is", thats: "that is", theres: "there is", hes: "he is", shes: "she is",
  dont: "do not", doesnt: "does not", didnt: "did not", cant: "can not", cannot: "can not", "can't": "can not", wont: "will not", "won't": "will not", isnt: "is not", arent: "are not", wasnt: "was not", havent: "have not", wouldnt: "would not", "ain't": "is not", aint: "is not", "shan't": "shall not",
  gonna: "going to", wanna: "want to", gotta: "have to", lemme: "let me", gimme: "give me", dunno: "do not know", idk: "i do not know", "let's": "let us", lets: "let us", y: "why", luv: "love", pls: "please", plz: "please", thx: "thanks", ty: "thanks", tmrw: "tomorrow", tonite: "tonight", rn: "right now", ily: "i love you", "o'clock": "", wat: "what", wut: "what", abt: "about", bout: "about", ok: "okay", cuz: "because", cause: "because", thru: "through", "&": "and" };

const BENT = {}; // went = go, and so on
for (const line of `go went gone,come came,make made,write wrote written,sing sang sung,see saw seen,hear heard,know knew known,think thought,feel felt,say said,tell told,give gave given,take took taken,bring brought,buy bought,sell sold,send sent,teach taught,forget forgot forgotten,sleep slept,wake woke woken,leave left,keep kept,meet met,find found,fall fell fallen,fly flew flown,break broke broken,grow grew grown,wear wore worn,speak spoke spoken,build built,become became,let let,lose lost,read read,shine shone,blow blew blown,rise rose risen,dream dreamt,learn learnt,have having,do doing done,hurt hurt,show shown,seek sought,bear born`.split(","))
  for (const [i, w] of line.trim().split(" ").entries()) if (i) (BENT[w] ||= []).push(line.trim().split(" ")[0]);

const WORDS = new Map(); // "wait for" -> { V: "等" }
for (const [tag, list] of Object.entries(ENGLISH)) for (const entry of list.split(",")) {
  const [names, chars] = entry.split("=");
  for (const n of names.trim().split(/\s+/)) { const key = n.replace(/_/g, " "); WORDS.set(key, { ...WORDS.get(key), [tag]: chars.trim() }); }
}
const LONGEST = Math.max(...Array.from(WORDS.keys(), k => k.split(" ").length));

// Every word this one could be a bent form of, with the way it is bent.
function roots(w) {
  const r = [[w, ""]];
  for (const b of BENT[w] || []) r.push([b, /ing$/.test(w) ? "ing" : "ed"]);
  let m;
  if (m = w.match(/^(.{2,})ing?$/) && w.match(/^(.{2,}?)in[g']?$/)) r.push([m[1], "ing"], [m[1] + "e", "ing"], [m[1].replace(/(.)\1$/, "$1"), "ing"], [m[1].replace(/y$/, "ie"), "ing"]);
  if (m = w.match(/^(.{2,})ed$/)) r.push([m[1], "ed"], [m[1] + "e", "ed"], [m[1].replace(/(.)\1$/, "$1"), "ed"], [m[1].replace(/i$/, "y"), "ed"]);
  if (m = w.match(/^(.{2,})s$/)) r.push([m[1], "s"], [m[1].replace(/e$/, ""), "s"], [m[1].replace(/ie$/, "y"), "s"]);
  if (m = w.match(/^(.{3,})(er|est)$/)) for (const x of [m[1], m[1] + "e", m[1].replace(/(.)\1$/, "$1"), m[1].replace(/i$/, "y")]) r.push([x, m[2]]);
  return r;
}

function number(s) { // 24 -> 二十四, as long as it has every digit
  const n = +s, D = ["", "一", "二", "三", "四", , , "七"], U = ["", "十", "百", "千"];
  if (!/^\d{1,4}$/.test(s) || !n) return "";
  const d = Array.from(String(n), Number); if (d.some(x => D[x] === undefined) || /0[1-9]/.test(String(n))) return "";
  return d.map((x, i) => x ? D[x] + U[d.length - 1 - i] : "").join("").replace(/^一十/, "十");
}

const HOLE = "＊";

function scan(english) {
  const typed = english.normalize("NFKC").replace(/[‘’`´]/g, "'").match(/[\p{L}\p{N}][\p{L}\p{N}'&-]*|[.?!,;:\n&+]/gu) || [], words = [];
  typed.forEach((t, at) => {
    if (/^[.?!,;:\n]$/.test(t)) return words.push({ w: t, at, stop: true });
    let w = t.toLowerCase().replace(/'+$/, "").replace(/(.)\1{2,}/g, "$1$1"), m;
    if (SHORT[w] !== undefined) w = SHORT[w];
    else if (m = w.match(/^(.+)n't$/)) w = m[1] + " not";
    else if (m = w.match(/^(.+)'(re|ve|ll|d|m)$/)) w = m[1] + { re: " are", ve: " have", ll: " will", d: " would", m: " am" }[m[2]];
    else if (m = w.match(/^(i|he|she|it|that|this|there|here|what|who|where|when|why|how|everything|everyone|someone|something|nothing|love)'s$/)) w = m[1] + " is";
    else if (m = w.match(/^(.{2,})'s$/)) w = m[1] + " 's";
    for (const x of w.split(" ")) if (x) words.push({ w: x, at });
  });
  const tokens = [];
  for (let i = 0; i < words.length;) {
    if (words[i].stop) { tokens.push({ stop: words[i].w, at: [words[i].at] }); i++; continue; }
    let hit;
    for (let n = Math.min(LONGEST, words.length - i); n && !hit; n--) {
      const run = words.slice(i, i + n); if (run.some(x => x.stop)) continue;
      const rest = run.slice(1).map(x => " " + x.w).join("");
      for (const [root, bend] of roots(run[0].w)) {
        let can = WORDS.get(root + rest); if (!can) continue;
        if (can.S && tokens.length && !tokens[tokens.length - 1].stop) { can = { ...can }; delete can.S; }                  // a greeting only counts at the start
        const fits = !bend ? can : Object.fromEntries(Object.entries(can).filter(([t]) => t === (bend === "er" || bend === "est" ? "A" : "V") || bend === "s" && t === "N"));
        if (!Object.keys(fits).length) continue;
        if (!hit) hit = { w: root + rest, bend, can: { ...fits }, at: run.map(x => x.at), n };
        else if (hit.n === n) for (const t in fits) if (!(t in hit.can)) { hit.can[t] = fits[t]; if (t === "V") { hit.bend = bend; hit.root = root + rest; } }
      }
    }
    if (!hit) {
      const w = words[i].w, num = number(w);
      hit = w === "'s" ? { w, can: { "'s": "的" } } : w === "not" ? { w, can: { not: "不" } } : num ? { w, can: { M: num } } : /^\p{Lu}/u.test(typed[words[i].at]) && tokens.length && !tokens[tokens.length - 1].stop && typed.some(x => /^\p{Ll}/u.test(x)) ? { w, can: { N: HOLE } } : { w, can: { U: HOLE }, bend: /ing$/.test(w) ? "ing" : /ed$/.test(w) ? "ed" : /ly$/.test(w) ? "ly" : "" };
      hit.at = [words[i].at]; hit.n = 1;
    }
    tokens.push(hit); i += hit.n;
  }
  return { typed, tokens };
}

// --- grammar. A reader walks along the words of one clause and puts them in Chinese order.

const TIMELY = /^(年|日|天|夜|次|句|刻|聲|歲|世|月|分|時|百年|一生)$/;            // counted without 個
const PERSON = /^(我|你|他|她|我們|他們|誰)$/;
const STATE = /^(love|like|want|need|miss|know|remember|fear|believe|trust|understand|have|hope|wish|exist|afraid of|scared of|in love|in love with)$/;
const SAYS = /^(think|know|remember|believe|hope|wish|say|tell|forget|see|hear|feel|ask|wonder|understand|imagine|promise)$/;   // a whole clause may follow
const GIVES = /^(give|give back|tell|show|teach|ask|sell)$/;                      // give me a song
const FAVOUR = /^(sing|write|read|make|buy|bring|find)$/;                         // sing me a song = for me, sing
const IS = /^(am|is|are|was|were)$/, NOT_ED = / of$|^(in love|in love with|born|be married)$/;
const LATE = /^(再|一起|永遠|慢慢|輕輕|深深|一個人)$/;                                  // stand right before the verb

function clause(t, how = "") {
  let i = 0, asks = "", or = false, verb = false, lead = "";
  const at = (...tags) => t[i] && tags.find(x => x in t[i].can), is = (...w) => t[i] && w.includes(t[i].w), next = (...w) => t[i + 1] && w.includes(t[i + 1].w);
  const has = (k, ...tags) => k && tags.some(x => x in k.can), nounish = k => has(k, "N", "U", "D", "M", "P", "A") && !has(k, "Z") && !/^(here|there)$/.test(k.w);
  const use = (k, c) => { k.chars = (k.chars || "") + c; return c; }, eat = tag => use(t[i], t[i++].can[tag]), mute = () => { t[i++].quiet = true; return ""; };
  const little = () => at("Z") && !at("V", "N", "A");

  // ---- noun phrases: my mother's old song, the voice of the moon, three wishes, the song you sing
  function noun(subject) {
    const from = i; while (little()) mute();
    if (at("P") && !(is("her") && nounish(t[i + 1]))) {
      const s = eat("P"); if (at("'s")) { eat("'s"); return s + "的" + noun(subject); }
      if (is("both", "all")) { if (subject) return s + use(t[i++], "都"); mute(); }
      if (/什麼$|^一點$/.test(s) && at("A")) return s + eat("A") + "的";                                                       // something nice
      if (is("and") && has(t[i + 1], "P") && (subject || !has(t[i + 2], "V", "X"))) return s + eat("C") + eat("P");             // you and me
      return s === "所有" && subject ? s + "都" : s;
    }
    let front = "", adj = [], heads = [], count = "";
    for (; t[i];) {
      if (little()) { if (heads.length) break; mute(); continue; }
      if (is("her")) { front += use(t[i++], "她的"); continue; }
      if (is("no") && !heads.length) { front += eat("D"); continue; }
      if (at("Q") && !heads.length && /^(whose|what|how many|how much|what kind of|what sort of)$/.test(t[i].w) && nounish(t[i + 1])) { front += eat("Q"); continue; }
      if (at("D") && !heads.length) { const w = t[i].w, c = eat("D"); if (/^th/.test(w) && (!nounish(t[i]) || subject && !t[i + 1])) { heads.push(c); break; } front += c; continue; }
      if (at("M") && !heads.length) { count += eat("M"); while (t[i] && /^([+*x×/=-]|plus|minus|times)$/.test(t[i].w) && has(t[i + 1], "M")) { t[i++].chars = HOLE; count += HOLE + eat("M"); heads = [""]; } continue; }
      if (is("most", "the most", "more") && has(t[i + 1], "A", "U")) { const c = use(t[i], is("more") ? "更" : "最"); i++; adj.push(c + (at("A") ? eat("A") : eat("U"))); continue; }
      if (at("A") && !heads.length && nounish(t[i + 1]) && !has(t[i + 1], "P") && !(subject && has(t[i + 1], "V") && !has(t[i + 1], "N"))) { const b = t[i].bend, c = eat("A"); adj.push((b === "er" ? "更" : b === "est" ? "最" : "") + c); continue; }
      if (at("N", "U")) {
        if (heads.length && is("here", "there") || subject && heads.length && is("dark") && !t[i + 1]) break;
        if (heads.length && (t[i].bend === "ing" || subject && (at("V") && !at("N") || at("V", "U") && !t.slice(i + 1).some(k => has(k, "V", "X", "U", "A"))))) break; // do cats | dream
        heads.push(at("N") ? eat("N") : eat("U")); continue;
      }
      if (!heads.length && at("V") && t[i].bend === "ing" && (!t[i + 1] || has(t[i + 1], "X", "V", "A", "C"))) { heads.push(eat("V")); continue; }
      if (!heads.length && at("A") && (front || i > from)) { heads.push(eat("A")); continue; }
      break;
    }
    if (!heads.length && !front && !count && !adj.length) return "";
    let head = heads.join("");
    if (count) head = !head ? count : TIMELY.test(head) ? count + head : (count === "二" ? "兩" : count) + "個" + head;
    for (const a of adj.reverse()) head = a + (head && Array.from(a + head).length === 2 || /的$/.test(a) ? "" : "的") + head;
    let s = (front === "每" && head && !TIMELY.test(head) ? "每個" : front) + head;
    if (is("who", "that", "which") && has(t[i + 1], "V", "X", "P")) { mute(); return clause(t.splice(i), "inside").text + "的" + s; }
    if (heads.length && !how && at("P") && !is("it") && (has(t[i + 1], "V", "R") || has(t[i + 1], "X") && !IS.test(t[i + 1].w) || t[i + 1] && t[i + 1].w === "ever")) { const own = t.splice(i), be = subject && own.findIndex(k => IS.test(k.w)); if (be > 0) t.push(...own.splice(be)); return clause(own, "inside").text.replace(/了$/, "") + "的" + s; } // the song you sing
    if (at("'s")) { eat("'s"); return s + "的" + noun(subject); }
    if ((is("of") || is("about") && !subject) && t[i + 1]) { mute(); const of = noun(subject); return of ? of + (/的$/.test(of) ? "" : "的") + s : s; }
    return s;
  }
  const subjectHere = () => is("it") ? mute() : noun(true);

  // ---- in my dream = 在我的夢裏, with you = 與你
  function shape(k, x) {
    const side = k.can.I, w = k.w, as = (c, r) => { if (c) use(k, c); else k.quiet = true; return { x, w, ...r }; };
    if (/^[裏上下後前邊間]$/.test(side)) return /[天年夜季]$|^(早上|晚上|來生|今生|過去|將來)$/.test(x) && side !== "後" && side !== "前" ? as("", { time: x }) : /[裏上]$/.test(x) ? as("", { where: "在" + x }) : as(side, side === "後" || side === "前" ? { when: x + side, where: "在" + x + side } : { where: "在" + x + (side === "間" ? "之間" : side) });
    if (side === "與") return as("與", { with: "與" + x });
    if (side === "無") return as("沒有", { with: "沒有" + x });
    if (side === "為") return /^[一二兩三四七十百千萬]+[年天日夜月世]$/.test(x) ? as("", { after: x }) : as("為", { with: "為" + x });
    if (side === "從") return as("從", { from: "從" + x });
    if (side === "如") return as("如", { like: x });
    if (side === "到") return as("到", { after: "到" + x });
    if (side === "時") return as("時", { time: x + "時" });
    return w === "at" ? as("", { where: "在" + x }) : as("", { to: x });
  }
  function place() {
    if (!at("I")) return null;
    const from = i, k = t[i++], x = at("Q") && !nounish(t[i + 1]) ? eat("Q").replace("在哪裏", "哪裏") : is("here", "there") ? eat("N") : noun(false);
    if (!x) { i = from; return null; }
    if (is("and") && k.w === "between" && t[i + 1]) return shape(k, x + eat("C") + noun(false));
    if (k.w === "in" && x === "漢字") { use(k, "以"); return { x, with: "以" + x }; }
    return shape(k, x);
  }

  // ---- everything after the subject. want is a question word still looking for its place.
  function predicate({ aux, no, want, who, deep, order, it } = {}) {
    const s = { time: "", adv: "", late: "", modal: "", very: "", where: "", with: "", from: "", like: "", after: "", to: "" };
    let be = null, done = null, past = null, toward = null, doing = "";
    const put = b => { for (const x of ["time", "where", "with", "from", "like", "after", "to"]) if (b[x]) s[x] += b[x]; if (b.when && !b.time) { s.time += b.when; s.where = s.where.replace("在" + b.when, ""); } if (b.to) toward = b; };
    const helper = k => {
      if (IS.test(k.w) || /^be/.test(k.w)) { if (be) be.quiet = true; be = k; } else if (/^ha/.test(k.w)) done = k; else if (/^d/.test(k.w)) { if (k.w === "did") past = k; k.quiet = true; }
      else s.modal = use(k, /^c/.test(k.w) ? "能" : /^m(ay|ight)$/.test(k.w) ? "可以" : /^(w|shall)/.test(k.w) ? "會" : "要");
    };
    const adverb = () => { const c = eat("R"); if (LATE.test(c)) s.late += c; else s.adv += c; };
    const realVerbAhead = () => { for (let j = i + 1; t[j]; j++) if (!has(t[j], "R", "not", "Z")) return has(t[j], "X") || is("do", "does", "did") && has(t[j], "V", "U") || has(t[j], "V", "U") && /^(ing|ed)$/.test(t[j].bend) || /^(come|become|read|let|hurt|in love|in love with|afraid of)$/.test(t[j].w); return false; };
    if (aux) helper(aux);
    for (;;) { // small words before the verb
      if (is("so", "very", "quite", "really", "too") && has(t[i + 1], "A", "U")) s.very = use(t[i], is("too") ? "太" : is("so") ? "這麼" : "很"), i++;
      else if (is("last") && !has(t[i + 1], "V")) break;
      else if (is("all") && has(t[i + 1], "A", "R", "V")) s.adv += use(t[i++], "都");
      else if (is("more", "most")) s.adv += use(t[i], is("more") ? "更" : "最"), i++;
      else if (is("ever")) { if (done || past) s.adv += use(t[i++], "曾"); else mute(); }
      else if (at("not")) no = t[i++];
      else if (is("never")) { if (/^[會能]$/.test(s.modal)) { s.adv += use(t[i], "永遠"); no = t[i++]; } else s.adv += use(t[i++], "從不"); }
      else if (is("always") && s.modal) s.late += use(t[i++], "永遠");
      else if (at("T")) s.time += eat("T");
      else if (at("R") && !(is("alone") && be) && !(at("A") && nounish(t[i + 1]))) adverb();
      else if (is("go", "going") && t[i].bend === "ing" && next("to") && has(t[i + 2], "V", "X", "U")) { s.modal = use(t[i++], "會"); mute(); be.quiet = true; be = null; }
      else if (is("have", "has", "had", "need") && next("to")) { s.modal = use(t[i++], "要"); mute(); done = null; }
      else if (is("supposed", "able", "allowed") && next("to")) { s.modal = use(t[i], is("supposed") ? "要" : "能"); i++; mute(); be.quiet = true; be = null; }
      else if (is("used") && next("to") && t[i + 2]) { s.adv += use(t[i++], "曾"); mute(); }
      else if (at("X") && (IS.test(t[i].w) || /^be/.test(t[i].w) || !/^(ha|do|did)/.test(t[i].w) || realVerbAhead())) helper(t[i++]);
      else if (little() && !is("it", "its", "a", "an", "the", "some", "any")) mute();
      else break;
    }
    const tail = () => { // times, places and small words after the verb
      for (;;) {
        if (is("here", "there")) { const h = is("here") ? "這裏" : "那裏"; if (/^(come|go|bring|take|get)$/.test(doing)) s.to += use(t[i++], h), toward = {}; else s.where += "在" + use(t[i++], h); }
        else if (is("so", "very", "that") && next("much")) { s.very = use(t[i++], "很"); mute(); }
        else if (is("much", "a lot")) s.very = use(t[i++], "很");
        else if (is("more", "most")) s.adv += use(t[i], is("more") ? "更" : "最"), i++;
        else if (at("T")) s.time += eat("T");
        else if (at("R") && !(is("alone") && be) && !(at("A") && nounish(t[i + 1]))) adverb();
        else if (at("M") && next("time", "times")) { s.after += eat("M") + "次"; mute(); }
        else if (is("to") && has(t[i + 1], "V", "X") && !(has(t[i + 1], "N", "P", "D") && /^(talk|speak|listen|sing|go|come|return|come back|go back|give|say|write|read|send)$/.test(doing))) break;
        else if (at("I")) {
          const ends = !t[i + 1] || !has(t[i + 1], "N", "U", "D", "M", "P", "A", "Z", "Q", "V", "X") || has(t[i + 1], "C");
          if (ends && want && !want.used && !want.how) { want.used = true; put(shape(t[i++], want.c.replace("在哪裏", "哪裏"))); } // what are you waiting for
          else { const b = !ends && place(); if (b) put(b); else mute(); }
        }
        else if (little() && !is("a", "an", "the", "some", "any")) mute();
        else break;
      }
    };
    const refuse = (w, kind) => !no ? "" : order ? "別" : kind === "have" ? "沒" : (done || past) && !STATE.test(w) ? "沒" : "不";
    const front = (w, kind) => { const n = refuse(w, kind); if (no) no.chars ||= n; return s.time + s.adv + ask + (s.modal ? n + s.modal : n); };
    const where = want && want.c === "在哪裏"; let ask = "";
    if (want && /^(何時|為什麼|怎麼|哪天|哪年)$/.test(want.c)) { ask = want.c; want.used = true; }
    if (want && want.c === "多久") { s.after += "多久"; want.used = true; }

    // -- to be something, somewhere, somehow
    const verbal = be && at("V", "U") && (at("V") && !at("A") && /^(ing|ed)$/.test(t[i].bend) || NOT_ED.test(t[i].w) || !at("V") && t[i].bend === "ing");
    if (be && !verbal) {
      be.quiet = true;
      const am = c => { be.quiet = false; be.chars ||= c; return c; };
      if (is("here", "there") && !nounish(t[i + 1])) { const h = is("here") ? "這裏" : "那裏"; use(t[i++], h); tail(); return front("be") + s.late + am("在") + h; }
      if (at("I") && !(at("A") && !t[i + 1])) {
        tail();
        if (want && !want.used && !want.how && !where) { want.used = true; return front("be") + s.with + s.where + s.from + am(s.modal ? "做" : "是") + want.c; }
        if (s.with) return front("be") + s.late + (/^與/.test(s.with) && PERSON.test(s.with.slice(1)) && (s.modal || deep || order) ? am("在") + s.with.slice(1) + "身邊" : s.with + (/^與/.test(s.with) ? am("在") + "一起" : ""));
        if (s.from) return front("be") + "是" + s.from + "來的"; if (s.like) return front("be") + am("像") + s.like; if (s.where) return front("be") + am("") + s.where; if (s.to) return front("be") + "到" + s.to;
      }
      const since = () => s.after + (done && /多久/.test(s.after) ? "了" : "");
      if (is("alone")) { const c = eat("R"); tail(); return front("be") + (no ? am("是") : "") + s.late + c + since(); }
      if (at("A") && !(nounish(t[i + 1]) && !has(t[i + 1], "P", "D") && !(t[i].w === "human"))) {
        const bend = t[i].bend; let a = (bend === "er" ? "更" : bend === "est" ? "最" : "") + eat("A"), more = "";
        while (is("and") && has(t[i + 1], "A") && !t[i + 2]) a += use(t[i++], "又") + eat("A");
        if (a === "怕" && at("P", "D", "N", "U")) more = noun(false);
        tail(); if (is("to")) mute(); if (at("V", "X", "U")) { const x = predicate({ deep: true }); if (it) return front("be") + x + s.very + a; more += x; }
        if (a === "真") return front("be") + am("是") + "真的"; if (a === "人") return front("be") + (s.modal || deep ? am("做") : am("是")) + a;
        return front("be") + s.with + s.where + (s.like ? "如" + s.like : "") + s.late + (s.very || (asks || deep || no || order || /^[在不完醒睡更最無怕]|^(好了|還好)$/.test(a) || Array.from(a).length > 1 && a !== "歡喜" ? "" : "很")) + a + more + since();
      }
      if (at("U") && !t.slice(i + 1).some(nounish) && !(t[i - 1] && /^(a|an|the)$/.test(t[i - 1].w)) && t[i].bend !== "s") { const u = eat("U"); tail(); return front("be") + s.with + s.where + s.late + s.very + u + s.after; }
      const x = noun(false); tail();
      if (x && it && s.where && !s.modal) return s.where.slice(1) + front("be") + am("是") + x; // is it night there
      if (x) return front("be") + am(s.modal || deep || order ? "做" : "是") + (s.where ? s.where.slice(1) + "的" : "") + x;
      if (is("to")) { mute(); return front("be") + am("是") + predicate({ deep: true }); }
      if (at("P")) return front("be") + am("是") + clause(t.splice(i), "inside").text;
      if (want && !want.used && (s.modal || deep)) { want.used = true; return front("be") + am("做") + want.c; }
      return front("be") + s.late + (s.time || s.where || s.adv ? "" : am("在"));
    }

    // -- a verb
    if (at("V", "U", "X")) {
      const k = t[i], w = doing = k.root || k.w, bend = k.bend, passive = be && (bend === "ed" && !NOT_ED.test(w) || w === "born"), set = c => { v = k.chars = c; };
      let v = at("V") ? eat("V") : at("U") ? eat("U") : (i++, use(k, /^ha/.test(k.w) ? "有" : /^d/.test(k.w) ? "做" : "是")), object = "", extra = "";
      if (be) be.quiet = true; if (done) done.quiet = true;
      if (w === "want" && (is("to") || at("P") && next("to"))) set(is("to") ? "想" : "要");
      if (w === "live" && (where || t.slice(i).some(x => /^(in|on|at|with|inside|under|near|here|there|alone)$/.test(x.w)))) set("住");
      if (w === "know" && at("P") && !t[i + 1] && !is("it")) set("識");
      if (w === "happen") { tail(); if (want) want.used = true; return "@" + s.to + s.time + s.adv + (s.modal ? s.modal + "怎麼樣" : "怎麼了"); }
      if (w === "mean" && want) { want.used = true; return front("be") + "是什麼意思"; }
      if (SAYS.test(w) && is("where you are", "where i am")) { // do you know where you are
        const x = t[i++], home = is("from") && !t[i + 1]; if (home) mute(); use(x, (/i am$/.test(x.w) ? "我" : "你") + (home ? "從哪裏來" : "在哪裏")); return front(w) + s.late + s.with + s.very + v + x.chars; }
      // do you know | what love is
      const whole = SAYS.test(w) && (() => { let j = i; while (t[j] && (/^(if|whether)$/.test(t[j].w) || t[j].w === "that" && has(t[j + 1], "P", "D", "N", "U") && t[j + 2] || has(t[j], "P") && /^(tell|ask|show|promise)$/.test(w) && t[j + 1] && j === i)) j++;
        if (!t[j]) return -1; if (has(t[j], "Q") && t[j + 1]) return j; let n = j; while (has(t[n], "P", "D", "N", "U", "Z", "A", "M", "'s") && !has(t[n], "X")) if (has(t[n++], "P")) break;
        return n > j && (has(t[n], "X", "not") || has(t[n], "V") && t[n].bend !== "ing" && !(n > j + 1 && has(t[n], "N") && !t[n + 1])) ? j : -1; })();
      if (SAYS.test(w) && whole >= 0) {
        while (i < whole) if (at("P")) object += eat("P"); else mute();
        if (w === "think") set("覺得"); const sub = clause(t.splice(i), "inside"); or ||= sub.or;
        return front(w) + s.late + s.with + s.very + v + (w === "tell" && (done || past) && !no && !ask ? "過" : "") + object + sub.text;
      }
      if (w === "dream" && want) set("夢見");
      if (/^(remember|forget|miss)$/.test(w) && at("T") && !t[i + 1] && /^(yesterday|last \w+|that (day|night|year))$/.test(t[i].w)) object = eat("T"); // do you remember yesterday
      else if (!at("T", "I", "C") && !(at("R") && !at("A")) && !is("to", "here", "there")) object = noun(false);
      if (object && (GIVES.test(w) || FAVOUR.test(w)) && (nounish(t[i]) || little())) { const x = noun(false); if (x) { if (FAVOUR.test(w)) { s.with += "為" + object; object = x; } else object += x; } }
      if (object && at("D", "P") && !has(t[i + 1], "V", "X", "A", "not")) object += noun(false);
      tail();
      // make me happy, want me to stay, hear me sing, learn to fly
      if (is("to")) mute();
      if (at("A") && !has(t[i], "V") || at("A") && /^(make|let|keep|feel|look|get|sound|seem|become)$/.test(w)) {
        if (w === "make") set("讓"); if (w === "get") set(""); if (/^(feel|sound|seem|look)$/.test(w) && !object) set("覺得"); extra = eat("A"); tail();
      } else if (at("V", "U", "X", "not")) {
        if (w === "make") set("讓"); extra = predicate({ deep: true, want: want && !want.used ? want : undefined });
      }
      if (want && !want.used && !where) { want.used = true; if (/^(think of|think about)$/.test(w) && object) { set("覺得"); extra += "怎麼樣"; } else if (w === "know" && s.to) { object = s.to + "的" + want.c; toward = null; } else object = object ? GIVES.test(w) || w === "call" ? object + want.c : (s.with += "為" + object, want.c) : want.c; }
      if (toward) { // to someone, to somewhere
        const x = s.to, near = PERSON.test(x); if (x === "相") set("相" + v); else
        if (/^(speak|talk|chat|say)$/.test(w)) s.with += "與" + x; else if (/^(sing|write|read|send|sell|open)$/.test(w)) s.with += "給" + x;
        else if (/^(go|come)$/.test(w)) object = x + (near ? "身邊" : "") + object; else if (/^(return|come back|go back|walk|fly)$/.test(w)) { set(v.replace(/[來去]$/, "") + "到"); object = x + (near ? "身邊" : ""); }
        else if (w === "tell") { set("說"); s.with += "與" + object; object = x; } else if (/^(give|show|give back)$/.test(w)) object = x + object; else object += x;
      }
      if (w === "do" && /^與/.test(s.with)) s.with = "為" + s.with.slice(1);
      if (/^(marry|get married|get married to|be married)$/.test(w) && object) { s.with = "與" + object; object = ""; }
      if (w === "meet" && !object) set("相見"); if (w === "speak" && object) set("說"); if (w === "look" && !object && s.like) return front(w) + "像" + s.like;
      if (w === "go" && !object && !where && !extra && !/^[上下]/.test(v)) set("走");
      if (object === "相") { object = ""; set("相" + v.replace("喜歡", "愛")); }
      if (/^(live|stay|sleep)$/.test(w)) {
        if (where && !want.used) { want.used = true; s.after = "在哪裏"; } else if (s.where) { s.after = s.where + s.after; s.where = ""; }
        else if (w === "stay" && PERSON.test(s.with.slice(1)) && s.with[0] === "與") { s.after = "在" + s.with.slice(1) + "身邊"; s.with = ""; }
        if (/^在/.test(s.after)) set(v.replace("留下", "留"));
      } else if (where && !want.used) { want.used = true; if (/^(go|come|leave|walk|fly|return|take|come back|go back)$/.test(w)) { object += "哪裏"; if (past && w === "go") set("去了"); } else s.where = "在哪裏"; }
      if (/^(come|go|take|fly|walk|return|fall)$/.test(w) && /^在/.test(s.where) && s.where !== "在哪裏") { object += s.where.slice(1); s.where = ""; }
      if (/^與/.test(s.with) && PERSON.test(s.with.slice(1)) && /^(come|go|walk|fly|leave|come back|go home|come home)/.test(w) && !/一起/.test(s.late)) s.with += "一起";
      if (w === "born") return s.adv + "是" + s.time + ask + (where ? (want.used = true, "在哪裏") : s.where) + "生的";
      if (passive) { // made by whom, made of poems, loved by nobody in particular
        const by = (s.where.match(/^在(.+)邊$/) || [])[1] || s.to || s.from.slice(1) || (want && want.used && object) || ""; be.quiet = false;
        if (by) return s.time + s.adv + ask + (no ? "不" : "") + use(be, "是") + by + v + "的";
        if (/^(love|miss|remember|hear|see|forget|need|want)$/.test(w)) { be.quiet = true; return "@" + s.time + s.adv + (no ? "沒" : "") + "有人" + (s.modal || "") + v; }
        return front("be") + use(be, "是") + v + "的";
      }
      const happened = (done || past || bend === "ed" && !be) && !no && !ask, verbOut = () => {
        if (w === "forget" && (done || happened)) return "忘了"; if (w === "see" && done) return "見過"; if (!happened || /了$/.test(v) || s.modal) return v;
        if (STATE.test(w)) return w === "have" ? v + "過" : v + "過";
        return /曾/.test(s.adv) ? v + "過" : extra || w === "come back" && s.from ? v : v + "了"; };
      const out = verbOut(), now = be && bend === "ing" && !s.modal && !/^(come|go|leave|return|love|like|want|have|get)\b/.test(w) && !(want && want.c === "多久") ? "在" : "", soon = be && bend === "ing" && /^(come|go|leave|return)\b/.test(w) && !where ? "要" : "";
      return front(w, w === "have" ? "have" : "") + s.late + (s.like ? "如" + s.like : "") + s.from + s.with + s.where + now + soon + (s.very && /^(love|like|want|miss|care|fear|believe|trust|adore|care about|care for|afraid of)$/.test(w) ? s.very : "") + out + object + s.after + extra;
    }
    tail();
    if (want && !want.used && aux) { want.used = true; return front("be") + want.c; }
    let left = ""; while (t[i] && !at("C")) { const n = noun(false), b = !n && place(); left += n || (b ? b.where || b.with || b.from || b.time || b.after || b.x : at("V") ? eat("V") : at("A") ? eat("A") : at("R") ? eat("R") : at("T") ? eat("T") : at("Q") ? eat("Q") : at("U") ? eat("U") : mute()); }
    return front("be") + s.late + s.where + s.with + s.from + left + s.after;
  }

  // ---- and, or, but: carry on with the rest
  const finish = text => {
    if (text[0] === "@") text = text.slice(1);
    while (t[i]) {
      if (at("C") && t[i + 1]) {
        const w = t[i].w, c = eat("C"), r = clause(t.splice(i), how || "more"); or ||= w === "or" || r.or; asks ||= r.asks;
        text += w === "or" ? "還是" + r.text : w === "and" && !r.verb ? "和" + r.text : "，" + (w === "and" ? "" : c) + r.text; verb ||= r.verb;
      } else { const n = noun(false); text += n || (at("V") ? eat("V") : at("A") ? eat("A") : at("Q") ? eat("Q") : at("not") ? eat("not") : at("R") ? eat("R") : at("T") ? eat("T") : at("U") ? eat("U") : mute()); }
    }
    return { text: lead + text, asks, or, verb };
  };
  const about = (x, rest) => rest[0] === "@" ? finish(rest.slice(1) + (/^@有人|有人/.test(rest) ? x : "")) : finish(x + rest);

  // ---- which kind of clause is it
  for (;;) { // small words, times and places in front: tonight will you come, in your dreams who sings
    if (little() && !is("it", "a", "an", "the", "some", "any", "its")) mute();
    else if (at("R") && !is("alone", "never") && t[i + 1]) lead += eat("R");
    else if (at("T") && t[i + 1]) lead += eat("T");
    else if (at("I") && !how) { const from = i, b = place(); if (b && t[i]) lead += (b.time || b.where || b.with || b.from || b.x) + "，"; else { i = from; break; } }
    else break;
  }

  if (at("Q")) { // a question word
    const k = t[i], w = k.w, inside = how === "inside"; let c = eat("Q"), want = { c }; if (!inside) asks = "wh"; verb = true;
    if (is("to") && has(t[i + 1], "V", "U", "X")) { mute(); const x = predicate({ deep: true, want }); return finish(want.used ? x : x + c); } // how to love
    if (is("about") && !inside) { mute(); k.chars = "呢"; return finish(noun(false) + "呢"); }
    if (w === "how" && at("A")) { const old = is("old"), a = eat("A"); if (old) { k.chars = "幾"; t[i - 1].chars = "歲"; } else k.chars = "多"; c = old ? "幾歲" : "多" + a; want = { c, how: true }; }
    else if (/^(what|which|whose|how many|how much|what kind of|what sort of)$/.test(w) && nounish(t[i]) && !at("P", "X") && !(inside && t[t.length - 1] !== t[i] && IS.test(t[t.length - 1].w))) { c = (w === "which" ? k.chars = "哪個" : c) + noun(true); want = { c }; }
    if (!t[i]) return finish(c);
    if (inside && !at("X", "V") || inside && at("N", "U") && t[i + 1]) { // what love is
      const s = subjectHere();
      if (t[i] && IS.test(t[i].w) && !t[i + 1]) { const b = t[i++]; if (w === "where" || want.how) { b.quiet = true; return finish(s + c); } if (w === "how") { b.quiet = true; k.chars = "怎麼樣"; return finish(s + "怎麼樣"); } use(b, "是"); return finish(s + "是" + c); }
      const x = predicate({ want, deep: true }); return finish(s + x + (want.used ? "" : c));
    }
    const aux = at("X") ? t[i++] : null, no = at("not") ? t[i++] : null, be = aux && IS.test(aux.w);
    if (w === "why" && no && !t[i]) return finish("為什麼" + use(no, "不"));
    if (aux && is("it") && (next("like") && be || next("feel") && !be)) { // what is it like to be you, how does it feel to be you
      mute(); if (!is("like")) mute(); if (is("like")) mute(); aux.quiet = true; if (is("to")) mute(); k.chars = "什麼樣"; if (!t[i]) return finish("是什麼樣"); const x = is("be", "being") && has(t[i + 1], "P", "D", "Z", "N", "U", "A") ? (mute(), "做" + noun(false)) : predicate({ deep: true }); return finish(x + "是什麼樣"); }
    if (want.how || w === "how much" && aux && !be) { // how deep is your love, how much do you love me
      const s = subjectHere(); if (be || !aux) { if (aux) aux.quiet = true; return finish(s + c + predicate({ deep: true })); }
      if (w === "how much") { k.chars = "多"; return finish(s + "多" + predicate({ aux, no, deep: true, who: true })); }
      const x = predicate({ aux, no, deep: true }); return finish(s + x + c);
    }
    if (be) {
      if (/^what/.test(w) && (at("T") && !t[i + 1] || is("it") && has(t[i + 1], "T") && !t[i + 2] && /^what (day|year|month)$/.test(w))) { if (is("it")) mute(); const s = eat("T"); use(aux, "是"); return finish(s + "是" + c); } // what day is today
      if (is("it") && !t[i + 1]) { mute(); use(aux, w === "where" ? "" : "是"); return finish(w === "where" ? c : (w === "what day" ? "今天" : w === "what year" ? "今年" : /^(what|who)$/.test(w) && c.length < 3 ? "這" : "") + "是" + c); }
      if (is("there")) { mute(); use(aux, "有"); const n = noun(false), b = place(); return finish((b && b.where ? b.where.slice(1) : "") + "有" + c + n); }
      const from = i, marks = t.map(x => x.chars), ing = has(t[i], "V") && /^(ing|ed)$/.test(t[i].bend) && !at("A"), s = ing ? "" : subjectHere();
      if (s && is("like") && !t[i + 1] && w === "what") { mute(); use(aux, "是"); k.chars = "什麼樣"; return finish(s + "是什麼樣"); }
      if (s && !t[i]) { // what is love
        const n = no ? use(no, "不") : ""; aux.quiet = true; if (w === "where") return finish(s + n + c); if (w === "how") { k.chars = "好嗎"; return finish(s + "好嗎"); } if (w === "why") return finish("為什麼" + (n ? "不" : "") + "是" + s);
        aux.quiet = false; use(aux, "是"); return finish(s + n + "是" + c);
      }
      if (s && at("I") && /^(what|who)$/.test(w)) { // who is the girl in the moon
        const b = place(); if (b && !t[i] && b.where && !/^的/.test(b.where)) { use(aux, "是"); return finish(b.where.slice(1) + "的" + s + "是" + c); }
        i = from; t.forEach((x, n) => { x.chars = marks[n]; }); subjectHere();
      }
      if (!s) { // what is in your heart, who is singing
        const b = at("I") && !ing ? place() : null;
        if (b && !t[i] && b.where) { use(aux, w === "what" ? "有" : "在"); return finish(w === "what" ? b.where.slice(1) + "有" + c : c + b.where); }
        if (b && !t[i] && b.with) { use(aux, "在"); return finish(c + b.with + "在一起"); }
        return finish(c + predicate({ aux, no, who: true }));
      }
      const x = predicate({ aux, no, want }); return about(s, x + (want.used ? "" : c));
    }
    if (aux) {
      const none = !is("it") && (at("V") && !at("N") || at("U") && (!t[i + 1] || w === "who") && !has(t[i + 1], "V", "U", "X") || at("R", "T", "X") && !at("N", "P")), s = w === "what" && at("T") && t[i + 1] && !t[i + 2] && /^(bring|hold|give|teach)$/.test(t[i + 1].root || t[i + 1].w) ? eat("T") : none ? "" : subjectHere(), it = !none && !s; // what will next year bring
      if (!s && !it) return about(c, predicate({ aux, no, who: true })); // who will remember us
      const x = predicate({ aux, no, want }); return about(s, x + (want.used ? "" : c));
    }
    if (/^(why|how|when|where)$/.test(w)) { if (at("V")) { const x = predicate({ want, deep: true }); return finish((want.used ? "" : c) + x); } const s = subjectHere(); if (s && !t[i]) return finish(w === "why" ? "為什麼是" + s : s + c); return finish(s + predicate({ want }) + (want.used ? "" : c)); }
    return about(c, predicate({ who: true })); // who loves you, what makes you happy
  }

  if (at("X") && !is("be") && (t[i + 1] && !(is("do", "have") && (has(t[i + 1], "not") && !has(t[i + 2], "P", "D") || has(t[i + 1], "V", "X") && !has(t[i + 1], "P", "N"))))) { // a helper first: yes or no
    const aux = t[i++]; let no = at("not") ? t[i++] : null; asks = "yn"; verb = true;
    if (is("there")) { mute(); use(aux, "有"); const still = is("still") ? use(t[i++], "還") : "", some = is("someone", "somebody", "anyone", "anybody") ? use(t[i++], "人") : "", n = some || noun(false), skip = is("who", "that") && has(t[i + 1], "V", "X", "U") && some && mute(), b = place(), x = t[i] ? predicate({ deep: true }) : ""; return finish((b ? b.when || (b.where || "").slice(1) : "") + still + (no ? use(no, "沒") : "") + "有" + n + x); }
    if (is("anyone", "anybody", "someone", "somebody")) { use(t[i++], "有人"); return about("有人", predicate({ aux, no })); }
    if (is("it") && is2(t, i + 1, "true")) { mute(); aux.quiet = true; const k = t[i++]; k.chars = "真的"; if (is("that")) mute(); const r = t[i] ? clause(t.splice(i), "inside").text : "這"; return finish(r + "是真的"); }
    const from = i, it = is("it"); let s = subjectHere(); if (!no && at("not")) no = t[i++];
    if (IS.test(aux.w) && !t[i] && i - from > 1 && has(t[i - 1], "U", "A")) { const cut = t.pop(); i = from; t.forEach((x, n) => { if (n >= from) delete x.chars; }); delete cut.chars; s = subjectHere(); t.push(cut); } // is bitcoin | dead
    return about(s, predicate({ aux, no, it }));
  }
  if (is("let") && next("us")) { mute(); const s = eat("P"); verb = true; return finish(s + predicate({ deep: true }) + "吧"); }
  if (is("do") && next("not")) mute();
  if (at("not")) { const n = t[i++]; verb = true; return finish(predicate({ no: n, order: true })); }
  if (is("never") && has(t[i + 1], "V")) { const n = t[i++]; verb = true; n.chars = "永遠別"; return finish("永遠別" + predicate({ deep: true })); }
  if (is("be")) { const b = t[i++]; verb = true; return finish(predicate({ aux: b, order: true })); }
  if (is("there") && t[i + 1] && IS.test(t[i + 1].w)) { mute(); const b = t[i++], no = at("not") ? t[i++] : null; use(b, "有"); verb = true; const still = is("still") ? use(t[i++], "還") : "", n = noun(false), p = place(), x = t[i] ? predicate({ deep: true }) : ""; return finish((p ? p.when || (p.where || "").slice(1) : "") + still + (no ? use(no, "沒") : "") + "有" + n + x); }
  if (at("V") && !t[i].bend && !(at("N") && (!t[i + 1] || has(t[i + 1], "X", "V") && !has(t[i + 1], "N") || has(t[i + 1], "A", "C")))) { verb = true; return finish(predicate({ order: true })); } // sing to me
  const s = subjectHere(); if (!t[i] || at("C")) return finish(s);
  verb = true; return about(s, predicate());
}
const is2 = (t, i, w) => t[i] && t[i].w === w;

// Whole questions that are said in a way of their own. $ stands for a noun phrase.
const SAID = [
  [/^shall i compare (thee|you) to a summer 's day$/, "我可以說你如夏日嗎"],
  [/^how (are|r) (you|u|ya)( doing| feeling| today| now)*$/, "你好嗎"], [/^(what is up|how is it going|how do you do|how are things)$/, "你好嗎"], [/^are you (ok|okay|alright|fine|well|good)$/, "你還好嗎"],
  [/^what time is it( now)?$/, "幾點了"], [/^(what happened|what is wrong|what is the matter|what is going on)$/, "怎麼了"], [/^what (is|are) (your|ur) names?$/, "你叫什麼名字"], [/^what is my name$/, "我叫什麼名字"], [/^what is (his|her) name$/, m => (m[1] === "his" ? "他" : "她") + "叫什麼名字"],
  [/^what is (the )?(meaning|purpose|point) of (life|existence|living|it all)$/, "人生是為了什麼"], [/^to be or not to be$/, "在還是不在"], [/^(is )?(anyone|anybody|someone|somebody) (there|here|home)$/, "有人在嗎"],
  [/^are you (there|here)$/, "你在嗎"], [/^are you still (there|here|around)$/, "你還在嗎"], [/^what do you look like$/, "你長什麼樣"], [/^what (are|is) (you|she|he) thinking( about| of)?$/, m => ({ you: "你", she: "她", he: "他" })[m[2]] + "在想什麼"], [/^what is on your mind$/, "你在想什麼"],
  [/^what do you think$/, "你怎麼想"], [/^who do you think you are$/, "你以為你是誰"], [/^(who do you belong to|whose are you)$/, "你是誰的"], [/^what should i do$/, "我要怎麼做"], [/^what (will|is going to|would) happen$/, "會怎麼樣"], [/^why me$/, "為什麼是我"], [/^how do you feel( today| now)?$/, "你覺得怎麼樣"],
  [/^what does it mean$/, "這是什麼意思"], [/^how (was|is) your day( today)?$/, "你今天好嗎"], [/^what do you mean$/, "你是什麼意思"], [/^i am (in love|sad|lonely|cold|happy)$/, m => ({ "in love": "我在戀愛", sad: "我心碎", lonely: "我寂", cold: "我冷", happy: "我歡喜" })[m[1]]], [/^where (are|do) you (come )?from$/, "你從哪裏來"],
  [/^what are you made (of|from|out of)$/, "你是什麼做的"], [/^is it possible$/, "可能嗎"], [/^are you sure$/, "是真的嗎"], [/^(really|for real|seriously)$/, "真的嗎"], [/^who$/, "誰"], [/^what$/, "什麼"], [/^why$/, "為什麼"], [/^why not$/, "為什麼不"], [/^how$/, "怎麼"], [/^when$/, "何時"], [/^where$/, "在哪裏"],
  [/^(what is new)$/, "有什麼新的"], [/^are you (a )?(human|person|human being)$/, "你是人嗎"], [/^are you real$/, "你是真的嗎"],
];

function toTheirs(english) {
  const { typed, tokens } = scan(String(english)), lines = [], parts = [], of = new Map(); let line = [], last = null;
  for (const k of tokens) if (k.stop && /[.?!\n;:]/.test(k.stop)) { if (line.length) lines.push([line, k.stop]); line = []; } else line.push(k);
  if (line.length) lines.push([line, ""]);
  const text = lines.map(([all, stop]) => sentence(all, stop)).filter(Boolean).join("").replace(/＊+/g, HOLE).replace(/^[，。？]+/, "").replace(/([，。？])[，。]+/g, "$1");
  for (const k of tokens) if (!k.stop) k.at.forEach(a => of.set(a, (of.get(a) || []).concat(k)));
  typed.forEach((word, a) => {
    const ks = of.get(a); if (!ks) return;
    if (parts.length && (ks.every(k => k.joined) || ks.length === 1 && ks[0] === last)) return void (parts[parts.length - 1].word += " " + word);
    const chars = ks.map(k => k.chars || "").join(""), lost = chars.includes(HOLE); last = ks[ks.length - 1];
    parts.push(lost ? { word, chars: "" } : chars ? { word, chars } : { word, chars, quiet: true });
  });
  return { text, parts };
}

function sentence(all, stop) {
  const late = all.length - 1; // do you love her or him more = do you love more her or him
  if (late > 2 && /^(more|most|the most)$/.test(all[late].w) && all.some(k => /^(or|and|than)$/.test(k.w))) { const v = all.findIndex(k => !k.stop && "V" in k.can); if (v > 0) all.splice(v, 0, all.pop()); }
  const plain = all.filter(k => !k.stop), flat = plain.map(k => k.w).join(" "), whole = plain.map(k => k.full || k.w).join(" ");
  // greetings stand alone
  if (plain.length && "S" in plain[0].can && !(plain[0].w === "no" && plain.length > 1)) { const k = plain[0]; k.chars = k.can.S; const rest = all.slice(all.indexOf(k) + 1).filter((x, n) => !(n === 0 && x.stop)), more = rest.length ? sentence(rest, stop) : ""; return k.chars + "。" + more; }
  const ready = p => { const m = p.map(k => k.w).join(" "); for (const [form, to] of SAID) { const f = m.match(form); if (f) { const c = typeof to === "string" ? to : to(f); p.forEach((k, n) => { if (n) k.joined = true; else k.chars = c; }); return c; } } return ""; };
  { const c = ready(plain); if (c) { return c + (/嗎$|什麼|怎麼|幾|誰|哪|何/.test(c) || stop === "?" ? "？" : "。"); } }
  if (plain.length > 2 && plain[0].w === "what" && plain[1].w === "if") { plain[0].chars = "呢"; const r = clause(plain.slice(2)); plain[1].chars = "若"; return "若" + r.text + "呢？"; }
  // commas
  const pieces = [[]]; for (const k of all) if (k.stop) pieces.push([]); else pieces[pieces.length - 1].push(k);
  const out = []; let asks = "", or = false;
  for (let p of pieces.filter(p => p.length)) {
    const set = pieces.length > 1 && ready(p); if (set) { out.push(set); if (/嗎$|什麼|怎麼|幾|誰|哪|何/.test(set)) asks = "wh"; continue; }
    const c = p.findIndex((k, n) => /^(if|when|while|because|before|after|until|whenever|since)$/.test(k.w) && k.can && (n || k.w !== "when" || !(p[1] && "X" in p[1].can)) && p.slice(n + 1).some((x, m, r) => ["P", "D", "N", "U"].some(y => y in x.can) && r[m + 1] && ("V" in r[m + 1].can || "X" in r[m + 1].can || "U" in r[m + 1].can)) && !(n && "V" in p[n - 1].can && /^(know|remember|wonder|tell|ask|forget)$/.test(p[n - 1].root || p[n - 1].w)));
    if (c >= 0 && c > 0 || c === 0) { // when I leave, will you forget me: the condition goes first
      const word = p[c]; let main = p.slice(0, c), sub = p.slice(c + 1);
      if (!c) { const turn = sub.findIndex((k, n) => n > 1 && ("X" in k.can && sub[n + 1] && ("P" in sub[n + 1].can || "D" in sub[n + 1].can) && !("P" in sub[n - 1].can) || "Q" in k.can)); if (turn > 0) { main = sub.slice(turn); sub = sub.slice(0, turn); } }
      const s = clause(sub, true), end = { if: "", when: "的時候", while: "的時候", whenever: "的時候", because: "", since: "", before: "之前", after: "之後", until: "" }[word.w], front = { if: "若", because: "為", since: "為", until: "到" }[word.w] || "";
      word.chars = front || end; out.push(front + s.text + end);
      if (main.length) { const m = clause(main); out.push(m.text); asks = m.asks || asks; or = or || m.or; }
      continue;
    }
    const r = clause(p); if (r.text) out.push(r.text); asks = r.asks || asks; or = or || r.or;
  }
  const text = out.filter(Boolean).join("，"); if (!text) return "";
  if (asks === "yn" || !asks && stop === "?") return text + (or || /(嗎|呢)$/.test(text) ? "？" : "嗎？");
  return text + (asks ? "？" : "。");
}
// ---------------------------------------------------------------- its characters to English

// _ for a space. After / the form a verb takes with an object (listen, but hear you). ! marks a verb that is an adjective in English.
const HERS = {
  p: `我=I 吾=I 你=you 妳=you 汝=you 君=you 他=he 她=she 我們=we 你們=you_all 她們=they 他們=they`,
  o: `我的=my 吾的=my 你的=your 妳的=your 君的=your 他的=his 她的=her 我們的=our 你們的=your 她們的=their 他們的=their 誰的=whose 自己的=my_own`,
  w: `誰=who 誰人=who 有誰=who`, h: `什麼=what 甚麼=what 何=what 什=what 什麼麼=what 什麼樣=what`,
  q: `何時=when 何日=when 何年=when 幾時=when 什麼時候=when 為什麼=why 為何=why 怎麼=how 怎樣=how 怎=how 何處=where 哪處=where 哪裏=where 哪裡=where 多久=how_long 哪年=in_which_year`,
  n: `月=the_moon 月亮=the_moon 滿月=a_full_moon 花=flowers 風=the_wind 雨=rain 雪=snow 雲=clouds 霜=frost 天=the_sky 日=the_sun 星=stars 山=the_mountain 水=water 江=the_river 火=fire 塵=dust 紅塵=the_dusty_world 煙=smoke 潮=the_tide 春=spring 夏=summer 秋=autumn 冬=winter 春天=spring 夏天=summer 秋天=autumn 冬天=winter 年=a_year 歲=a_year 年歲=the_years 歲月=the_years 年月=the_years 日月=days_and_months 年華=the_years 夜=the_night 夕=the_evening 宵=the_night 朝=the_morning 午=noon 時間=time 夢=a_dream 歌=a_song 詩=a_poem 曲=a_tune 聲=a_voice 聲音=a_voice 音=a_sound 回聲=an_echo 一生=a_lifetime 一世=a_lifetime 三更=the_third_watch 心聲=the_voice_of_the_heart 親親=darling 光華=radiance 衣袖=a_sleeve 日子=days 女子=a_woman 影子=a_shadow 葉子=leaves 餘年=the_remaining_years 餘音=the_last_of_the_sound 名=a_name 名字=a_name 字=a_word 言=words 話=words 句=a_line 心=a_heart 手=a_hand 眼=eyes 耳=an_ear 頭=a_head 髮=hair 面=a_face 身=a_body 魂=a_soul 淚=tears 影=a_shadow 光=light 燈=a_lamp 衣=clothes 袖=a_sleeve 絲=silk 紙=paper 玉=jade 珠=a_pearl 金=gold 鈴=a_bell 弦=a_string 琴=a_zither 酒=wine 杯=a_cup 窗=the_window 門=the_door 家=home 橋=a_bridge 路=the_road 舟=a_boat 樹=a_tree 木=wood 枝=a_branch 葉=leaves 朵=a_blossom 草=grass 梨=a_pear 桃=a_peach 荷=a_lotus 梨花=pear_blossoms 桃花=peach_blossoms 荷花=a_lotus 雪花=snowflakes 蝶=a_butterfly 螢=a_firefly 流螢=fireflies 螢火=firefly_light 貓=a_cat 人=someone 有人=someone 無人=no_one 沒有人=no_one 沒人=no_one 人人=everyone 世人=people 女=a_girl 女人=a_woman 少女=a_girl 少年=youth 兒=a_child 子=a_child 童=a_child 兒女=children 兒子=a_son 女兒=a_daughter 娘=mother 娘親=mother 娘兒=mother_and_child 親=the_dear_one 雙親=parents 家人=family 親人=family 姊姊=an_older_sister 姐姐=an_older_sister 姊=an_older_sister 姐=an_older_sister 妹妹=a_little_sister 妹=a_little_sister 姊妹=sisters 愛人=a_lover 情人=a_lover 知音=a_kindred_soul 故人=an_old_friend 詩人=a_poet 侯=a_lord 漢=the_Milky_Way 戲=a_play 色=a_color 月色=moonlight 月光=moonlight 月華=moonlight 日光=sunlight 香=fragrance 情=feeling 意=meaning 意思=meaning 樂=joy 歡=joy 歡樂=joy 喜=joy 債=a_debt 價=a_price 季=a_season 世=a_lifetime 世間=this_world 人間=the_human_world 生=life 人生=life 今生=this_life 來生=the_next_life 餘生=the_rest_of_a_life 期=a_date 輪=a_wheel 頁=a_page 處=a_place 地方=a_place 地=the_ground 回憶=memories 心思=thoughts 歌聲=a_singing_voice 青絲=black_hair 白髮=white_hair 白頭=white_hair 燈火=lamplight 餘=the_rest 者=the_one 過去=the_past 未來=the_future 將來=the_future 兩人=two_people 所有=everything 點=a_dot 分=a_part 片=a_petal 寸=an_inch 里=a_mile 滴=a_drop 盞=a_lamp 刻=a_moment 半=half 一半=half 天地=heaven_and_earth 太太=a_wife 歌曲=a_song 自=self`,
  v: `來=come/come_to 去=go/go_to 回=return/return_to 回來=come_back 回去=go_back 歸=return 歸來=come_home 回家=go_home 返=return 到=arrive/reach 至=arrive/reach 及=reach 離=leave 離開=leave 遠走=go_far_away 走=walk_away 走來=come_over 走過來=come_over 行=walk 留=stay/keep 留下=stay_behind/leave 過=pass 落=fall 開=open 開花=bloom 謝=wither/thank 飛=fly 吹=blow 流=flow 起=rise 起來=rise 出=come_out 入=enter 聽=listen/hear 聽見=hear 聽到=hear 聽出=hear 見=see 看=look/look_at 看見=see 看到=see 望=gaze/gaze_at 聞=hear 知=know 知道=know 識=know 記=remember 記得=remember 記得起=remember 想得起=remember 忘=forget 忘記=forget 憶=remember 念=recite/miss 思=think/long_for 想=think/miss 想念=miss 想思=miss 思念=miss 想起=think_of 相思=long_for_each_other 愛=love 戀=love 喜歡=like 疼=ache/care_for 怕=!afraid/fear 願=wish/wish_for 願意=!willing 要=want 問=ask 答=answer 回答=answer 說=speak/say 說話=speak 告=tell 告訴=tell 訴=tell 叫=call 喚=call 呼=call 喊=shout/call_out_to 唱=sing 唱歌=sing 寫=write 教=teach 學=learn 還給=give_back_to 寄=send 寄給=send_to 買=buy 賣=sell 帶=bring 換=exchange 穿=wear 戴=wear 繡=embroider 照=shine/shine_on 響=ring_out 醒=wake 睡=sleep 睡著=fall_asleep 笑=smile 吻=kiss 懷=cherish 依=lean/lean_on 隨=follow 尋=search/search_for 等=wait/wait_for 等到=wait_for 候=wait/wait_for 待=wait/wait_for 逢=meet 做=do/make 成=become 成為=become 覺=feel 覺得=feel 明白=understand 信=believe 許=promise 讓=let 住=live 搬=move 把=hold 盡=end 完=end 終=end 得=get 夢見=dream/dream_of 夢到=dream/dream_of 分離=part 夢醒=wake_from_a_dream 相見=meet 相逢=meet 出來=come_out 謝謝=thank 下來=come_down 上來=come_up 落下=fall 說出=speak`,
  a: `如願=as_wished 美=beautiful 好=good 老=old 新=new 舊=old 故=old 冷=cold 寒=cold 暖=warm 輕=light 重=heavy 深=deep 遠=far 久=long 長=long 晚=late 早=early 遲=late 慢=slow 空=empty 滿=full 盈=brimming 紅=red 白=white 青=green 藍=blue 黃=yellow 亮=bright 明=bright 清=clear 微=faint 寂=lonely 真=true 真的=real 初=first 幸=lucky 同樣=the_same 一樣=the_same 小=little 少=few 多=many 醉=drunk 碎=broken 親愛=dear 可愛=lovable 心愛=beloved 直=straight 最後=last 夠=enough 無聲=silent 年少=young 華=splendid 心碎=heartbroken 別的=other 太多=too_many 好聽=lovely_to_hear 好看=lovely_to_look_at 雙生=twin 不見了=gone 久遠=far_off 來得及=in_time 來不及=too_late`,
  k: `今朝=this_morning 明朝=tomorrow_morning 今夜=tonight 今宵=tonight 今晚=tonight 今天=today 今日=today 次年=the_next_year 今年=this_year 今=now 如今=now 昨夜=last_night 昨天=yesterday 昨日=yesterday 昨=yesterday 明天=tomorrow 明日=tomorrow 明年=next_year 來年=next_year 去年=last_year 前年=the_year_before_last 那年=that_year 每年=every_year 每天=every_day 每日=every_day 每夜=every_night 年年=year_after_year 歲歲=year_after_year 日日=day_after_day 天天=every_day 夜夜=night_after_night 一時=for_a_moment 那時=back_then 有時=sometimes 有時候=sometimes 午夜=at_midnight 朝夕=morning_and_evening 早晚=sooner_or_later 從前=long_ago 以前=before 以後=afterwards 之後=afterwards 後來=later 當年=in_those_years 當初=at_first 有一天=one_day 夜裏=at_night 夜裡=at_night 早年=in_early_years 多年=for_many_years 昔=long_ago 多年來=for_many_years 時時=all_the_time 早上=in_the_morning 晚上=in_the_evening 依舊=as_before 一年年=year_by_year 一天天=day_by_day 一聲聲=call_after_call 一句句=line_by_line 一遍遍=over_and_over 一點點=bit_by_bit 一遍一遍=over_and_over 一次次=again_and_again 一次一次=again_and_again 一年一年=year_by_year 一天一天=day_by_day 一夜一夜=night_after_night 一聲一聲=call_after_call 一句一句=line_by_line 一點一點=bit_by_bit 一個一個=one_by_one 一朵朵=blossom_by_blossom 一片片=petal_by_petal 一滴滴=drop_by_drop 一頁頁=page_by_page 一盞盞=lamp_by_lamp 一夜夜=night_after_night 當歲=that_year 當日=that_day 當夜=that_night 下一年=next_year 下一歲=next_year 下一次=next_time 下次=next_time 這次=this_time 這一次=this_time 這一遍=this_time 最初=at_first 好久=for_so_long 他年=some_other_year 他日=some_other_day 多年後=many_years_later 多年前=many_years_ago 那麼多年=for_so_many_years 這麼多年=for_so_many_years 好多年=for_so_many_years 太多年=for_too_many_years 許多年=for_many_years 很多年=for_many_years 此時=now 此刻=at_this_moment`,
  d: `也=too 亦=too 還=still 猶=still 又=again 再=again 復=again 都=all 皆=all 已=already 已經=already 曾=once 曾經=once 只=only 才=only_then 就=then 更=more 最=most 很=very 甚=very 太=too_ 總=always 總是=always 一直=always 永=forever 永遠=forever 慢慢=slowly 輕輕=softly 深深=deeply 一起=together 共=together 相=each_other 終於=at_last 也許=maybe 從不=never 原來=so_ 先=first 初=first_ 真的=truly 真=truly_ 如初=as_at_first 如昔=as_long_ago 如新=as_new 這麼=so__ 那麼=so__ 同=together 不再=no_longer`,
  m: `會=will 能=can 可=can 可以=can 敢=dare_to 將=will 欲=want_to`, x: `不=not 沒=not 沒有=no 未=yet 還沒=yet 還未=yet 還沒有=yet 無=no 別=don't 不要=don't 未曾=never 不曾=never 不會=will_not`,
  y: `有=have`, s: `是=be`, z: `在=in 於=in`, r: `如=like 像=like 似=like 如同=like 如何=like_what`, g: `給=give`,
  P: `天上=in_the_sky 這裏=here 這裡=here 那裏=there 那裡=there 這邊=here 那邊=there`, f: `與=with 和=and 從=from 為=for 為了=for 以=with`, F: `若=if 而=and 可是=but 所以=so 或=or`,
  c: `一=1 二=2 兩=2 三=3 四=4 七=7 十=10 百=100 千=1000 萬=10000 幾=? 多少=? 雙=2`, u: `個=one 朵=blossom 句=line 片=petal 聲=call 次=time 遍=time 滴=drop 杯=cup 盞=lamp 枝=branch 點=drop 寸=inch 里=mile 頁=page 樣=way 輪=round`, "#": `第=number`,
  i: `這=this 此=this 那=that 每=every 哪=which 下一=the_next 什樣的=what_kind_of 什麼樣的=what_kind_of 怎樣的=what_kind_of 這樣的=such 那樣的=such`, e: `的=of 之=of`, b: `了=done`, j: ``, K: `著=ing`,
  l: `裏=in 裡=in 中=in 上=on 下=under 前=before 後=after 間=among 邊=beside 身邊=beside 之間=between 裏面=in 上面=on 下面=under`,
  T: `時=time 時候=time 之時=time`, M: `嗎=? 麼=?`, E: `呢=?`, H: `啊=! 呀=! 啦=! 兮=! 嘛=! 吧=.`, "-": `們= 地= 所=what 經= 原=once 當=when 方=just 當時=then 越=more 一點=a_little 及=and`,
};
const SIGNS = new Map(); let REACH = 1;
for (const [t, list] of Object.entries(HERS)) for (const x of list.split(" ")) if (x) { const [c, e = ""] = x.split("="), [a, b] = e.replace(/_([a-z])/gi, " $1").split("/"); SIGNS.set(c, (SIGNS.get(c) || []).concat({ t, c, e: a, with: b || a })); REACH = Math.max(REACH, Array.from(c).length); }

// --- small English
const PAST = {}, DONE = {};
for (const x of "come came come,go went gone,leave left left,keep kept kept,fall fell fallen,fly flew flown,blow blew blown,rise rose risen,hear heard heard,see saw seen,know knew known,forget forgot forgotten,think thought thought,say said said,break broke broken,speak spoke spoken,tell told told,sing sang sung,write wrote written,teach taught taught,give gave given,send sent sent,buy bought bought,sell sold sold,bring brought brought,wear wore worn,shine shone shone,ring rang rung,wake woke woken,sleep slept slept,meet met met,do did done,make made made,become became become,feel felt felt,understand understood understood,let let let,hold held held,have had had,get got gotten".split(",")) { const [a, b, c] = x.split(" "); PAST[a] = b; DONE[a] = c; }
const short = w => /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(w) || w === "forget";
function bent(verb, how) {
  const [w, ...rest] = verb.split(" "), end = rest.length ? " " + rest.join(" ") : "", ed = /e$/.test(w) ? w + "d" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ied" : (short(w) ? w + w.slice(-1) : w) + "ed";
  return (how === "s" ? w === "have" ? "has" : /(s|sh|ch|x|z|o)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s"
    : how === "ed" ? PAST[w] || ed : how === "en" ? DONE[w] || ed : how === "ing" ? (/ie$/.test(w) ? w.slice(0, -2) + "y" : /[^e]e$/.test(w) ? w.slice(0, -1) : short(w) ? w + w.slice(-1) : w) + "ing" : w) + end;
}
const OBJECT = { I: "me", he: "him", she: "her", we: "us", they: "them", who: "whom" }, OWNER = { I: "my", you: "your", he: "his", she: "her", we: "our", they: "their", "you all": "your", who: "whose" }, OWN = { my: "mine", your: "yours", her: "hers", our: "ours", their: "theirs" };
const ME = { my: "me", your: "you", his: "him", her: "her", our: "us", their: "them", whose: "whom" };
const bare = e => e.replace(/^(a|an|the) /, ""), a = w => (/^[aeiou]/.test(w) ? "an " : "a ") + w;
const MASS = /^(rain|snow|water|dust|smoke|frost|fire|gold|jade|silk|paper|wine|grass|wood|hair|home|light|time|mother|spring|summer|autumn|winter|noon|joy|fragrance|feeling|meaning|life|youth|family|moonlight|sunlight|fragrance|someone|no one|everyone|everything|half)$/;
const many = e => !/^(a|an|the) /.test(e) && /(s|people|children|leaves)$/.test(e) && !/^(grass|this|his|yours|hers|ours|theirs)$/.test(e) || /^the (years|petals)$/.test(e);
const plural = e => { const w = bare(e); return MASS.test(w) || many(e) ? w : w === "leaf" ? "leaves" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : /(s|sh|ch|x)$/.test(w) ? w + "es" : w + "s"; };
const COUNT = { 1: "one", 2: "two", 3: "three", 4: "four", 7: "seven", 10: "ten", 11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 17: "seventeen", 20: "twenty", 30: "thirty", 40: "forty", 70: "seventy", 100: "a hundred", 1000: "a thousand", 10000: "ten thousand" };
const MONTH = [, "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const ORDER = { 1: "first", 2: "second", 3: "third", 4: "fourth", 7: "seventh", 10: "tenth" };
function amount(list) { // 三千 = three thousand
  if (list.length === 2 && list[0].c === "幾" && +list[1].e >= 10) return { e: "a few " + COUNT[+list[1].e].replace(/^(a|ten) /, m => m === "a " ? "" : m), n: 999 };
  if (list.some(x => x.e === "?")) return list.length === 1 ? { e: list[0].c === "幾" ? "a few" : "how many", n: 9 } : { e: "how many", n: 9 };
  if (list.length === 2 && +list[0].e < 10 && +list[1].e < 10) return { e: COUNT[+list[0].e] + (+list[1].e > +list[0].e ? " or " : ", ") + COUNT[+list[1].e], n: 9 };
  let sum = 0, cur = 0; for (const x of list) { const v = +x.e; if (v >= 10) { if (v > cur && v > sum && sum) { sum = (sum + cur) * v; } else sum += (cur || 1) * v; cur = 0; } else cur = cur * 10 + v; } sum += cur;
  if (COUNT[sum]) return { e: COUNT[sum], n: sum }; const k = [10000, 1000, 100].find(k => sum % k === 0 && COUNT[sum / k]); if (k) return { e: COUNT[sum / k].replace(/^a /, "one ") + " " + COUNT[k].replace(/^a |^ten (?=thousand)/, m => m === "a " ? "" : "ten "), n: sum };
  const ten = Math.floor(sum / 10) * 10; return { e: COUNT[ten] && COUNT[sum % 10] ? COUNT[ten] + "-" + COUNT[sum % 10] : list.map(x => COUNT[+x.e].replace(/^a /, "")).join(" "), n: sum };
}

// --- cut a clause into words, longest first
function cut(clause) {
  const s = Array.from(clause), T = [];
  for (let i = 0; i < s.length;) {
    let n = Math.min(REACH, s.length - i), w; for (; n && !SIGNS.has(w = s.slice(i, i + n).join("")); n--);
    if (!n) { i++; continue; }
    if (w === "何" && s[i + 1] === "為" && s[i + 2]) { T.push({ all: SIGNS.get("何"), ...SIGNS.get("何")[0], c: "何" }, { all: SIGNS.get("是"), ...SIGNS.get("是")[0], c: "是" }); i += 2; continue; }
    if (w === "來年" && s[i + 2] === "年") { w = "來"; n = 1; } if (/.多年$/.test(w) && s[i + n] === "年") { n--; w = s.slice(i, i + n).join(""); if (!SIGNS.has(w)) { w = s[i]; n = 1; } } if (w === "開花" && s[i + 2] === "兒") { w = "開"; n = 1; } if (w === "年歲" && s[i + 2] === "月") { w = "年"; n = 1; }
    T.push({ all: SIGNS.get(w), ...SIGNS.get(w)[0], c: w }); i += n;
  }
  const part = (c, t) => ({ all: SIGNS.get(c), ...SIGNS.get(c).find(k => k.t === t), c });
  for (let i = 0; i < T.length; i++) {
    const x = T[i], y = T[i + 1], z = T[i + 2]; if (!y) break;
    if (x.c === "還給" && y.t === "p" && z && z.t === "v") { T.splice(i, 1, part("還", "d"), part("給", "g")); continue; }
    if (x.c === "不要" && /[pn]/.test(y.t) && (!z || /[bMEHk]/.test(z.t))) { T.splice(i, 1, part("不", "x"), part("要", "v")); continue; }
    if (z && x.c === z.c && /^[vs]$/.test(x.t) && /^[不沒]$/.test(y.c) || x.c === "有" && /^沒有?$/.test(y.c)) { T.splice(i + 1, x.c === "有" && !(z && z.c === "有") ? 1 : 2); T.asks = true; continue; } // 愛不愛 = love or not?
    if (z && x.t === "v" && /^[得不]$/.test(y.c) && (/^[見到了完盡]$/.test(z.c) || z.c === "起" && /^[想記說]$/.test(x.c) || z.c === "出" && /^[說想看聽]$/.test(x.c) || /^[來去]$/.test(z.c) && /^[回出起]$/.test(x.c) || z.c === "著" && x.c === "睡" || z.c === "得" && x.c === "記") && !(T[i + 3] && T[i + 3].t === "v")) { // 聽不見 = cannot hear
      const sense = { 聽: "hear", 看: "see", 望: "see" }[x.c], v = z.c === "起" ? { ...x, e: "recall", with: "recall" } : sense ? { ...x, e: sense, with: sense } : x; T.splice(i, 3, { t: "m", e: "can", c: "能" }, ...(y.c === "不" ? [{ t: "x", e: "not", c: "不" }] : []), v); continue; }
    if (/^[聽看望尋夢]$/.test(x.c) && y.c === "不見了") { T.splice(i, 2, { t: "m", e: "can", c: "能" }, { t: "x", e: "not", c: "不" }, /^[聽看望]$/.test(x.c) ? { ...x, e: x.c === "聽" ? "hear" : "see", with: x.c === "聽" ? "hear" : "see" } : x, { t: "b", e: "done", c: "了" }); continue; }
    if (x.c !== y.c || Array.from(x.c).length > 1 || z && z.c === x.c || T[i - 1] && T[i - 1].c === x.c) { if (y.c === "子" && x.t === "n" && x.c.length === 1 && x.c !== "女") T.splice(i + 1, 1); continue; }
    if (/^[聽看念想說問等笑讓望思尋學教記憶]$/.test(x.c)) T.splice(i, 1);                                        // 聽聽 = listen
    else if (/^[樹聲句字朵片枝葉頁山家滴點里盞杯門窗橋路夢花燈]$/.test(x.c) && !(T[i - 1] && /[ci]/.test(T[i - 1].t))) { const w = bare(SIGNS.get(x.c).find(k => k.t === "n").e).replace(/^leaves$/, "leaf").replace(/^flowers$/, "flower"); T.splice(i, 2, { t: "n", e: w + " after " + w, c: x.c, alone: true }); } // 樹樹 = tree after tree
  }
  for (let i = 1; i + 1 < T.length; i++) if (T[i].t === "o" && T[i - 1].t === "v" && T[i + 1].t === "T") { const w = T[i].c.slice(0, -1), who = SIGNS.get(w) && SIGNS.get(w).find(k => k.t === "p"); if (who) T[i] = { all: SIGNS.get(w), ...who, c: w }; } // 愛你的時候 = when loving you
  for (let i = T.length - 2; i >= 0; i--) if (T[i].c === T[i + 1].c && /^[猶還也又亦仍]$/.test(T[i].c)) T.splice(i, 1); else if (T[i].c === "是" && T[i + 2] && T[i + 2].c === "是" && /^[猶還也又亦仍]$/.test(T[i + 1].c)) T.splice(i, 1); // 是猶猶是 = is still
  { const n = T.length, j = n - 1 - (n && /^[嗎麼]$/.test(T[n - 1].c) ? 1 : 0), w = T.findIndex(x => x.c === "會"); if (w >= 0 && w < j - 1 && T[j].c === "的" && !T.slice(0, j).some(x => x.c === "的" || x.c === "什麼" || x.c === "誰")) T.splice(j, 1); } // 我會來的 = I will come
  for (let i = 0; i + 1 < T.length; i++) if (/^(太多|很多|多少)$/.test(T[i].c) && T[i + 1].c === "年年") T.splice(i, 2, { t: "k", e: { 太多: "too many", 很多: "many", 多少: "how many" }[T[i].c] + " years", c: "年" });
  { const n = T.length; if (n > 2 && /^沒有?$/.test(T[n - 1].c) && /^[了過]$/.test(T[n - 2].c)) { T.pop(); T.asks = true; } } // 唱了沒有 = did … sing?
  for (let i = 0; i + 3 < T.length; i++) if (T[i].c === "一" && T[i + 2].c === "一" && /^[年天日月夜歲]$/.test(T[i + 1].c) && !/^[年天日月夜歲世生]$/.test(T[i + 3].c) && T[i + 3].all.some(k => /[un]/.test(k.t))) { // 一年一朵 = one flower a year
    const u = T[i + 3], n = u.all.some(k => k.t === "u") && T[i + 4] && T[i + 4].t === "n" ? T[i + 4] : u, w = u.c === "朵" && n === u ? "flower" : bare((n.all.find(k => k.t === "n") || n.all[0]).e); T.splice(i, n === u ? 4 : 5, { t: "n", e: "one " + w + " a " + { 年: "year", 歲: "year", 天: "day", 日: "day", 月: "month", 夜: "night" }[T[i + 1].c], alone: true }); }
  for (let i = 0; i + 3 < T.length; i++) if (T[i].c === "一" && T[i + 2].c === "一" && T[i + 1].c === T[i + 3].c && T[i + 1].all) { const n = T[i + 1].all.find(k => k.t === "n"); if (n) { const w = bare(n.e).replace(/^leaves$/, "leaf").replace(/^flowers$/, "flower"); T.splice(i, 4, { t: "n", e: w + " after " + w, c: T[i + 1].c, alone: true }); } } // 一燈一燈 = lamp after lamp
  return T;
}
const tags = T => T.map(x => x.t).join("");
const as = (x, t) => { const y = x.all && x.all.find(y => y.t === t); if (y) Object.assign(x, y); return !!y; };

const adverb = w => /^(late|early|long|far|few|many|enough|first)$/.test(w) ? w : w === "good" ? "well" : /y$/.test(w) ? w.slice(0, -1) + "ily" : w + "ly";
const HEARS = /^(聽|聽見|聽到|看|看見|看到|見|夢見|聞)$/, TELLS = /^(記得|知道|知|說|覺得|想起|忘|忘記|願|怕|信|明白)$/, WANTS = /^(要|等|等到|候|待|教|叫|喚|帶|許)$/, TO = /^(來|去|回來|歸來|要|想|願|愛|喜歡|學|記得|忘|忘記|怕|願意|等)$/, STILL = /^(來|去|回|回來|回去|歸|歸來|回家|返|走|行|落|開|飛|流|起|醒|睡|笑|盡|完|終|出|開花|相見|相逢|睡著|離)$/;
const LOVES = /^(愛|疼|喜歡|想|念|吻|懷|謝|怕|像)$/;
const KIN = /^(年|歲|心|手|眼|身|髮|頭|耳|面|魂|名|名字|家|娘|娘親|女兒|兒子|兒|聲|聲音|影|淚|衣|袖|夢|歌|字|詩|曲)$/;

function gather(T, asked) { // words into phrases, from small to large
  const each = (pattern, make) => { for (let guard = 0; guard < 60; guard++) { const m = tags(T).match(pattern); if (!m) return; const skip = (m[1] || "").length, at = m.index + skip, len = m[2].length, got = make(T.slice(at, at + len), at); if (!got) return; T.splice(at, len, ...[].concat(got)); } };
  T.forEach((x, i) => { // one sign, two uses
    const l = T[i - 1], r = T[i + 1];
    if (x.c === "哪" && l && !r && i > 1) Object.assign(x, { t: "-", e: "" });
    if (x.c === "愛" && r && r.t === "l") Object.assign(x, { t: "n", e: "love" });
    if (x.c === "夢" && !(l && /[cy]/.test(l.t)) && (r && r.t === "p" && !(T[i + 2] && /[ls]/.test(T[i + 2].t)) || l && /[dmx]/.test(l.t) && !/^(沒有|無)$/.test(l.c) && (!r || /[bMEH]/.test(r.t)) || r && /^[過著]$/.test(r.c) || l && l.t === "p" && r && /[bM]/.test(r.t) && !T[i + 2])) Object.assign(x, { t: "v", e: "dream", with: "dream of" });
    if (x.c === "歌" && (l && /[dm]/.test(l.t) && (!r || /[bMEHp]/.test(r.t)) || l && l.t === "p" && !r)) Object.assign(x, { t: "v", e: "sing", with: "sing" });
    if (x.c === "愛" && (l && /[oy]/.test(l.t) || l && /^(沒有|無|如|像|似)$/.test(l.c) || r && r.t === "r" || r && r.t === "e" && T[i + 2] && T[i + 2].t === "T")) if (!(r && r.t === "e")) Object.assign(x, { t: "n", e: l && l.t === "o" ? "a love" : "love" });
    if (x.c === "親" && r && r.t === "n") Object.assign(x, { t: "a", e: "dear" });
    if (x.c === "重" && r && /[vxm]/.test(r.t)) Object.assign(x, { t: "d", e: "again" });
    if (x.c === "信" && (l && /[ico]/.test(l.t) || !l && r && (r.t === "a" || /^(來|到|去|回來)$/.test(r.c)))) Object.assign(x, { t: "n", e: "a letter" });
    if (x.c === "自" && r && /[nk]/.test(r.t)) Object.assign(x, { t: "f", e: "from" });
    if (x.c === "哪" && l && l.t === "z" && !r) Object.assign(x, { t: "q", e: "where" });
    if (x.c === "哪" && r && /[vm]/.test(r.t) && r.c !== "信") Object.assign(x, { t: "q", e: "how" });
    if (x.c === "下" && r && r.t === "b") Object.assign(x, { t: "v", e: "come down", with: "come down" });
    if (x.c === "夢" && l && l.t === "s" && r && r.t === "p") x.now = true;
    if (x.c === "暖" && r && r.t === "p") Object.assign(x, { t: "v", e: "warm", with: "warm" });
    if (x.c === "醉" && r && r.t === "p") Object.assign(x, { t: "a" });
    if (x.c === "過" && l && l.t === "v") x.t = "j";
    if (x.c === "好" && r && (r.t === "v" && LOVES.test(r.c) || r.t === "a" && r.c !== "好" || r.c === "醉")) Object.assign(x, { t: "d", e: "so__" }); // 好愛你 = love you so much
    if (x.c === "一" && l && l.t === "p" && r && r.t === "v") Object.assign(x, { t: "d", e: "when" });
    if (x.c === "那" && !l && r && r.t === "p") Object.assign(x, { t: "F", e: "then" });
    if (x.c === "還" && r && r.t === "p" && !T[i + 2]) Object.assign(x, { t: "v", e: "give back", with: "give back to" });
    if (x.c === "別" && l && l.c === "不") Object.assign(x, { t: "v", e: "part", with: "part from" });
    if (x.c === "夢" && l && l.t === "p" && !r && i === 1) Object.assign(x, { t: "v", e: "dream", with: "dream of" });
    if (x.c === "碎" && r && r.t === "b") Object.assign(x, { t: "v", e: "break", with: "break" });
    if (x.c === "最初" && r && /[ne]/.test(r.t)) Object.assign(x, { t: "a", e: "first" });
    if (x.c === "遍" && !(l && /[cid]/.test(l.t))) Object.assign(x, { t: "k", e: "everywhere" });
    if (x.c === "餘" && r && r.t === "n") Object.assign(x, { t: "a", e: "left over" });
    if (/^(初|真|真的)$/.test(x.c)) as(x, x.c === "真的" ? (l && l.t === "s" || r && r.t === "b" ? "a" : "d") : x.c === "真" ? (r && /[av]/.test(r.t) ? "d" : "a") : r && /[vp]/.test(r.t) ? "d" : "a");
    if (x.c === "如何" && (!r || !/[va]/.test(r.t))) x.t = "r"; else if (x.c === "如何") Object.assign(x, { t: "q", e: "how" });
    if (x.c === "聲" && l && l.t === "c" || x.c === "點" && l && l.t === "c" || /^[句朵片杯枝里寸頁滴盞輪]$/.test(x.c) && l && /[ci]/.test(l.t)) as(x, "u");
    if (/^[天日]$/.test(x.c) && l && /[c#i]/.test(l.t)) Object.assign(x, { t: "n", e: "a day" });
    if (x.c === "月" && l && l.t === "c") Object.assign(x, { t: "n", e: "a month" });
    if (x.c === "生" && l && /[pd]/.test(l.t) && !r) Object.assign(x, { t: "v", e: "live", with: "give birth to" });
    if (x.t === "l" && !(l && /[npokhiewu]/.test(l.t)) && !(l && /[vba]/.test(l.t) && /^[前後]$/.test(x.c))) Object.assign(x, { t: "k", e: { 裏: "inside", 裡: "inside", 中: "in the middle", 上: "above", 下: "below", 前: "before", 後: "after", 間: "in between", 邊: "at the side", 身邊: "close by" }[x.c] || x.e });
    if (x.c === "還" && r && r.c === "是" && l && T[i + 2] && /[nwp]/.test(l.t) && l.t === T[i + 2].t && l.c === T[i + 2].c) x.t = "d";
  });
  const noun = (e, more) => ({ t: "n", e, ...more });
  each(/()(nn?)-/, ([x]) => null);
  for (let i = 0; i < T.length; i++) if (T[i].c === "兒" && T[i - 1] && /[na]/.test(T[i - 1].t) && T[i - 1].c !== "兒") { T.splice(i - 1, 2, noun((T[i - 1].t === "n" ? "little " + bare(T[i - 1].e).replace(/^(flowers|clouds|stars)$/, w => w.slice(0, -1)) : "little " + T[i - 1].e + " one"), { c: T[i - 1].c + "兒", name: true })); i--; }
  each(/()(#c+[nu]?)/, x => { const k = amount(x.filter(y => y.t === "c")), l = x[x.length - 1], w = ORDER[k.n] || k.e; return l.t === "c" ? { t: "a", e: w } : noun("the " + w + " " + (l.t === "u" ? l.e : bare(l.e))); });
  if (T.length > 2 && T.every(x => x.c === T[0].c) || T.length === 1 && /^(.)\1\1+$/.test(T[0].c)) return [noun(T.map(x => bare(x.e)).join(", "))];
  if (/^c{3,}$/.test(tags(T)) && T.every(x => x.c === "一") ) return [noun(T.map(() => "one").join(" "))];
  each(/()(c+)/, x => ({ t: "C", ...amount(x), ...(asked && x.length === 1 && x[0].c === "幾" ? { e: "how many" } : {}), c: x.map(y => y.c).join("") }));
  each(/()(CuC?u?n)/, x => { if (tags(x) !== "Cun") return null; const [k, u, n] = x, w = /^(杯|滴|片)$/.test(u.c); const one = k.n === 1; return u.c === "輪" ? noun(k.e + " round " + bare(n.e)) : w ? noun(k.e + " " + (one ? u.e : plural(u.e)) + " of " + bare(n.e)) : noun((u.c === "個" && one && n.c !== "人" ? (/^[aeiou]/.test(bare(n.e)) ? "an" : "a") : k.e) + " " + (one ? bare(n.e).replace(/^(flower|cloud|star|leave)s$/, (m, r) => r === "leave" ? "leaf" : r) : plural(n.e)), { c: n.c }); });
  each(/()(Cn)/, ([k, n], at) => { const month = n.c === "月" && !/^[兩雙幾]/.test(k.c) && !(T[at - 1] && T[at - 1].t === "i") && MONTH[k.n]; if (month) return { t: "k", e: (T.length > 2 ? "in " : "") + month, c: k.c + n.c }; const one = k.n === 1, w = one ? bare(n.e).replace(/^(flower|cloud|star|word|tear)s$/, "$1") : plural(n.e), when = /^(年|日|天|夜|月|世|歲|生)$/.test(n.c) && !(n.c === "月" && !one && false); return n.c === "人" ? noun(one ? "one person" : k.e + " people") : n.c === "歲" && !one && T[at - 1] && T[at - 1].c === "每" ? { t: "k", e: k.e + " years" } : n.c === "歲" && !one && !(T[at + 2] && /[vdxm]/.test(T[at + 2].t) && !(T[at - 1] && T[at - 1].t === "p")) ? { t: "a", e: k.e === "how many" ? "how old" : k.e + " years old" } : { t: when ? "k" : "n", e: k.e + " " + w, span: when, c: k.c + n.c, alone: true }; });
  each(/(^|[^i])(Cu)/, ([k, u]) => /^(次|遍)$/.test(u.c) ? { t: "k", e: k.n === 1 ? "once" : k.n === 2 ? "twice" : k.e + " times" } : u.c === "點" ? noun(k.n === 1 ? "a little" : k.e + " drops") : noun(u.c === "個" ? k.e : k.e + " " + (k.n === 1 ? u.e : plural(u.e))));
  each(/()(C)/, ([k]) => noun(k.e));
  each(/()(kl)/, ([k, l]) => k.span && /^[前後]$/.test(l.c) ? { t: "k", e: k.e + (l.c === "後" ? " later" : " ago") } : { t: "k", e: k.e });
  each(/()(iC?u)(?!n)/, x => /^(次|遍)$/.test(x[x.length - 1].c) ? { t: "k", e: x[0].e + " time" } : x.length === 2 ? noun(x[0].e + " " + (x[1].c === "個" ? "one" : x[1].e)) : noun(x[0].e + " " + x[2].e));
  each(/()(hn)/, ([h, n]) => noun("what " + bare(n.e), { c: n.c, ask: true }));
  each(/()(iu?n)/, x => { const n = x[x.length - 1], k = x[0].e; return { t: /^(年|日|天|夜|月)$/.test(n.c) && !(x.length === 3 && x[1].c === "輪") ? "k" : "n", e: k + " " + bare(n.e).replace(/^(flower|cloud|star|word|tear)s$/, "$1"), c: n.c }; });
  each(/()(ik)/, ([i, k]) => ({ t: "k", e: i.e + " " + k.e.replace(/^one /, "") })); each(/()(iu)/, ([i, u]) => noun(i.e + " " + (u.c === "個" ? "one" : u.e))); each(/()(i)/, ([i]) => noun(i.e));
  each(/()(xnen)/, ([x, a, , b]) => /^(沒有|無)$/.test(x.c) ? noun(b.e + " without " + a.e, { c: b.c }) : null); each(/()(nen)/, ([x, , n]) => x.e === "which" ? noun("which " + bare(n.e), { c: n.c }) : null); each(/()(nn)$/, ([x, y]) => y.c === "者" ? noun("the one of " + x.e) : null);
  for (let i = 0; i + 1 < T.length; i++) if (/^(年|歲|年歲|歲月|年月)$/.test(T[i].c) && T[i].t === "n" && T[i + 1].t === "n" && /^(年|歲|年歲|歲月|年月)$/.test(T[i + 1].c)) T.splice(i--, 2, noun("the years", { c: "歲月" }));
  for (let i = 0; i + 1 < T.length; i++) { // the sound of the wind, the shadow of the years
    const x = T[i], y = T[i + 1]; if (x.t !== "n" || y.t !== "n" || !x.c || x.name || x.alone) continue;
    if (/^(聲|聲音|音)$/.test(y.c) && /^(風|雨|雪|水|江|潮|鈴|琴|弦|春|夏|秋|冬|夜|花|月|歲月)$/.test(x.c)) T.splice(i, 2, noun("the sound of " + x.e, { c: "聲" }));
    else if (/^(歲月|年華|人間|世間|時間|春天|秋天|冬天|夏天)$/.test(x.c) && /^(影|聲|夢|心|歌|字|名|名字|路|燈|雪|花|風|月|雨)$/.test(y.c)) T.splice(i, 2, noun("the " + bare(y.e) + " of " + x.e, { c: y.c }));
  }
  for (let i = 0; i + 1 < T.length; i++) if (T[i].t === "n" && T[i + 1].t === "n" && T[i].all && T[i + 1].all && Array.from(T[i].c || "xx").length === 1 && T[i + 1].c && Array.from(T[i + 1].c).length <= 2 && T[i].c !== T[i + 1].c && !/^(人|娘)$/.test(T[i].c) && !(T[i + 1].name)) { // moon shadow, spring wind
    const x = T[i], y = T[i + 1], w = bare(x.e).replace(/^(flower|cloud|star|tear|word)s$/, "$1"), head = bare(y.e); T.splice(i, 2, noun((many(y.e) || MASS.test(head) ? "" : /^the /.test(y.e) ? "the " : a("").slice(0, 0) + (/^[aeiou]/.test(w) ? "an " : "a ")) + w + " " + head, { c: y.c, compound: true })); i--; }
  each(/([^nvPk]?)(ae?n)/, x => { const n = x[x.length - 1], A = x[0]; if (n.t !== "n") return null; if (/^lovely to /.test(A.e)) return noun((many(n.e) || MASS.test(bare(n.e)) ? "" : "a ") + (A.c === "好聽" ? "lovely-sounding " : "lovely ") + bare(n.e), { c: n.c }); if (A.c === "餘") return noun("what is left of " + n.e, { c: n.c }); if (A.e === "little" && /^little /.test(n.e)) return n; if (/^what is left of /.test(n.e)) return noun(n.e.replace(/^what is left of (the |an? )?/, m => m + A.e + " "), { c: n.c }); if (A.c === "滿" && /^(the sound|fragrance|moonlight|light|rain|snow)|(flowers|tears|stars|leaves|snowflakes|clouds|words)$/.test(n.e)) return { t: "a", e: "full of " + n.e }; const w = A.e + " " + (/^(few|many|too many)$/.test(A.e) ? plural(n.e) : bare(n.e)), many_ = many(n.e); return noun((many_ || MASS.test(bare(n.e)) || /^(few|many|too many|enough|other)$/.test(A.e) ? "" : /^the /.test(n.e) || /^(first|last|the same)$/.test(A.e) ? "the " : /^[aeiou]/.test(A.e) ? "an " : "a ") + w.replace(/^the /, ""), { c: n.c }); });
  each(/(^|[^o])(wn)(?=l)/, ([, n]) => noun("whose " + bare(n.e), { c: n.c }));
  each(/(^|[^o])(wn)(?=[dk]*[av])/, ([, n]) => KIN.test(n.c || "") ? noun("whose " + bare(n.e), { c: n.c }) : null);
  each(/()(pn)$/, ([q, n]) => n.c === "年歲" ? noun(OWNER[q.e] + " age") : null);
  each(/(^|[^o])(pn)(?=[dmxk]*[zsav])/, ([p, n]) => /^(心|手|眼|身|髮|魂|名|名字|家|娘|娘親|女兒|兒子|兒|淚|影|衣)$/.test(n.c || "") ? noun(OWNER[p.e] + " " + bare(n.e), { c: n.c, mine: true }) : null); // 我心在 = my heart is in
  each(/(^|[^o])(pn)(?![vaszrygdmx])/, ([p, n]) => KIN.test(n.c || "") ? noun(OWNER[p.e] + " " + bare(n.e), { c: n.c, mine: true }) : null);
  for (let i = 0; i + 1 < T.length; i++) if (T[i].t === "p" && T[i + 1].t === "n" && /^(名字|名|心|手|娘|聲音)$/.test(T[i + 1].c || "")) T.splice(i, 2, noun(OWNER[T[i].e] + " " + bare(T[i + 1].e), { c: T[i + 1].c }));
  each(/(^|[^pnwhl])(von)/, ([v, o, n]) => n.e === "someone" && ME[o.e] ? noun("the one who " + bent(v.with, "s") + " " + ME[o.e]) : null); each(/()(oT)/, ([o]) => noun(o.e + " time")); each(/()(ok)/, ([o, k]) => /^(年年|歲歲)$/.test(k.c) ? noun(o.e + " years", { who: o.e === "whose", owned: true }) : null); each(/()(on)/, ([o, n]) => noun(o.e + (n.owned ? ", " : " ") + (n.e === "someone" ? "one" : bare(n.e)), { c: n.c, who: o.e === "whose", owned: true }));
  each(/()(op)/, ([o, p]) => noun(o.e + " " + (p.e === "I" ? "me" : p.e), { owned: true }));
  each(/()(o)/, ([o]) => noun(OWN[o.e] || o.e, { alone: true, who: o.e === "whose" }));
  each(/()(nen)/, ([x, , y]) => noun((x.e + (/[^s]s$/.test(x.e) ? "' " : "'s ")) + bare(y.e), { c: y.c })); each(/()(kep)/, ([k, , p]) => noun("the " + (OBJECT[p.e] || p.e) + " of " + k.e.replace(/^(at|in|for) /, ""), { alone: true })); each(/()(ken)/, ([k, , n]) => { const e = k.e.replace(/^(at|in|for) /, ""); if (MONTH.includes(e)) return noun(e + " " + bare(n.e), { c: n.c }); return n.e === "someone" ? noun("the one from " + e, { c: n.c }) : noun(e + (/[^s]s$/.test(e) ? "' " : "'s ") + bare(n.e), { c: n.c }); });
  each(/()(pl)/, ([p, l]) => l.c === "身邊" ? { t: "P", e: "beside " + (OBJECT[p.e] || p.e), l: l.c } : null); each(/()(z[nk]l)/, ([, n, l]) => ({ t: "P", e: l.e + " " + n.e, l: l.c })); each(/()(nl)/, ([n, l]) => n.c === "人" ? { t: "P", e: "among people" } : { t: "P", e: l.e + " " + n.e, l: l.c }); each(/()(zp)(?![vaszrygdmx])/, ([, p]) => ({ t: "P", e: "in " + (OBJECT[p.e] || p.e) })); each(/()(z[nk])/, ([, n]) => n.t === "k" ? { t: "k", e: n.e } : { t: "P", e: (/^(home)$/.test(n.e) ? "at " : "in ") + n.e }); each(/()(zq)/, () => ({ t: "Q", e: "where" })); each(/()(zP)/, ([, x]) => x);
  each(/()(fP)/, ([f, p]) => ({ t: "P", e: f.e + " " + p.e.replace(/^in /, "") }));
  each(/()(xPen)/, ([, x, , n]) => noun(n.e + " not " + x.e, { c: n.c })); each(/()(Pep)/, ([k, , p]) => noun("the " + (OBJECT[p.e] || p.e) + " " + k.e, { alone: true })); each(/()(Pen)/, ([p, , n]) => noun(n.e + " " + p.e, { c: n.c }));
  each(/^()([pw][dm]*v[bj]?e)$/, x => { if (x.some(y => /[d]/.test(y.t))) return null; const [s] = x, v = x.find(y => y.t === "v"), m = x.filter(y => y.t === "m").map(y => y.e).join(" "), was = /[bj]/.test(tags(x)); return noun("what " + s.e + " " + (m ? m + " " + v.with : was ? bent(v.with, "ed") : he(s) ? bent(v.with, "s") : v.with)); });
  each(/()([pnw][dm]*v[bj]?en)/, x => { const [s] = x, n = x[x.length - 1], v = x.find(y => y.t === "v"), m = x.filter(y => y.t === "m").map(y => y.e).join(" "), was = /[bj]/.test(tags(x)); if (m) return noun("the " + (n.e === "someone" ? "one" : bare(n.e)) + " " + s.e + " " + m + " " + v.with, { c: n.c }); return noun("the " + (n.e === "someone" ? "one" : bare(n.e)) + " " + s.e + " " + (was ? bent(v.with, "ed") : he(s) ? bent(v.with, "s") : v.with), { c: n.c }); }); // the song you sing
  each(/(^|[^pnwdx])(v[bj]?en)/, x => { const n = x[x.length - 1], v = x[0], was = x.length > 3, human = /^(人|兒|娘|女|女兒|少年|少女|女人)$/.test(n.c || ""); if (human ? /^(愛|想|念|等|想念|疼)$/.test(v.c) : /^(唱|寫|說|穿|戴|聽|買|賣|記|記得|忘|忘記|念|教|學|寄|做|繡|愛)$/.test(v.c)) return noun((bare(n.e) === "someone" ? "the one" : (many(n.e) ? "the " : "the ") + bare(n.e)) + " " + (v.c === "等" ? "waited for" : bent(v.c === "念" && human ? "miss" : v.c === "想" ? "miss" : v.e, "en")), { c: n.c }); return noun(bare(n.e) === "someone" ? "the one who " + bent(v.e, was ? "ed" : "s") : (many(n.e) || MASS.test(n.e) ? "" : "the ") + bare(n.e) + " that " + (was ? bent(v.e, "ed") : many(n.e) ? v.e : bent(v.e, "s")), { c: n.c }); });
  each(/()(nfn)/, ([x, f, y]) => f.e === "and" ? noun(x.e + " and " + y.e, { both: true }) : null);
  each(/()(zv)/, ([, v]) => ({ ...v, now: true }));
  each(/(^|[^a])(av)/, ([x, v]) => /^(遲|晚|早|慢|久|遠|深|輕|重|好)$/.test(x.c) ? { ...v, how: adverb(x.e) } : null);
  each(/()(xven)/, ([, v, , n]) => STILL.test(v.c) ? null : noun(n.e + " not " + bent(v.with, "en"), { c: n.c }));
  each(/()(vb+)/, ([v]) => ({ ...v, was: true })); each(/()(vj)/, ([v]) => ({ ...v, was: true })); each(/()(vK)/, ([v]) => ({ ...v, now: true })); each(/()(ab)/, ([x]) => ({ ...x, now: true }));
  each(/()(ae)(?!n)/, ([x]) => x); each(/()(ve)$/, ([v]) => v); each(/(v)(b)/, () => []);
  return T;
}
// I know what is a dream -> I know what a dream is
const turned = e => e.replace(/^(what|who|where) (is|are|am) ((?:a|an|the|my|your|his|her|our|their|I|you|he|she|it|we|they|loving)\b.*)$/, (m, w, be, x) => w + " " + (x === "loving" ? "love" : x) + " " + be);
const STATIVE = /^(have|know|remember|love|like|understand|believe|want|miss|fear|wish)\b/;
const he = s => s && !(s.t === "p" && /^(I|you|we|they|you all)$/.test(s.e)) && !many(s.e) && !/^(two|three|four|seven|ten|a few|many) /.test(s.e);

const join0 = (before, ...x) => before.concat(x).filter(Boolean).join(", ");
function one(T, ask, say, asked) { // the first simple sentence in T, taken off its front
  const before = [], D = new Set(), after = [], take = () => T.shift(), at = (...t) => T[0] && t.includes(T[0].t), object = x => OBJECT[x.e] || x.e;
  let s = null, no = null, modal = "", wh = "", spot = false;
  if (at("F")) before.push(take().e);
  while (at("k", "P") && T[1] && !(T[0].t === "P" && !T.slice(1).some(x => !/[dMEHb]/.test(x.t)))) before.push(take().e);
  if (at("p", "n", "w", "h") && !(T[0].t === "h" && !T[1])) s = take();
  else if (before.length === 1 && at("v") && T[0].was && /^(來|去|過|到|走|盡|完)$/.test(T[0].c) && !T[1] && /(year|month|day|night|spring|summer|autumn|winter|tomorrow|morning|evening)$/.test(before[0]) && !/^(in|on|at|for) /.test(before[0])) s = { t: "n", e: before.pop() };
  if (s && s.t === "h" && s.e === "what" && !say && !ask && !asked && T.length && /[vadmxz]/.test(tags(T))) s = { t: "n", e: "something" };
  if (s && s.t === "p" && at("p") && !T[1]) return s.e === "I" ? "me, " + object(take()) : s.e + " and " + object(take());
  if (s && at("f") && T[0].e === "and" && T[1] && /[pnw]/.test(T[1].t)) { take(); const x = take(); s = { t: "n", e: s.e + " and " + (s.t === "p" ? object(x) : x.e), both: true }; }
  const small = () => { for (;;) {
    if (at("d")) { const x = take(); D.add(x.e); }
    else if (at("k") || at("P") && T[1] && !/^[dMEHb]*$/.test(tags(T.slice(1)))) after.push(take().e);
    else if (at("x")) { const x = take(); if (!(no && no.e === "yet")) no = x; } else if (at("m")) { const m = take().e; modal = modal === m ? m + ", " + m : modal ? modal + " " + m : m; } else if (at("q", "Q")) { spot = T[0].t === "Q"; wh = take().e; }
    else if (at("f") && T[1] && /[pnwk]/.test(T[1].t)) { const f = take(); after.unshift(f.e.replace("and", "with") + " " + object(take())); }
    else if (at("f") && /^(為|為了|以)$/.test(T[0].c) && T[1] && T[1].t === "v") { take(); return join0(before, s ? s.e : "", "to " + one(T, false, true)); }
    else if (at("f")) after.unshift(take().e.replace("and", "with"));
    else if (at("b", "e", "K", "j", "l", "u", "-")) { const x = take(); if (x.t === "-" && x.e) D.add(x.e); else if (/[eKlu]/.test(x.t)) loose++; }
    else break;
  } };
  { const quit = small(); if (quit !== undefined) return quit; }
  if (!s && !no && !modal && !wh && D.size && at("p", "n") && /^.[dkxm]*[vaz]/.test(tags(T))) { s = take(); const quit = small(); if (quit !== undefined) return quit; }
  if (no && no.c === "不" && modal !== "dare to" && T.length && (T[T.length - 1].t === "b" || T.length === 1 && T[0].was)) { no = null; D.add("no longer"); if (T[T.length - 1].t === "b") T.pop(); for (const x of T) if (x.was) x.was = false; }
  if (no && s && s.t === "w" && (D.delete("too") || D.delete("all"))) { s = { t: "n", e: "no one" }; if (T[0] && T[0].t === "v" && /^沒/.test(no.c)) T[0].was = true; no = null; } // 誰也沒有來 = no one came
  else if (s && s.t === "w" && !ask && at("v", "a", "z", "y")) { if (D.has("too")) s = { t: "n", e: "someone" }; else if (D.delete("all")) s = { t: "n", e: "everyone" }; }
  if (no && /^(沒有|無)$/.test(no.c) && s && at("p") && !T[1]) { no = null; return join0(before, s.e + (he(s) ? " doesn't" : " don't") + " have " + object(take())); }
  if (no && /^(沒有|無|還沒有|還沒|未)$/.test(no.c) && at("n")) { const x = take(), what = "no " + bare(x.e) + (at("v") && s ? " to " + take().with : ""), no0 = no.e === "yet"; no = null; if (!s) return join0(before, x.owned ? "without " + x.e : what); const early = D.has("still") ? " still" : ""; return join0(before, s.e + early + (he(s) ? " has " : " have ") + what + (no0 ? " yet" : "") + (D.has("too") ? " either" : "")); }
  let whole = ""; if (s && D.has("all") && at("v") && /^(I|he|she|you)$/.test(s.e)) { D.delete("all"); whole = "all"; }
  if (/^every /.test(before[0] || "") || s && /^every/.test(s.e)) D.delete("all");
  if (no && modal === "dare to") { modal = "dare not"; no = null; }
  let third = he(s), S = s ? s.e : ""; const low = x => D.has(x) && D.delete(x) ? x : "";
  // where the small words go
  const place = negative => { const early = ["still", "first_", "truly_", "already", "once", "only", "always", "never", "no longer", "all", "at last"].filter(low), late = [];
    if (D.has("very")) late.push("very much"); if (D.has("so__")) late.push("so much"); if (D.has("more")) late.push("more"); if (D.has("most")) late.push("most"); if (D.has("each other")) late.unshift("each other");
    for (const x of ["slowly", "softly", "deeply", "together", "forever", "again", "first", "now"]) if (low(x)) late.push(x); for (const x of ["as at first", "as long ago", "as new"]) if (low(x)) late.push(x); if (D.has("too")) late.push(negative ? "either" : "too"); const front = ["then", "only then", "maybe", "so_", "when", "just", "truly"].filter(low).map(x => x.replace("_", "")); return { early: early.map(x => x.replace("_", "")), late, front }; };
  const join = (...x) => x.flat().filter(Boolean).join(" ");
  let be = s ? s.e === "I" ? "am" : third ? "is" : "are" : ""; const it = { t: "p", e: "it" };
  const finish = (kind, core, rest = "", was, going) => {
    const negative = !!no, never = no && no.e === "never", yet = no && no.e === "yet", { early, late, front } = place(negative); if (never) early.push("never"); if (yet) late.unshift("yet");
    const tail = join(rest, late, after.join(", ")), heads = before.concat(front), light = /^(if|and|but|so|then|only then|maybe|when|just)$/, lead = heads.every(x => light.test(x)) ? heads.join(" ") : heads.join(", "), n = no && !never ? "not" : ""; let m;
    if (kind === "be" && !wh && core && no && no.c === "不會" && !(s && (ask || s.t === "w"))) return join0(before, join(s ? S : "it", "will not be", core, tail));
    if (kind === "be" && modal === "will" && !s && !wh && core && !/^there/.test(core)) { s = it; S = "it"; } // 會好嗎 = will it be good?
    const asked = !say && (ask || wh) && s && s.t !== "w";
    if (kind === "be" && !core && !tail.replace(/^(too|either)$/, "") && s && !asked && !modal && !wh && early.length) return (lead ? lead + " " : "") + join(S, early, be, n, tail);
    if (kind === "be") { const a = n ? early.filter(x => x === "still") : early; m = modal ? join(asked ? [modal, S] : [S, modal], n, early, "be", core, tail) : asked ? join(wh, was ? third || S === "I" ? "was" : "were" : be, S, n, early, core, tail) : s ? join(S, was ? third || S === "I" ? "was" : "were" : be, a, n, early.filter(x => !a.includes(x)), core, tail) : /^there (is|are|was|were|will)\b/.test(core) ? join(core.replace(/^there \w+/, m => join(m, early)), tail) : /^(is|are|was|were) there/.test(core) ? join(core.replace(/^\w+ there/, m => join(m, early)), tail) : join(early, n, core, tail); }
    else if (modal) m = asked ? join(wh, /^(dare|want) to/.test(modal) ? ["do", S, n, early, modal] : [modal.split(" ")[0], S, n, early, modal.split(" ").slice(1)], core, tail) : join(S, n && early.includes("still") ? "still" : "", modal === "can" && n ? "cannot" : [modal, n], early.filter(x => !(n && x === "still")), core, tail);
    else if (asked && early.includes("once") && !wh) m = join(third ? "has" : "have", S, n, "ever", early.filter(x => x !== "once"), bent(core, "en"), tail);
    else if (going && s && asked) m = join(wh, be, S, n, early, bent(core, "ing"), tail);
    else if (was && s && !asked && !no && /^(come|come back|come home|come out|arrive|open|bloom|wake)$/.test(core) && !rest && !/yesterday|last |ago|those|that |before|once/.test(before.concat(after, [...D]).join(" ")) && !early.includes("once")) m = join(S, third ? "has" : "have", early, bent(core, "en"), tail);
    else if (going && s && !asked) m = join(S, be, n, early, bent(core, "ing"), tail);
    else if (asked) m = join(wh, yet ? (third ? "has" : "have") : was || early.includes("once") || early.includes("already") && !STATIVE.test(core) ? "did" : third ? "does" : "do", S, n, early, yet ? bent(core, "en") : core, tail);
    else if (no && no.e === "don't") m = join(S, "don't", early, core, tail);
    else if (yet) { const w = early.filter(x => x !== "still" && x !== "already"), be = STATIVE.test(core); m = s ? join(S, be ? third ? "does" : "do" : third ? "has" : "have", "not", w, be ? core : bent(core, "en"), tail) : join(be ? "do not" : "not", be ? core : bent(core, "en"), tail); }
    else if (n && !s && /^(know|remember|understand)$/.test(core)) m = join(early, was ? "didn't" : "don't", core, tail);
    else if (n && wh === "why" && !s) m = join("not", early, core, tail);
    else if (n) m = s ? join(S, early.filter(x => x === "still"), was || /^(沒|沒有)$/.test(no.c) ? "did not" : third ? "does not" : "do not", early.filter(x => x !== "still"), core, tail) : join(early, "not", /^(沒|沒有)$/.test(no.c) ? bent(core, "en") : bent(core, "ing"), tail);
    else if (wh && !s && was) m = join(early, bent(core, "en"), tail);
    else if (/^(how|where|when)$/.test(wh) && !s) m = join(early, "to", core, tail);
    else m = join(S, early, was || early.includes("once") || early.includes("already") && !STATIVE.test(core) ? bent(core, "ed") : going ? bent(core, "ing") : third ? bent(core, "s") : core, tail);
    if (wh && !asked) m = s && s.t === "w" ? join(m, wh) : join(wh, m);
    return (lead ? lead + (heads.every(x => light.test(x)) ? " " : ", ") : "") + m;
  };
  const trail = () => { for (;;) { // what may still hang on: time, place, how
    if (at("k", "P")) after.push(take().e); else if (at("r") && T[1] && /[pnwk]/.test(T[1].t)) { const r = take(); after.push(r.e + " " + object(take())); } else if (at("d") && (!T[1] || /[kPdMEHb]/.test(T[1].t) || /[a]/.test(T[1].t))) { const x = take(); if (at("a")) { after.unshift((x.e === "more" ? "more " : x.e === "very" ? "very " : x.e.replace(/_+$/, "") + " ") + adverb(take().e)); } else D.add(x.e); }
    else if (at("a") && !T[1] && !at("a", "") ) break; else if (at("f") && T[1] && /[pnw]/.test(T[1].t) && !T[2]) { const f = take(); after.push(f.e.replace("and", "with") + " " + object(take())); }
    else if (at("b", "e", "K", "j", "-", "T")) take(); else break; } };

  if (spot && s && !T.length) return finish("be", "");                                                                  // where is your mother
  if (at("s") && s && T[1] && T[1].t === "p" && T[2] && /[vm]/.test(T[2].t)) { take(); return finish("be", "") .replace(/ (am|is|are)\b/, "").replace(/^I\b/, "me") + ", " + one(T, false, true); }
  if (at("s") && T[1] && T[1].t === "v" && !(T[2] && T[2].t === "e")) { take(); if (T[0].was) { const v = take(); trail(); return finish("be", bent(v.with, "en")); } T[0].now = true; }
  if (at("s")) { take(); let x = ""; if (at("v", "a", "d", "m", "x")) x = one(T, false, true); else if (at("p", "n", "w", "h", "k", "P")) { const y = take(); x = y.t === "p" ? object(y) : y.e; if (!s && !(T[0] && /[vadmxyzr]/.test(T[0].t))) { s = { t: "n", e: "it" }; S = "it"; third = true; be = "is"; if (asked) ask = true; } if ((y.t === "w" || y.t === "h" || y.who || /^(which|what|whose|how many) /.test(y.e)) && s && s.t !== "w" && s.t !== "h" && !T.length) { wh = y.e; x = ""; } if (s && s.t === "w" && y.t === "p") { trail(); return join(s.e, y.e === "I" ? "am" : he(y) ? "is" : "are", D.has("still") ? "still" : "", y.e, after); } if (T.length && at("v", "a", "d", "m", "x", "y", "z", "r") && !(s && y.t === "n")) { T.unshift(y); x = one(T, false, true); } } trail(); const was = D.has("once"); if (!s && !ask && !wh && x && !/^(who|what)/.test(x)) { return finish("be", x); } return finish("be", x, "", was); }
  if (at("v")) {
    const v = take(); if (v.was && /^(知|知道|記得|記|明白|願意)$/.test(v.c)) { v.was = false; if (!D.has("still")) D.add("now"); } let e = v.e, rest = "", adj = e[0] === "!" ? e.slice(1) : "";
    if (v.now === undefined && at("K")) { take(); v.now = true; }
    // 唱給你聽 = sing for you to hear
    if (at("g") && v.c === "說" && T[1] && T[1].t === "w" && !T[2] && s) { T.length = 0; wh = "who"; return finish("v", "tell", "", v.was); } if (at("g") && T[1] && /[pnw]/.test(T[1].t)) { take(); rest = "to " + object(take()); if (at("v")) { const y = take(); rest = rest.replace(/^to/, "for") + " to " + (y.c === "聽" ? "hear" : y.e); } trail(); return finish("v", e, rest, v.was, v.now); }
    const takes = v.c === "唱" && !s && at("p") && T[0].e === "I" && T[1] && T[1].c === "唱" || at("p", "n", "w", "h") && !(TELLS.test(v.c) && /^[nh][dkxm]*[vazsy]/.test(tags(T))) && !(STILL.test(v.c) && T[1] && /[vazsrydmx]/.test(T[1].t)) && !(T[0].t === "n" && STILL.test(v.c) && v.c !== "來" && v.c !== "去" && v.c !== "回") && !(T[0].t === "p" && /^p[dkxmPf]*[vsyrzg]/.test(tags(T)) && !HEARS.test(v.c) && !WANTS.test(v.c) && v.c !== "讓" && !(LOVES.test(v.c) && /^p[vz]/.test(tags(T))));
    if (v.how) after.push(v.how); if (v.c === "想" && at("q")) { rest = take().e; trail(); return finish("v", "wonder", rest, v.was); }
    if (/^(記得|知道|知|忘記|忘了)$/.test(v.c) && (at("q", "Q") && T.length > 1 || at("w") && T[1] && T[1].c === "是" && T.length > 2) && !wh) { rest = turned(one(T, false, true)); return finish("v", v.e, rest, v.was); }
    if (v.c === "要" && !T.length && D.delete("still")) return finish("v", "want", "more", v.was);
    if (v.c === "說" && s && s.t === "p" && at("v", "m") && !v.was) { T.unshift({ ...s }); rest = one(T, false, true); return finish("v", "say", rest); }
    if (!takes && at("p", "n", "w", "h") && T[1] && TELLS.test(v.c)) { rest = turned(one(T, false, true)); if (v.c === "說") e = v.with; if (v.c === "說" && !/^(who|what|when|where|why|how|which|whose)\b/.test(rest)) rest = "that " + rest; }
    else if (takes) {
      const x = take(); e = v.with; adj = "";
      if (v.c === "做" && x.t === "h") e = "do"; if (/^(唱|說|念|寫)$/.test(v.c) && x.t === "p" && T[0] && T[0].c === "聽") { take(); trail(); return finish("v", v.e, "for " + object(x) + " to hear", v.was, v.now); }
      if (v.c === "想" && x.t === "n" && !/^(娘|女兒|你|家)$/.test(x.c || "")) e = "think of"; if (v.c === "謝" && x.t !== "p") e = "wither";
      if ((x.t === "w" || x.t === "h") && s && s.t !== "w" && !T.length) { wh = x.t === "w" ? "who" : "what"; if (/ (to|for|of|at|on)$/.test(e)) rest = ""; return finish("v", e, rest, v.was, false); } // who do you love
      if (x.c === "貓" && LOVES.test(v.c)) x.e = "cats"; rest = s && s.t === "p" && x.t === "p" && s.e === x.e && /^(I|you|we)$/.test(x.e) ? { I: "myself", you: "yourself", we: "ourselves" }[x.e] : object(x);
      if (v.c !== "讓" && x.t === "n" && T[0] && T[0].t === "v" && HEARS.test(T[0].c) && HEARS.test(v.c)) ; else if (T[0] && /[vazsydmxg]/.test(T[0].t) && !(T[0].t === "d" && (!T[1] || /[kPda]/.test(T[1].t))) && !(T[0].t === "a" && false)) {
        if (v.c === "讓" || HEARS.test(v.c) || WANTS.test(v.c)) { if (!HEARS.test(v.c) && T[T.length - 1].t === "b") T.pop(); if (T[0].was && v.c !== "聽見") T[0].was = WANTS.test(v.c) || v.c === "讓" ? false : T[0].was; if (/^(等|等到|候|待)$/.test(v.c) && tags(T).replace(/^[dkxm]*/, "")[0] !== "v") { T.unshift(x); e = "wait"; rest = "until " + one(T, false, true); } else rest += " " + (WANTS.test(v.c) ? T[0].t === "s" ? "to be " : "to " : "") + one(T, false, true); }
      }
    } else if (at("v", "m") && TO.test(v.c)) { T[0].was = false; rest = "to " + one(T, false, true); if (v.c === "想") e = "want"; }
    if (takes && at("b") && !T[1]) { if (STATIVE.test(e)) D.add("now"); else v.was = true; }
    trail(); if (v.c === "說" && T.length) e = "say";
    if (v.c === "來" && !v.was && !takes && !rest && !modal && !no && s && /[pw]/.test(s.t) && !T.length && !/every|after/.test(before.concat(after).join(" "))) v.now = true;
    if (whole) rest = rest ? "all " + rest : "all";
    if (adj) return finish("be", join(D.has("very") && D.delete("very") ? "very" : "", adj), rest, v.was);
    return finish("v", e, rest, v.was, v.now);
  }
  if (at("a") && /^how /.test(T[0].e) && s && s.t !== "w") { wh = take().e; trail(); return finish("be", ""); }
  if (at("a")) { const words = [], x = take(); words.push(x.e); while (at("a")) words.push(take().e); if (s && s.t === "n" && !T.length && /^(too many|many|few)$/.test(x.e)) { const { late } = place(false); return join(x.e, plural(s.e), x.now ? "now" : "", late); } const how = D.has("very") && D.delete("very") ? "very " : D.has("too_") && D.delete("too_") ? "too " : D.has("so__") && D.delete("so__") ? "so " : D.has("most") && D.delete("most") ? "the most " : D.has("more") && D.delete("more") ? "more " : ""; if (at("p") && !T[1]) { const y = take(); return finish("be", how + words.join(", ") + ", " + object(y)); } trail(); return finish("be", how + words.join(", "), x.now && !/(late|old|good)/.test(x.e) ? "now" : x.now ? "now" : ""); }
  if (at("z")) { take(); trail(); return finish("be", "here"); }
  if (at("P")) { const p = take(); trail(); return finish("be", p.e); }
  if (at("y")) { if (no && no.c === "不") no = { ...no, c: "沒有", e: "no" }; take(); while (at("d") && T[1] && /[nC]/.test(T[1].t)) { const x = take(); if (x.e !== "so__") D.add(x.e); } const none = no; let x = at("p", "n", "w", "h") ? take() : null, rest = x ? object(x) : ""; if (x && x.t === "h" && s && !T.length) { wh = "what"; rest = ""; } if (none && s) { no = null; return finish("v", "have", "no " + bare(rest || "nothing")); } if (x && at("v", "a", "m", "d") && !(at("d") && !T[1])) { T.unshift({ t: "p", e: /one$|^(I|you|he|she|we|they)$/.test(x.e) ? "who" : "that", c: "" }); rest += " " + one(T, false, true); } trail(); if (s && !none) return finish("v", "have", rest); if (none) { no = null; return finish("be", (x && (x.t === "p" || x.owned) && !before.length ? "without " : "no ") + bare(rest)); } const more = x && x.t !== "p" && many(x.e), is = D.has("once") ? more ? "were" : "was" : more ? "are" : "is"; if (modal && modal !== "dare not") { const m = modal; modal = ""; return finish("be", "there " + m + " be " + rest); } return finish("be", asked || ask ? is + " there " + rest : "there " + is + " " + rest); }
  if (at("r") && T[1] && /[pn]/.test(T[1].t) && T[2] && /[v]/.test(tags(T.slice(2)).replace(/^[dkxm]*/, "")[0] || "")) { take(); const sub = one(T, false, true); return (before.length ? before.join(", ") + ", " : "") + (s ? join(object(s), D.has("too") && "too") + ", " : "") + "as " + sub; }
  if (at("r")) { const r = take(), x = at("p", "n", "w", "k", "h", "a", "P") ? take() : null; trail(); return finish("be", r.e + (x ? " " + (x.c === "初" ? "the first time" : object(x)) : "")); }
  if (at("g")) { take(); if (at("p", "n", "w")) { const x = object(take()); if (at("v")) { const v = take(), y = at("p", "n", "h") ? object(take()) : ""; trail(); if (/^(唱|唱歌|寫|說|念|做|繡|買|笑|開|穿)$/.test(v.c)) return finish("v", y ? v.with : v.e, join(y, "for", x)); return finish("v", "let", join(x, y ? v.with : v.e, y)); } const y = at("n", "p", "h", "a") ? take() : null; trail(); return finish("v", "give", join(x, y ? object(y) : "")); } trail(); return finish("v", "give"); }
  // no predicate: a name, a cry, me too
  if (no && no.e === "no" && !s && at("p", "n")) { const x = take(), mine = x.t === "p" || x.owned; return join0(before, (before.length && mine ? "there is no " : mine ? "without " : "no ") + bare(object(x))); }
  if (modal && !T.length) { return finish("v", "", ""); }
  if (!no && !s && at("p", "n", "w")) s = take();
  if (no && !s && at("p", "n", "w", "h")) { const x = take(); return join(no.e === "yet" ? "not yet" : no.e === "don't" ? "not" : no.e, D.has("still") ? "still" : "", object(x)); }
  if (at("h")) { const x = take(); return (s ? s.e + ", " : "") + x.e; }
  if (s && s.t === "p" && D.has("all") && !T.length && D.delete("all")) { const { late } = place(false); return join("all of", s.e === "you all" ? "you" : object(s), late); }
  if (s && s.t === "p" && !T.length && !no && !modal && !wh && !after.length && D.size === 1 && D.has("still")) return join0(before, s.e + " still");
  if (s && !T.length && after.length === 1 && /^for (me|you|him|her|us|them|my|your|his|our|their|love)\b/.test(after[0]) && !D.size && !no && !modal && !wh) return finish("be", "");
  if (s && !T.length) { const as = ["as at first", "as long ago", "as new"].find(low); if (as) { const w = s.t === "p" || s.t === "w" ? s.e : he(s) ? "it" : "they"; return finish("be", as === "as new" ? as : as.replace(/^as/, `as ${w === "who" ? "they" : w} ${/^(I|he|she|it)$/.test(w) ? "was" : "were"}`)); } }
  const { early, late, front } = place(!!no); let S2 = s ? (s.t === "p" && (late.length || early.length || !T.length) ? object(s) : s.e) : "";
  if (wh && !s) S2 = wh; else if (wh) S2 = wh + " " + S2; if (no) S2 = join(no.e === "yet" ? "not yet" : no.e, S2);
  const only = S2 ? join(front, early, modal, S2, late, after) : join(front, early, modal, after, late), text = (before.length ? before.join(", ") + (only ? before.length === 1 && /^(if|and|but|so|or|then)$/.test(before[0]) ? " " : ", " : "") : "") + only; return text || (T.length && T[0].e ? take().e : "");
}

const SAYINGS = { 你好嗎: "how are you", 妳好嗎: "how are you", 好久不見: "it has been so long", 好不好: "all right", 再見: "goodbye", 謝謝: "thank you", 謝謝你: "thank you", 沒有了: "no more", 不是: "no", 是的: "yes", 對不起: "sorry" };
let loose = 0; // pieces that did not become part of a sentence
function clauseToEnglish(clause, mark) {
  const said = SAYINGS[clause.replace(/[啊呀啦]+$/, "")]; if (said) return said;
  const time = clause.match(/^(還|仍)?來(得|不)及(了|嗎|麼)*$/); if (time) return time[2] === "不" ? "it is too late" : /[嗎麼？]/.test(clause + mark) ? "is there still time" : "there is still time";
  let T = cut(clause); if (!T.length) { if (clause) loose++; return ""; } let cry = false, ask = !!T.asks;
  while (T.length > 1 && /[MEH]/.test(T[T.length - 1].t)) { const x = T.pop(); if (x.t === "M") ask = true; else if (x.t === "H" && x.e === "!") cry = true; }
  if (T.length === 1 && T[0].t === "b") return "done"; if (T.length === 1 && /[MEH-]/.test(T[0].t)) loose += 2; if (T.length === 1 && /[MEH-]/.test(T[0].t)) return { M: "is it", E: "and", H: "ah" }[T[0].t] || T[0].e;
  if (T.length === 1 && /^[也亦]$/.test(T[0].c)) { loose++; return "also"; } if (T.length === 1 && T[0].c === "是") return "yes";
  const cuts = T.findIndex((x, i) => i && i < T.length - 1 && /[MEH]/.test(T[i].t)); if (cuts > 0) { const text = T.map(x => x.c), a = clauseToEnglish(text.slice(0, cuts + 1).join(""), ""), b = clauseToEnglish(text.slice(cuts + 1).join(""), mark); return [a.replace(/!$/, ""), b].filter(Boolean).join(", "); } if (/[MEH]/.test(T[0].t)) { loose++; T.shift(); }
  if (T.length === 1 && T[0].t === "l") as(T[0], "l"); if (T.length > 2 && T.every(x => x.c === T[0].c)) loose++; T = gather(T, /？/.test(mark));
  // when you come, after the flowers fall
  const out = []; let guard = 0;
  if (T.length > 2 && T[0].c === "不" && T[1].t === "p" && /[vazsyrm]/.test(tags(T))) { out.push("no"); T.shift(); }                       // 不我… = no, I …
  while (T.length && guard++ < 40) {
    const end = T.findIndex((x, i) => i && (x.t === "T" || x.t === "l" && /^[前後]$/.test(x.c)));
    if (end > 0 && /[vazsry]/.test(tags(T.slice(0, end)))) { const word = T[end].t === "T" ? "when " : T[end].c === "後" ? "after " : "before ", sub = T.slice(0, end).filter(x => x.t !== "e"); T = T.slice(end + 1); if (sub.length > 1 && sub[0].t === "q") out.push(sub.shift().e); if (!/[vazsyrg]/.test(tags(sub))) { out.push("the time of " + sub.map(x => x.e).join(" ")); continue; } const doing = sub.find(x => /[vazsyrg]/.test(x.t)).t === "v", bareVerb = !/[pnw]/.test(tags(sub).replace(/v.*/, "")); const said = []; while (sub.length) { const n = sub.length, x = one(sub, false, true); if (x) said.push(x); if (sub.length === n) sub.shift(); } let e = said.join(", "); if (bareVerb && said.length === 1 && doing) e = e.replace(/^(\w+)/, w => /^(still|not|too|in|on|at|like|here|will|can|there|is|are|once|already|\w+ly)$/.test(w) || /ed$/.test(w) ? w : bent(w, "ing")); out.push(word + e); continue; }
    const n = T.length; const e = one(T, ask, false, /？/.test(mark)); if (e) out.push(e); if (T.length === n) { T.shift(); loose++; }
  }
  loose += Math.max(0, out.length - 1);
  let s = out.join(", ").replace(/\bi\b/g, "I").replace(/\s+/g, " ").trim(); if (cry && s && !/[?!]$/.test(s)) s += "!";
  return s;
}

const SHORTER = [[/\bone dear ones\b/g, "one dear one"], [/\b([Ww])ill not\b/g, "$1on't"], [/\b([Cc])annot\b/g, "$1an't"], [/\bI am(?= (?!too\b|either\b)\w)/g, "I'm"], [/\b([Yy]ou|[Ww]e|[Tt]hey) are(?= (?!too\b|either\b)\w)/g, "$1're"], [/\b([Hh]e|[Ss]he|[Ii]t|[Tt]here) is(?= (?!too\b|either\b)\w)/g, "$1's"],
  [/\b(I|[Yy]ou|[Hh]e|[Ss]he|[Ii]t|[Ww]e|[Tt]hey) will(?= \w)/g, "$1'll"], [/\b(I|[Yy]ou|[Ww]e|[Tt]hey) have(?= (come|arrived|opened|bloomed|woken|already|not)\b)/g, (m, x) => x + "'ve"], [/\b([Dd]o|[Dd]oes|[Dd]id|[Ii]s|[Aa]re|[Ww]as|[Ww]ere|[Hh]as|[Hh]ave) not\b/g, "$1n't"]];
// Line for line. A line without a full stop stays without one.
function toEnglish(chinese) {
  const known = toEnglish.known && toEnglish.known[String(chinese).trim()]; if (known) return known;
  const poem = String(chinese).replace(/~/g, "\n").replace(/，\s+(?=(今夜|今天|今年|明年|去年|年年)?[還也又再會能沒不未])/g, "，")
    .replace(/(^|[。？！\n])([^。，？！\s]{1,4})，(?=(今夜|今天|今年|明年|去年|年年)?[還也又再會能沒不未])/g, (all, a, x) => { const T = gather(cut(x)); return T.length === 1 && T[0].t === "n" ? a + x : all; }); // a comma after the subject: 紅山，今夜還睡
  let out = "", fresh = true;
  for (const [all, clause, marks] of poem.matchAll(/([^。，？！、\s]*)([。，？！、\s]*)/g)) {
    if (!all) continue; const e = clauseToEnglish(clause, marks); if (!e) { if (/\n/.test(marks) && out && !/\n$/.test(out)) { out = out.trimEnd() + "\n"; } continue; }
    const wh = /^[^知記問忘說]*(誰(?!也|都)|什|甚麼|何|怎|幾時|哪)/.test(clause), pause = /，|、/.test(marks) && !/[。？！]/.test(marks), stop = /[。？！]/.test(marks), last = !marks;
    const mark = /[?!]$/.test(e) ? "" : /^(who|whose|what|which|where|when|why|how)\b[a-z ]*? (do|does|did|am|is|are|was|were|will|can|have|has) (I|you|he|she|it|we|they|the|a|an|my|your)\b/i.test(e) && !pause ? "?" : /？/.test(marks) || /[嗎麼]$|[了過]沒有?$|(?<![不沒])([^一不沒還又也])[不沒]\1/.test(clause) && !pause || /[嗎麼]$/.test(clause) || wh && !pause && !/^something\b/.test(e) ? "?" : /！/.test(marks) ? "!" : /。/.test(marks) ? "." : pause ? "," : / /.test(marks) ? "." : "";
    out += (fresh ? e[0].toUpperCase() + e.slice(1) : e) + mark + (/\n/.test(marks) ? "\n" : last ? "" : " "); fresh = /[.?!]\s*$/.test(out) || /\n/.test(marks) && !pause || !mark && !last;
  }
  return SHORTER.reduce((t, [a, b]) => t.replace(a, b), out.trim().replace(/,$/, ""));
}

// How badly an answer falls apart: 0 when every line of it is a phrase or a sentence.
function looseEnds(chinese) { loose = 0; toEnglish(chinese); return loose + (/(.)\1{3}/u.test(chinese) ? 3 : 0) + (/^[一不又也]我/.test(chinese) ? 1 : 0) + (/^[一不也嗎的了]。/.test(chinese) ? 1 : 0); }

return { toTheirs, toEnglish, looseEnds };
})();
