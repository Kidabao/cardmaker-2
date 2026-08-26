import React, { useState, useRef, useCallback, useEffect } from "react";
import { Upload, Download, Copy, Check, RotateCw, Image as ImageIcon, Trash2 } from "lucide-react";

function buildStandaloneHTML({ frontSrc, backSrc, ratioW, ratioH, radius, shadow, autoFlip }) {
  const shadowMap = {
    tight: "0 2px 0 rgba(255,255,255,.08) inset,0 14px 26px -12px rgba(0,0,0,.42),0 5px 12px -6px rgba(0,0,0,.30)",
    soft: "0 2px 0 rgba(255,255,255,.08) inset,0 34px 60px -18px rgba(0,0,0,.55),0 10px 22px -8px rgba(0,0,0,.4)",
    none: "0 2px 0 rgba(255,255,255,.08) inset",
  };
  const sh = shadowMap[shadow] || shadowMap.tight;
  const flipScript = autoFlip
    ? `setInterval(function(){flipped=!flipped;if(!raf)raf=requestAnimationFrame(tick);},4000);`
    : ``;
  return `<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>3D Business Card</title>
<style>
  *{box-sizing:border-box;}
  html,body{margin:0;padding:0;width:100%;height:100%;background:transparent;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang TC","Noto Sans TC",sans-serif;}
  .wrap{width:100%;height:100%;display:flex;align-items:center;justify-content:center;perspective:2400px;}
  .rig{width:min(94vw, 94vh * ${(ratioW/ratioH).toFixed(4)});aspect-ratio:${ratioW} / ${ratioH};position:relative;transform-style:preserve-3d;transition:transform .15s ease-out;cursor:pointer;}
  .card{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.2,.9,.25,1);will-change:transform;}
  .face{position:absolute;inset:0;border-radius:${radius}%;backface-visibility:hidden;overflow:hidden;box-shadow:${sh};}
  .face img{width:100%;height:100%;display:block;object-fit:cover;}
  .face.back{transform:rotateY(180deg);}
  .face::before{content:"";position:absolute;inset:0;border-radius:${radius}%;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);pointer-events:none;z-index:3;}
  .sheen{position:absolute;inset:0;border-radius:${radius}%;pointer-events:none;z-index:2;background:radial-gradient(420px 280px at var(--mx,50%) var(--my,30%),rgba(255,255,255,.32),rgba(255,255,255,.05) 35%,transparent 60%);mix-blend-mode:overlay;}
  @media (prefers-reduced-motion:reduce){.rig,.card{transition:none;}}
</style>
</head>
<body>
  <div class="wrap">
    <div class="rig" id="rig">
      <div class="card" id="card">
        <div class="face front"><img src="${frontSrc}" alt="front"><div class="sheen" id="sF"></div></div>
        <div class="face back"><img src="${backSrc}" alt="back"><div class="sheen" id="sB"></div></div>
      </div>
    </div>
  </div>
<script>
  var rig=document.getElementById('rig'),card=document.getElementById('card'),sF=document.getElementById('sF'),sB=document.getElementById('sB');
  var flipped=false,raf=null,tRX=0,tRY=0,cRX=0,cRY=0,tMX=50,tMY=30,cMX=50,cMY=30;
  function move(e){var r=rig.getBoundingClientRect();var px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;var m=7;tRY=(px-.5)*m*2;tRX=-(py-.5)*m*2;tMX=px*100;tMY=py*100;if(!raf)raf=requestAnimationFrame(tick);}
  function leave(){tRX=0;tRY=0;tMX=50;tMY=30;if(!raf)raf=requestAnimationFrame(tick);}
  function tick(){cRX+=(tRX-cRX)*.12;cRY+=(tRY-cRY)*.12;cMX+=(tMX-cMX)*.12;cMY+=(tMY-cMY)*.12;rig.style.transform='rotateX('+cRX+'deg) rotateY('+cRY+'deg)';card.style.transform='rotateY('+(flipped?180:0)+'deg)';sF.style.setProperty('--mx',cMX+'%');sF.style.setProperty('--my',cMY+'%');sB.style.setProperty('--mx',(100-cMX)+'%');sB.style.setProperty('--my',cMY+'%');if(Math.abs(tRX-cRX)>.05||Math.abs(tRY-cRY)>.05||Math.abs(tMX-cMX)>.1||Math.abs(tMY-cMY)>.1)raf=requestAnimationFrame(tick);else raf=null;}
  rig.addEventListener('mousemove',move);rig.addEventListener('mouseleave',leave);
  rig.addEventListener('click',function(){flipped=!flipped;if(!raf)raf=requestAnimationFrame(tick);});
  rig.addEventListener('touchend',function(e){e.preventDefault();flipped=!flipped;if(!raf)raf=requestAnimationFrame(tick);},{passive:false});
  ${flipScript}
</script>
</body>
</html>`;
}

