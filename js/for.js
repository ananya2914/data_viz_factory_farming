document.addEventListener("DOMContentLoaded", () => {
  bootParallaxQuest();
  revealScrollStealth();
  choreographScrollRaid();
  stageScrollSaga();
  glideAnchorPaths();
  trackScrollXP();
  spawnAmbientParticles();
  tilt3DArena();
  renderBloomArena();
  chartEconLegend();
  chartProteinHalo();
  chartProteinRadarClan();
  plotAffordScatter();
  chartTopProducersElite();
  chartDietStack();
  chartRegionTrails();
  loadCSVGameDeck();
});

const arcadePalette = [
  "#f3b05a",
  "#6ee7b7",
  "#60a5fa",
  "#a855f7",
  "#f97316",
  "#f43f5e",
  "#22d3ee",
];

function pickNode(id) {
  return d3.select(id);
}

function size(sel, fallbackHeight = 420) {
  const node = sel.node();
  const width = (node && node.clientWidth) || Number(sel.attr("width")) || 800;
  const height =
    (node && node.clientHeight) || Number(sel.attr("height")) || fallbackHeight;
  return { width, height };
}

function addTooltip() {
  let el = document.querySelector(".viz-tooltip");
  if (!el) {
    el = document.createElement("div");
    el.className = "viz-tooltip";
    el.style.position = "fixed";
    el.style.pointerEvents = "none";
    el.style.background = "rgba(14,18,24,0.9)";
    el.style.color = "#e7edf7";
    el.style.padding = "8px 10px";
    el.style.borderRadius = "6px";
    el.style.fontSize = "12px";
    el.style.lineHeight = "1.3";
    el.style.boxShadow = "0 8px 24px rgba(0,0,0,0.35)";
    el.style.opacity = 0;
    el.style.transition = "opacity 120ms ease";
    document.body.appendChild(el);
  }
  return d3.select(el);
}

function cooldown(fn, wait = 150) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(null, args), wait);
  };
}

function stageScrollSaga() {
  const sections = document.querySelectorAll("[data-scrolly]");
  if (!sections.length) return;
  const skipIds = new Set();

  if (!(window.gsap && window.ScrollTrigger)) {
    sections.forEach((section) => {
      section.classList.add("show");
      [
        section.querySelector(".scrolly-heading"),
        section.querySelector(".section-text"),
        section.querySelector(".media-card, .viz-block"),
      ]
        .filter(Boolean)
        .forEach((el) => {
          el.style.opacity = 1;
          el.style.transform = "translateY(0)";
        });
    });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  sections.forEach((section) => {
    const key = section.dataset.scrolly;
    if (skipIds.has(key)) return;

    const heading = section.querySelector(".scrolly-heading");
    const text = section.querySelector(".section-text");
    const media = section.querySelector(".media-card, .viz-block");
    section.querySelectorAll(".card").forEach((card) => {
      card.style.opacity = 1;
      card.style.transform = "translateY(0)";
    });
    const elems = [heading, text, media].filter(Boolean);
    if (!elems.length) return;

    section.classList.add("show");
    gsap.set(elems, { opacity: 0, y: 80 });

    const distance = section.dataset.scrollyEnd || "200%";

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: `+=${distance}`,
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
      },
    });

    tl.to(elems, {
      opacity: 1,
      y: 0,
      duration: 0.5,
      stagger: 0.15,
      ease: "power2.out",
    })
      .to({}, { duration: 0.2 })
      .to(elems, {
        opacity: 0,
        y: -60,
        duration: 0.4,
        ease: "power2.in",
      });
  });
}

function bootParallaxQuest() {}
function revealScrollStealth() {}
function choreographScrollRaid() {}
function glideAnchorPaths() {}
function trackScrollXP() {}

function spawnAmbientParticles() {
  const container = document.querySelector(".floating-particles");
  if (!container) return;
  const count = 40;
  for (let i = 0; i < count; i++) {
    const span = document.createElement("span");
    span.style.left = `${Math.random() * 100}%`;
    span.style.bottom = `${Math.random() * 40}%`;
    span.style.animationDelay = `${Math.random() * 8}s`;
    span.style.animationDuration = `${10 + Math.random() * 6}s`;
    span.style.opacity = `${0.5 + Math.random() * 0.5}`;
    container.appendChild(span);
  }
}

function tilt3DArena() {
  const targets = document.querySelectorAll("[data-parallax]");
  if (!targets.length) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (prefersReduced.matches) {
    targets.forEach((el) => {
      el.style.transform = "translate3d(0,0,0)";
    });
    return;
  }

  const state = Array.from(targets).map((el) => ({
    el,
    depth: parseFloat(el.dataset.depth || 1),
    dir: el.dataset.parallax || "center",
    tx: 0,
    ty: 0,
    rx: 0,
  }));

  let ticking = false;

  const update = () => {
    const centerY = window.innerHeight / 2;
    state.forEach((item) => {
      const rect = item.el.getBoundingClientRect();
      const midY = rect.top + rect.height / 2;
      const distance = (midY - centerY) / window.innerHeight;
      const targetY = -distance * 30 * item.depth;
      const targetRotate = -distance * 6 * item.depth;
      let targetX = 0;
      if (item.dir === "left") {
        targetX = -distance * 80 * item.depth;
      } else if (item.dir === "right") {
        targetX = distance * 80 * item.depth;
      }

      item.ty += (targetY - item.ty) * 0.1;
      item.tx += (targetX - item.tx) * 0.1;
      item.rx += (targetRotate - item.rx) * 0.1;
      item.el.style.transform = `translate3d(${item.tx}px, ${item.ty}px, 0) rotateX(${item.rx}deg)`;
    });
    ticking = false;
  };

  const requestUpdate = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  requestUpdate();
}

function chartEconLegend() {
  const svg = pickNode("#chart-econ");
  if (svg.empty()) return;
  const { width, height } = size(svg);
  const margin = { top: 30, right: 24, bottom: 50, left: 70 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  d3.csv("data/derived_production_trend.csv", d3.autoType).then((raw) => {
    const clean = raw.filter(
      (d) => Number.isFinite(d.Year) && Number.isFinite(d.Value)
    );
    const byYear = d3
      .rollups(
        clean,
        (v) => d3.sum(v, (d) => d.Value || 0),
        (d) => d.Year
      )
      .map(([Year, Value]) => ({ Year, Value }))
      .sort((a, b) => d3.ascending(a.Year, b.Year));
    const x = d3
      .scaleLinear()
      .domain(d3.extent(byYear, (d) => d.Year))
      .range([0, innerW]);
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(byYear, (d) => d.Value) * 1.08])
      .nice()
      .range([innerH, 0]);

    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(8).tickFormat(d3.format("d")))
      .selectAll("text")
      .attr("fill", "#c8b8aa");
    g.append("g")
      .call(
        d3
          .axisLeft(y)
          .ticks(6)
          .tickFormat((d) => `${d.toFixed(1)}B`)
      )
      .selectAll("text")
      .attr("fill", "#c8b8aa");

    g.append("g")
      .attr("class", "grid-y")
      .call(d3.axisLeft(y).ticks(6).tickSize(-innerW).tickFormat(""))
      .selectAll("line")
      .attr("stroke", "#1f2a3c");

    const area = d3
      .area()
      .x((d) => x(d.Year))
      .y0(innerH)
      .y1((d) => y(d.Value))
      .curve(d3.curveMonotoneX);
    g.append("path")
      .datum(byYear)
      .attr("fill", "rgba(243,176,90,0.22)")
      .attr("d", area);

    const line = d3
      .line()
      .x((d) => x(d.Year))
      .y((d) => y(d.Value))
      .curve(d3.curveMonotoneX);
    g.append("path")
      .datum(byYear)
      .attr("fill", "none")
      .attr("stroke", arcadePalette[0])
      .attr("stroke-width", 3)
      .attr("d", line);

    g.selectAll(".pt")
      .data(byYear)
      .enter()
      .append("circle")
      .attr("cx", (d) => x(d.Year))
      .attr("cy", (d) => y(d.Value))
      .attr("r", 4)
      .attr("fill", arcadePalette[0]);

    const insightWrap = document.getElementById("econ-insights");
    const growthEl = document.getElementById("econ-growth");
    const latestEl = document.getElementById("econ-latest");

    if (insightWrap) {
      insightWrap.innerHTML = "";
      const first = byYear.find((d) => Number.isFinite(d.Value)) || {
        Year: "",
        Value: 0,
      };
      const last = [...byYear]
        .reverse()
        .find((d) => Number.isFinite(d.Value)) || { Year: "", Value: 0 };
      const peak = d3.max(byYear, (d) => d.Value);
      const peakYear = byYear.find((d) => d.Value === peak)?.Year || last.Year;
      const delta = (last.Value - first.Value).toFixed(2);
      const cagr =
        byYear.length > 1 && first.Value > 0
          ? ((last.Value / first.Value) ** (1 / (byYear.length - 1)) - 1) * 100
          : 0;
      const pills = [
        {
          label: "First year",
          value: `${first.Year}: ${first.Value.toFixed(2)}B`,
        },
        {
          label: "Latest year",
          value: `${last.Year}: ${last.Value.toFixed(2)}B`,
        },
        { label: "Peak year", value: `${peakYear}: ${peak.toFixed(2)}B` },
        { label: "Total gain", value: `+${delta}B since ${first.Year}` },
        { label: "Avg annual growth", value: `${cagr.toFixed(2)}%` },
      ];
      pills.forEach((p) => {
        const div = document.createElement("div");
        div.className = "data-pill";
        const label = document.createElement("div");
        label.className = "label";
        label.textContent = p.label;
        const value = document.createElement("div");
        value.className = "value";
        value.textContent = p.value;
        div.appendChild(label);
        div.appendChild(value);
        insightWrap.appendChild(div);
      });
      if (growthEl && first.Value > 0) {
        const pct = ((last.Value - first.Value) / first.Value) * 100;
        growthEl.textContent = `${pct.toFixed(0)}%`;
      }
      if (latestEl) {
        latestEl.textContent = `${last.Value.toFixed(1)}B`;
      }
      const note = document.getElementById("note-econ");
      if (note) {
        const pct = first?.Value
          ? ((last.Value - first.Value) / first.Value) * 100
          : 0;
        note.textContent = `${first.Year}-${
          last.Year
        }: total slaughter rose from ${first.Value.toFixed(
          2
        )}B to ${last.Value.toFixed(2)}B (${pct.toFixed(
          1
        )}% increase). Data sums FAO regional series.`;
      }
    }
  });
}

