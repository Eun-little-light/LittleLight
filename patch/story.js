// Little Light "이야기" 탭 — 캐릭터를 고르면 만남부터 작별까지 장면 10개를 차례로 생성하고 장면마다 서술 · 대사를 붙임 (SFW)
//  장면 풀: 만남 1 + 중간 7(10개 중 무작위, 시간 순) + 끝 2 · 대사는 캐릭터 말투(p 해요체 · c 반말 · f 정중체)로, 한 이야기 안에서 같은 말 안 씀
//  '미리보기 (그림 없이)'는 생성 없이 장면 · 서술 · 대사 · 프롬프트만 보여 줌
(() => {
  const $s = (s, r = document) => r.querySelector(s);
  const escH = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CN = window.BC_CHARNAMES;
  const TONE = { c1: "c", c2: "p", c3: "c", c4: "f", c5: "p", c6: "p" };   // 마녀 · 은발 반말, 흑발 오드아이 메이드 정중체, 나머지 해요체
  const TONE_N = { p: "해요체", c: "반말", f: "정중체" };
  const SAFE_NEG = ["nsfw", "nude"];

  // ---------- 장면 (k: meet 만남 · mid 중간 · end 끝, t: 시간 순서) ----------
  // nar: 서술 ({n}=이름, {n:은} {n:이} {n:을} 조사 자동), p/c/f: 말투별 대사
  const SCENES = [
    { k: "meet", t: 1, n: "역 앞에서 만남", tags: "train station, outdoors, day, standing, waving, smile, looking at viewer",
      nar: ["약속 시간보다 조금 일찍 도착한 역 앞. 사람들 사이로 손을 흔드는 {n:이} 보였다.", "개찰구를 빠져나오자, 먼저 와 있던 {n:이} 환하게 웃으며 다가왔다.", "햇살이 쏟아지는 역 광장. 시계탑 아래에서 두리번거리던 {n:이} 이쪽을 발견했다."],
      p: ["아, 여기예요! 금방 찾으셨네요.", "저도 방금 왔어요. 오늘 날씨 정말 좋죠?", "늦지 않으셨어요. 제가 너무 일찍 나와 버렸거든요."],
      c: ["여기야, 여기! 바로 찾았네?", "나도 방금 왔어. 오늘 날씨 완전 좋다.", "안 늦었어. 내가 괜히 일찍 나온 거야."],
      f: ["오셨습니까. 기다리는 시간도 즐거웠습니다.", "날씨가 좋아 다행입니다. 오늘 하루, 잘 부탁드립니다.", "늦지 않으셨습니다. 제가 조금 일찍 나왔을 뿐입니다."] },
    { k: "meet", t: 1, n: "공원에서 만남", tags: "park, bench, sitting, outdoors, day, tree, light smile, looking at viewer",
      nar: ["공원 벤치에 앉아 있던 {n:은} 발소리를 듣고 고개를 들었다.", "나뭇잎 사이로 빛이 흔들리는 오후. {n:은} 읽던 책을 덮고 자리에서 일어났다.", "분수 소리가 들리는 공원 한쪽에서 {n:이} 작게 손을 들어 보였다."],
      p: ["와 주셨네요. 여기 자리 비워 뒀어요.", "바람이 기분 좋아서 먼저 나와 있었어요.", "오늘은 어디부터 가 볼까요?"],
      c: ["왔구나. 여기 앉아, 자리 맡아 뒀어.", "바람 좋아서 먼저 나와 있었지.", "오늘 어디부터 갈래?"],
      f: ["와 주셨군요. 옆자리를 비워 두었습니다.", "바람이 좋아 먼저 나와 있었습니다.", "오늘은 어디로 모실까요?"] },
    { k: "mid", t: 2, n: "카페", tags: "cafe, indoors, sitting, table, cup, coffee, window, smile",
      nar: ["창가 자리에 햇빛이 길게 들어왔다. {n:은} 컵을 두 손으로 감싸 쥐었다.", "작은 골목 안의 카페. 커피 향 사이로 잔잔한 음악이 흘렀다.", "메뉴판을 한참 들여다보던 {n:은} 결국 처음 고른 것으로 정했다."],
      p: ["여기 케이크가 맛있다고 해서 꼭 와 보고 싶었어요.", "한 입 드셔 보실래요? 생각보다 달지 않아요.", "이렇게 천천히 앉아 있는 거, 오랜만이에요."],
      c: ["여기 케이크 맛있대서 꼭 와 보고 싶었어.", "한 입 먹어 볼래? 생각보다 안 달아.", "이렇게 느긋하게 앉아 있는 거 진짜 오랜만이다."],
      f: ["이곳의 케이크가 훌륭하다고 들어 꼭 와 보고 싶었습니다.", "한 입 드셔 보시겠습니까? 단맛이 은은합니다.", "이렇게 천천히 쉬는 것은 오랜만입니다."] },
    { k: "mid", t: 2, n: "서점", tags: "bookstore, bookshelf, indoors, holding book, standing, light smile",
      nar: ["오래된 종이 냄새가 나는 서점. {n:은} 책장 사이를 천천히 걸었다.", "책 한 권을 꺼내 든 {n:이} 표지를 이쪽으로 돌려 보였다.", "조용한 서점 안, 책장 넘기는 소리만 작게 들렸다."],
      p: ["이 작가 책, 전부터 읽어 보고 싶었어요.", "추천해 주실 책 있어요? 오늘은 모험해 보고 싶어요.", "표지가 예뻐서 자꾸 손이 가네요."],
      c: ["이 작가 책, 전부터 읽어 보고 싶었거든.", "추천해 줄 책 있어? 오늘은 아무거나 도전해 볼래.", "표지가 예뻐서 자꾸 손이 가."],
      f: ["이 작가의 책은 전부터 읽어 보고 싶었습니다.", "추천해 주실 책이 있으십니까? 오늘은 새로운 것을 골라 보고 싶습니다.", "표지가 아름다워 자꾸 눈길이 갑니다."] },
    { k: "mid", t: 3, n: "거리 산책", tags: "street, city, outdoors, day, sunlight, walking, looking back, smile",
      nar: ["가로수가 늘어선 거리. {n:은} 몇 걸음 앞서 걷다가 뒤를 돌아보았다.", "쇼윈도에 비친 두 사람의 모습이 나란히 지나갔다.", "바람이 불 때마다 {n}의 머리카락이 가볍게 흩날렸다."],
      p: ["천천히 걸어요. 오늘은 서두를 일 없잖아요.", "저 가게, 나중에 같이 들어가 봐요.", "이 길은 걸을 때마다 기분이 좋아져요."],
      c: ["천천히 걷자. 오늘은 바쁠 거 없잖아.", "저 가게, 이따 같이 들어가 보자.", "이 길은 걸을 때마다 기분 좋아져."],
      f: ["천천히 걸으시지요. 오늘은 서두를 필요가 없습니다.", "저 가게는 나중에 함께 들러 보면 좋겠습니다.", "이 길은 걸을 때마다 마음이 편안해집니다."] },
    { k: "mid", t: 3, n: "아이스크림", tags: "holding ice cream, ice cream cone, outdoors, day, summer, smile",
      nar: ["녹기 시작한 아이스크림을 {n:이} 서둘러 한 입 베어 물었다.", "길가 노점에서 산 아이스크림 두 개. 햇볕 아래서 금세 물방울이 맺혔다.", "{n:은} 고민 끝에 두 가지 맛을 한 번에 올려 달라고 했다."],
      p: ["빨리 드세요, 금방 녹아요!", "이 맛 처음 먹어 보는데 의외로 괜찮네요.", "한 입씩 바꿔 먹어 볼래요?"],
      c: ["빨리 먹어, 금방 녹아!", "이 맛 처음인데 의외로 맛있다.", "한 입씩 바꿔 먹을래?"],
      f: ["어서 드십시오. 금방 녹아 버립니다.", "처음 먹어 보는 맛인데, 뜻밖에 좋습니다.", "한 입씩 바꾸어 드셔 보시겠습니까?"] },
    { k: "mid", t: 3, n: "수족관", tags: "aquarium, fish, indoors, blue theme, looking afar, light smile",
      nar: ["푸른 빛이 일렁이는 수조 앞에서 {n:은} 한동안 말없이 서 있었다.", "커다란 가오리가 머리 위를 천천히 지나갔다.", "유리에 손을 대자 작은 물고기 떼가 한꺼번에 방향을 바꾸었다."],
      p: ["바닷속을 걷는 것 같아요.", "저 물고기, 계속 따라오는 것 같지 않아요?", "여기 있으면 시간 가는 걸 잊어버릴 것 같아요."],
      c: ["바닷속 걷는 것 같아.", "저 물고기 자꾸 따라오는 것 같지 않아?", "여기 있으면 시간 가는 줄 모르겠다."],
      f: ["마치 바닷속을 걷는 듯합니다.", "저 물고기가 계속 따라오는 것 같습니다.", "이곳에 있으면 시간을 잊게 됩니다."] },
    { k: "mid", t: 4, n: "갑작스러운 비", tags: "rain, umbrella, street, outdoors, wet, surprised",
      nar: ["맑던 하늘에서 갑자기 빗방울이 떨어지기 시작했다.", "작은 우산 하나를 둘이 나눠 쓰자, 어깨가 자꾸 젖었다.", "처마 밑으로 뛰어든 {n:은} 젖은 앞머리를 털며 웃었다."],
      p: ["우산 하나밖에 없는데, 같이 써요.", "비 냄새, 저는 싫지 않아요.", "조금만 기다리면 그칠 거예요. 그동안 얘기해요."],
      c: ["우산 하나밖에 없는데, 같이 쓰자.", "비 냄새, 난 나쁘지 않아.", "조금만 기다리면 그칠 거야. 그동안 얘기하자."],
      f: ["우산이 하나뿐이니, 함께 쓰시지요.", "비 냄새는 싫지 않습니다.", "곧 그칠 것입니다. 그동안 이야기를 나누시지요."] },
    { k: "mid", t: 4, n: "바닷가", tags: "beach, ocean, waves, outdoors, day, barefoot, wind, floating hair, smile",
      nar: ["파도가 발끝까지 밀려왔다가 하얀 거품을 남기고 물러갔다.", "신발을 손에 든 {n:이} 모래 위를 맨발로 걸었다.", "바닷바람이 불어와 {n}의 머리카락을 크게 흩날렸다."],
      p: ["물이 생각보다 차가워요! 그래도 기분 좋아요.", "저기 조개껍데기 있어요. 하나 주워 갈까요?", "파도 소리 듣고 있으면 마음이 편해져요."],
      c: ["물 생각보다 차가워! 그래도 좋다.", "저기 조개껍데기 있어. 하나 주워 갈까?", "파도 소리 듣고 있으면 마음이 편해져."],
      f: ["물이 생각보다 차갑습니다. 그래도 상쾌합니다.", "저기 조개껍데기가 있습니다. 하나 가져가시겠습니까?", "파도 소리를 듣고 있으면 마음이 차분해집니다."] },
    { k: "mid", t: 5, n: "노을", tags: "sunset, orange sky, outdoors, backlighting, wind, looking afar, light smile",
      nar: ["하늘이 천천히 주황빛으로 물들었다. {n:은} 걸음을 멈추고 먼 곳을 바라보았다.", "길게 늘어진 두 그림자가 나란히 이어졌다.", "노을빛이 {n}의 옆얼굴을 따뜻하게 비추었다."],
      p: ["벌써 해가 지네요. 오늘 하루 정말 빨리 갔어요.", "이 색, 사진으로는 다 안 담기겠죠?", "잠깐만 이렇게 보고 있어요."],
      c: ["벌써 해 지네. 오늘 진짜 빨리 갔다.", "이 색은 사진으로 다 안 담기겠지?", "잠깐만 이렇게 보고 있자."],
      f: ["벌써 해가 지는군요. 오늘 하루가 무척 빨리 지나갔습니다.", "이 빛깔은 사진에 다 담기지 않겠지요.", "잠시만 이대로 바라보고 싶습니다."] },
    { k: "mid", t: 6, n: "여름 축제", wear: "yukata, japanese clothes, obi", tags: "summer festival, paper lantern, night, outdoors, food stand, smile",
      nar: ["종이 등불이 길게 이어진 축제 거리. 북소리가 멀리서 울렸다.", "유카타 차림의 {n:이} 노점 앞에서 무엇을 살지 고민하고 있었다.", "사람들 사이를 지나며 {n:은} 놓치지 않으려는 듯 소매를 살짝 붙잡았다."],
      p: ["어때요, 유카타 어울려요?", "솜사탕이랑 사과사탕, 둘 중에 뭐가 좋을까요?", "사람 많으니까 떨어지지 마세요."],
      c: ["어때, 유카타 잘 어울려?", "솜사탕이랑 사과사탕 중에 뭐 먹을까?", "사람 많으니까 떨어지지 마."],
      f: ["유카타 차림은 어떻습니까? 어울리는지요.", "솜사탕과 사과사탕, 어느 쪽이 좋으시겠습니까?", "사람이 많으니 곁에서 떨어지지 마십시오."] },
    { k: "mid", t: 6, n: "저녁 식사", tags: "restaurant, indoors, night, table, food, eating, smile",
      nar: ["따뜻한 조명 아래 접시가 하나둘 놓였다.", "{n:은} 한 입 먹고는 눈을 동그랗게 떴다.", "창밖으로 거리의 불빛이 하나둘 켜지기 시작했다."],
      p: ["이거 정말 맛있어요. 여기 고르길 잘했네요.", "오늘 제일 좋았던 게 뭐예요? 저부터 말할까요?", "많이 걸어서 그런지 더 맛있는 것 같아요."],
      c: ["이거 진짜 맛있다. 여기 고르길 잘했네.", "오늘 뭐가 제일 좋았어? 나부터 말할까?", "많이 걸어서 그런가, 더 맛있다."],
      f: ["정말 맛있습니다. 이곳으로 정하길 잘했습니다.", "오늘 가장 좋으셨던 것은 무엇입니까? 제가 먼저 말씀드릴까요?", "많이 걸은 덕분인지 더욱 맛있게 느껴집니다."] },
    { k: "end", t: 7, n: "밤 풍경", tags: "night, night sky, city lights, cityscape, outdoors, wind, looking at viewer, smile",
      nar: ["언덕 위에서 내려다본 도시는 별을 흩뿌려 놓은 것 같았다.", "밤바람이 조금 차가워졌다. {n:은} 옷깃을 여미며 이쪽을 보았다.", "조용한 밤하늘 아래, 두 사람은 한동안 아무 말 없이 서 있었다."],
      p: ["오늘 같이 다녀서 정말 즐거웠어요.", "다음에는 제가 좋아하는 곳으로 안내할게요.", "이 풍경, 오래 기억하고 싶어요."],
      c: ["오늘 같이 다녀서 진짜 즐거웠어.", "다음엔 내가 좋아하는 데 데려갈게.", "이 풍경, 오래 기억하고 싶다."],
      f: ["오늘 함께해 주셔서 정말 즐거웠습니다.", "다음에는 제가 아끼는 곳으로 모시겠습니다.", "이 풍경을 오래도록 기억하고 싶습니다."] },
    { k: "end", t: 8, n: "작별", tags: "night, street, lamppost, outdoors, waving, smile, looking at viewer",
      nar: ["가로등 불빛 아래에서 {n:은} 걸음을 멈추고 돌아섰다.", "헤어지는 길목. {n:은} 몇 번이고 뒤돌아보며 손을 흔들었다.", "집 앞까지 이어진 길이 오늘따라 짧게 느껴졌다."],
      p: ["조심히 들어가세요. 도착하면 꼭 연락 주세요!", "다음 주에 또 만나요. 약속이에요.", "오늘 고마웠어요. 좋은 꿈 꾸세요."],
      c: ["조심히 들어가. 도착하면 연락해!", "다음 주에 또 보자. 약속이야.", "오늘 고마웠어. 잘 자."],
      f: ["조심히 들어가십시오. 도착하시면 꼭 연락 주십시오.", "다음 주에 다시 뵙겠습니다. 약속입니다.", "오늘 감사했습니다. 편안한 밤 되십시오."] },
  ];
  const MID_N = 7;

  // ---------- 조사 · 무작위 ----------
  const jong = (s) => { const c = String(s).charCodeAt(String(s).length - 1); return c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0; };
  const JOSA = { 은: ["은", "는"], 이: ["이", "가"], 을: ["을", "를"], 과: ["과", "와"] };
  const fill = (t, n) => t.replace(/\{n(?::(은|이|을|과))?\}/g, (_, j) => n + (j ? JOSA[j][jong(n) ? 0 : 1] : ""));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // 한 이야기에서 쓴 말은 다시 고르지 않음
  const pickNew = (arr, used) => { const c = shuffle(arr).find((x) => !used.has(x)) || arr[0]; used.add(c); return c; };

  // ---------- 캐릭터 ----------
  const chars = () => (state.defaultCharacters || []).filter((c) => (c.witch && !/제외/.test(c.label)) || (c.cid && /\(솔로\)$/.test(c.label)));
  const cidOf = (c) => (c.witch ? "c1" : c.cid);
  const nameOf = (c) => { const id = cidOf(c); let n = ""; try { n = CN ? CN.name(id) : ""; } catch {} return n || "그녀"; };
  const toneOf = (c) => TONE[cidOf(c)] || "p";

  function plan(c) {
    const meet = shuffle(SCENES.filter((s) => s.k === "meet"))[0];
    const mids = shuffle(SCENES.filter((s) => s.k === "mid")).slice(0, MID_N).sort((a, b) => a.t - b.t);
    const list = [meet, ...mids, ...SCENES.filter((s) => s.k === "end")];
    const used = new Set(), tone = toneOf(c), n = nameOf(c);
    return list.map((s, i) => {
      let pos = String(c.positive || "");
      if (s.wear && c.wear && pos.includes(c.wear)) pos = pos.replace(c.wear, s.wear); else if (s.wear) pos += ", " + s.wear;
      pos = s.tags + ", " + pos;
      let neg = String(c.negative || "").replace(/,\s*$/, "");
      const have = new Set(neg.split(",").map((x) => x.trim().toLowerCase()));
      neg = [neg, ...SAFE_NEG.filter((t) => !have.has(t))].filter(Boolean).join(", ");
      return { i, n: s.n, nar: fill(pickNew(s.nar, used), n), line: pickNew(s[tone], used), positive: pos, negative: neg, w: c.width || 832, h: c.height || 1216, st: "todo", pid: null, img: null };
    });
  }

  // ---------- 탭 + 화면 ----------
  const after = $s('#tabs button[data-tab="seq"]') || $s('#tabs button[data-tab="gen"]');
  if (!after) return;
  const tabBtn = document.createElement("button");
  tabBtn.dataset.tab = "story"; tabBtn.textContent = "이야기";
  after.after(tabBtn);
  tabBtn.addEventListener("click", () => showTab("story"));
  const sec = document.createElement("section");
  sec.id = "tab-story"; sec.className = "tab";
  sec.innerHTML = `
<div class="st-bar">
  <label>캐릭터 <select id="stChar"></select></label>
  <span id="stTone" class="st-tone"></span>
  <button id="stPreview" title="그림 없이 장면 · 서술 · 대사 · 프롬프트만">미리보기 (그림 없이)</button>
  <button id="stRun" class="primary">이야기 생성</button>
  <button id="stStop">중단</button>
  <span id="stProg" class="st-prog"></span>
</div>
<p class="st-help">만남부터 작별까지 장면 10개를 차례로 만들어요. 장면 순서와 대사는 매번 새로 고르고, 한 이야기 안에서 같은 말은 반복하지 않아요. 워크플로 · 그림체는 생성 탭 설정을 따라요.</p>
<div id="stList" class="st-list"></div>`;
  $s("#tab-gen").after(sec);
  const css = document.createElement("style");
  css.textContent = `
#tab-story .st-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:8px}
#tab-story .st-bar label{display:flex;align-items:center;gap:6px;margin:0;font-size:13px;white-space:nowrap}
#tab-story .st-bar button{white-space:nowrap}
#tab-story .st-bar select{max-width:min(360px,70vw)}
#tab-story .st-tone{font-size:12px;color:var(--muted)}
#tab-story .st-prog{font-size:12.5px;font-weight:600;color:var(--accent)}
#tab-story .st-help{font-size:12.5px;color:var(--muted);margin:0 0 12px}
#tab-story .st-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
#tab-story .st-card{background:var(--panel2);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
#tab-story .st-im{aspect-ratio:var(--ar);background:var(--panel);display:grid;place-items:center;font-size:12px;color:var(--muted);position:relative}
#tab-story .st-im img{width:100%;height:100%;object-fit:cover;cursor:zoom-in}
#tab-story .st-im .bar{position:absolute;left:0;bottom:0;height:3px;background:var(--accent);width:0}
#tab-story .st-tx{padding:10px 12px;display:flex;flex-direction:column;gap:6px}
#tab-story .st-tx h4{margin:0;font-size:13px;display:flex;justify-content:space-between;gap:6px}
#tab-story .st-tx h4 span{font-weight:400;font-size:11.5px;color:var(--muted)}
#tab-story .st-nar{margin:0;font-size:12.5px;color:var(--muted);line-height:1.5}
#tab-story .st-line{margin:0;font-size:13.5px;font-weight:600;line-height:1.5}
#tab-story details{font-size:11.5px;color:var(--muted)}
#tab-story details div{white-space:pre-wrap;word-break:break-word;margin-top:4px}`;
  document.head.append(css);

  const charSel = $s("#stChar");
  function fillChars() {
    const cur = (() => { try { return localStorage.getItem("story_char") || ""; } catch { return ""; } })();
    const L = chars();
    charSel.innerHTML = L.map((c) => `<option value="${escH(c.label)}">${escH(c.label.replace(/\s*\(솔로\)$/, ""))}</option>`).join("");
    if (L.some((c) => c.label === cur)) charSel.value = cur;
    showTone();
  }
  const curChar = () => chars().find((c) => c.label === charSel.value);
  const showTone = () => { const c = curChar(); $s("#stTone").textContent = c ? "말투: " + TONE_N[toneOf(c)] : ""; };
  charSel.onchange = () => { try { localStorage.setItem("story_char", charSel.value); } catch {} showTone(); };
  fillChars(); setTimeout(fillChars, 1500); addEventListener("bc-chars-changed", fillChars);

  // ---------- 결과 · 진행 ----------
  let items = [], wfName = "", token = 0;
  const byId = new Map();
  const cardHTML = (it) => `<div class="st-card" data-i="${it.i}"><div class="st-im" style="--ar:${it.w}/${it.h}"><span>${it.st === "preview" ? "생성 전 (미리보기)" : "대기"}</span><div class="bar"></div></div>`
    + `<div class="st-tx"><h4>${it.i + 1}. ${escH(it.n)}<span class="st-s"></span></h4><p class="st-nar">${escH(it.nar)}</p><p class="st-line">“${escH(it.line)}”</p>`
    + `<details><summary>프롬프트</summary><div>${escH("긍정: " + it.positive + "\n\n부정: " + it.negative)}</div></details></div></div>`;
  const cardOf = (it) => $s(`.st-card[data-i="${it.i}"]`, sec);
  const setCard = (it, text, frac) => { const el = cardOf(it); if (!el) return; $s(".st-s", el).textContent = text; if (frac != null) $s(".bar", el).style.width = Math.round(frac * 100) + "%"; prog(); };
  const fin = (it) => it.st === "done" || it.st === "err" || it.st === "stop";
  const prog = () => { const real = items.filter((x) => x.st !== "preview"); $s("#stProg").textContent = real.length ? `${real.filter(fin).length}/${real.length}` : ""; };
  function mount(list) { items = list; byId.clear(); $s("#stList").innerHTML = list.map(cardHTML).join(""); prog(); }
  // 솔로 워크플로: 지금 고른 것이 여러 명용이면 첫 솔로 워크플로로
  function pickWf() {
    const sel = $s("#wfSelect"); if (!sel) return "builtin";
    const solo = (x) => !!x && x !== "builtin" && !x.includes("@") && !x.includes("~") && !/2people|5people|duo|party/i.test(x);
    return solo(sel.value) ? sel.value : ([...sel.options].map((o) => o.value).find(solo) || sel.value);
  }
  $s("#stPreview").onclick = () => {
    const c = curChar(); if (!c) return toast("캐릭터를 먼저 고르세요", "err");
    mount(plan(c).map((it) => ({ ...it, st: "preview" })));
    toast(`미리보기: ${items.length}장면 (생성하지 않음)`, "ok");
  };
  $s("#stRun").onclick = async () => {
    const c = curChar(); if (!c) return toast("캐릭터를 먼저 고르세요", "err");
    if (items.some((x) => x.pid && !fin(x)) && !confirm("진행 중인 이야기가 있어요. 새로 시작할까요?")) return;
    const my = ++token, btn = $s("#stRun"); btn.disabled = true;
    mount(plan(c)); wfName = pickWf();
    try {
      for (const it of items) {
        if (my !== token) break;
        const params = { ...readParams(), batch: 1, width: it.w, height: it.h };
        const res = await api("/api/generate", { json: { workflow: wfName, positive: it.positive, negative: it.negative, params, randomSeed: true } });
        it.pid = res.prompt_id; it.st = "queued"; byId.set(res.prompt_id, it);
        state.myPrompts && state.myPrompts.add(res.prompt_id);
        setCard(it, "대기열", 0);
      }
      if (my === token) toast(`${items.length}장면을 대기열에 넣었어요 (${wfName})`, "ok");
    } catch (e) { toast("이야기 생성 요청 실패:\n" + e.message, "err"); }
    finally { btn.disabled = false; }
  };
  $s("#stStop").onclick = async () => {
    const pend = items.filter((x) => x.pid && !fin(x)).map((x) => x.pid);
    token++;
    if (!pend.length) return toast("진행 중인 이야기가 없어요");
    try { await fetch("/comfy/queue", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ delete: pend }) }); } catch {}
    try { await fetch("/comfy/interrupt", { method: "POST" }); } catch {}
    items.forEach((x) => { if (pend.includes(x.pid)) { x.st = "stop"; setCard(x, "중단됨"); } });
    toast("이야기 생성을 중단했어요");
  };
  new EventSource("/api/events").onmessage = (e) => {
    let m; try { m = JSON.parse(e.data); } catch { return; }
    const d = m.data || {}, it = byId.get(d.prompt_id || d.id);
    if (!it) return;
    switch (m.type) {
      case "execution_start": setCard(it, "생성 중", 0.02); break;
      case "progress": setCard(it, `${d.value}/${d.max}`, d.value / d.max); break;
      case "execution_error": it.st = "err"; setCard(it, "오류"); break;
      case "execution_interrupted": it.st = "stop"; setCard(it, "중단됨"); break;
      case "bc_done": {
        const im = d.images && d.images[0];
        if (!im) { it.st = "err"; setCard(it, "이미지 없음"); break; }
        it.st = "done"; it.img = im; setCard(it, "완료", 1);
        const box = $s(".st-im", cardOf(it)); box.innerHTML = `<img alt="" src="${imgURL(im)}">`;
        $s("img", box).onclick = () => openModal((state.history || []).find((h) => h.id === it.pid) || { id: it.pid, images: [im] }, 0);
        if (items.every(fin)) toast("이야기 완성", "ok");
        break;
      }
    }
  };
  window.LL_STORY = { SCENES, plan, chars };
})();