function UploadZone({ label, src, ratio, onFile, onClear }) {
  const inputRef = useRef(null);
  const [drag, setDrag] = useState(false);
  const handleFiles = (files) => {
    const f = files && files[0];
    if (!f || !f.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => onFile(reader.result, img.naturalWidth, img.naturalHeight);
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
  };
  return (
    <div className="uz-wrap">
      <div className="uz-label">{label}{ratio ? <span className="uz-ratio">{ratio}</span> : null}</div>
      <div
        className={"uz" + (drag ? " uz-drag" : "") + (src ? " uz-has" : "")}
        onClick={() => inputRef.current && inputRef.current.click()}
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handleFiles(e.dataTransfer.files); }}
      >
        {src ? (
          <>
            <img src={src} alt={label} className="uz-thumb" />
            <button className="uz-clear" onClick={(e) => { e.stopPropagation(); onClear(); }} aria-label="移除圖片"><Trash2 size={14} /></button>
          </>
        ) : (
          <div className="uz-empty"><Upload size={20} /><span>點擊或拖曳圖片</span></div>
        )}
        <input ref={inputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFiles(e.target.files)} />
      </div>
    </div>
  );
}

export default function CardGenerator() {
  const [front, setFront] = useState(null);
  const [back, setBack] = useState(null);
  const [radius, setRadius] = useState(5.6);
  const [shadow, setShadow] = useState("tight");
  const [autoFlip, setAutoFlip] = useState(false);
  const [copied, setCopied] = useState(false);

  const rigRef = useRef(null), cardRef = useRef(null), sFRef = useRef(null), sBRef = useRef(null);
  const flippedRef = useRef(false), rafRef = useRef(null);
  const st = useRef({ tRX: 0, tRY: 0, cRX: 0, cRY: 0, tMX: 50, tMY: 30, cMX: 50, cMY: 30 });

  const rW = front ? front.w : back ? back.w : 16;
  const rH = front ? front.h : back ? back.h : 9;

  const tick = useCallback(() => {
    const s = st.current;
    s.cRX += (s.tRX - s.cRX) * 0.12; s.cRY += (s.tRY - s.cRY) * 0.12;
    s.cMX += (s.tMX - s.cMX) * 0.12; s.cMY += (s.tMY - s.cMY) * 0.12;
    if (rigRef.current) rigRef.current.style.transform = `rotateX(${s.cRX}deg) rotateY(${s.cRY}deg)`;
    if (cardRef.current) cardRef.current.style.transform = `rotateY(${flippedRef.current ? 180 : 0}deg)`;
    if (sFRef.current) { sFRef.current.style.setProperty("--mx", s.cMX + "%"); sFRef.current.style.setProperty("--my", s.cMY + "%"); }
    if (sBRef.current) { sBRef.current.style.setProperty("--mx", (100 - s.cMX) + "%"); sBRef.current.style.setProperty("--my", s.cMY + "%"); }
    if (Math.abs(s.tRX - s.cRX) > 0.05 || Math.abs(s.tRY - s.cRY) > 0.05 || Math.abs(s.tMX - s.cMX) > 0.1 || Math.abs(s.tMY - s.cMY) > 0.1)
      rafRef.current = requestAnimationFrame(tick);
    else rafRef.current = null;
  }, []);
  const kick = useCallback(() => { if (!rafRef.current) rafRef.current = requestAnimationFrame(tick); }, [tick]);

  const onMove = (e) => {
    if (!rigRef.current) return;
    const r = rigRef.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, m = 7;
    st.current.tRY = (px - 0.5) * m * 2; st.current.tRX = -(py - 0.5) * m * 2;
    st.current.tMX = px * 100; st.current.tMY = py * 100; kick();
  };
  const onLeave = () => { st.current.tRX = 0; st.current.tRY = 0; st.current.tMX = 50; st.current.tMY = 30; kick(); };
  const onFlip = () => { flippedRef.current = !flippedRef.current; kick(); };

  useEffect(() => {
    if (!autoFlip) return;
    const id = setInterval(() => { flippedRef.current = !flippedRef.current; kick(); }, 4000);
    return () => clearInterval(id);
  }, [autoFlip, kick]);

  const shadowCss = {
    tight: "0 2px 0 rgba(255,255,255,.08) inset,0 14px 26px -12px rgba(0,0,0,.42),0 5px 12px -6px rgba(0,0,0,.30)",
    soft: "0 2px 0 rgba(255,255,255,.08) inset,0 34px 60px -18px rgba(0,0,0,.55),0 10px 22px -8px rgba(0,0,0,.4)",
    none: "0 2px 0 rgba(255,255,255,.08) inset",
  }[shadow];

  const ready = front && back;
  const genHtml = () => buildStandaloneHTML({ frontSrc: front.src, backSrc: back.src, ratioW: rW, ratioH: rH, radius, shadow, autoFlip });

  const download = () => {
    if (!ready) return;
    const blob = new Blob([genHtml()], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "3d-namecard.html";
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  const copyHtml = async () => {
    if (!ready) return;
    try { await navigator.clipboard.writeText(genHtml()); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { download(); }
  };

  return (
    <div className="app">
      <style>{`
        .app{--bg:#0f0f10;--panel:#17171a;--line:#2a2a2f;--ink:#ededf0;--dim:#8a8a93;--accent:#ff6a3d;
          min-height:100vh;background:radial-gradient(900px 500px at 78% -8%,rgba(255,106,61,.10),transparent 60%),var(--bg);
          color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang TC","Noto Sans TC",sans-serif;
          display:grid;grid-template-columns:340px 1fr;}
        @media (max-width:820px){.app{grid-template-columns:1fr;}}
        .side{border-right:1px solid var(--line);padding:22px 20px;display:flex;flex-direction:column;gap:20px;}
        @media (max-width:820px){.side{border-right:none;border-bottom:1px solid var(--line);}}
        .brand{display:flex;align-items:center;gap:9px;font-weight:700;font-size:15px;}
        .brand .dot{width:22px;height:22px;border-radius:7px;background:var(--accent);display:grid;place-items:center;color:#fff;}
        .brand small{display:block;color:var(--dim);font-weight:500;font-size:11px;margin-top:2px;}
        .uz-wrap{display:flex;flex-direction:column;gap:7px;}
        .uz-label{font-size:12px;color:var(--dim);display:flex;align-items:center;gap:8px;}
        .uz-ratio{color:var(--accent);font-variant-numeric:tabular-nums;}
        .uz{position:relative;border:1.5px dashed var(--line);border-radius:12px;aspect-ratio:16/9;overflow:hidden;display:grid;place-items:center;cursor:pointer;background:#111;transition:border-color .15s,background .15s;}
        .uz:hover{border-color:#3a3a42;}
        .uz-drag{border-color:var(--accent);background:rgba(255,106,61,.06);}
        .uz-has{border-style:solid;}
        .uz-empty{display:flex;flex-direction:column;align-items:center;gap:8px;color:var(--dim);font-size:12px;}
        .uz-thumb{width:100%;height:100%;object-fit:cover;display:block;}
        .uz-clear{position:absolute;top:8px;right:8px;width:26px;height:26px;border-radius:7px;border:none;background:rgba(0,0,0,.55);color:#fff;display:grid;place-items:center;cursor:pointer;}
        .uz-clear:hover{background:rgba(0,0,0,.8);}
        .group{display:flex;flex-direction:column;gap:11px;}
        .group h4{margin:0;font-size:12px;color:var(--dim);font-weight:600;letter-spacing:.04em;text-transform:uppercase;}
        .row{display:flex;align-items:center;justify-content:space-between;gap:12px;}
        .row label{font-size:13px;color:var(--ink);}
        .seg{display:flex;background:#111;border:1px solid var(--line);border-radius:9px;padding:3px;gap:3px;}
        .seg button{border:none;background:transparent;color:var(--dim);font-size:12px;padding:5px 11px;border-radius:6px;cursor:pointer;}
        .seg button.on{background:var(--accent);color:#fff;font-weight:600;}
        input[type=range]{width:120px;accent-color:var(--accent);}
        .val{font-size:12px;color:var(--dim);font-variant-numeric:tabular-nums;min-width:38px;text-align:right;}
        .toggle{position:relative;width:40px;height:23px;border-radius:99px;background:#26262c;border:none;cursor:pointer;transition:background .15s;}
        .toggle.on{background:var(--accent);}
        .toggle::after{content:"";position:absolute;top:2px;left:2px;width:19px;height:19px;border-radius:50%;background:#fff;transition:transform .15s;}
        .toggle.on::after{transform:translateX(17px);}
        .actions{margin-top:auto;display:flex;flex-direction:column;gap:9px;}
        .btn{border:none;border-radius:10px;padding:12px 14px;font-size:14px;font-weight:600;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;}
        .btn-primary{background:var(--accent);color:#fff;}
        .btn-primary:disabled{opacity:.4;cursor:not-allowed;}
        .btn-ghost{background:#1c1c20;color:var(--ink);border:1px solid var(--line);}
        .btn-ghost:disabled{opacity:.4;cursor:not-allowed;}
        .hint{font-size:11px;color:var(--dim);line-height:1.5;}
        .stage{position:relative;display:flex;align-items:center;justify-content:center;padding:40px;perspective:2400px;min-height:340px;}
        .empty-stage{color:var(--dim);text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;}
        .empty-stage .ic{width:56px;height:56px;border-radius:14px;border:1.5px dashed var(--line);display:grid;place-items:center;}
        .rig{width:min(72%,520px);position:relative;transform-style:preserve-3d;transition:transform .15s ease-out;cursor:pointer;}
        .card{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .9s cubic-bezier(.2,.9,.25,1);will-change:transform;}
        .face{position:absolute;inset:0;backface-visibility:hidden;overflow:hidden;}
        .face img{width:100%;height:100%;display:block;object-fit:cover;}
        .face.back{transform:rotateY(180deg);}
        .sheen{position:absolute;inset:0;pointer-events:none;z-index:2;background:radial-gradient(420px 280px at var(--mx,50%) var(--my,30%),rgba(255,255,255,.32),rgba(255,255,255,.05) 35%,transparent 60%);mix-blend-mode:overlay;}
        .stage-hint{position:absolute;bottom:16px;left:0;right:0;text-align:center;color:var(--dim);font-size:12px;}
      `}</style>

      <aside className="side">
        <div className="brand">
          <span className="dot"><RotateCw size={13} /></span>
          <div>3D 名片產生器<small>上傳正反面 · 匯出可嵌入 HTML</small></div>
        </div>

        <UploadZone label="正面 Front" src={front?.src} ratio={front ? `${front.w}×${front.h}` : ""}
          onFile={(src, w, h) => setFront({ src, w, h })} onClear={() => setFront(null)} />
        <UploadZone label="背面 Back" src={back?.src} ratio={back ? `${back.w}×${back.h}` : ""}
          onFile={(src, w, h) => setBack({ src, w, h })} onClear={() => setBack(null)} />

        <div className="group">
          <h4>樣式</h4>
          <div className="row">
            <label>圓角</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <input type="range" min="0" max="12" step="0.2" value={radius} onChange={(e) => setRadius(parseFloat(e.target.value))} />
              <span className="val">{radius.toFixed(1)}%</span>
            </div>
          </div>
          <div className="row">
            <label>陰影</label>
            <div className="seg">
              {[["tight", "窄"], ["soft", "柔"], ["none", "無"]].map(([k, t]) => (
                <button key={k} className={shadow === k ? "on" : ""} onClick={() => setShadow(k)}>{t}</button>
              ))}
            </div>
          </div>
          <div className="row">
            <label>自動翻面</label>
            <button className={"toggle" + (autoFlip ? " on" : "")} onClick={() => setAutoFlip(!autoFlip)} aria-label="自動翻面" />
          </div>
        </div>

        <div className="actions">
          <button className="btn btn-primary" disabled={!ready} onClick={download}><Download size={16} /> 下載 HTML</button>
          <button className="btn btn-ghost" disabled={!ready} onClick={copyHtml}>
            {copied ? <><Check size={16} /> 已複製</> : <><Copy size={16} /> 複製程式碼（貼進 Framer）</>}
          </button>
          <div className="hint">下載的 HTML 已把圖片內嵌，單一檔案即可用。Framer：Insert → Embed → Type 選 HTML → 貼上。編輯畫面可能顯示空白，Preview／Publish 後才會動。</div>
        </div>
      </aside>

      <main className="stage">
        {ready ? (
          <>
            <div className="rig" ref={rigRef} style={{ aspectRatio: `${rW} / ${rH}` }} onMouseMove={onMove} onMouseLeave={onLeave} onClick={onFlip}>
              <div className="card" ref={cardRef}>
                <div className="face front" style={{ borderRadius: radius + "%", boxShadow: shadowCss }}>
                  <img src={front.src} alt="front" />
                  <div className="sheen" ref={sFRef} style={{ borderRadius: radius + "%" }} />
                  <div style={{ position: "absolute", inset: 0, borderRadius: radius + "%", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)", pointerEvents: "none", zIndex: 3 }} />
                </div>
                <div className="face back" style={{ borderRadius: radius + "%", boxShadow: shadowCss }}>
                  <img src={back.src} alt="back" />
                  <div className="sheen" ref={sBRef} style={{ borderRadius: radius + "%" }} />
                  <div style={{ position: "absolute", inset: 0, borderRadius: radius + "%", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.14)", pointerEvents: "none", zIndex: 3 }} />
                </div>
              </div>
            </div>
            <div className="stage-hint">移動滑鼠傾斜 · 點擊翻面</div>
          </>
        ) : (
          <div className="empty-stage">
            <div className="ic"><ImageIcon size={24} /></div>
            <div>上傳正反面圖片即可即時預覽<br />（名片比例會自動跟著圖片，不會裁切）</div>
          </div>
        )}
      </main>
    </div>
  );
}