function chartProteinHalo() {
  const svg = pickNode("#chart-protein");
  if (svg.empty()) return;
  const { width, height } = size(svg, 360);
  const radius = Math.min(width, height) / 2 - 8;
  const g = svg
    .append("g")
    .attr("transform", `translate(${width / 2}, ${height / 2})`);
  const tooltip = addTooltip();
  d3.csv(
    "data/meat_consumption/Consumption of meat per capita.csv",
    d3.autoType
  ).then((raw) => {
    const world = raw.filter((d) => d.Entity === "World");
    const latestYear = d3.max(world, (d) => d.Year);
    const latest = world.find((d) => d.Year === latestYear);
    if (!latest) return;

    const keys = [
      { key: "Poultry", label: "Poultry" },
      { key: "Pork", label: "Pork" },
      { key: "Beef", label: "Beef" },
      { key: "Sheep and goat", label: "Sheep & goat" },
      { key: "Fish and seafood", label: "Fish & seafood" },
      { key: "Other meats", label: "Other meats" },
    ];
    const data = keys
      .map((k) => ({ ...k, value: Number(latest[k.key] || 0) }))
      .filter((d) => d.value > 0);
    const total = d3.sum(data, (d) => d.value);

    const color = d3
      .scaleOrdinal()
      .domain(data.map((d) => d.label))
      .range(arcadePalette);
    const pie = d3
      .pie()
      .value((d) => d.value)
      .sort(null);
    const arc = d3
      .arc()
      .innerRadius(radius * 0.55)
      .outerRadius(radius * 0.95);
    const arcLabel = d3
      .arc()
      .innerRadius(radius * 0.7)
      .outerRadius(radius * 0.7);

    g.selectAll("path")
      .data(pie(data))
      .enter()
      .append("path")
      .attr("d", arc)
      .attr("fill", (d) => color(d.data.label))
      .attr("stroke", "#0e1218")
      .attr("stroke-width", 2)
      .on("mousemove", (event, d) => {
        tooltip
          .style("opacity", 1)
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 12}px`)
          .html(
            `<strong>${d.data.label}</strong><br>${d.data.value.toFixed(
              1
            )} kg/person<br>${((d.data.value / total) * 100).toFixed(1)}%`
          );
      })
      .on("mouseleave", () => tooltip.style("opacity", 0));

    g.selectAll(".donut-label")
      .data(pie(data).filter((d) => d.data.value / total >= 0.08))
      .enter()
      .append("text")
      .attr("class", "donut-label")
      .attr("transform", (d) => `translate(${arcLabel.centroid(d)})`)
      .attr("text-anchor", "middle")
      .attr("fill", "#e7edf7")
      .attr("font-weight", 700)
      .attr("font-size", 12)
      .text((d) => `${((d.data.value / total) * 100).toFixed(0)}%`);

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("y", -4)
      .attr("fill", "#e7edf7")
      .attr("font-weight", 800)
      .attr("font-size", 20)
      .text(`${total.toFixed(1)} kg`);
    g.append("text")
      .attr("text-anchor", "middle")
      .attr("y", 14)
      .attr("fill", "#c8b8aa")
      .attr("font-size", 12)
      .text(`per person (${latestYear})`);

    const legend = document.getElementById("legend-protein");
    if (legend) {
      legend.innerHTML = "";
      data.forEach((d) => {
        const item = document.createElement("div");
        item.className = "legend-item";
        const swatch = document.createElement("span");
        swatch.className = "legend-swatch";
        swatch.style.background = color(d.label);
        const label = document.createElement("span");
        label.textContent = `${d.label} - ${d.value.toFixed(1)} kg (${(
          (d.value / total) *
          100
        ).toFixed(1)}%)`;
        item.appendChild(swatch);
        item.appendChild(label);
        legend.appendChild(item);
      });
    }

    const note = document.getElementById("note-protein");
    if (note) {
      const top = [...data].sort((a, b) => b.value - a.value)[0];
      note.textContent = `${top.label} leads at ${top.value.toFixed(
        1
      )} kg per person; basket totals ${total.toFixed(1)} kg in ${latestYear}.`;
    }
  });
}

function chartProteinRadarClan() {
  const svg = pickNode("#chart-radar");
  if (svg.empty()) return;
  const { width, height } = size(svg, 360);
  const radius = Math.min(width, height) / 2 - 40;
  const g = svg
    .append("g")
    .attr("transform", `translate(${width / 2}, ${height / 2})`);

  d3.csv(
    "data/meat_consumption/Consumption of meat per capita.csv",
    d3.autoType
  ).then((raw) => {
    const world = raw.filter((d) => d.Entity === "World");
    const latestYear = d3.max(world, (d) => d.Year);
    const latest = world.find((d) => d.Year === latestYear);
    if (!latest) return;

    const metrics = [
      { key: "Poultry", label: "Poultry" },
      { key: "Pork", label: "Pork" },
      { key: "Beef", label: "Beef" },
      { key: "Sheep and goat", label: "Sheep & goat" },
      { key: "Fish and seafood", label: "Fish & seafood" },
    ];
    const data = metrics.map((m) => ({
      label: m.label,
      value: Number(latest[m.key] || 0),
    }));
    const maxVal = d3.max(data, (d) => d.value) || 1;
    const angle = d3
      .scalePoint()
      .domain(data.map((d) => d.label))
      .range([0, 2 * Math.PI]);
    const r = d3.scaleLinear().domain([0, maxVal]).range([0, radius]);

    const grid = g.append("g").attr("class", "grid");
    const levels = 4;
    for (let i = 1; i <= levels; i++) {
      grid
        .append("circle")
        .attr("r", (radius / levels) * i)
        .attr("fill", "none")
        .attr("stroke", "#1f2a3c")
        .attr("stroke-width", 1);
    }
    grid
      .selectAll(".axis-label")
      .data(data)
      .enter()
      .append("text")
      .attr("x", (d) => r(maxVal * 1.05) * Math.sin(angle(d.label)))
      .attr("y", (d) => -r(maxVal * 1.05) * Math.cos(angle(d.label)))
      .attr("text-anchor", "middle")
      .attr("fill", "#e7edf7")
      .attr("font-size", 12)
      .text((d) => d.label);

    const line = d3
      .lineRadial()
      .radius((d) => r(d.value))
      .angle((d) => angle(d.label))
      .curve(d3.curveLinearClosed);

    g.append("path")
      .datum(data)
      .attr("fill", "rgba(110,231,183,0.18)")
      .attr("stroke", arcadePalette[1])
      .attr("stroke-width", 2)
      .attr("d", line);

    g.selectAll(".radar-point")
      .data(data)
      .enter()
      .append("circle")
      .attr("cx", (d) => r(d.value) * Math.sin(angle(d.label)))
      .attr("cy", (d) => -r(d.value) * Math.cos(angle(d.label)))
      .attr("r", 4)
      .attr("fill", arcadePalette[1]);

    const note = document.getElementById("note-radar");
    if (note) {
      const top = [...data].sort((a, b) => b.value - a.value)[0];
      note.textContent = `${top.label} dominates the mix; radar shows balance across meats in ${latestYear}. Values are kg per person.`;
    }
  });
}

function plotAffordScatter() {
  const svg = pickNode("#chart-afford");
  if (svg.empty()) return;
  const { width, height } = size(svg);
  const margin = { top: 20, right: 20, bottom: 70, left: 80 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);
  const tooltip = addTooltip();

  Promise.all([
    d3.csv(
      "data/meat_consumption/Consumption of meat per capita.csv",
      d3.autoType
    ),
    d3.csv("data/meat_consumption/GDP per capita PPP.csv", d3.autoType),
  ]).then(([cons, gdp]) => {
    const year = 2020;
    const consY = cons.filter((d) => d.Year === year);
    const gdpY = gdp.filter((d) => d.Year === year);
    const normalize = (c) => (c || "").toLowerCase().replace(/[^a-z]/g, "");
    const continentField =
      gdp.columns.find((c) => normalize(c).includes("ontinent")) ||
      gdp.columns[1];
    const gdpMap = new Map(
      gdpY.map((d) => [
        d.Entity,
        d["GDP per capita, PPP (constant 2017 international $)"],
      ])
    );
    const continentMap = new Map(
      gdpY.map((d) => [d.Entity, d[continentField]])
    );

    const points = consY
      .map((d) => {
        const meat =
          (d.Poultry || 0) +
          (d.Beef || 0) +
          (d["Sheep and goat"] || 0) +
          (d.Pork || 0) +
          (d["Other meats"] || 0) +
          (d["Fish and seafood"] || 0);
        const gdpVal = gdpMap.get(d.Entity);
        return {
          name: d.Entity,
          meat,
          gdp: gdpVal,
          continent: continentMap.get(d.Entity) || "Other",
        };
      })
      .filter((d) => d.meat > 0 && d.gdp > 0);

    const x = d3
      .scaleLog()
      .domain(d3.extent(points, (d) => d.gdp))
      .range([0, innerW]);
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(points, (d) => d.meat) * 1.05])
      .range([innerH, 0]);

    const continents = Array.from(new Set(points.map((d) => d.continent)));
    const color = d3.scaleOrdinal().domain(continents).range(arcadePalette);

    const xTicks = [500, 1000, 2000, 5000, 10000, 20000, 40000, 80000].filter(
      (t) => t >= x.domain()[0] && t <= x.domain()[1]
    );

    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .tickValues(xTicks)
          .tickFormat((d) => `$${d3.format(",")(d)}`)
      )
      .selectAll("text")
      .attr("fill", "#c8b8aa")
      .attr("transform", "rotate(0)");

    g.append("g")
      .call(
        d3
          .axisLeft(y)
          .ticks(6)
          .tickFormat((d) => `${d} kg`)
      )
      .selectAll("text")
      .attr("fill", "#c8b8aa");

    g.append("g")
      .call(d3.axisLeft(y).ticks(6).tickSize(-innerW).tickFormat(""))
      .selectAll("line")
      .attr("stroke", "#1f2a3c");

    g.selectAll(".dot")
      .data(points)
      .enter()
      .append("circle")
      .attr("class", "dot")
      .attr("cx", (d) => x(d.gdp))
      .attr("cy", (d) => y(d.meat))
      .attr("r", 5)
      .attr("fill", (d) => color(d.continent))
      .attr("opacity", 0.75)
      .attr("stroke", "#0e1218")
      .on("mousemove", (event, d) => {
        tooltip
          .style("opacity", 1)
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 12}px`)
          .html(
            `<strong>${d.name}</strong><br>${d.meat.toFixed(
              1
            )} kg meat/capita<br>GDP $${d3.format(",")(Math.round(d.gdp))}`
          );
      })
      .on("mouseleave", () => tooltip.style("opacity", 0));

    const legend = document.getElementById("legend-afford");
    if (legend) {
      legend.innerHTML = "";
      continents.forEach((c) => {
        const item = document.createElement("div");
        item.className = "legend-item";
        const sw = document.createElement("span");
        sw.className = "legend-swatch";
        sw.style.background = color(c);
        const label = document.createElement("span");
        label.textContent = c;
        item.appendChild(sw);
        item.appendChild(label);
        legend.appendChild(item);
      });
    }

    const note = document.getElementById("note-afford");
    if (note) {
      note.textContent = `2020 log-scale: higher GDP per capita tracks higher meat access; continents colored for context.`;
    }
  });
}

