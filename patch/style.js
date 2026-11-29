// 그림체 선택 — 기존 그림체 / Esah · Anima (모든 /api/generate에)
//  Anima 계열(SDXL 아님): 모델 · 텍스트 인코더 · VAE가 따로라 고른 워크플로 대신 Claude_Anima_Esah 워크플로로 생성
//  모델 · LoRA가 ComfyUI에 없으면 원래 워크플로 그대로. Ghost 대사판 style.js의 Anima 부분만 옮김 (작가 프리셋 없음)
//  fast.js 뒤 · charfolder.js 앞에 불러옴 → fast.js는 Claude_Anima* 워크플로에 빠른 사본을 만들지 않음
(() => {
  const KEY = "ll_style";
  const STYLES = {
    "": { n: "기존 그림체" },
    esah: { n: "Esah · Anima (부드러운 역광 · 파스텔)", tag: "@Esah", extra: "pastel colors, soft colors, soft lighting", lora: "Esah_v01.safetensors", lw: 1 },
  };
  // 같은 시드 비교: anima turbo v1.1 · 12 steps · CFG 1.5 · euler_ancestral/simple · Esah 1.0
  const ANIMA = { name: "Claude_Anima_Esah", unet: "anima_turboV11.safetensors", te: "qwen_3_06b_base.safetensors", vae: "qwen_image_vae.safetensors" };
  const animaGraph = (S) => ({
    1: { _meta: { title: "Anima model" }, class_type: "UNETLoader", inputs: { unet_name: ANIMA.unet, weight_dtype: "default" } },
    2: { _meta: { title: "Text encoder (Qwen3 0.6B)" }, class_type: "CLIPLoader", inputs: { clip_name: ANIMA.te, type: "stable_diffusion" } },
    3: { _meta: { title: "VAE (Qwen image)" }, class_type: "VAELoader", inputs: { vae_name: ANIMA.vae } },
    4: { _meta: { title: "Style LoRA" }, class_type: "LoraLoaderModelOnly", inputs: { model: ["1", 0], lora_name: S.lora, strength_model: S.lw } },
    5: { _meta: { title: "Positive" }, class_type: "CLIPTextEncode", inputs: { clip: ["2", 0], text: "@Esah, 1girl, solo" } },
    6: { _meta: { title: "Negative" }, class_type: "CLIPTextEncode", inputs: { clip: ["2", 0], text: "worst quality, low quality, lowres, bad anatomy, bad hands, text, watermark, nsfw, nude" } },
    7: { _meta: { title: "Size" }, class_type: "EmptySD3LatentImage", inputs: { width: 832, height: 1216, batch_size: 1 } },
    8: { _meta: { title: "Sampler (turbo)" }, class_type: "KSampler", inputs: { model: ["4", 0], positive: ["5", 0], negative: ["6", 0], latent_image: ["7", 0], seed: 0, steps: 12, cfg: 1.5, sampler_name: "euler_ancestral", scheduler: "simple", denoise: 1 } },
    9: { _meta: { title: "VAEDecode" }, class_type: "VAEDecode", inputs: { samples: ["8", 0], vae: ["3", 0] } },
    10: { _meta: { title: "SaveImage" }, class_type: "SaveImage", inputs: { images: ["9", 0], filename_prefix: "LittleLight/anima_esah" } },
  });
  // ComfyUI 모델 목록 (1분마다 다시 확인)
  const lists = {};
  async function has(node, field, name) {
    const L = lists[node];
    if (!L || Date.now() - L.at > 60000) {
      try { const j = await (await fetch("/comfy/object_info/" + node)).json(); const l = j && j[node] && j[node].input.required[field]; lists[node] = { at: Date.now(), names: Array.isArray(l) && Array.isArray(l[0]) ? l[0] : [] }; }
      catch { lists[node] = { at: Date.now(), names: [] }; }
    }
    return lists[node].names.includes(name);
  }
  const _api = api, made = new Map();
  // 모델 · LoRA가 다 있으면 Anima 워크플로를 (처음 한 번) 등록하고 그 이름을, 없으면 원래 워크플로
  async function animaWf(baseName, S) {
    if (!(await has("UNETLoader", "unet_name", ANIMA.unet)) || !(await has("LoraLoaderModelOnly", "lora_name", S.lora))) { console.warn("Anima 모델 또는 LoRA가 ComfyUI에 없어 원래 워크플로로", ANIMA.unet, S.lora); return baseName; }
    const prompt = animaGraph(S), js = JSON.stringify(prompt);
    if (made.get(ANIMA.name) !== js) {
      await _api("/api/workflows", { json: { name: ANIMA.name, prompt, positive: { node: "5", field: "text" }, negative: { node: "6", field: "text" }, seeds: [{ node: "8", field: "seed" }], checkpoint: null, latent: "7", sampler: "", source: "" } });
      made.set(ANIMA.name, js);
    }
    return ANIMA.name;
  }
  let cur = ""; try { cur = localStorage.getItem(KEY) || ""; } catch {}
  if (!(cur in STYLES)) cur = "";
  const sels = new Set();
  const set = (v) => { cur = v in STYLES ? v : ""; try { localStorage.setItem(KEY, cur); } catch {} sels.forEach((s) => (s.value = cur)); };
  const make = () => {
    const s = document.createElement("select"); s.className = "bc-style-sel"; s.title = "그림체 — Esah · Anima를 고르면 Anima 모델 + Esah LoRA로 생성 (없으면 원래 워크플로)";
    s.innerHTML = Object.entries(STYLES).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join("");
    s.value = cur; s.onchange = () => set(s.value); sels.add(s); return s;
  };
  api = async (url, opt) => {
    const S = STYLES[cur];
    if (S && S.tag && url === "/api/generate" && opt && opt.json) {
      const j = { ...opt.json };
      const wf = await animaWf(j.workflow, S);
      if (wf !== j.workflow) {   // Anima로 바꿀 때만 트리거 · 그림체 태그를 붙임 (트리거 @Esah는 가중치 괄호 없이)
        j.workflow = wf;
        if (!String(j.positive || "").includes(S.tag)) j.positive = S.tag + ", " + S.extra + ", " + (j.positive || "");
        const neg = String(j.negative || "");
        for (const t of ["nsfw", "nude"]) if (!new RegExp("(^|,)\\s*\\(?" + t + "\\b").test(neg)) j.negative = (j.negative ? j.negative.replace(/,\s*$/, "") + ", " : "") + t;
      }
      opt = { ...opt, json: j };
    }
    return _api(url, opt);
  };
  window.BC_STYLE = { get: () => cur, set, make, STYLES };
  // 생성 버튼 위 대기열 줄에 '그림체' 칸 (빠른 모드 옆)
  function addRow() {
    document.querySelectorAll(".bc-queue").forEach((q) => {
      if (q.querySelector(".bc-style-sel")) return;
      const l = document.createElement("label"); l.className = "check bc-style-row"; l.append("그림체 ", make()); q.append(l);
    });
  }
  { let k = 0; const t = setInterval(() => { addRow(); if (++k > 16) clearInterval(t); }, 500); }
})();
