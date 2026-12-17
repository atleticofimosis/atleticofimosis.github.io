(() => {
  "use strict";
  const D = window.FIMO;
  const C = D.club;
  const $ = (s, r = document) => r.querySelector(s);
  const main = $("#main");

  /* ---------- Navidad (se activa y desactiva sola por fechas) ---------- */
  const NAV = D.navidad || {};
  function enNavidad(fecha) {
    if (!NAV.desde || !NAV.hasta) return false;
    const ini = new Date(NAV.desde + "T00:00:00"), fin = new Date(NAV.hasta + "T23:59:59");
    return fecha >= ini && fecha <= fin;
  }
  const forzar = new URLSearchParams(location.search).get("navidad");
  const ES_NAVIDAD = forzar === "1" ? true : forzar === "0" ? false : enNavidad(new Date());
  document.documentElement.classList.toggle("navidad", ES_NAVIDAD);

  // Duraciones de los clips (segundos)
  const DUR = { clip01:17, clip02:11, clip03:26, clip04:10, clip05:21, clip06:11, clip07:9, clip08:29, clip09:16, clip10:15, clip11:17, clip12:12, clip13:8, clip14:9, clip15:9, clip16:13, clip17:27, clip18:13, clip19:30, clip20:14, clip21:15, clip22:11, clip23:14, clip24:14, clip25:13, clip26:9, clip27:12, clip28:9, clip29:7, clip30:6, clip31:19 };

  const TIPOS = {
    gol:      { label: "Gol",      plural: "Goles" },
    parada:   { label: "Parada",   plural: "Paradas" },
    jugada:   { label: "Jugada",   plural: "Jugadas" },
    palo:     { label: "Palo",     plural: "Palos" },
    desastre: { label: "Desastre", plural: "Desastres" },
    polemica: { label: "Polémica", plural: "Polémica" }
  };

  /* ---------- helpers ---------- */
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const dash = v => (v === null || v === undefined || v === "") ? "—" : v;
  const player = id => D.jugadores.find(j => j.id === id) || D.cuerpoTecnico.find(j => j.id === id);
  const match = id => D.partidos.find(p => p.id === id);
  const fullName = j => [j.nombre, j.apellido].filter(Boolean).join(" ");
  const shortName = j => j.apodo || j.nombre;
  const posterOf = v => v.replace("assets/video/", "assets/posters/").replace(/\.mp4$/, ".jpg");
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vid = (src, cls = "") => `<video class="${cls}" src="${src}" poster="${posterOf(src)}" muted loop playsinline preload="none" data-auto aria-hidden="true"></video>`;
  const fmtDur = s => s ? `0:${String(s).padStart(2, "0")}` : "";
  const initials = name => name.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  function crest(name, cls = "") {
    const row = (D.clasificacion || []).find(r => norm(r.equipo) === norm(name));
    if (row && row.escudo) return `<img class="rival-crest rival-crest--img ${cls}" src="${esc(row.escudo)}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`;
    return `<span class="rival-crest ${cls}">${esc(initials(name))}</span>`;
  }
  const clipSrc = c => `assets/video/${c.id}.mp4`;
  const clipPoster = c => `assets/posters/${c.id}.jpg`;
  const videoGoals = id => D.clips.filter(c => c.tipo === "gol" && c.jugadores.includes(id)).length;
  const matchGoals = id => D.partidos.reduce((n, p) => n + p.goleadores.filter(g => g === id).length, 0);
  const goalsOf = j => j.stats.goles ?? matchGoals(j.id);
  const assistsOf = j => j.stats.asist ?? 0;
  const ordinal = n => n + "º";
  const hasScore = p => p.golesFimo !== null && p.golesRival !== null;
  const resultOf = p => !hasScore(p) ? null : p.golesFimo > p.golesRival ? "V" : p.golesFimo < p.golesRival ? "D" : "E";
  const fmtDate = s => {
    if (!s) return "";
    const d = new Date(s);
    if (isNaN(d)) return s;
    return d.toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short" }) +
      (s.includes("T") ? " · " + d.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }) : "");
  };

  function avatar(j, cls = "") {
    if (j && j.cara) return `<img class="ava ${cls}" src="${j.cara}" alt="" loading="lazy">`;
    return `<span class="ava ava--empty ${cls}" aria-hidden="true">${j ? esc(initials(j.nombre)) : "?"}</span>`;
  }

  function sectionHead(kicker, title, link) {
    return `<div class="sec-head">
      <div><span class="kicker">${kicker}</span><h2>${title}</h2></div>
      ${link ? `<a class="more" href="${link[0]}">${link[1]} <span aria-hidden="true">→</span></a>` : ""}
    </div>`;
  }

  /* ---------- componentes ---------- */
  function playerCard(j) {
    const num = j.dorsal ?? "";
    const img = j.video
      ? vid(j.video)
      : j.foto
      ? `<img src="${j.foto}" alt="" loading="lazy">`
      : `<div class="pcard__noimg">${j.cara ? `<img src="${j.cara}" alt="" loading="lazy">` : `<img class="pcard__crest" src="assets/img/club/escudo.jpg" alt="">`}</div>`;
    return `<a class="pcard" href="#/jugador/${j.id}">
      <div class="pcard__img">${img}</div>
      <div class="pcard__info">
        <span class="pcard__num">${num}</span>
        <div>
          <strong>${esc(shortName(j))}</strong>
          <span>${esc(j.posicion || "Jugador")}</span>
        </div>
      </div>
    </a>`;
  }

  function clipCard(c, opts = {}) {
    const m = c.partido ? match(c.partido) : null;
    const who = c.jugadores.map(player).filter(Boolean);
    return `<button class="vcard ${opts.small ? "vcard--sm" : ""}" data-clip="${c.id}" aria-label="Ver: ${esc(c.titulo)}">
      <img src="${clipPoster(c)}" alt="" loading="lazy">
      <span class="vcard__shade"></span>
      <span class="vcard__top">
        <span class="tag tag--${c.tipo}">${TIPOS[c.tipo].label}</span>
        <span class="vcard__dur">${fmtDur(DUR[c.id])}</span>
      </span>
      <span class="vcard__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
      <span class="vcard__bottom">
        <strong>${esc(c.titulo)}</strong>
        <span>${who.length ? who.map(shortName).join(", ") : "Atlético Fimosis"}${m ? ` · vs ${esc(m.rival)}` : ""}</span>
      </span>
    </button>`;
  }

  function scorers(p) {
    if (!p.goleadores.length) return "";
    const count = {};
    p.goleadores.forEach(g => count[g] = (count[g] || 0) + 1);
    return Object.entries(count).map(([id, n]) => {
      const j = player(id);
      return j ? `<span class="scorer">${avatar(j, "ava--xs")}${esc(shortName(j))}${n > 1 ? ` <em>×${n}</em>` : ""}</span>` : "";
    }).join("");
  }

  function matchCard(p) {
    const r = resultOf(p);
    const fimo = `<span class="team"><img src="assets/img/club/escudo.jpg" alt=""><b>Fimosis</b></span>`;
    const riv = `<span class="team">${crest(p.rival)}<b>${esc(p.rival)}</b></span>`;
    const score = hasScore(p)
      ? `<span class="score">${p.local ? p.golesFimo : p.golesRival}<i>–</i>${p.local ? p.golesRival : p.golesFimo}</span>`
      : `<span class="score score--tbd">VS</span>`;
    return `<a class="mcard" href="#/partido/${p.id}">
      <div class="mcard__meta">
        <span>${p.jornada ? `Jornada ${p.jornada}` : esc(C.liga)}</span>
        ${r ? `<span class="res res--${r}">${r}</span>` : `<span class="pending">Pendiente</span>`}
      </div>
      <div class="mcard__teams">${p.local ? fimo + score + riv : riv + score + fimo}</div>
      <div class="mcard__scorers">${scorers(p)}</div>
    </a>`;
  }

  function statTile(label, value, accent) {
    return `<div class="stat ${accent ? "stat--accent" : ""}"><b>${dash(value)}</b><span>${label}</span></div>`;
  }

  /* ---------- Copa Fácil: datos en directo ---------- */
  const CF = D.copaFacil;
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ").trim();
  const parseDt = s => Object.fromEntries(String(s || "").split("#").filter(Boolean).map(kv => kv.split("=")).map(([k, v]) => [k, Number(v)]));
  const CF_TTL = 10 * 60 * 1000; // 10 minutos

  async function fetchCopaFacil() {
    const T = encodeURIComponent(CF.torneo).replace("%40", "@");
    const bust = Math.floor(Date.now() / CF_TTL);
    const get = url => fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
    const rank = r => get(`https://copafacil.b-cdn.net/controlled_data_access/tournaments/${T}/player-rankings?m=${bust}&result=${r}&limit=10&order=true&voting=false&setPlayers=false`);
    const [teams, art, ass, best] = await Promise.all([
      get(`https://firebase-database.b-cdn.net/events/${T}/teams.json?m=${bust}`), rank("ART"), rank("ASS"), rank("best")
    ]);

    const table = Object.entries(teams || {}).map(([id, t]) => {
      const phase = t.dt ? Object.values(t.dt)[0] : null;
      const d = parseDt(phase && phase.dt);
      return { id, equipo: String(t.name || "").trim(), escudo: /^https:\/\//.test(t.url || "") ? t.url : "", pj: d[1] || 0, g: d[2] || 0, e: d[3] || 0, p: d[4] || 0, gf: d[5] || 0, gc: d[6] || 0, pts: d[0] || 0 };
    });
    const me = table.find(t => norm(t.equipo) === norm(CF.equipo));
    const players = {};
    [...art, ...ass, ...best].forEach(p => {
      const v = p.values || {};
      if (!me || v.team !== me.id) return;
      const d = parseDt(v.dt);
      players[norm(v.name)] = { pj: d[2] ?? null, goles: v.ART || 0, asist: v.ASS || 0 };
    });
    return { table, me: me ? me.id : null, players, at: Date.now() };
  }

  function applyCopaFacil(data) {
    D.live = data;
    D.clasificacion = data.table;
    D.jugadores.forEach(j => {
      const p = j.copaFacil && data.players[norm(j.copaFacil)];
      if (p) j.stats = { ...j.stats, ...p };
    });
  }

  async function loadCopaFacil() {
    if (!CF || !CF.activo || !CF.torneo) return;
    const key = "fimo-cf2:" + CF.torneo;
    try {
      const cached = JSON.parse(localStorage.getItem(key) || "null");
      if (cached && Date.now() - cached.at < CF_TTL) { applyCopaFacil(cached); render(true); return; }
      if (cached) { applyCopaFacil(cached); render(true); }
    } catch (e) { /* sin caché */ }
    try {
      const data = await fetchCopaFacil();
      try { localStorage.setItem(key, JSON.stringify(data)); } catch (e) {}
      applyCopaFacil(data);
      render(true);
    } catch (e) {
      console.warn("Copa Fácil no disponible, se usan los datos de data.js", e);
    }
  }

  function standing() {
    if (!D.live || !D.live.me) return null;
    const sorted = sortTable(D.clasificacion);
    const i = sorted.findIndex(r => r.id === D.live.me);
    return i < 0 ? null : { pos: i + 1, row: sorted[i], total: sorted.length };
  }
  function sortTable(t) {
    return t.slice().sort((a, b) => b.pts - a.pts || (b.gf - b.gc) - (a.gf - a.gc) || b.gf - a.gf);
  }
  function liveNote() {
    if (!D.live) return "";
    const t = new Date(D.live.at).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
    return `<p class="live-note"><span class="live-dot"></span>En directo desde <a href="${esc(CF.enlace)}" target="_blank" rel="noopener">Copa Fácil</a> · ${t}</p>`;
  }

  /* ---------- vistas ---------- */
  let rankMode = "goles";
  function rankingList() {
    const val = rankMode === "goles" ? goalsOf : assistsOf;
    const unit = rankMode === "goles" ? ["gol", "goles"] : ["asist.", "asist."];
    const top = D.jugadores
      .map(j => ({ j, g: val(j) }))
      .filter(x => x.g > 0)
      .sort((a, b) => b.g - a.g)
      .slice(0, 6);
    if (!top.length) return `<p class="note">Aún sin datos.</p>`;
    return `<ol class="ranking">${top.map((x, i) => `
      <li><a href="#/jugador/${x.j.id}">
        <span class="ranking__pos">${i + 1}</span>
        ${avatar(x.j, "ava--sm")}
        <span class="ranking__name">${esc(fullName(x.j))}</span>
        <span class="ranking__val">${x.g}<small>${x.g === 1 ? unit[0] : unit[1]}</small></span>
      </a></li>`).join("")}</ol>`;
  }

  const IG_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 8.2a3.2 3.2 0 1 1 0-6.4 3.2 3.2 0 0 1 0 6.4zM17.3 5.5a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 2c-2.7 0-3.1 0-4.1.1-1.1 0-1.8.2-2.4.5-.7.3-1.2.6-1.8 1.2S2.8 5 2.6 5.6c-.3.6-.5 1.3-.5 2.4C2 9 2 9.3 2 12s0 3.1.1 4.1c0 1.1.2 1.8.5 2.4.3.7.6 1.2 1.2 1.8s1.1.9 1.8 1.2c.6.3 1.3.5 2.4.5 1 .1 1.4.1 4.1.1s3.1 0 4.1-.1c1.1 0 1.8-.2 2.4-.5.7-.3 1.2-.6 1.8-1.2s.9-1.1 1.2-1.8c.3-.6.5-1.3.5-2.4.1-1 .1-1.4.1-4.1s0-3.1-.1-4.1c0-1.1-.2-1.8-.5-2.4-.3-.7-.6-1.2-1.2-1.8S19 2.8 18.4 2.6c-.6-.3-1.3-.5-2.4-.5C15.1 2 14.7 2 12 2zm0 1.8c2.7 0 3 0 4 .1 1 0 1.5.2 1.9.3.5.2.8.4 1.1.7.4.4.6.7.7 1.1.1.4.3.9.3 1.9.1 1 .1 1.3.1 4s0 3-.1 4c0 1-.2 1.5-.3 1.9-.2.5-.4.8-.7 1.1-.4.4-.7.6-1.1.7-.4.1-.9.3-1.9.3-1 .1-1.3.1-4 .1s-3 0-4-.1c-1 0-1.5-.2-1.9-.3-.5-.2-.8-.4-1.1-.7-.4-.4-.6-.7-.7-1.1-.1-.4-.3-.9-.3-1.9-.1-1-.1-1.3-.1-4s0-3 .1-4c0-1 .2-1.5.3-1.9.2-.5.4-.8.7-1.1.4-.4.7-.6 1.1-.7.4-.1.9-.3 1.9-.3 1-.1 1.3-.1 4-.1z"/></svg>';
  function igHandle(url) {
    const m = /instagram\.com\/([^/?#]+)/.exec(url || "");
    return m ? `<span class="sponsor__ig">${IG_ICON}@${esc(m[1])}</span>` : "";
  }
  function sponsorsBlock() {
    const sec = C.patrocinadores || [];
    const card = (p, main) => {
      const inner = p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.nombre)}" loading="lazy">` : `<span class="sponsor__name">${esc(p.nombre)}</span>`;
      const tag = p.web ? "a" : "div";
      return `<${tag} class="sponsor${main ? " sponsor--main" : ""}"${p.web ? ` href="${esc(p.web)}" target="_blank" rel="noopener"` : ""}>
        <span class="sponsor__role">${main ? "Patrocinador principal" : "Patrocinador"}</span>${inner}${igHandle(p.web)}</${tag}>`;
    };
    return `
    <section class="wrap sec">
      ${sectionHead("Gracias a", "Patrocinadores")}
      <div class="sponsors">
        ${card({ nombre: C.patrocinador, logo: C.patrocinadorLogo || "", web: C.patrocinadorWeb || "" }, true)}
        ${sec.map(p => card(p, false)).join("")}
      </div>
    </section>`;
  }

  function viewHome() {
    const goals = D.clips.filter(c => c.tipo === "gol");
    const st = standing();
    const played = D.partidos.filter(hasScore);
    const last = played[played.length - 1] || D.partidos[D.partidos.length - 1];
    const nxMatch = D.proximo ? null : D.partidos.find(p => !hasScore(p));
    const nx = D.proximo || (nxMatch && { rival: nxMatch.rival, fecha: nxMatch.fecha, local: nxMatch.local, jornada: nxMatch.jornada, campo: nxMatch.campo, id: nxMatch.id });

    const ticker = (ES_NAVIDAD ? `<span class="t-xmas">🎄 <b>Feliz Navidad, afición</b></span>` : "") + goals.map(c => {
      const j = player(c.jugadores[0]); const m = match(c.partido);
      return `<span>GOL <b>${esc(j ? shortName(j) : "")}</b>${m ? ` vs ${esc(m.rival)}` : ""}</span>`;
    }).join("") + (ES_NAVIDAD ? `<span class="t-xmas">⭐ <b>Próspero 2027</b></span>` : "");
    const snow = ES_NAVIDAD && !reduceMotion ? `<div class="snow" aria-hidden="true">${Array.from({ length: 46 }, (_, i) => {
      const r = n => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1;
      return `<i style="left:${(r(1) * 100).toFixed(1)}%;width:${(3 + r(2) * 5).toFixed(1)}px;height:${(3 + r(2) * 5).toFixed(1)}px;animation-duration:${(9 + r(3) * 12).toFixed(1)}s;animation-delay:-${(r(4) * 20).toFixed(1)}s;opacity:${(.35 + r(5) * .5).toFixed(2)}"></i>`;
    }).join("")}</div>` : "";

    return `
    <section class="hero">
      <div class="hero__bg" style="background-image:url(assets/img/club/escudo-escena.jpg)"></div>
      ${snow}
      <div class="hero__in">
        <div class="hero__copy">
          <span class="kicker">${ES_NAVIDAD ? "🎄 Navidad " + new Date().getFullYear() + " · " : ""}Est. ${C.fundado} · ${esc(C.ciudad)} · ${esc(C.liga)}${C.division ? " · " + esc(C.division) : ""}</span>
          <h1>Atlético<br><span>Fimosis</span></h1>
          ${ES_NAVIDAD && NAV.mensaje ? `<p class="xmas-msg">${esc(NAV.mensaje)}</p>` : C.lema ? `<p>${esc(C.lema)}</p>` : ""}
          <div class="hero__cta">
            <a class="btn" href="#/tv">Ver Fimo TV</a>
            <a class="btn btn--ghost" href="#/plantilla">Conoce la plantilla</a>
            ${C.redes.instagram ? `<a class="btn btn--ghost btn--ig" href="${esc(C.redes.instagram)}" target="_blank" rel="noopener" aria-label="Instagram del Atlético Fimosis">${IG_ICON}<span>Síguenos</span></a>` : ""}
          </div>
        </div>

        <aside class="matchday" aria-label="Matchday">
          <div class="matchday__label"><span class="live-dot"></span>${nx ? "Próximo partido" : "Matchday"}</div>
          ${nx ? `
            <div class="matchday__teams">
              <div><img src="assets/img/club/escudo.jpg" alt=""><b>Fimosis</b></div>
              <span class="matchday__vs">VS</span>
              <div>${crest(nx.rival, "rival-crest--lg")}<b>${esc(nx.rival)}</b></div>
            </div>
            <p class="matchday__when">${nx.jornada ? `Jornada ${nx.jornada} · ` : ""}${nx.local === false ? "Fuera de casa" : "En casa"}${nx.fecha ? " · " + esc(fmtDate(nx.fecha)) : " · Fecha por confirmar"}${nx.campo ? ` · ${esc(nx.campo)}` : ""}</p>
            <div class="countdown" id="countdown" data-date="${esc(nx.fecha)}"></div>
          ` : `
            <p class="matchday__tbd">Próximo rival<br><b>por anunciar</b></p>
          `}
          ${st ? `
            <a class="matchday__table" href="#/partidos">
              <span class="matchday__pos">${ordinal(st.pos)}</span>
              <span><b>${esc(C.division || C.liga)}</b><small>${st.row.pts} pts · ${st.row.g}V ${st.row.e}E ${st.row.p}D · ${st.row.gf}–${st.row.gc} goles</small></span>
            </a>` : ""}
          ${last ? `
            <a class="matchday__last" href="#/partido/${last.id}">
              <span>Último partido</span>
              <b>Fimosis ${hasScore(last) ? `${last.golesFimo} – ${last.golesRival}` : "vs"} ${esc(last.rival)}</b>
              <span class="matchday__goals">${last.jornada ? "Jornada " + last.jornada + " · " : ""}Ver partido →</span>
            </a>` : ""}
        </aside>
      </div>
      <div class="ticker" aria-hidden="true"><div class="ticker__track">${ticker}${ticker}</div></div>
    </section>

    <section class="wrap sec">
      ${sectionHead("Fimo TV", "Lo último del vestuario", ["#/tv", "Todos los vídeos"])}
      <div class="rail">${goals.slice(0, 8).map(c => clipCard(c)).join("")}</div>
    </section>

    <section class="wrap sec split">
      <div>
        ${sectionHead(esc(C.division || "Temporada " + C.temporada), rankMode === "goles" ? "Pichichi" : "Asistentes")}
        <div class="chips chips--sm" role="tablist" aria-label="Ranking">
          <button class="chip ${rankMode === "goles" ? "is-on" : ""}" data-rank="goles" role="tab" aria-selected="${rankMode === "goles"}">Goles</button>
          <button class="chip ${rankMode === "asist" ? "is-on" : ""}" data-rank="asist" role="tab" aria-selected="${rankMode === "asist"}">Asistencias</button>
        </div>
        <div id="ranking">${rankingList()}</div>
        ${liveNote()}
      </div>
      <div>
        ${sectionHead(esc(C.liga), "Resultados", ["#/partidos", "Calendario"])}
        <div class="mlist">${D.partidos.filter(hasScore).reverse().slice(0, 3).map(matchCard).join("")}</div>
      </div>
    </section>

    <section class="wrap sec">
      ${sectionHead("Plantilla " + esc(C.temporada), "Los de verde y negro", ["#/plantilla", "Plantilla completa"])}
      <div class="rail rail--players">${D.jugadores.filter(j => j.foto).map(playerCard).join("")}</div>
    </section>

    <section class="kit">
      <div class="wrap kit__in">
        <div class="kit__img">
          <figure><img src="assets/img/club/equipacion.jpg" alt="Equipación de jugador: rayas verdes y negras" loading="lazy"><figcaption>Jugadores</figcaption></figure>
          <figure><img src="assets/img/club/equipacion-portero.jpg" alt="Equipación de portero: roja" loading="lazy"><figcaption>Portero</figcaption></figure>
        </div>
        <div class="kit__copy">
          <span class="kicker">Equipación ${esc(C.temporada)}</span>
          <h2>Rayas verdes.<br>Corazón negro.</h2>
          <p>La primera equipación de la historia del club. Rayas verdes y negras con trazo diagonal para los de campo, roja para el portero, el escudo de la Alhambra en el pecho y <b>${esc(C.patrocinador)}</b> como patrocinador principal.</p>
          <dl class="facts">
            <div><dt>Marca</dt><dd>${esc(C.marcaEquipacion)}</dd></div>
            <div><dt>Patrocinador</dt><dd>${esc(C.patrocinador)}</dd></div>
            <div><dt>Fundación</dt><dd>${C.fundado}</dd></div>
          </dl>
          ${TI.activo !== false ? `<div class="hero__cta"><a class="btn" href="#/tienda">Personaliza la tuya</a></div>` : ""}
        </div>
      </div>
    </section>
    ${sponsorsBlock()}`;
  }

  function viewSquad() {
    const groups = {};
    D.jugadores.forEach(j => { const k = j.posicion || "Jugadores"; (groups[k] = groups[k] || []).push(j); });
    const order = ["Portero", "Cierre", "Ala", "Pívot", "Jugadores"];
    const keys = Object.keys(groups).sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return `
    <section class="page-head wrap">
      <span class="kicker">Temporada ${esc(C.temporada)}</span>
      <h1>Plantilla</h1>
      <p>${D.jugadores.length} jugadores y un míster que juega al ajedrez.</p>
    </section>
    ${keys.map(k => `
      <section class="wrap sec sec--tight">
        <h2 class="group-title">${k === "Jugadores" ? "Jugadores de campo" : k + (groups[k].length > 1 ? "s" : "")}</h2>
        <div class="grid grid--players">${groups[k].sort((a, b) => (a.dorsal ?? 99) - (b.dorsal ?? 99)).map(playerCard).join("")}</div>
      </section>`).join("")}
    <section class="wrap sec sec--tight">
      <h2 class="group-title">Cuerpo técnico</h2>
      <div class="grid grid--players">${D.cuerpoTecnico.map(t => `
        <div class="pcard pcard--static">
          <div class="pcard__img"><img src="${t.foto}" alt="" loading="lazy"></div>
          <div class="pcard__info"><span class="pcard__num">M</span><div><strong>${esc(t.nombre)}</strong><span>${esc(t.cargo)}</span></div></div>
        </div>`).join("")}
      </div>
    </section>`;
  }

  function viewPlayer(id) {
    const j = D.jugadores.find(x => x.id === id);
    if (!j) return viewNotFound();
    const i = D.jugadores.indexOf(j);
    const prev = D.jugadores[(i - 1 + D.jugadores.length) % D.jugadores.length];
    const next = D.jugadores[(i + 1) % D.jugadores.length];
    const clips = D.clips.filter(c => c.jugadores.includes(j.id));
    const vg = videoGoals(j.id);
    // si tiene póster de celebración, el póster va abajo como contenido y arriba sale su foto
    const big = j.celebracion && j.cara ? j.cara : (j.foto || j.cara);
    const media = j.video
      ? `<div class="profile__video">${vid(j.video)}</div>`
      : big ? `<img src="${big}" alt="${esc(fullName(j))}">` : null;

    return `
    <section class="profile">
      <div class="wrap profile__in">
        <div class="profile__media">
          ${media ? media : `<div class="profile__empty"><img src="assets/img/club/escudo.jpg" alt=""><span>Foto pendiente</span></div>`}
        </div>
        <div class="profile__info">
          <a class="back" href="#/plantilla">← Plantilla</a>
          <span class="profile__num" aria-hidden="true">${j.dorsal ?? ""}</span>
          <span class="kicker">${esc(j.posicion || "Jugador")} ${j.dorsal ? `· Dorsal ${j.dorsal}` : ""}</span>
          <h1>${esc(j.nombre)}${j.apellido ? `<br><span>${esc(j.apellido)}</span>` : ""}</h1>
          ${j.apodo ? `<p class="profile__nick">«${esc(j.apodo)}»</p>` : ""}
          <div class="stats">
            ${statTile("Partidos", j.stats.pj)}
            ${statTile("Goles", D.live ? goalsOf(j) : (goalsOf(j) || null), true)}
            ${statTile("Asistencias", D.live ? assistsOf(j) : j.stats.asist)}
            ${statTile("Jugadas en vídeo", clips.length || null)}
          </div>
          ${D.live && j.copaFacil ? liveNote() : ""}
          ${j.cara && (j.foto || j.video) ? `<div class="profile__face">${avatar(j, "ava--md")}<span>${esc(fullName(j))}<small>${esc(C.nombre)} · ${esc(C.liga)}</small></span></div>` : ""}
          <nav class="profile__nav">
            <a href="#/jugador/${prev.id}">← ${esc(shortName(prev))}</a>
            <a href="#/jugador/${next.id}">${esc(shortName(next))} →</a>
          </nav>
        </div>
      </div>
    </section>
    ${j.celebracion ? `
      <section class="wrap sec">
        ${j.posicion === "Portero" ? sectionHead("Bajo palos", "Así para") : sectionHead("Celebración de gol", "Así lo celebra")}
        <div class="celebra">
          <figure class="celebra__main">
            <img src="${j.celebracion}" alt="Póster de ${esc(fullName(j))}" loading="lazy">
          </figure>
          <div class="celebra__info">
            ${j.posicion === "Portero" ? `
            <span class="celebra__big">${dash(j.stats.pj)}</span>
            <span class="celebra__lbl">partidos esta temporada</span>
            <p>El último hombre del Atlético Fimosis. Guantes puestos y a cerrar la portería. ${clips.some(c => c.tipo === "parada") ? "Sus paradas en vídeo, justo debajo." : ""}</p>` : `
            <span class="celebra__big">${goalsOf(j) || 0}</span>
            <span class="celebra__lbl">${goalsOf(j) === 1 ? "gol" : "goles"} esta temporada</span>
            <p>Cada gol de ${esc(shortName(j))} en la ${esc(C.liga)} se celebra así. ${clips.some(c => c.tipo === "gol") ? "Sus goles en vídeo, justo debajo." : ""}</p>`}
            ${j.extra ? `<figure class="celebra__extra"><img src="${j.extra}" alt="${esc(shortName(j))} en modo GTA" loading="lazy"><figcaption>Modo GTA</figcaption></figure>` : ""}
          </div>
        </div>
      </section>` : ""}
    ${clips.length ? `
      <section class="wrap sec">
        ${sectionHead("Fimo TV", `Las de ${esc(shortName(j))}`)}
        <div class="rail">${clips.map(c => clipCard(c)).join("")}</div>
      </section>` : ""}
    ${j.extra && !j.celebracion ? `
      <section class="wrap sec">
        ${sectionHead("Archivo", "Modo GTA")}
        <div class="extra"><img src="${j.extra}" alt="${esc(shortName(j))} en modo GTA" loading="lazy"></div>
      </section>` : ""}`;
  }

  /* ---------- PORRA (solo socios) ---------- */
  const PZ = D.porra || {};
  const K_PORRA = "fimo-porra";
  const CANDADO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3zm3 4a1.5 1.5 0 0 0-1 2.6V18h2v-1.4a1.5 1.5 0 0 0-1-2.6z"/></svg>`;
  const porraSesion = () => { try { return JSON.parse(localStorage.getItem(K_PORRA) || "null"); } catch (e) { return null; } };
  const porraState = { apuestas: null, ranking: null, cargando: false };
  async function porraApi(datos) {
    const r = await fetch(PZ.endpoint, { method: "POST", body: new URLSearchParams(datos) });
    return r.json();
  }
  const kickoff = p => p.fecha ? new Date(p.fecha) : null;
  const porraAbierta = p => !hasScore(p) && kickoff(p) && kickoff(p) > new Date();
  function puntosDe(ap, p) {
    if (!hasScore(p) || ap == null) return null;
    if (ap.gf === p.golesFimo && ap.gr === p.golesRival) return PZ.puntosExacto ?? 3;
    const s = (a, b) => Math.sign(a - b);
    return s(ap.gf, ap.gr) === s(p.golesFimo, p.golesRival) ? (PZ.puntosSigno ?? 1) : 0;
  }

  function viewPorra() {
    const ses = porraSesion();
    const reglas = `<ul class="porra__rules"><li><b>${PZ.puntosExacto ?? 3} puntos</b> si aciertas el resultado exacto</li><li><b>${PZ.puntosSigno ?? 1} punto</b> si aciertas quién gana o el empate</li><li>Puedes cambiar tu resultado hasta que empiece el partido</li></ul>`;
    const head = `
    <section class="page-head wrap">
      <span class="kicker kicker--lock">${CANDADO}Exclusivo socios</span>
      <h1>Porra</h1>
      <p>Pon tu resultado de cada partido del Fimosis y compite con el resto de socios.</p>
    </section>`;
    if (!ses) return head + `
    <section class="wrap sec sec--tight">
      <div class="lock">
        <div class="lock__icon">${CANDADO}</div>
        <h2>Zona de socios</h2>
        <p>Escribe tu <b>código de 4 cifras</b>. Te llegó por correo al hacerte socio.</p>
        <form class="lock__form lock__form--code" id="porra-login" novalidate>
          <label class="field"><span>Código</span><input name="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="4" pattern="[0-9]{4}" placeholder="••••" required></label>
          <button class="btn" type="submit">Desbloquear</button>
        </form>
        <p class="join__err" id="porra-err" role="alert"></p>
        <p class="lock__alt">¿Aún no eres socio? <button type="button" class="link-btn" data-join-open>Hazte socio gratis</button> y juega desde el próximo partido.</p>
      </div>
      ${reglas}
    </section>`;

    if (!porraState.apuestas && !porraState.cargando) cargarPorra();
    const proximos = D.partidos.filter(porraAbierta).sort((a, b) => kickoff(a) - kickoff(b));
    const mias = porraState.apuestas || {};
    const tarjeta = p => {
      const ap = mias[p.id];
      const izq = p.local ? "Fimosis" : p.rival, der = p.local ? p.rival : "Fimosis";
      const vi = ap ? (p.local ? ap.gf : ap.gr) : "", vd = ap ? (p.local ? ap.gr : ap.gf) : "";
      return `
      <form class="pcard-porra" data-porra="${p.id}" novalidate>
        <span class="pcard-porra__meta">Jornada ${p.jornada} · ${esc(fmtDate(p.fecha))}${p.campo ? " · " + esc(p.campo) : ""}</span>
        <div class="pcard-porra__score">
          <span class="pcard-porra__team">${p.local ? `<img src="assets/img/club/escudo.jpg" alt="">` : crest(p.rival)}${esc(izq)}</span>
          <input name="izq" inputmode="numeric" maxlength="2" value="${vi}" aria-label="Goles ${esc(izq)}">
          <b>–</b>
          <input name="der" inputmode="numeric" maxlength="2" value="${vd}" aria-label="Goles ${esc(der)}">
          <span class="pcard-porra__team">${p.local ? crest(p.rival) : `<img src="assets/img/club/escudo.jpg" alt="">`}${esc(der)}</span>
        </div>
        <button class="btn" type="submit">${ap ? "Cambiar mi resultado" : "Guardar mi resultado"}</button>
        <p class="pcard-porra__msg" role="status">${ap ? `Tu porra: <b>${esc(izq)} ${vi} – ${vd} ${esc(der)}</b> · se cierra al empezar el partido` : "Se cierra a la hora del partido"}</p>
      </form>`;
    };
    const rk = porraState.ranking;
    return head + `
    <section class="wrap sec sec--tight">
      <div class="porra__me"><span>Hola, <b>${esc(ses.nombre)}</b> · Porra desbloqueada</span><small class="porra__saved">✓ Código guardado en este móvil</small></div>
      <h2 class="group-title">Próximo partido</h2>
      ${porraState.cargando && !porraState.apuestas ? `<p class="note">Cargando tu porra…</p>` : proximos.length ? `<div class="porra__list">${proximos.map(tarjeta).join("")}</div>` : `<p class="note">No hay ningún partido abierto ahora mismo. La porra se abre en cuanto el próximo partido tiene fecha y hora.</p>`}
      ${reglas}
    </section>
    <section class="wrap sec">
      ${sectionHead("Temporada " + C.temporada, "Clasificación de la porra")}
      ${!rk ? `<p class="note">Cargando…</p>` : !rk.length ? `<p class="note">La clasificación aparece cuando se juegue el primer partido con porra.</p>` : `
        <div class="table-wrap"><table class="table">
          <thead><tr><th>#</th><th class="l">Socio</th><th>Jugadas</th><th>Exactos</th><th>Pts</th></tr></thead>
          <tbody>${rk.map((r, i) => `<tr class="${r.yo ? "me" : ""}"><td>${i + 1}</td><td class="l">${esc(r.nombre)}</td><td>${r.jugadas}</td><td>${r.exactos}</td><td><b>${r.pts}</b></td></tr>`).join("")}</tbody>
        </table></div>`}
    </section>`;
  }

  async function cargarPorra() {
    const ses = porraSesion();
    if (!ses || !PZ.endpoint) return;
    porraState.cargando = true;
    try {
      const r = await porraApi({ accion: "datos", codigo: ses.codigo });
      // Solo se olvida el código si el club lo da de baja; un fallo de conexión no te saca
      if (!r.ok) { if (r.error === "no-socio") localStorage.removeItem(K_PORRA); porraState.apuestas = porraState.apuestas || {}; }
      else {
        porraState.apuestas = {};
        (r.mias || []).forEach(a => porraState.apuestas[a.partido] = { gf: +a.gf, gr: +a.gr });
        const tabla = {};
        (r.todas || []).forEach(a => {
          const p = match(a.partido); const pts = p && puntosDe({ gf: +a.gf, gr: +a.gr }, p);
          if (pts == null) return;
          const t = tabla[a.socio] = tabla[a.socio] || { nombre: a.nombre, yo: !!a.yo, jugadas: 0, exactos: 0, pts: 0 };
          t.jugadas++; t.pts += pts; if (pts === (PZ.puntosExacto ?? 3)) t.exactos++;
        });
        porraState.ranking = Object.values(tabla).sort((a, b) => b.pts - a.pts || b.exactos - a.exactos || a.nombre.localeCompare(b.nombre));
      }
    } catch (e) { porraState.apuestas = porraState.apuestas || {}; porraState.ranking = porraState.ranking || []; }
    porraState.cargando = false;
    if (location.hash.startsWith("#/porra")) render(true);
  }

  /* ---------- QUINIELA (1 X 2 de la temporada) ---------- */
  const K_QUINI = "fimo-quiniela";
  const quiniPicks = () => { try { return JSON.parse(localStorage.getItem(K_QUINI)) || {}; } catch (e) { return {}; } };
  function quiniela() {
    const picks = quiniPicks();
    const vueltas = {};
    D.partidos.forEach(p => { const v = p.vuelta || (p.jornada <= 9 ? 1 : 2); (vueltas[v] = vueltas[v] || []).push(p); });
    return Object.entries(vueltas).map(([v, list]) => `
      <div class="quini">
        <div class="quini__head"><span>${v === "1" ? "1ª" : "2ª"} vuelta</span><b>1</b><b>X</b><b>2</b></div>
        ${list.sort((a, b) => a.jornada - b.jornada).map(p => {
          const local = p.local ? "Atlético Fimosis" : p.rival, visit = p.local ? p.rival : "Atlético Fimosis";
          const r = resultOf(p);
          const signo = !r ? null : p.golesFimo === p.golesRival ? "X" : (r === "V") === p.local ? "1" : "2";
          const cls = r === "V" ? "win" : r === "E" ? "draw" : r === "D" ? "loss" : "";
          const marcador = hasScore(p) ? (p.local ? `${p.golesFimo}–${p.golesRival}` : `${p.golesRival}–${p.golesFimo}`) : (p.fecha ? esc(fmtDate(p.fecha)) : "Por jugar");
          const mio = picks[p.id];
          const partido = `<span class="quini__match"><span class="${p.local ? "me" : ""}">${esc(local)}</span><small>${marcador}</small><span class="${p.local ? "" : "me"}">${esc(visit)}</span></span>`;
          if (!r) {
            // Por jugar: cada socio/aficionado marca su 1 X 2 (se guarda en su móvil)
            return `
          <div class="quini__row is-next">
            <span class="quini__j">${p.jornada}</span>
            <a class="quini__go" href="#/partido/${p.id}">${partido}</a>
            ${["1", "X", "2"].map(s => `<button type="button" class="quini__cell quini__pick${mio === s ? " is-mine" : ""}" data-quini="${p.id}" data-signo="${s}" aria-pressed="${mio === s}" aria-label="Jornada ${p.jornada}: ${s === "X" ? "empate" : s === "1" ? "gana " + esc(local) : "gana " + esc(visit)}">${s}</button>`).join("")}
          </div>`;
          }
          return `
          <a class="quini__row" href="#/partido/${p.id}">
            <span class="quini__j">${p.jornada}</span>
            ${partido}
            ${["1", "X", "2"].map(s => `<span class="quini__cell${signo === s ? " is-" + cls : ""}${mio === s ? " is-mine" : ""}">${signo === s ? s : ""}</span>`).join("")}
          </a>`;
        }).join("")}
      </div>`).join("");
  }

  function viewMatches() {
    const t = D.clasificacion;
    const goals = D.partidos.reduce((n, p) => n + p.goleadores.length, 0);
    return `
    <section class="page-head wrap">
      <span class="kicker">${esc(C.liga)} · ${esc(C.temporada)}</span>
      <h1>Partidos</h1>
      <p>${D.partidos.filter(hasScore).length} jugados de ${D.partidos.length} · ${D.partidos.reduce((n, p) => n + (p.golesFimo || 0), 0)} goles a favor, ${D.partidos.reduce((n, p) => n + (p.golesRival || 0), 0)} en contra.</p>
    </section>
    <section class="wrap sec sec--tight split split--wide">
      <div>
        <h2 class="group-title">Calendario y resultados</h2>
        <div class="mlist">${D.partidos.map(matchCard).join("")}</div>
      </div>
      <div>
        <h2 class="group-title">Clasificación${C.division ? ` <small>${esc(C.division)}</small>` : ""}</h2>
        ${t.length ? `
          <div class="table-wrap"><table class="table">
            <thead><tr><th>#</th><th class="l">Equipo</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>DG</th><th>Pts</th></tr></thead>
            <tbody>${sortTable(t).map((r, i) => `
              <tr class="${(D.live ? r.id === D.live.me : /fimosis/i.test(r.equipo)) ? "me" : ""}">
                <td>${i + 1}</td><td class="l"><span class="tteam">${/fimosis/i.test(r.equipo) ? `<img class="rival-crest rival-crest--img" src="assets/img/club/escudo.jpg" alt="">` : crest(r.equipo)}${esc(r.equipo)}</span></td><td>${r.pj}</td><td>${r.g}</td><td>${r.e}</td><td>${r.p}</td><td>${r.gf - r.gc}</td><td><b>${r.pts}</b></td>
              </tr>`).join("")}
            </tbody>
          </table></div>${liveNote()}` : `
          <div class="empty">
            <img src="assets/img/club/escudo.jpg" alt="">
            <p><b>Clasificación en camino.</b><br>En cuanto la ${esc(C.liga)} publique la tabla, aparece aquí.</p>
          </div>`}
      </div>
    </section>
    <section class="wrap sec">
      ${sectionHead("Temporada " + C.temporada, "La quiniela del Fimosis")}
      <p class="quini__legend"><span class="is-win">Victoria</span><span class="is-draw">Empate</span><span class="is-loss">Derrota</span><span class="is-mine">Tu pronóstico</span></p>
      <p class="quini__help">Los partidos jugados ya tienen su resultado. En los que faltan, marca <b>1</b> (gana el de casa), <b>X</b> (empate) o <b>2</b> (gana el de fuera). Se guarda en tu móvil.</p>
      ${quiniela()}
    </section>`;
  }

  function viewMatch(id) {
    const p = match(id);
    if (!p) return viewNotFound();
    const clips = D.clips.filter(c => c.partido === p.id);
    const lineup = p.alineacion.map(player).filter(Boolean);
    const count = {};
    p.goleadores.forEach(g => count[g] = (count[g] || 0) + 1);
    const fimo = `<div class="board__team"><img src="assets/img/club/escudo.jpg" alt=""><b>Atlético Fimosis</b></div>`;
    const riv = `<div class="board__team">${crest(p.rival, "rival-crest--xl")}<b>${esc(p.rival)}</b></div>`;
    const score = hasScore(p)
      ? `<div class="board__score">${p.local ? p.golesFimo : p.golesRival}<i>–</i>${p.local ? p.golesRival : p.golesFimo}</div>`
      : `<div class="board__score board__score--tbd">VS<small>Pendiente de jugar</small></div>`;

    // posiciones en pista de fútbol sala (5)
    const spots = [[50, 88], [25, 64], [75, 64], [32, 34], [68, 34], [50, 16], [15, 45], [85, 45]];

    return `
    <section class="board">
      <div class="wrap">
        <a class="back" href="#/partidos">← Partidos</a>
        <span class="kicker">${p.jornada ? `Jornada ${p.jornada} · ` : ""}${esc(C.liga)}${p.fecha ? ` · ${esc(fmtDate(p.fecha))}` : ""}</span>
        <div class="board__row">${p.local ? fimo + score + riv : riv + score + fimo}</div>
        <div class="board__scorers">
          ${Object.entries(count).map(([pid, n]) => { const j = player(pid); return j ? `<a href="#/jugador/${pid}">⚽ ${esc(shortName(j))}${n > 1 ? ` ×${n}` : ""}</a>` : ""; }).join("")}
        </div>
      </div>
    </section>
    <section class="wrap sec split">
      <div>
        <h2 class="group-title">${lineup.length ? "Alineación" : "Goleadores"}</h2>
        <div class="pitch">
          <div class="pitch__lines"><span class="pitch__mid"></span><span class="pitch__circle"></span><span class="pitch__area pitch__area--top"></span><span class="pitch__area pitch__area--bot"></span></div>
          ${(lineup.length ? lineup : Object.keys(count).map(player).filter(Boolean)).map((j, i) => `
            <a class="pitch__p" href="#/jugador/${j.id}" style="left:${spots[i % spots.length][0]}%;top:${spots[i % spots.length][1]}%">
              ${avatar(j, "ava--sm")}<span>${esc(shortName(j))}</span>
            </a>`).join("")}
        </div>
        ${lineup.length ? "" : `<p class="note">${p.goleadores.length ? "En la pista salen los goleadores del partido según Copa Fácil." : "Sin goleadores del Fimosis en este partido."}</p>`}
      </div>
      <div>
        <h2 class="group-title">Crónica</h2>
        <p class="lead">${p.cronica ? esc(p.cronica) : !hasScore(p) ? `Jornada ${p.jornada || ""} contra ${esc(p.rival)}, ${p.local ? "en casa" : "fuera de casa"}. Pendiente de jugar.` : `${resultOf(p) === "V" ? "Victoria" : resultOf(p) === "E" ? "Empate" : "Derrota"} ${p.local ? "en casa" : "fuera de casa"} contra ${esc(p.rival)}: ${p.golesFimo}–${p.golesRival}.`}</p>
        ${p.nota ? `<p class="note">${esc(p.nota)}</p>` : ""}
      </div>
    </section>
    ${clips.length ? `
      <section class="wrap sec">
        ${sectionHead("Fimo TV", "Las jugadas del partido")}
        <div class="rail">${clips.map(c => clipCard(c)).join("")}</div>
      </section>` : ""}`;
  }

  let tvFilter = "todos";
  function viewTV() {
    const types = Object.keys(TIPOS).filter(t => D.clips.some(c => c.tipo === t));
    const list = tvFilter === "todos" ? D.clips : D.clips.filter(c => c.tipo === tvFilter);
    return `
    <section class="page-head wrap">
      <span class="kicker">Fimo TV</span>
      <h1>Fimo <span class="accent">TV</span></h1>
      <p>${D.clips.length} vídeos de goles, paradas, palos y alguna salida de balón que mejor olvidar.</p>
      <div class="chips" role="tablist">
        <button class="chip ${tvFilter === "todos" ? "is-on" : ""}" data-filter="todos">Todo <small>${D.clips.length}</small></button>
        ${types.map(t => `<button class="chip ${tvFilter === t ? "is-on" : ""}" data-filter="${t}">${TIPOS[t].plural} <small>${D.clips.filter(c => c.tipo === t).length}</small></button>`).join("")}
      </div>
    </section>
    <section class="wrap sec sec--tight">
      <div class="grid grid--tv">${list.map(c => clipCard(c)).join("")}</div>
    </section>`;
  }

  function viewClub() {
    const r = C.redes;
    return `
    <section class="club-hero">
      <div class="wrap club-hero__in">
        <div>
          <span class="kicker">Est. ${C.fundado}</span>
          <h1>El club</h1>
          <p class="lead">Nacido en ${esc(C.ciudad)} en ${C.fundado}, a la sombra de la Alhambra. El escudo lo dice todo: la Alhambra y Sierra Nevada arriba, rayas verdes y negras, y en el centro un balón de cuero rodeado de whisky, ginebra y fichas de póker. Abajo, un rey de ajedrez, que aquí se piensa cada jugada.</p>
          <dl class="facts facts--grid">
            <div><dt>Fundación</dt><dd>${C.fundado}</dd></div>
            <div><dt>Ciudad</dt><dd>${esc(C.ciudad)}</dd></div>
            <div><dt>Competición</dt><dd>${esc(C.liga)}</dd></div>
            <div><dt>Campo</dt><dd>${esc(dash(C.campo))}</dd></div>
            <div><dt>Patrocinador</dt><dd>${esc(C.patrocinador)}</dd></div>
            <div><dt>Colores</dt><dd>Verde y negro</dd></div>
          </dl>
        </div>
        <div class="club-hero__crest"><img src="assets/img/club/escudo-escena.jpg" alt="Escudo del Atlético Fimosis"></div>
      </div>
    </section>
    <section class="wrap sec split">
      <div class="mister">
        <img src="${D.cuerpoTecnico[0].foto}" alt="El míster jugando al ajedrez" loading="lazy">
      </div>
      <div class="mister__copy">
        <span class="kicker">Cuerpo técnico</span>
        <h2>Checkmate.</h2>
        <p class="lead">El míster no entrena, juega al ajedrez. Cada partido lo tiene pensado tres jugadas antes que el rival.</p>
      </div>
    </section>
    <section class="wrap sec split split--rev">
      <div class="mister__copy">
        <span class="kicker">Afición</span>
        <h2>Todos la quieren.</h2>
        <p class="lead">Una camiseta, ${D.jugadores.length} manos encima.</p>
        ${(r.instagram || r.tiktok || r.youtube) ? `<div class="hero__cta">${r.instagram ? `<a class="btn" href="${esc(r.instagram)}" target="_blank" rel="noopener">Instagram</a>` : ""}${r.tiktok ? `<a class="btn btn--ghost" href="${esc(r.tiktok)}" target="_blank" rel="noopener">TikTok</a>` : ""}${r.youtube ? `<a class="btn btn--ghost" href="${esc(r.youtube)}" target="_blank" rel="noopener">YouTube</a>` : ""}</div>` : ""}
      </div>
      <div class="mister"><img src="assets/img/club/todos-la-quieren.jpg" alt="Toda la plantilla agarrando la camiseta del club" loading="lazy"></div>
    </section>
    ${sponsorsBlock()}`;
  }

  /* ---------- TIENDA ---------- */
  const TI = D.tienda || {};
  const shop = { prod: (TI.productos || [])[0]?.id, name: "", num: "", talla: "", side: "back" };
  const shopProd = () => (TI.productos || []).find(p => p.id === shop.prod) || (TI.productos || [])[0];
  const euro = n => n == null ? null : n.toLocaleString("es-ES", { style: "currency", currency: "EUR" });

  function shirtPhotoBack(pr, name, num) {
    const nm = String(name || "").toUpperCase();
    const hasN = !!nm, hasD = num !== "";
    const variant = hasN && hasD ? "" : hasN ? "-sin-nombre" : hasD ? "-sin-numero" : "-original";
    const t = pr.texto || { nombre: [440, 200], numero: [440, 445] };
    const label = `Espalda de la camiseta${hasN ? " con el nombre " + esc(nm) : ""}${hasD ? " y el número " + esc(num) : ""}`;
    return `<svg class="shirt shirt--photo shirt--${pr.estilo}${t.contorno ? " shirt--outline" : ""}" viewBox="0 0 880 1040" role="img" aria-label="${label}">
      <image href="${pr.espalda}${variant}.jpg" width="880" height="1040"/>
      ${hasN ? `<text class="shirt__name" x="${t.nombre[0]}" y="${t.nombre[1]}" text-anchor="middle" transform="matrix(.8 0 0 1 ${t.nombre[0] * .2} 0)">${esc(nm)}</text>` : ""}
      ${hasD ? `<text class="shirt__num" x="${t.numero[0]}" y="${t.numero[1]}" text-anchor="middle" transform="matrix(.9 0 0 1 ${t.numero[0] * .1} 0)">${esc(num)}</text>` : ""}
    </svg>`;
  }
  // Ajusta nombre y número para que nunca ocupen más que el texto de ejemplo de la foto
  // (en la foto, "JUGADOR"/"PORTERO" miden ~234 px y el "10" ~210 px de ancho).
  function fitShirtName() {
    const svg = main.querySelector(".shirt--photo");
    if (!svg) return;
    const fit = (el, sx, maxVisual) => {
      if (!el) return;
      el.removeAttribute("textLength"); el.removeAttribute("lengthAdjust");
      const max = maxVisual / sx;
      if (el.getComputedTextLength() > max) { el.setAttribute("textLength", max.toFixed(1)); el.setAttribute("lengthAdjust", "spacingAndGlyphs"); }
    };
    fit(svg.querySelector(".shirt__name"), .8, 270);
    fit(svg.querySelector(".shirt__num"), .9, 212);
  }


  function shirtBack(estilo, name, num) {
    const pr = shopProd();
    if (pr && pr.espalda && pr.estilo === estilo) return shirtPhotoBack(pr, name, num);
    const verde = estilo !== "roja";
    const nm = String(name || "").toUpperCase();
    const fill = verde ? "url(#stripes)" : "url(#redShade)";
    const trim = verde ? "#1f9e52" : "#0c0c0c";
    const nameSize = nm.length > 9 ? Math.max(20, 34 - (nm.length - 9) * 3) : 34;
    return `<svg class="shirt" viewBox="0 0 400 440" role="img" aria-label="Espalda de la camiseta${nm ? " con el nombre " + esc(nm) : ""}${num !== "" ? " y el número " + esc(num) : ""}">
      <defs>
        <pattern id="stripes" width="64" height="64" patternUnits="userSpaceOnUse" patternTransform="rotate(6)">
          <rect width="64" height="64" fill="#0b0d0c"/>
          <rect width="32" height="64" fill="#1b7f40"/>
          <path d="M0 64 L64 0 M-16 16 L16 -16 M48 80 L80 48" stroke="#000" stroke-opacity=".22" stroke-width="5"/>
        </pattern>
        <linearGradient id="redShade" x1="0" x2="1">
          <stop offset="0" stop-color="#8f0f14"/><stop offset=".5" stop-color="#cc1a20"/><stop offset="1" stop-color="#8f0f14"/>
        </linearGradient>
        <linearGradient id="fold" x1="0" x2="1">
          <stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".22" stop-color="#000" stop-opacity="0"/>
          <stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/>
        </linearGradient>
        <clipPath id="body"><path id="shirtPath" d="M128 22 Q200 40 272 22 L352 52 L398 150 L342 176 L320 136 L324 418 Q200 434 76 418 L80 136 L58 176 L2 150 L48 52 Z"/></clipPath>
      </defs>
      <g clip-path="url(#body)">
        <rect width="400" height="440" fill="${fill}"/>
        <rect width="400" height="440" fill="url(#fold)"/>
      </g>
      <path d="M128 22 Q200 40 272 22" fill="none" stroke="${trim}" stroke-width="9"/>
      <path d="M2 150 L58 176 M398 150 L342 176" stroke="${trim}" stroke-width="10"/>
      <use href="#shirtPath" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/>
      <text class="shirt__name" x="200" y="112" text-anchor="middle" font-size="${nameSize}">${esc(nm)}</text>
      <text class="shirt__num" x="200" y="300" text-anchor="middle">${esc(num)}</text>
    </svg>`;
  }

  function shopPrice() {
    if (TI.precio == null) return `<span class="price price--tbd">Precio por confirmar</span>`;
    const extra = (shop.name || shop.num !== "") && TI.precioPersonalizacion ? TI.precioPersonalizacion : 0;
    return `<span class="price">${euro(TI.precio + extra)}</span>${extra ? `<small>incluye ${euro(extra)} de personalización</small>` : ""}`;
  }

  function orderText() {
    const p = shopProd();
    return `¡Hola! Quiero pedir una camiseta del Atlético Fimosis:\n· ${p.nombre}\n· Talla: ${shop.talla}\n· Nombre: ${shop.name || "(sin nombre)"}\n· Número: ${shop.num !== "" ? shop.num : "(sin número)"}`;
  }

  function viewShop() {
    if (TI.activo === false) return viewNotFound();
    const p = shopProd();
    const canOrder = !!(TI.whatsapp || TI.email);
    const Z = TI.zentral;
    const tiendaOficial = Z ? `
    <section class="wrap sec sec--tight" id="tienda-oficial">
      ${ES_NAVIDAD ? `<div class="xmas-shop"><span>🎁</span><p><b>Regala la equipación del Fimosis esta Navidad.</b> Pidiéndola ahora llega a principios de enero.</p></div>` : ""}
      <div class="zentral">
        <div class="zentral__bar">
          <span class="zentral__title"><span class="live-dot"></span>Tienda oficial · Zentral Sports</span>
          <a class="btn btn--sm" href="${esc(Z)}" target="_blank" rel="noopener">Abrir en pantalla completa ↗</a>
        </div>
        <iframe class="zentral__frame" src="${esc(Z)}" title="Tienda oficial del Atlético Fimosis en Zentral Sports" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="payment"></iframe>
        <p class="zentral__note">¿No carga o no te deja pagar desde aquí? Algunos móviles lo bloquean dentro de otra web: <a href="${esc(Z)}" target="_blank" rel="noopener">abre la tienda en una pestaña nueva</a>.</p>
      </div>
    </section>` : "";
    // Con la tienda oficial de Zentral solo se muestra esa (sin el probador propio)
    if (Z) return `
    <section class="page-head wrap">
      <span class="kicker">Tienda oficial</span>
      <h1>Tienda</h1>
      <p>Equipación oficial con escudo, sponsors, nombre y dorsal incluidos. Elige, personaliza y pide aquí mismo.</p>
    </section>
    ${tiendaOficial}`;
    return `
    <section class="page-head wrap">
      <span class="kicker">Tienda oficial</span>
      <h1>Tienda</h1>
      <p>${Z ? "Equipación oficial con escudo, sponsors, nombre y dorsal incluidos. Elige, personaliza y pide aquí mismo." : "Tu camiseta del Fimosis con tu nombre y tu número. Escríbelos y mira cómo queda."}</p>
    </section>
    ${tiendaOficial}
    ${Z ? `<section class="wrap sec"><div class="sec-head"><div><span class="kicker">Antes de pedir</span><h2>Prueba tu nombre y dorsal</h2></div></div></section>` : ""}
    <section class="wrap sec sec--tight shop">
      <div class="shop__stage">
        <div class="shop__tabs" role="tablist" aria-label="Vista de la camiseta">
          <button class="chip ${shop.side === "back" ? "is-on" : ""}" data-side="back" role="tab" aria-selected="${shop.side === "back"}">Espalda</button>
          <button class="chip ${shop.side === "front" ? "is-on" : ""}" data-side="front" role="tab" aria-selected="${shop.side === "front"}">Delante</button>
        </div>
        <div class="shop__view" id="shop-view">
          ${shop.side === "back" ? shirtBack(p.estilo, shop.name, shop.num) : `<img src="${p.foto}" alt="${esc(p.nombre)}, parte delantera">`}
        </div>
      </div>

      <form class="shop__panel" id="shop-form" novalidate>
        <fieldset class="shop__products">
          <legend class="shop__label">Camiseta</legend>
          ${(TI.productos || []).map(x => `
            <label class="prod ${x.id === shop.prod ? "is-on" : ""}">
              <input type="radio" name="prod" value="${x.id}" ${x.id === shop.prod ? "checked" : ""}>
              <img src="${x.foto}" alt="">
              <span><b>${esc(x.nombre)}</b><small>${esc(x.detalle)}</small></span>
            </label>`).join("")}
        </fieldset>

        <div class="shop__custom">
          <label class="field">
            <span>Nombre en la espalda</span>
            <input name="name" value="${esc(shop.name)}" maxlength="${TI.maxLetras || 12}" autocomplete="off" placeholder="Ej: LUCHO">
          </label>
          <label class="field field--num">
            <span>Número</span>
            <input name="num" value="${esc(shop.num)}" inputmode="numeric" maxlength="2" autocomplete="off" placeholder="10">
          </label>
        </div>
        <p class="shop__hint">Hasta ${TI.maxLetras || 12} letras y números del 0 al 99. Déjalo vacío si la quieres sin personalizar.</p>

        ${Z ? `<a class="btn shop__goto" href="#tienda-oficial" data-goto-tienda>¿Te gusta? Pídela en la tienda oficial ↑</a>` : `<fieldset>
          <legend class="shop__label">Talla</legend>
          ${Object.entries(TI.tallas || {}).map(([g, list]) => `
            <div class="sizes"><span class="sizes__group">${esc(g)}</span>
              ${list.map(t => `<button type="button" class="size ${shop.talla === t ? "is-on" : ""}" data-talla="${esc(t)}" aria-pressed="${shop.talla === t}">${esc(t)}</button>`).join("")}
            </div>`).join("")}
        </fieldset>

        <div class="shop__buy">
          <div class="shop__price" id="shop-price">${shopPrice()}</div>
          <button class="btn shop__order" type="submit" ${canOrder ? "" : "disabled"}>${canOrder ? (TI.whatsapp ? "Pedir por WhatsApp" : "Pedir por email") : "Pedidos muy pronto"}</button>
        </div>
        <p class="join__err" id="shop-err" role="alert"></p>
        ${canOrder ? "" : `<p class="note">Estamos cerrando precios y forma de pedido. De momento puedes diseñar la tuya y hacer captura.</p>`}`}
      </form>
    </section>`;
  }

  function shopUpdatePreview() {
    const v = $("#shop-view");
    if (v && shop.side === "back") { v.innerHTML = shirtBack(shopProd().estilo, shop.name, shop.num); fitShirtName(); }
    const pr = $("#shop-price");
    if (pr) pr.innerHTML = shopPrice();
  }

  main.addEventListener("input", e => {
    const f = e.target.closest("#shop-form");
    if (!f) return;
    if (e.target.name === "name") {
      const clean = e.target.value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]/g, "").slice(0, TI.maxLetras || 12);
      if (clean !== e.target.value) e.target.value = clean;
      shop.name = clean.trim();
      if (shop.side !== "back") { shop.side = "back"; renderShopKeepFocus(e.target.name); return; }
    }
    if (e.target.name === "num") {
      let n = e.target.value.replace(/\D/g, "").slice(0, 2);
      if (n.length === 2 && n[0] === "0") n = n[1];
      e.target.value = n; shop.num = n;
      if (shop.side !== "back") { shop.side = "back"; renderShopKeepFocus(e.target.name); return; }
    }
    shopUpdatePreview();
  });
  main.addEventListener("change", e => {
    if (e.target.name === "prod" && e.target.closest("#shop-form")) { shop.prod = e.target.value; render(true); }
  });
  function renderShopKeepFocus(field) {
    render(true);
    const el = main.querySelector(`#shop-form [name=${field}]`);
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
  main.addEventListener("submit", e => {
    if (e.target.id !== "shop-form") return;
    e.preventDefault();
    if (TI.zentral) return;
    const err = $("#shop-err");
    if (!shop.talla) { err.textContent = "Elige una talla."; return; }
    err.textContent = "";
    const txt = orderText();
    if (TI.whatsapp) window.open(`https://wa.me/${TI.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
    else if (TI.email) location.href = `mailto:${TI.email}?subject=${encodeURIComponent("Pedido camiseta Atlético Fimosis")}&body=${encodeURIComponent(txt)}`;
  });

  /* ---------- VITRINA ---------- */
  const TROFEO = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 6h28v8h10v6c0 9-6 15-14 16-2 5-6 8-8 9v7h9v8H21v-8h9v-7c-2-1-6-4-8-9-8-1-14-7-14-16v-6h10V6zm-6 14c0 5 3 9 7 10-1-3-1-6-1-10h-6zm40 0h-6c0 4 0 7-1 10 4-1 7-5 7-10z"/></svg>`;
  const MEDALLA = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M20 4h10l6 14-8 4zM44 4H34l-6 14 8 4z"/><circle cx="32" cy="40" r="18"/><path d="M32 29l3.4 7 7.6 1-5.5 5.3 1.3 7.6L32 46.3l-6.8 3.6 1.3-7.6L21 37l7.6-1z" fill="#0b0d0c"/></svg>`;

  function vitrinaRecords() {
    const played = D.partidos.filter(hasScore).sort((a, b) => (a.jornada || 0) - (b.jornada || 0));
    if (!played.length) return [];
    const big = played.slice().sort((a, b) => (b.golesFimo - b.golesRival) - (a.golesFimo - a.golesRival))[0];
    let hat = null;
    played.forEach(p => {
      const c = {};
      p.goleadores.forEach(g => c[g] = (c[g] || 0) + 1);
      Object.entries(c).forEach(([id, n]) => { if (!hat || n > hat.n) hat = { id, n, p }; });
    });
    let racha = 0;
    for (let i = played.length - 1; i >= 0 && resultOf(played[i]) !== "D"; i--) racha++;
    const porteria = played.filter(p => p.golesRival === 0).length;
    const gf = played.reduce((n, p) => n + p.golesFimo, 0);
    const out = [
      { valor: `${big.golesFimo}–${big.golesRival}`, titulo: "Mayor goleada", detalle: `${big.local ? "Fimosis – " + big.rival : big.rival + " – Fimosis"} · Jornada ${big.jornada}`, link: `#/partido/${big.id}` },
      hat && player(hat.id) ? { valor: hat.n, titulo: "Más goles en un partido", detalle: `${fullName(player(hat.id))} vs ${hat.p.rival}`, link: `#/jugador/${hat.id}` } : null,
      { valor: racha, titulo: "Partidos seguidos sin perder", detalle: racha === played.length ? "Invictos en toda la temporada" : "Racha actual" },
      { valor: gf, titulo: "Goles a favor", detalle: `En ${played.length} partidos · ${(gf / played.length).toFixed(1).replace(".", ",")} por partido` },
      { valor: porteria, titulo: "Porterías a cero", detalle: "Partidos sin encajar" }
    ];
    return out.filter(Boolean);
  }

  function viewVitrina() {
    const V = D.vitrina || {};
    const col = V.colectivo || [];
    const ind = V.individual || [];
    const lider = (fn, unidad) => {
      const t = D.jugadores.map(j => ({ j, n: fn(j) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n)[0];
      return t ? { j: t.j, n: t.n, unidad } : null;
    };
    const pichichi = lider(goalsOf, "goles"), asist = lider(assistsOf, "asistencias");
    const enCurso = [pichichi && { titulo: "Pichichi del equipo", ...pichichi }, asist && { titulo: "Máximo asistente", ...asist }].filter(Boolean);

    return `
    <section class="page-head wrap">
      <span class="kicker">Palmarés</span>
      <h1>Vitrina</h1>
      <p>Títulos, premios y récords del Atlético Fimosis desde ${C.fundado}.</p>
    </section>

    <section class="wrap sec sec--tight">
      ${sectionHead("Colectivo", "Títulos del club")}
      <div class="trophies">
        ${col.length ? col.map(t => `
          <article class="trophy trophy--${t.estado === "ganado" ? "won" : "live"}">
            <div class="trophy__icon">${TROFEO}</div>
            <span class="trophy__state">${t.estado === "ganado" ? "Campeones" : "En juego"}</span>
            <h3>${esc(t.titulo)}</h3>
            <p class="trophy__meta">${esc([t.competicion, t.temporada].filter(Boolean).join(" · "))}</p>
            ${t.detalle ? `<p class="trophy__text">${esc(t.detalle)}</p>` : ""}
          </article>`).join("") : `<p class="note">El primer título está por llegar.</p>`}
      </div>
    </section>

    <section class="wrap sec">
      ${sectionHead("Individual", "Premios de jugadores")}
      ${ind.length ? `<div class="awards">${ind.map(a => { const j = player(a.jugador); return `
        <a class="award" href="${j ? "#/jugador/" + j.id : "#/vitrina"}">
          <div class="award__icon">${MEDALLA}</div>
          ${j ? avatar(j, "ava--md") : ""}
          <span><small>${esc(a.temporada || "")}</small><b>${esc(a.titulo)}</b>${j ? esc(fullName(j)) : ""}${a.detalle ? ` · ${esc(a.detalle)}` : ""}</span>
        </a>`; }).join("")}</div>` : ""}
      ${enCurso.length ? `
        <h3 class="group-title vitrina__sub">Temporada ${esc(C.temporada)} · en curso</h3>
        <div class="awards">${enCurso.map(a => `
          <a class="award award--live" href="#/jugador/${a.j.id}">
            <div class="award__icon">${MEDALLA}</div>
            ${avatar(a.j, "ava--md")}
            <span><small>${esc(a.titulo)}</small><b>${esc(fullName(a.j))}</b>${a.n} ${a.unidad}</span>
          </a>`).join("")}
        </div>
        ${D.live ? liveNote() : ""}` : ""}
    </section>

    <section class="wrap sec">
      ${sectionHead("Historia", "Récords del club")}
      <div class="records">
        ${vitrinaRecords().map(r => `
          <${r.link ? `a href="${r.link}"` : "div"} class="record">
            <b>${esc(r.valor)}</b>
            <span>${esc(r.titulo)}</span>
            <small>${esc(r.detalle)}</small>
          </${r.link ? "a" : "div"}>`).join("")}
      </div>
    </section>`;
  }

  function viewNotFound() {
    return `<section class="page-head wrap"><span class="kicker">Fuera de juego</span><h1>404</h1><p>Esta página no existe. <a href="#/">Volver al inicio</a>.</p></section>`;
  }

  /* ---------- router ---------- */
  let cdTimer;
  function route() { render(false); }
  function render(keepScroll) {
    const y = window.scrollY;
    const parts = (location.hash.replace(/^#\/?/, "") || "").split("/");
    const [r, id] = parts;
    const views = {
      "": [viewHome, "inicio"],
      plantilla: [viewSquad, "plantilla"],
      jugador: [() => viewPlayer(id), "plantilla"],
      partidos: [viewMatches, "partidos"],
      partido: [() => viewMatch(id), "partidos"],
      tv: [viewTV, "tv"],
      club: [viewClub, "club"],
      tienda: [viewShop, "tienda"],
      vitrina: [viewVitrina, "vitrina"],
      porra: [viewPorra, "porra"]
    };
    const [fn, nav] = views[r] || [viewNotFound, ""];
    main.innerHTML = fn();
    document.querySelectorAll("[data-nav]").forEach(a => a.classList.toggle("is-on", a.dataset.nav === nav));
    const titles = { inicio: "", plantilla: "Plantilla · ", partidos: "Partidos · ", tv: "Fimo TV · ", club: "El club · ", tienda: "Tienda · ", vitrina: "Vitrina · ", porra: "Porra · " };
    document.title = (titles[nav] ?? "") + "Atlético Fimosis";
    window.scrollTo(0, keepScroll ? y : 0);
    startCountdown();
    autoVideos();
    if (typeof fitShirtName === "function") { fitShirtName(); if (document.fonts) document.fonts.ready.then(fitShirtName); }
    if (keepScroll) main.querySelectorAll(".sec, .kit").forEach(el => el.classList.add("in")); else reveal();
  }

  function startCountdown() {
    clearInterval(cdTimer);
    const el = $("#countdown");
    if (!el) return;
    const t = new Date(el.dataset.date).getTime();
    const tick = () => {
      const d = Math.max(0, t - Date.now());
      if (d === 0) { el.innerHTML = `<p class="countdown__live"><span class="live-dot"></span>¡Partido en juego!</p>`; clearInterval(cdTimer); return; }
      const u = [Math.floor(d / 864e5), Math.floor(d / 36e5) % 24, Math.floor(d / 6e4) % 60, Math.floor(d / 1e3) % 60];
      el.innerHTML = ["Días", "Horas", "Min", "Seg"].map((l, i) => `<div><b>${String(u[i]).padStart(2, "0")}</b><span>${l}</span></div>`).join("");
    };
    if (isNaN(t)) return;
    tick(); cdTimer = setInterval(tick, 1000);
  }

  let vio;
  function autoVideos() {
    if (vio) vio.disconnect();
    const vids = main.querySelectorAll("video[data-auto]");
    if (reduceMotion || !vids.length) return;
    vio = new IntersectionObserver(es => es.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = "auto"; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.35 });
    vids.forEach(v => vio.observe(v));
  }

  function reveal() {
    const els = main.querySelectorAll(".sec, .kit");
    if (!("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
    els.forEach(el => { el.classList.add("rv"); io.observe(el); });
  }

  /* ---------- modal de vídeo ---------- */
  const modal = $("#modal"), video = $("#modal-video");
  let queue = [], qi = 0, lastFocus = null;

  function openClip(id, list) {
    queue = list && list.length ? list : D.clips.map(c => c.id);
    qi = Math.max(0, queue.indexOf(id));
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("lock");
    loadClip();
    $(".player-modal__box [data-close]").focus();
  }
  function loadClip() {
    const c = D.clips.find(x => x.id === queue[qi]);
    const m = c.partido ? match(c.partido) : null;
    const who = c.jugadores.map(player).filter(Boolean).map(fullName).join(", ");
    $("#modal-tag").className = `tag tag--${c.tipo}`;
    $("#modal-tag").textContent = TIPOS[c.tipo].label;
    $("#modal-title").textContent = c.titulo;
    $("#modal-sub").textContent = [who, m ? `vs ${m.rival}` : ""].filter(Boolean).join(" · ") || "Atlético Fimosis";
    video.poster = clipPoster(c);
    video.src = clipSrc(c);
    video.play().catch(() => {});
    $("#modal-prev").disabled = queue.length < 2;
    $("#modal-next").disabled = queue.length < 2;
  }
  function closeClip() {
    video.pause(); video.removeAttribute("src"); video.load();
    modal.hidden = true;
    document.body.classList.remove("lock");
    if (lastFocus) lastFocus.focus();
  }
  $("#modal-prev").onclick = () => { qi = (qi - 1 + queue.length) % queue.length; loadClip(); };
  $("#modal-next").onclick = () => { qi = (qi + 1) % queue.length; loadClip(); };
  video.addEventListener("ended", () => { if (queue.length > 1) $("#modal-next").click(); });
  modal.addEventListener("click", e => { if (e.target.closest("[data-close]")) closeClip(); });
  document.addEventListener("keydown", e => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeClip();
    if (e.key === "ArrowRight") $("#modal-next").click();
    if (e.key === "ArrowLeft") $("#modal-prev").click();
  });

  main.addEventListener("click", e => {
    const card = e.target.closest("[data-clip]");
    if (card) {
      const scope = card.parentElement;
      const list = [...scope.querySelectorAll("[data-clip]")].map(b => b.dataset.clip);
      openClip(card.dataset.clip, list);
      return;
    }
    if (e.target.closest("[data-goto-tienda]")) { e.preventDefault(); const t = $("#tienda-oficial"); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const sd = e.target.closest("[data-side]");
    if (sd) { shop.side = sd.dataset.side; render(true); return; }
    const tl = e.target.closest("[data-talla]");
    if (tl) {
      shop.talla = tl.dataset.talla;
      main.querySelectorAll("[data-talla]").forEach(b => { const on = b.dataset.talla === shop.talla; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on); });
      $("#shop-err").textContent = "";
      return;
    }
    const rk = e.target.closest("[data-rank]");
    if (rk) {
      rankMode = rk.dataset.rank;
      render(true);
      return;
    }
    const chip = e.target.closest("[data-filter]");
    if (chip) {
      tvFilter = chip.dataset.filter;
      const y = window.scrollY;
      main.innerHTML = viewTV();
      window.scrollTo(0, y);
    }
  });

  /* ---------- pie ---------- */
  $("#foot-meta").textContent = `Est. ${C.fundado} · ${C.ciudad} · ${C.liga}`;
  const r = C.redes;
  $("#foot-social").innerHTML = [["Instagram", r.instagram], ["TikTok", r.tiktok], ["YouTube", r.youtube]]
    .filter(x => x[1]).map(([n, u]) => `<a class="foot__ig" href="${esc(u)}" target="_blank" rel="noopener">${n === "Instagram" ? IG_ICON + "@" + esc((/instagram\.com\/([^/?#]+)/.exec(u) || [])[1] || n) : n}</a>`).join("") +
    `<span>Patrocinado por ${C.patrocinadorWeb ? `<a href="${esc(C.patrocinadorWeb)}" target="_blank" rel="noopener"><b>${esc(C.patrocinador)}</b></a>` : `<b>${esc(C.patrocinador)}</b>`}${(C.patrocinadores || []).length ? " · con " + C.patrocinadores.map(p => p.web ? `<a href="${esc(p.web)}" target="_blank" rel="noopener">${esc(p.nombre)}</a>` : esc(p.nombre)).join(" y ") : ""}</span>`;

  /* ---------- socios: popup de registro ---------- */
  const S = D.socios || {};
  const join = $("#join");
  const K_SOCIO = "fimo-socio", K_CLOSED = "fimo-socio-cerrado";
  let joinLastFocus = null;
  const getSocio = () => { try { return JSON.parse(localStorage.getItem(K_SOCIO) || "null"); } catch (e) { return null; } };

  function renderCarnet(s) {
    const fav = s.favorito && player(s.favorito);
    const since = new Date(s.fecha).toLocaleDateString("es-ES", { month: "long", year: "numeric" });
    const xmas = enNavidad(new Date(s.fecha));
    $("#carnet").classList.toggle("carnet--navidad", xmas);
    $("#carnet").innerHTML = `
      ${xmas ? `<span class="carnet__xmas">🎄 Edición Navidad ${new Date(s.fecha).getMonth() === 0 ? new Date(s.fecha).getFullYear() - 1 : new Date(s.fecha).getFullYear()}</span>` : ""}
      <div class="carnet__top"><img src="assets/img/club/escudo.jpg" alt=""><span>Atlético Fimosis<small>Carnet de socio · ${esc(C.temporada)}</small></span></div>
      <strong class="carnet__name">${esc(s.nombre)}</strong>
      <div class="carnet__row">
        <span><small>Socio desde</small>${esc(since)}</span>
        ${fav ? `<span class="carnet__fav">${avatar(fav, "ava--xs")}<span><small>Favorito</small>${esc(shortName(fav))}</span></span>` : ""}
      </div>`;
  }

  function updateJoinButtons() {
    const s = getSocio();
    document.querySelectorAll("[data-join-open]").forEach(b => b.textContent = s ? "Mi carnet" : (b.closest(".top") ? "Hazte socio" : "Hazte socio gratis"));
  }

  function openJoin() {
    if (!join || S.activo === false) return;
    const s = getSocio();
    $("#join-form-wrap").hidden = !!s;
    $("#join-done").hidden = !s;
    if (s) renderCarnet(s);
    const sel = $("#join-fav");
    if (sel.options.length < 2) sel.insertAdjacentHTML("beforeend", D.jugadores.map(j => `<option value="${j.id}">${esc(fullName(j))}</option>`).join(""));
    $("#join-legal").textContent = S.contacto ? `Puedes darte de baja cuando quieras escribiendo a ${S.contacto}.` : "Puedes darte de baja cuando quieras.";
    joinLastFocus = document.activeElement;
    join.hidden = false;
    document.body.classList.add("lock");
    setTimeout(() => (s ? join.querySelector("#join-done .btn") : join.querySelector("input[name=nombre]")).focus(), 60);
  }
  function closeJoin() {
    if (join.hidden) return;
    join.hidden = true;
    if (modal.hidden) document.body.classList.remove("lock");
    if (!getSocio()) localStorage.setItem(K_CLOSED, String(Date.now()));
    if (joinLastFocus) joinLastFocus.focus();
  }

  if (join) {
    join.addEventListener("click", e => { if (e.target.closest("[data-join-close]")) closeJoin(); });
    document.addEventListener("click", e => { if (e.target.closest("[data-join-open]")) openJoin(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !join.hidden) closeJoin(); });

    $("#join-form").addEventListener("submit", async e => {
      e.preventDefault();
      const f = e.target, err = $("#join-err"), btn = f.querySelector(".join__submit");
      const data = { nombre: f.nombre.value.trim(), email: f.email.value.trim(), favorito: f.favorito.value };
      err.textContent = "";
      if (f.web.value) return; // bot
      if (data.nombre.length < 2) { err.textContent = "Pon tu nombre."; f.nombre.focus(); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) { err.textContent = "Ese email no parece válido."; f.email.focus(); return; }
      if (!f.acepto.checked) { err.textContent = "Tienes que aceptar para hacerte socio."; f.acepto.focus(); return; }

      btn.disabled = true; btn.textContent = "Enviando…";
      const favJ = data.favorito && player(data.favorito);
      const record = { ...data, favoritoNombre: favJ ? shortName(favJ) : "", favoritoDorsal: favJ && favJ.dorsal != null ? String(favJ.dorsal) : "", fecha: new Date().toISOString(), origen: location.href.split("#")[0] };
      try {
        if (S.endpoint) {
          await fetch(S.endpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(record) });
        } else {
          console.info("[Socios] MODO PRUEBA: no hay endpoint configurado en data.js, el registro no se envía.", record);
        }
        localStorage.setItem(K_SOCIO, JSON.stringify({ nombre: data.nombre, favorito: data.favorito, fecha: record.fecha }));
        localStorage.removeItem(K_CLOSED);
        renderCarnet(getSocio());
        $("#join-form-wrap").hidden = true;
        $("#join-done").hidden = false;
        join.querySelector("#join-done .btn").focus();
        updateJoinButtons();
      } catch (ex) {
        err.textContent = "No se ha podido enviar. Prueba otra vez en un momento.";
      } finally {
        btn.disabled = false; btn.textContent = "Hacerme socio gratis";
      }
    });

    updateJoinButtons();
    const closedAt = Number(localStorage.getItem(K_CLOSED) || 0);
    const wait = (S.volverAMostrarDias ?? 7) * 864e5;
    if (S.activo !== false && !getSocio() && Date.now() - closedAt > wait) {
      setTimeout(() => { if (modal.hidden && join.hidden) openJoin(); }, (S.retrasoSegundos ?? 3) * 1000);
    }
  }

  /* ---------- Porra: entrar, guardar y salir ---------- */
  main.addEventListener("submit", async e => {
    const f = e.target;
    if (f.id === "porra-login") {
      e.preventDefault();
      const err = $("#porra-err"), btn = f.querySelector("button");
      const codigo = f.codigo.value.replace(/\D/g, "");
      if (codigo.length !== 4) { err.textContent = "El código tiene 4 cifras."; return; }
      if (!PZ.endpoint) { err.textContent = "La porra estará disponible muy pronto."; return; }
      btn.disabled = true; btn.textContent = "Comprobando…"; err.textContent = "";
      try {
        const r = await porraApi({ accion: "login", codigo });
        if (!r.ok) throw new Error(r.error === "no-socio" ? "Ese código no es correcto. Revisa el correo del club." : "No se ha podido entrar. Inténtalo de nuevo.");
        localStorage.setItem(K_PORRA, JSON.stringify({ codigo, nombre: r.nombre }));
        // Pide al navegador que no borre lo guardado (no hace falta volver a meter el código)
        try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (x) {}
        porraState.apuestas = null; porraState.ranking = null;
        render(true);
      } catch (x) { err.textContent = x.message; btn.disabled = false; btn.textContent = "Desbloquear"; }
      return;
    }
    if (f.dataset.porra) {
      e.preventDefault();
      const p = match(f.dataset.porra), ses = porraSesion(), msg = f.querySelector(".pcard-porra__msg"), btn = f.querySelector("button");
      const a = f.izq.value.replace(/\D/g, ""), b = f.der.value.replace(/\D/g, "");
      if (a === "" || b === "") { msg.textContent = "Pon los goles de los dos equipos."; return; }
      const gf = +(p.local ? a : b), gr = +(p.local ? b : a);
      btn.disabled = true; btn.textContent = "Guardando…";
      try {
        const r = await porraApi({ accion: "porra", codigo: ses.codigo, partido: p.id, gf, gr });
        if (!r.ok) throw new Error(r.error === "cerrada" ? "La porra de este partido ya está cerrada." : "No se ha podido guardar. Inténtalo de nuevo.");
        porraState.apuestas = { ...(porraState.apuestas || {}), [p.id]: { gf, gr } };
        render(true);
      } catch (x) { msg.textContent = x.message; btn.disabled = false; btn.textContent = "Guardar mi resultado"; }
    }
  });
  main.addEventListener("click", e => {
    const q = e.target.closest("[data-quini]");
    if (!q) return;
    const picks = quiniPicks(), id = q.dataset.quini, s = q.dataset.signo;
    if (picks[id] === s) delete picks[id]; else picks[id] = s;
    localStorage.setItem(K_QUINI, JSON.stringify(picks));
    render(true);
  });
  main.addEventListener("click", e => {
    if (!e.target.closest("[data-porra-salir]")) return;
    localStorage.removeItem(K_PORRA); porraState.apuestas = null; porraState.ranking = null; render(true);
  });

  window.addEventListener("hashchange", route);
  route();
  loadCopaFacil();
})();