function chartTopProducersElite() {
  const svg = pickNode("#chart-producers");
  if (svg.empty()) return;
  const { width, height } = size(svg);
  const margin = { top: 30, right: 40, bottom: 70, left: 160 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);
  const tooltip = addTooltip();

  d3.csv("data/derived_production_latest.csv", d3.autoType).then((data) => {
    const filtered = data
      .filter((d) => d.Area !== "World")
      .sort((a, b) => d3.descending(a.Value, b.Value))
      .slice(0, 8);
    const maxVal = d3.max(filtered, (d) => d.Value) || 0;
    const x = d3
      .scaleLinear()
      .domain([0, maxVal * 1.1])
      .range([0, innerW]);
    const y = d3
      .scaleBand()
      .domain(filtered.map((d) => d.Area))
      .range([0, innerH])
      .padding(0.2);

    g.append("g")
      .selectAll("rect")
      .data(filtered)
      .enter()
      .append("rect")
      .attr("x", 0)
      .attr("y", (d) => y(d.Area))
      .attr("height", y.bandwidth())
      .attr("width", (d) => x(d.Value))
      .attr("fill", arcadePalette[0])
      .attr("rx", 4)
      .on("mousemove", (event, d) => {
        tooltip
          .style("opacity", 1)
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 12}px`)
          .html(
            `<strong>${d.Area}</strong><br>${d3.format(".2f")(
              d.Value / 1000
            )}B tonnes slaughter weight` + `<br>${d.Year}`
          );
      })
      .on("mouseleave", () => tooltip.style("opacity", 0));

    g.append("g").attr("class", "y-axis").call(d3.axisLeft(y));
    g.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${innerH})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(5)
          .tickFormat((d) => `${d3.format(".2f")(d / 1000)}B`)
      );

    g.selectAll(".bar-label")
      .data(filtered)
      .enter()
      .append("text")
      .attr("class", "bar-label")
      .attr("x", (d) => x(d.Value) + 6)
      .attr("y", (d) => (y(d.Area) || 0) + y.bandwidth() / 2)
      .attr("dy", "0.35em")
      .attr("fill", "#e7edf7")
      .attr("font-weight", 700)
      .text((d) => `${d3.format(".1f")(d.Value / 1000)}B`);

    const note = document.getElementById("note-producers");
    if (note) {
      const totalTop5 = d3.sum(filtered.slice(0, 5), (d) => d.Value);
      const total = d3.sum(filtered, (d) => d.Value);
      note.textContent = `Top 5 shown supply ${(
        (totalTop5 / total) *
        100
      ).toFixed(1)}% of this set; ${
        filtered[0]?.Year || ""
      } FAO slaughter weights.`;
    }
  });
}

function chartDietStack() {
  const svg = pickNode("#chart-diet");
  if (svg.empty()) return;
  const { width, height } = size(svg);
  const margin = { top: 20, right: 150, bottom: 60, left: 70 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  d3.csv("data/derived_diet_world.csv", d3.autoType).then((raw) => {
    const data = raw
      .map((d) => {
        const total = (d.Animal || 0) + (d.Plant || 0);
        return {
          Year: d.Year,
          Animal: (d.Animal || 0) / total,
          Plant: (d.Plant || 0) / total,
        };
      })
      .sort((a, b) => d3.ascending(a.Year, b.Year));

    const keys = ["Plant", "Animal"];
    const stack = d3.stack().keys(keys);
    const stacked = stack(data);

    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.Year))
      .range([0, innerW]);
    const y = d3.scaleLinear().domain([0, 1]).range([innerH, 0]);
    const color = d3
      .scaleOrdinal()
      .domain(keys)
      .range([arcadePalette[1], arcadePalette[0]]);

    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(data.length).tickFormat(d3.format("d")))
      .selectAll("text")
      .attr("fill", "#c8b8aa");
    g.append("g")
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format(".0%")))
      .selectAll("text")
      .attr("fill", "#c8b8aa");

    g.append("g")
      .call(d3.axisLeft(y).ticks(5).tickSize(-innerW).tickFormat(""))
      .selectAll("line")
      .attr("stroke", "#1f2a3c");

    g.selectAll("path.layer")
      .data(stacked)
      .enter()
      .append("path")
      .attr("class", "layer")
      .attr("fill", (d) => color(d.key))
      .attr("opacity", 0.8)
      .attr(
        "d",
        d3
          .area()
          .x((d) => x(d.data.Year))
          .y0((d) => y(d[0]))
          .y1((d) => y(d[1]))
          .curve(d3.curveMonotoneX)
      );

    const legend = g
      .append("g")
      .attr("transform", `translate(${innerW + 16}, 10)`);
    keys.forEach((k, i) => {
      const row = legend
        .append("g")
        .attr("transform", `translate(0, ${i * 20})`);
      row
        .append("rect")
        .attr("width", 12)
        .attr("height", 12)
        .attr("fill", color(k));
      row
        .append("text")
        .attr("x", 16)
        .attr("y", 10)
        .attr("fill", "#e7edf7")
        .attr("font-size", 12)
        .text(k);
    });

    const note = document.getElementById("note-diet");
    if (note) {
      const last = data[data.length - 1];
      note.textContent = `Plant calories stay above ${(
        last.Plant * 100
      ).toFixed(0)}% in 2018; animal share ~${(last.Animal * 100).toFixed(
        1
      )}%.`;
    }
  });
}

function chartRegionTrails() {
  const svg = pickNode("#chart-regions");
  if (svg.empty()) return;
  const { width, height } = size(svg);
  const margin = { top: 30, right: 160, bottom: 60, left: 80 };
  const innerW = width - margin.left - margin.right;
  const innerH = height - margin.top - margin.bottom;
  const g = svg
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);
  const tooltip = addTooltip();

  d3.csv("data/derived_production_trend.csv", d3.autoType).then((raw) => {
    const data = raw.filter((d) => d.Area && d.Value != null);
    const regions = Array.from(new Set(data.map((d) => d.Area)));
    const series = regions.map((region) => ({
      region,
      values: data
        .filter((d) => d.Area === region)
        .sort((a, b) => d3.ascending(a.Year, b.Year)),
    }));

    const x = d3
      .scaleLinear()
      .domain(d3.extent(data, (d) => d.Year))
      .range([0, innerW]);
    const y = d3
      .scaleLinear()
      .domain([0, d3.max(data, (d) => d.Value) * 1.08])
      .nice()
      .range([innerH, 0]);

    const color = d3.scaleOrdinal().domain(regions).range(arcadePalette);

    g.append("g")
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).ticks(8).tickFormat(d3.format("d")))
      .selectAll("text")
      .attr("fill", "#c8b8aa");
    g.append("g")
      .call(
        d3
          .axisLeft(y)
          .ticks(6)
          .tickFormat((d) => `${d.toFixed(1)}B`)
      )
      .selectAll("text")
      .attr("fill", "#c8b8aa");

    g.append("g")
      .attr("class", "grid-y")
      .call(d3.axisLeft(y).ticks(6).tickSize(-innerW).tickFormat(""))
      .selectAll("line")
      .attr("stroke", "#1f2a3c");

    const line = d3
      .line()
      .defined((d) => !Number.isNaN(d.Value))
      .curve(d3.curveMonotoneX)
      .x((d) => x(d.Year))
      .y((d) => y(d.Value));

    const seriesG = g
      .selectAll(".trend")
      .data(series)
      .enter()
      .append("g")
      .attr("class", "trend");

    seriesG
      .append("path")
      .attr("fill", "none")
      .attr("stroke", (d) => color(d.region))
      .attr("stroke-width", 2.5)
      .attr("d", (d) => line(d.values))
      .attr("stroke-linejoin", "round")
      .attr("stroke-linecap", "round");

    seriesG
      .append("circle")
      .attr("cx", (d) => x(d.values[d.values.length - 1].Year))
      .attr("cy", (d) => y(d.values[d.values.length - 1].Value))
      .attr("r", 5)
      .attr("fill", (d) => color(d.region))
      .attr("stroke", "#0e1218")
      .attr("stroke-width", 0.8);

    const legend = g
      .append("g")
      .attr("transform", `translate(${innerW + 20}, 0)`);
    series.forEach((s, i) => {
      const row = legend
        .append("g")
        .attr("transform", `translate(0, ${i * 20})`);
      row
        .append("rect")
        .attr("width", 12)
        .attr("height", 12)
        .attr("fill", color(s.region));
      row
        .append("text")
        .attr("x", 16)
        .attr("y", 10)
        .attr("fill", "#e7edf7")
        .attr("font-size", 12)
        .text(s.region);
    });

    g.append("rect")
      .attr("class", "overlay")
      .attr("width", innerW)
      .attr("height", innerH)
      .attr("fill", "transparent")
      .on("mousemove", (event) => {
        const [mx] = d3.pointer(event);
        const year = Math.round(x.invert(mx));
        const bisect = d3.bisector((d) => d.Year).left;
        const rows = series.map((s) => {
          const idx = Math.min(
            s.values.length - 1,
            Math.max(0, bisect(s.values, year))
          );
          const pt = s.values[idx] || s.values[s.values.length - 1];
          return {
            region: s.region,
            year: pt.Year,
            value: pt.Value,
            xPos: x(pt.Year),
            yPos: y(pt.Value),
          };
        });
        const closest = rows.reduce(
          (a, b) => (Math.abs(b.xPos - mx) < Math.abs(a.xPos - mx) ? b : a),
          rows[0]
        );
        tooltip
          .style("opacity", 1)
          .style("left", `${event.pageX + 12}px`)
          .style("top", `${event.pageY - 10}px`)
          .html(
            `<strong>${closest.region}</strong><br>${
              closest.year
            }: ${closest.value.toFixed(2)}B animals`
          );
      })
      .on("mouseleave", () => tooltip.style("opacity", 0));

    const startYear = d3.min(data, (d) => d.Year);
    const endYear = d3.max(data, (d) => d.Year);
    const note = document.getElementById("note-regions");
    if (note) {
      note.textContent = `${startYear}-${endYear}: all tracked regions trend upward; hover to inspect values.`;
    }
  });
}

const mapColors = [
  "#1a1f35",
  "#1e2d4d",
  "#234166",
  "#2a5580",
  "#3a6b96",
  "#4e8fad",
  "#6bb3c4",
  "#8fd4d9",
  "#b8e5e8",
  "#ff7b7b",
  "#ff5a5f",
];

const proteinData = [];

let productionData = {};
const codeToId = {
  CHN: "156",
  USA: "840",
  BRA: "076",
  RUS: "643",
  IND: "356",
  DEU: "276",
  ARG: "032",
  AUS: "036",
  MEX: "484",
  CAN: "124",
  GBR: "826",
  FRA: "250",
  ESP: "724",
  ITA: "380",
  POL: "616",
  NLD: "528",
  JPN: "392",
  VNM: "704",
  THA: "764",
  IDN: "360",
  PHL: "608",
  MYS: "458",
  TUR: "792",
  IRN: "364",
  PAK: "586",
  BGD: "50",
  EGY: "818",
  NGA: "566",
  ZAF: "710",
  KEN: "404",
  ETH: "231",
  COL: "170",
  PER: "604",
  CHL: "152",
  VEN: "862",
  UKR: "804",
  KOR: "410",
  MMR: "104",
  SAU: "682",
  DZA: "012",
  MAR: "504",
  TUN: "788",
  ARE: "784",
  QAT: "634",
  NZL: "554",
  BEL: "056",
  DNK: "208",
  SWE: "752",
  NOR: "578",
  FIN: "246",
  AUT: "040",
  CHE: "756",
  CZE: "203",
  HUN: "348",
  ROU: "642",
  BGR: "100",
  GRC: "300",
  PRT: "620",
  IRL: "372",
  ISR: "376",
};
const idToCode = Object.fromEntries(
  Object.entries(codeToId).map(([k, v]) => [v, k])
);

async function loadCSVGameDeck() {
  try {
    const countryData = await d3.csv("data/global-meat-production.csv");
    productionData = {};

    countryData.forEach((row) => {
      if (row.Year === "2023" && row.Code) {
        productionData[row.Code] =
          parseFloat(
            row["Meat, total | 00001765 || Production | 005510 || tonnes"]
          ) || 0;
      }
    });

    const animalProtein = await d3.csv("data/animal-protein-consumption.csv");

    const proteinTypes = [
      {
        key: "Fish and seafood | 00002960 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Fish & Seafood",
      },
      {
        key: "Meat, poultry | 00002734 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Poultry",
      },
      {
        key: "Meat, pig | 00002733 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Pork",
      },
      {
        key: "Meat, beef and buffalo | 00002731 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Beef",
      },
      {
        key: "Meat, sheep and goat | 00002732 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Lamb & Goat",
      },
      {
        key: "All egg products | 00002744 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Eggs",
      },
      {
        key: "Milk - Excluding Butter | 00002848 || Food available for consumption | 0674pc || grams of protein per day per capita",
        name: "Dairy",
      },
    ];

    proteinTypes.forEach((type) => {
      let value2010 = 0,
        value2020 = 0,
        count2010 = 0,
        count2020 = 0;

      animalProtein.forEach((row) => {
        const year = parseInt(row.Year);
        const value = parseFloat(row[type.key]);

        if (year === 2010 && value && row.Code) {
          value2010 += value;
          count2010++;
        } else if (year === 2020 && value && row.Code) {
          value2020 += value;
          count2020++;
        }
      });

      const avg2010 = value2010 / count2010;
      const avg2020 = value2020 / count2020;
      const change = ((avg2020 - avg2010) / avg2010) * 100;

      proteinData.push({
        name: type.name,
        value: Math.abs(avg2020),
        change: change,
        avg2020: avg2020,
      });
    });

    proteinData.sort((a, b) => b.avg2020 - a.avg2020);

    spawnWorldMapArena();
    setTimeout(() => {
      buildMarimekkoGrid();
      animateMarimekkoBanner();
    }, 300);

    return true;
  } catch (e) {
    console.error("Error loading CSV data:", e);
    return false;
  }
}

async function spawnWorldMapArena() {
  const container = d3.select("#world-map");
  container.select(".loading").remove();

  container.style("opacity", 0).transition().duration(600).style("opacity", 1);

  const rect = container.node().getBoundingClientRect();
  const aspect = 16 / 9;
  let width = rect.width || 1920;
  let height = width / aspect;

  if (rect.height && rect.height < height) {
    height = rect.height;
    width = height * aspect;
  }

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet");

  let projection;
  let path;

  const thresholds = [
    1_000_000, 5_000_000, 10_000_000, 20_000_000, 30_000_000, 40_000_000,
    50_000_000, 60_000_000, 80_000_000, 90_000_000,
  ];

  const colorScale = d3.scaleThreshold().domain(thresholds).range(mapColors);

  const getColor = (value) =>
    !value || value === 0 ? "rgba(255,255,255,0.08)" : colorScale(value);

  const defs = svg.append("defs");
  const glow = defs
    .append("filter")
    .attr("id", "glow")
    .attr("x", "-100%")
    .attr("y", "-100%")
    .attr("width", "300%")
    .attr("height", "300%");
  glow
    .append("feGaussianBlur")
    .attr("stdDeviation", "4")
    .attr("result", "coloredBlur");
  const feMerge = glow.append("feMerge");
  feMerge.append("feMergeNode").attr("in", "coloredBlur");
  feMerge.append("feMergeNode").attr("in", "SourceGraphic");

  try {
    const worldData = await d3.json(
      "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json"
    );
    const countries = topojson.feature(worldData, worldData.objects.countries);

    projection = d3.geoNaturalEarth1().fitSize([width, height], countries);
    projection = projection.scale(projection.scale() * 1.08);
    const t = projection.translate();
    projection = projection.translate([
      t[0] - width * 0.055,
      t[1] - height * 0.015,
    ]);
    path = d3.geoPath().projection(projection);

    const dotSize = Math.max(2, width / 400);
    const spacing = Math.max(8, width / 150);

    const dotsGroup = svg.append("g").attr("class", "dots-group");
    const dots = [];

    countries.features.forEach((country) => {
      const [lon, lat] = d3.geoCentroid(country);
      if (lat < -60) return;

      const countryCode = idToCode[country.id];
      const production = countryCode ? productionData[countryCode] : null;
      const color = getColor(production);

      const bounds = path.bounds(country);
      const [minX, minY] = bounds[0];
      const [maxX, maxY] = bounds[1];

      const [centerX, centerY] = projection([lon, lat]);

      let rowIndex = 0;
      for (let y = minY; y <= maxY; y += spacing) {
        const xOffset = (rowIndex % 2) * (spacing / 2);
        for (let x = minX + xOffset; x <= maxX; x += spacing) {
          const point = projection.invert([x, y]);
          if (point && d3.geoContains(country, point)) {
            dots.push({
              x,
              y,
              color,
              production,
              country: country.properties?.name || "Unknown",
              countryId: country.id,
            });
          }
        }
        rowIndex++;
      }
    });

    const mapTooltip = addTooltip();

    dotsGroup
      .selectAll("circle")
      .data(dots)
      .enter()
      .append("circle")
      .attr("class", "map-dot")
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y)
      .attr("r", 0)
      .attr("fill", (d) => d.color)
      .style("pointer-events", "all")
      .on("mouseover", function (event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("r", dotSize * 2)
          .style("filter", "brightness(1.8)");
        flashMapTooltip(event, d.country, d.production);
      })
      .on("mousemove", (event, d) => {
        flashMapTooltip(event, d.country, d.production);
      })
      .on("mouseout", function () {
        d3.select(this)
          .transition()
          .duration(300)
          .attr("r", dotSize)
          .style("filter", "brightness(1)");
        mapTooltip.style("opacity", 0);
      })
      .transition()
      .duration(800)
      .delay(() => Math.random() * 1500)
      .attr("r", dotSize);

    setTimeout(() => dropMapCallouts(svg, projection, width, height), 2000);
  } catch (e) {
    console.error("Error loading map:", e);
    spawnDottedFallback(svg, width, height);
  }

  const gradientColors = mapColors.join(", ");
  const legendBar = d3.select("#map-legend-bar");
  legendBar.style("background", `linear-gradient(to right, ${gradientColors})`);

  legendBar
    .style("opacity", 0)
    .style("transform", "scaleX(0)")
    .transition()
    .duration(1000)
    .delay(1500)
    .style("opacity", 1)
    .style("transform", "scaleX(1)");

  const legendLabels = document.querySelectorAll(".legend-label");
  if (legendLabels.length >= 2) {
    legendLabels[0].textContent = "0m";
    legendLabels[1].textContent = "100m";

    d3.selectAll(".legend-label")
      .style("opacity", 0)
      .transition()
      .duration(600)
      .delay(1800)
      .style("opacity", 1);
  }

  d3.select(".legend-title")
    .style("opacity", 0)
    .transition()
    .duration(600)
    .delay(1600)
    .style("opacity", 1);

  d3.select(".no-data-label")
    .style("opacity", 0)
    .transition()
    .duration(600)
    .delay(1900)
    .style("opacity", 1);
}

function dropMapCallouts(svg, projection, width, height) {
  const getProduction = (code) => {
    const val = productionData[code];
    return val ? `${(val / 1_000_000).toFixed(1)}M tonnes` : null;
  };

  const allCallouts = [
    {
      name: "China",
      code: "CHN",
      coords: [105, 35],
      offset: [1, 0],
      color: "#ff5a5f",
      desc: "world's largest producer",
      labelPos: [width - 80, height * 0.4],
    },
    {
      name: "United States",
      code: "USA",
      coords: [-95, 37],
      offset: [-1, 0],
      color: "#4ecdc4",
      desc: "second largest producer",
      labelPos: [10, height * 0.48],
    },
    {
      name: "Brazil",
      code: "BRA",
      coords: [-47, -10],
      offset: [-1, 0],
      color: "#ffa94d",
      desc: "major beef exporter",
      labelPos: [30, height * 0.68],
    },
    {
      name: "India",
      code: "IND",
      coords: [78, 22],
      offset: [1, 0],
      color: "#6bcb77",
      desc: "growing rapidly",
      labelPos: [width - 390, height * 0.52],
    },
    {
      name: "Russia",
      code: "RUS",
      coords: [105, 62],
      offset: [1, 0],
      color: "#b794f6",
      desc: "major producer",
      labelPos: [width - 80, height * 0.24],
    },
    {
      name: "United Kingdom",
      code: "GBR",
      coords: [-2, 54],
      offset: [-1, 0],
      color: "#ffd93d",
      desc: "European producer",
      labelPos: [360, height * 0.3],
    },
    {
      name: "Australia",
      code: "AUS",
      coords: [135, -27],
      offset: [1, 0],
      color: "#74c0fc",
      desc: "beef & sheep exports",
      labelPos: [width - 370, height * 0.68],
    },
    {
      name: "Canada",
      code: "CAN",
      coords: [-106, 56],
      offset: [-1, 0],
      color: "#ff6b9d",
      desc: "major exporter",
      labelPos: [10, height * 0.25],
    },
    {
      name: "South Africa",
      code: "ZAF",
      coords: [24, -29],
      offset: [-1, 0],
      color: "#c77dff",
      desc: "regional producer",
      labelPos: [480, height * 0.72],
    },
  ];

  const callouts = allCallouts.filter((c) => getProduction(c.code) !== null);

  const calloutsGroup = svg.append("g").attr("class", "callouts");

  callouts.forEach((callout, i) => {
    const production = getProduction(callout.code);
    const [cx, cy] = projection(callout.coords);
    const isLeft = callout.offset[0] < 0;

    let labelX, labelY;

    if (callout.labelPos) {
      [labelX, labelY] = callout.labelPos;
    } else {
      labelY = height * 0.2 + i * (height * 0.12);
      labelX = isLeft ? width * 0.06 : width - width * 0.04;
    }

    setTimeout(() => {
      const midX = isLeft ? cx - 50 : cx + 50;
      const linePath = `M${cx},${cy} Q${midX},${(cy + labelY) / 2} ${
        labelX + (isLeft ? 80 : -80)
      },${labelY}`;

      const line = calloutsGroup
        .append("path")
        .attr("class", "callout-line")
        .attr("stroke", callout.color)
        .attr("stroke-opacity", 0.6)
        .attr("d", `M${cx},${cy} L${cx},${cy}`);
      line.transition().duration(600).attr("d", linePath);

      calloutsGroup
        .append("circle")
        .attr("class", "callout-dot")
        .attr("cx", cx)
        .attr("cy", cy)
        .attr("r", 0)
        .attr("fill", callout.color)
        .attr("filter", "url(#glow)")
        .style("pointer-events", "none")
        .transition()
        .duration(400)
        .attr("r", 5);

      const labelGroup = calloutsGroup
        .append("g")
        .attr("transform", `translate(${labelX},${labelY})`)
        .style("opacity", 0);

      labelGroup
        .append("text")
        .attr("class", "callout-title")
        .attr("fill", callout.color)
        .attr("text-anchor", isLeft ? "start" : "end")
        .text(callout.name);
      labelGroup
        .append("text")
        .attr("class", "callout-text")
        .attr("y", 20)
        .attr("text-anchor", isLeft ? "start" : "end")
        .text(callout.desc);
      labelGroup
        .append("text")
        .attr("class", "callout-text")
        .attr("y", 36)
        .attr("text-anchor", isLeft ? "start" : "end")
        .style("font-weight", "600")
        .style("fill", "rgba(255,255,255,0.9)")
        .text(production);

      labelGroup.transition().duration(400).style("opacity", 1);
    }, i * 250);
  });
}

function spawnDottedFallback(svg, width, height) {
  const dotSize = 3;
  const spacing = 10;
  for (let x = 100; x < width - 100; x += spacing) {
    for (let y = 100; y < height - 100; y += spacing) {
      svg
        .append("circle")
        .attr("cx", x)
        .attr("cy", y)
        .attr("r", 0)
        .attr("fill", mapColors[2])
        .attr("opacity", 0.4)
        .transition()
        .delay(Math.random() * 1000)
        .duration(500)
        .attr("r", dotSize);
    }
  }
}

function renderBloomArena() {
  const container = document.getElementById("bloom-container");
  const animalSelect = document.getElementById("animalSelect");
  const viewSelect = document.getElementById("viewMode");
  const replayBtn = document.getElementById("animateBtn");

  if (!container || !animalSelect || !viewSelect || !replayBtn) return;

  const baseSize = 1400;
  const halfSize = baseSize / 2;
  const tooltip = addTooltip();
  let bloomData = null;

  const getScale = () => {
    const rect = container.getBoundingClientRect();
    const stage = Math.min(
      Math.max(rect.width || baseSize, 720),
      Math.max(rect.height || rect.width || baseSize, 720)
    );
    return Math.min(Math.max(stage / 1100, 0.72), 1.15);
  };

  const drawBloom = (animate = true) => {
    if (!bloomData) return;

    container.innerHTML = "";

    const svg = d3
      .select(container)
      .append("svg")
      .attr("viewBox", `${-halfSize} ${-halfSize} ${baseSize} ${baseSize}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .style("width", "100%")
      .style("height", "100%");

    const defs = svg.append("defs");
    const g = svg.append("g").attr("class", "bloom-main");
    const scale = getScale();
    const startOffset = 110 * scale;
    const ringBase = 180 * scale;
    const ringGap = 140 * scale;
    const labelDistance = 520 * scale;
    const petalBaseWidth = 30 * scale;
    const particleBase = 360 * scale;

    const entries = Object.entries(bloomData).filter(
      ([, value]) => Array.isArray(value?.years) && value.years.length
    );

    const selected =
      animalSelect.value === "all"
        ? entries
        : entries.filter(([key]) => key === animalSelect.value);

    const categories = selected.length ? selected : entries;
    if (!categories.length) return;

    const angleStep = (Math.PI * 2) / categories.length;

    [1, 2, 3].forEach((i) => {
      g.append("circle")
        .attr("class", "decorative-ring")
        .attr("r", ringBase + i * ringGap)
        .attr("fill", "none")
        .attr("stroke", "rgba(255, 216, 155, 0.12)")
        .attr("stroke-width", 1.2)
        .attr("stroke-dasharray", "5,12")
        .style("animation-delay", `${i * 0.4}s`);
    });

    const centerGroup = g.append("g").attr("class", "center-circle");
    const centerGradient = defs
      .append("radialGradient")
      .attr("id", "bloom-center-gradient");

    centerGradient
      .append("stop")
      .attr("offset", "0%")
      .attr("stop-color", "#ffd89b");
    centerGradient
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", "#1c2c44");

    centerGroup
      .append("circle")
      .attr("r", 0)
      .attr("fill", "url(#bloom-center-gradient)")
      .transition()
      .duration(900)
      .attr("r", 90 * scale);

    centerGroup
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", "10")
      .style("font-size", `${18 * scale}px`)
      .style("font-style", "italic")
      .style("fill", "#fff")
      .style("opacity", 0)
      .text("Farm Output")
      .transition()
      .delay(500)
      .duration(600)
      .style("opacity", 1);

    centerGroup
      .append("text")
      .attr("text-anchor", "middle")
      .attr("dy", `${32 * scale}`)
      .style("font-size", `${16 * scale}px`)
      .style("font-weight", "bold")
      .style("fill", "#fff")
      .style("opacity", 0)
      .text("2000-2022")
      .transition()
      .delay(650)
      .duration(600)
      .style("opacity", 1);

    const particleCount = Math.round(28 * scale);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const distance = particleBase + Math.random() * (120 * scale);
      const x = Math.cos(angle) * distance;
      const y = Math.sin(angle) * distance;

      g.append("circle")
        .attr("class", "feed-particle")
        .attr("cx", x)
        .attr("cy", y)
        .attr("r", 0)
        .attr("fill", "#ffd89b")
        .transition()
        .delay(650 + i * 22)
        .duration(520)
        .attr("r", 2 + Math.random() * 2.6)
        .style("opacity", 0.32);
    }

    categories.forEach(([key, categoryData], catIndex) => {
      const baseAngle = angleStep * catIndex;
      const petalCount = categoryData.years.length;
      const petalAngleStep = (Math.PI * 0.7) / petalCount;

      const categoryGroup = g.append("g").attr("class", "category-group");

      categoryData.years.forEach((yearData, yearIndex) => {
        const angle = baseAngle + (yearIndex - petalCount / 2) * petalAngleStep;
        const mode = viewSelect.value === "growth" ? "growth" : "production";
        const rawValue =
          mode === "production" ? yearData.production : yearData.growth;
        const value = Number.isFinite(rawValue) ? rawValue : 0;
        const length =
          mode === "production"
            ? 120 * scale + (value / (key === "milk" ? 3 : 1)) * scale
            : 150 * scale + value * 1.9 * scale;
        const width =
          petalBaseWidth + (value / (key === "milk" ? 22 : 6)) * scale;

        const colors = tuneBloomColor(yearData.year);
        const gradId = `bloom-grad-${key}-${yearData.year}-${yearIndex}-${catIndex}`;
        const grad = defs
          .append("linearGradient")
          .attr("id", gradId)
          .attr("x1", "0%")
          .attr("y1", "0%")
          .attr("x2", "0%")
          .attr("y2", "100%");

        grad
          .append("stop")
          .attr("offset", "0%")
          .attr("stop-color", colors.start);
        grad
          .append("stop")
          .attr("offset", "60%")
          .attr("stop-color", colors.end);
        grad
          .append("stop")
          .attr("offset", "100%")
          .attr("stop-color", "rgba(255, 255, 255, 0.12)");

        const petalGroup = categoryGroup
          .append("g")
          .attr("class", "petal-group")
          .attr("transform", `rotate(${(angle * 180) / Math.PI})`);

        const petal = petalGroup
          .append("path")
          .attr("class", "petal")
          .attr("d", forgeBloomPetalPath(0, 0, startOffset))
          .attr("fill", `url(#${gradId})`)
          .attr("stroke", "rgba(255, 255, 255, 0.3)")
          .attr("stroke-width", 1.4)
          .style("cursor", "pointer")
          .on("mouseenter", (event) => {
            d3.select(event.currentTarget)
              .transition()
              .duration(160)
              .attr("transform", "scale(1.05)");

            tooltip
              .style("display", "block")
              .style("opacity", 1)
              .style("left", `${event.pageX + 14}px`)
              .style("top", `${event.pageY - 14}px`)
              .html(
                `<div class="tooltip-title">${categoryData.name} • ${
                  yearData.year
                }</div>
                   <div class="tooltip-value">${value.toFixed(1)}${
                  mode === "production" ? "M tonnes" : "%"
                }</div>
                   <div class="tooltip-details">${
                     mode === "production"
                       ? "Production volume"
                       : "Growth since 2000"
                   }</div>`
              );
          })
          .on("mousemove", (event) => {
            tooltip
              .style("left", `${event.pageX + 14}px`)
              .style("top", `${event.pageY - 14}px`);
          })
          .on("mouseleave", () => {
            d3.select(petal.node())
              .transition()
              .duration(180)
              .attr("transform", "scale(1)");
            tooltip.style("opacity", 0).style("display", "none");
          });

        if (animate) {
          petal
            .transition()
            .delay(yearIndex * 120 + catIndex * 220)
            .duration(820)
            .ease(d3.easeElasticOut.period(0.42))
            .attr("d", forgeBloomPetalPath(length, width, startOffset));
        } else {
          petal.attr("d", forgeBloomPetalPath(length, width, startOffset));
        }

        const yearLabel = petalGroup
          .append("text")
          .attr("class", "year-label")
          .attr("text-anchor", "middle")
          .attr("y", startOffset + length - 28 * scale)
          .attr(
            "transform",
            `rotate(180) translate(0, ${
              -(startOffset + length - 28 * scale) * 2
            })`
          )
          .style("font-size", `${22 * scale}px`)
          .style("fill", "#fff")
          .style("opacity", 0)
          .text(yearData.year);

        const valueLabel = petalGroup
          .append("text")
          .attr("class", "value-label")
          .attr("text-anchor", "middle")
          .attr("y", startOffset + length - 6)
          .attr(
            "transform",
            `rotate(180) translate(0, ${-(startOffset + length - 6) * 2})`
          )
          .style("font-size", `${15 * scale}px`)
          .style("fill", "#fff")
          .style("opacity", 0)
          .text(
            mode === "production"
              ? `${value.toFixed(0)}M`
              : `${value > 0 ? "+" : ""}${value.toFixed(1)}%`
          );

        const delay = yearIndex * 120 + catIndex * 220 + 320;
        if (animate) {
          yearLabel.transition().delay(delay).duration(420).style("opacity", 1);
          valueLabel
            .transition()
            .delay(delay + 100)
            .duration(420)
            .style("opacity", 0.9);
        } else {
          yearLabel.style("opacity", 1);
          valueLabel.style("opacity", 0.9);
        }
      });

      const labelAngle = baseAngle;
      const labelGroup = categoryGroup
        .append("g")
        .attr(
          "transform",
          `rotate(${
            (labelAngle * 180) / Math.PI
          }) translate(0, ${-labelDistance})`
        )
        .style("opacity", 0);

      labelGroup
        .append("text")
        .attr("class", "category-label")
        .attr("text-anchor", "middle")
        .attr("dy", `${22 * scale}`)
        .style("font-size", `${24 * scale}px`)
        .style("fill", "#ffd89b")
        .text(categoryData.name);

      labelGroup
        .transition()
        .delay(catIndex * 220 + 520)
        .duration(520)
        .style("opacity", 1);
    });
  };

  const loadBloomData = async () => {
    try {
      const data = await d3.json("data/faostat-data.json");
      bloomData =
        data && Object.keys(data || {}).length
          ? data
          : stashBloomFallbackData();
    } catch (e) {
      console.warn("Falling back to default bloom data", e);
      bloomData = stashBloomFallbackData();
    }

    drawBloom(true);
  };

  animalSelect.addEventListener("change", () => drawBloom(true));
  viewSelect.addEventListener("change", () => drawBloom(true));
  replayBtn.addEventListener("click", () => drawBloom(true));

  window.addEventListener(
    "resize",
    cooldown(() => {
      drawBloom(false);
    }, 180)
  );

  loadBloomData();
}

function forgeBloomPetalPath(length, width, startY) {
  return `
      M 0,${startY}
      Q ${-width},${startY + length * 0.38} ${-width * 0.7},${
    startY + length * 0.68
  }
      Q ${-width * 0.32},${startY + length * 0.92} 0,${startY + length}
      Q ${width * 0.32},${startY + length * 0.92} ${width * 0.7},${
    startY + length * 0.68
  }
      Q ${width},${startY + length * 0.38} 0,${startY}
      Z
    `;
}

function tuneBloomColor(year) {
  if (year <= 2005) return { start: "#ff6b6b", end: "#ee5a6f" };
  if (year <= 2010) return { start: "#f4a261", end: "#e76f51" };
  if (year <= 2015) return { start: "#ffd166", end: "#f9c74f" };
  if (year <= 2020) return { start: "#90e0ef", end: "#00b4d8" };
  return { start: "#4ecdc4", end: "#06ffa5" };
}

function stashBloomFallbackData() {
  return {
    chicken: {
      name: "Chicken Meat",
      years: [
        { year: 2000, production: 58, growth: 0 },
        { year: 2003, production: 67, growth: 15.5 },
        { year: 2006, production: 78, growth: 34.5 },
        { year: 2009, production: 88, growth: 51.7 },
        { year: 2012, production: 100, growth: 72.4 },
        { year: 2015, production: 112, growth: 93.1 },
        { year: 2018, production: 123, growth: 112.1 },
        { year: 2020, production: 130, growth: 124.1 },
        { year: 2022, production: 137, growth: 136.2 },
      ],
    },
    pig: {
      name: "Pig Meat",
      years: [
        { year: 2000, production: 89, growth: 0 },
        { year: 2003, production: 98, growth: 10.1 },
        { year: 2006, production: 102, growth: 14.6 },
        { year: 2009, production: 109, growth: 22.5 },
        { year: 2012, production: 113, growth: 27.0 },
        { year: 2015, production: 119, growth: 33.7 },
        { year: 2018, production: 120, growth: 34.8 },
        { year: 2020, production: 108, growth: 21.3 },
        { year: 2022, production: 123, growth: 38.2 },
      ],
    },
    cattle: {
      name: "Cattle Meat",
      years: [
        { year: 2000, production: 57, growth: 0 },
        { year: 2003, production: 60, growth: 5.3 },
        { year: 2006, production: 63, growth: 10.5 },
        { year: 2009, production: 65, growth: 14.0 },
        { year: 2012, production: 66, growth: 15.8 },
        { year: 2015, production: 68, growth: 19.3 },
        { year: 2018, production: 69, growth: 21.1 },
        { year: 2020, production: 69, growth: 21.1 },
        { year: 2022, production: 69, growth: 21.1 },
      ],
    },
    milk: {
      name: "Cattle Milk",
      years: [
        { year: 2000, production: 490, growth: 0 },
        { year: 2003, production: 520, growth: 6.1 },
        { year: 2006, production: 560, growth: 14.3 },
        { year: 2009, production: 600, growth: 22.4 },
        { year: 2012, production: 640, growth: 30.6 },
        { year: 2015, production: 680, growth: 38.8 },
        { year: 2018, production: 720, growth: 46.9 },
        { year: 2020, production: 740, growth: 51.0 },
        { year: 2022, production: 753, growth: 53.7 },
      ],
    },
    eggs: {
      name: "Hen Eggs",
      years: [
        { year: 2000, production: 51, growth: 0 },
        { year: 2003, production: 58, growth: 13.7 },
        { year: 2006, production: 63, growth: 23.5 },
        { year: 2009, production: 69, growth: 35.3 },
        { year: 2012, production: 75, growth: 47.1 },
        { year: 2015, production: 80, growth: 56.9 },
        { year: 2018, production: 85, growth: 66.7 },
        { year: 2020, production: 87, growth: 70.6 },
        { year: 2022, production: 87, growth: 70.6 },
      ],
    },
  };
}

function buildMarimekkoGrid() {
  const container = d3.select("#marimekko-chart");
  container.select(".loading").remove();

  container.style("opacity", 0).transition().duration(800).style("opacity", 1);

  const margin = { top: 40, right: 120, bottom: 80, left: 40 };
  const box = container.node().getBoundingClientRect();
  const rawWidth = box && box.width ? box.width : 0;
  const rawHeight = box && box.height ? box.height : 0;
  const containerWidth = Math.max(rawWidth, 900);
  const containerHeight = Math.max(rawHeight, 420);

  container
    .style("width", `${containerWidth}px`)
    .style("min-width", "900px")
    .style("height", `${containerHeight}px`);
  const width = containerWidth - margin.left - margin.right;
  const height = containerHeight - margin.top - margin.bottom;

  const svg = container
    .append("svg")
    .attr("width", containerWidth)
    .attr("height", containerHeight)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const total = d3.sum(proteinData, (d) => d.value);

  const changes = proteinData.map((d) => d.change);
  const minChange = d3.min(changes);
  const maxChange = d3.max(changes);
  const maxAbsChange = Math.max(Math.abs(minChange), Math.abs(maxChange));

  const heightScale = d3
    .scaleLinear()
    .domain([0, maxAbsChange])
    .range([0, height * 0.85]);

  const colorScale = d3
    .scaleLinear()
    .domain([minChange, 0, maxChange])
    .range(["#ffa94d", "#ffffff", "#ffd966"]);

  const minWidth = 60;
  const preliminaryWidths = proteinData.map((d) => {
    const proportionalWidth = (d.value / total) * width;
    return Math.max(proportionalWidth, minWidth);
  });

  const totalWidthWithMin = d3.sum(preliminaryWidths);

  const scaleFactor = totalWidthWithMin > width ? width / totalWidthWithMin : 1;

  let xOffset = 0;
  const blocks = [];

  proteinData.forEach((d, i) => {
    const blockWidth = preliminaryWidths[i] * scaleFactor;
    const changePercent = Math.abs(d.change);
    const topHeight = heightScale(changePercent);
    const bottomHeight = height - topHeight;

    blocks.push({
      x: xOffset,
      width: blockWidth,
      topHeight: topHeight,
      bottomHeight: bottomHeight,
      data: d,
    });

    xOffset += blockWidth;
  });

  const marimekkoTooltip = addTooltip();

  blocks.forEach((block, i) => {
    svg
      .append("rect")
      .attr("class", "protein-block protein-block-bottom")
      .attr("x", block.x)
      .attr("y", height)
      .attr("width", block.width)
      .attr("height", 0)
      .attr("fill", "#5d4a7e")
      .attr("stroke", "#5d4a7e")
      .attr("stroke-width", 3)
      .on("mouseover", function (event) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("stroke", "#8a7aae")
          .attr("stroke-width", 5)
          .style("filter", "brightness(1.3)");
        d3.select(this.nextSibling)
          .transition()
          .duration(200)
          .attr("stroke-width", 5)
          .style("filter", "brightness(1.3)");
        flashProteinTooltip(event, block.data);
      })
      .on("mousemove", (event) => flashProteinTooltip(event, block.data))
      .on("mouseout", function () {
        d3.select(this)
          .transition()
          .duration(300)
          .attr("stroke", "#5d4a7e")
          .attr("stroke-width", 3)
          .style("filter", "brightness(1)");
        if (this.nextSibling) {
          d3.select(this.nextSibling)
            .transition()
            .duration(300)
            .attr("stroke-width", 3)
            .style("filter", "brightness(1)");
        }
        marimekkoTooltip.style("opacity", 0);
      })
      .transition()
      .duration(1000)
      .delay(i * 100)
      .attr("y", block.topHeight)
      .attr("height", block.bottomHeight);

    const topColor = colorScale(block.data.change);
    svg
      .append("rect")
      .attr("class", "protein-block protein-block-top")
      .attr("x", block.x)
      .attr("y", 0)
      .attr("width", block.width)
      .attr("height", 0)
      .attr("fill", topColor)
      .attr("stroke", topColor)
      .attr("stroke-width", 3)
      .on("mouseover", function (event) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr("stroke-width", 5)
          .style("filter", "brightness(1.3)");
        d3.select(this.previousSibling)
          .transition()
          .duration(200)
          .attr("stroke", "#8a7aae")
          .attr("stroke-width", 5)
          .style("filter", "brightness(1.3)");
        flashProteinTooltip(event, block.data);
      })
      .on("mousemove", (event) => flashProteinTooltip(event, block.data))
      .on("mouseout", function () {
        d3.select(this)
          .transition()
          .duration(300)
          .attr("stroke-width", 3)
          .style("filter", "brightness(1)");
        if (this.previousSibling) {
          d3.select(this.previousSibling)
            .transition()
            .duration(300)
            .attr("stroke", "#5d4a7e")
            .attr("stroke-width", 3)
            .style("filter", "brightness(1)");
        }
        marimekkoTooltip.style("opacity", 0);
      })
      .transition()
      .duration(1000)
      .delay(i * 100)
      .attr("height", block.topHeight);

    const midY = block.topHeight / 2;
    const labelText = `${
      block.data.change > 0 ? "+" : ""
    }${block.data.change.toFixed(0)}%`;

    if (block.topHeight > 15 && block.width > 35) {
      svg
        .append("text")
        .attr("class", "reduction-label")
        .attr("x", block.x + block.width / 2)
        .attr("y", midY)
        .attr("dy", "0.35em")
        .attr("fill", "#2a2440")
        .text(labelText)
        .style("opacity", 0)
        .transition()
        .delay(i * 100 + 1000)
        .duration(500)
        .style("opacity", 1);
    } else {
      svg
        .append("text")
        .attr("class", "reduction-label")
        .attr("x", block.x + block.width / 2)
        .attr("y", -10)
        .attr("dy", "0.35em")
        .attr("fill", "#ffffff")
        .attr("font-size", "1rem")
        .text(labelText)
        .style("opacity", 0)
        .transition()
        .delay(i * 100 + 1000)
        .duration(500)
        .style("opacity", 1);
    }

    svg
      .append("text")
      .attr("class", "protein-label")
      .attr("x", block.x + block.width / 2)
      .attr("y", height + 25)
      .attr("text-anchor", "middle")
      .text(block.data.name)
      .style("opacity", 0)
      .transition()
      .delay(i * 100 + 1200)
      .duration(500)
      .style("opacity", 1);

    svg
      .append("text")
      .attr("class", "value-label")
      .attr("x", block.x + block.width / 2)
      .attr("y", height + 45)
      .attr("text-anchor", "middle")
      .text(`${block.data.value.toFixed(1)}g`)
      .style("opacity", 0)
      .transition()
      .delay(i * 100 + 1300)
      .duration(500)
      .style("opacity", 1);
  });

  svg
    .append("text")
    .attr("class", "value-label")
    .attr("x", 10)
    .attr("y", height + 65)
    .attr("text-anchor", "start")
    .text("width = avg. protein consumption")
    .style("opacity", 0)
    .transition()
    .delay(1500)
    .duration(500)
    .style("opacity", 1);
}

function flashProteinTooltip(event, data) {
  const tooltip = addTooltip();

  tooltip
    .html(
      `<div class="tooltip-title">${
        data.name
      }</div><div class="tooltip-value">${
        data.change > 0 ? "+" : ""
      }${data.change.toFixed(
        1
      )}% change</div><div class="tooltip-details">Avg: ${data.value.toFixed(
        2
      )}g protein/day</div>`
    )
    .style("opacity", 1)
    .style("left", `${event.pageX + 12}px`)
    .style("top", `${event.pageY - 12}px`);
}

function flashMapTooltip(event, country, production) {
  const tooltip = addTooltip();
  const productionText = production
    ? `${(production / 1_000_000).toFixed(2)} million tonnes`
    : "No data available";

  tooltip
    .html(
      `<div class="tooltip-title">${country}</div><div class="tooltip-value">${productionText}</div>`
    )
    .style("opacity", 1)
    .style("left", `${event.pageX + 12}px`)
    .style("top", `${event.pageY - 12}px`);
}

function animateMarimekkoBanner() {
  const marimekkoTitle = document.querySelector(".marimekko-title");
  const marimekkoSubtitle = document.querySelector(".marimekko-subtitle");

  if (marimekkoTitle) {
    d3.select(marimekkoTitle)
      .style("opacity", 0)
      .style("transform", "translateX(-50px)")
      .transition()
      .duration(1000)
      .style("opacity", 1)
      .style("transform", "translateX(0)");
  }

  if (marimekkoSubtitle) {
    d3.select(marimekkoSubtitle)
      .style("opacity", 0)
      .style("transform", "translateX(-50px)")
      .transition()
      .duration(1000)
      .delay(200)
      .style("opacity", 1)
      .style("transform", "translateX(0)");
  }
}
