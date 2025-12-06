// Helper: clamp a value
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

/* ===== HERO IMAGE CROSSFADE (PINNED) ===== */
(function heroScroll() {
  const hero = document.getElementById("hero");
  const happy = document.getElementById("happyImg");
  const horror = document.getElementById("horrorImg");
  const docEl = document.documentElement;

  function update() {
    const vh = window.innerHeight || docEl.clientHeight;
    const sectionTop = hero.offsetTop;
    const sectionHeight = hero.offsetHeight;
    const scrollY = window.scrollY || docEl.scrollTop;

    const maxScroll = Math.max(sectionHeight - vh, 1);
    const raw = (scrollY - sectionTop) / maxScroll;
    const progress = clamp(raw, 0, 1);

    const fadeStart = 0.1;
    const fadeEnd = 0.7;
    let t = 0;

    if (progress <= fadeStart) {
      t = 0;
    } else if (progress >= fadeEnd) {
      t = 1;
    } else {
      t = (progress - fadeStart) / (fadeEnd - fadeStart);
    }

    const happyOpacity = 1 - t;
    const horrorOpacity = t;

    happy.style.opacity = happyOpacity;
    horror.style.opacity = horrorOpacity;

    horror.style.transform = `scale(${1 + t * 0.06})`;
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();


/* ===== KILLING CLOCK ===== */
(function initKillingClock() {
  const deathText = d3.select("#death-count");
  const elapsedText = d3.select("#elapsed-seconds");
  
  if (deathText.empty()) return;

  const deathsPerSecond = 1953.2;
  const formatInt = d3.format(",.0f");
  const formatSecs = d3.format(",.0f");
  const formatPct = d3.format(".1%");

  const startTime = performance.now();
  d3.timer((now) => {
    const elapsedSeconds = (now - startTime) / 1000;
    const estimatedDeaths = elapsedSeconds * deathsPerSecond;
    deathText.text(formatInt(estimatedDeaths));
    const secsRounded = Math.floor(elapsedSeconds);
    elapsedText.text(`${formatSecs(secsRounded)} seconds`);
  });

  const svgClock = d3.select("#daily-viz");
  if (svgClock.empty()) return;

  const widthClock = svgClock.node().getBoundingClientRect().width - 60;
  const heightClock = +svgClock.attr("height");
  const marginClock = { top: 26, right: 30, bottom: 26, left: 30 };
  const barWidth = widthClock;
  const barHeight = 20;
  const gClock = svgClock.append("g")
    .attr("transform", `translate(${marginClock.left}, ${marginClock.top})`);

  gClock.append("rect")
    .attr("x", 0)
    .attr("y", 20)
    .attr("width", barWidth)
    .attr("height", barHeight)
    .attr("rx", 10)
    .attr("ry", 10)
    .attr("fill", "#1a1b20");

  const progressRect = gClock.append("rect")
    .attr("x", 0)
    .attr("y", 20)
    .attr("width", 0)
    .attr("height", barHeight)
    .attr("rx", 10)
    .attr("ry", 10)
    .attr("fill", "url(#grad-red-clock)");

  const defsClock = svgClock.append("defs");
  const gradientClock = defsClock.append("linearGradient")
    .attr("id", "grad-red-clock")
    .attr("x1", "0%").attr("y1", "0%")
    .attr("x2", "100%").attr("y2", "0%");
  gradientClock.append("stop").attr("offset", "0%").attr("stop-color", "#ff5555");
  gradientClock.append("stop").attr("offset", "100%").attr("stop-color", "#ff9b71");

  gClock.append("text")
    .attr("class", "progress-label")
    .attr("x", 0)
    .attr("y", 8)
    .text("Animals killed worldwide today");

  const progressText = gClock.append("text")
    .attr("class", "progress-text")
    .attr("x", 0)
    .attr("y", 62)
    .text("");

  const percentText = gClock.append("text")
    .attr("class", "progress-text")
    .attr("x", barWidth)
    .attr("y", 62)
    .attr("text-anchor", "end")
    .text("");

  function getSecondsSinceMidnightUTC(date) {
    const utcMidnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return (date.getTime() - utcMidnight) / 1000;
  }

  const secondsInDay = 24 * 60 * 60;
  d3.timer(() => {
    const now = new Date();
    const secondsToday = getSecondsSinceMidnightUTC(now);
    const fracOfDay = secondsToday / secondsInDay;
    const deathsToday = deathsPerSecond * secondsToday;
    const pctOfDay = secondsToday / secondsInDay;
    const currentWidth = barWidth * Math.min(fracOfDay, 1);
    progressRect.attr("width", currentWidth);
    progressText.text(`${formatInt(deathsToday)} animals killed so far today`);
    percentText.text(`${formatPct(pctOfDay)} of today's killing already done`);
  });
})();

/* ===== PICTOGRAM BUILD WITH IMAGE ICONS ===== */
(function buildPictogram() {
  const container = document.getElementById("cowPictogram");
  if (!container) return;

  const total = 100;
  const factoryCount = 75;

  // Create grid using divs and img tags
  const grid = document.createElement('div');
  grid.className = 'pictogram-grid';

  for (let i = 0; i < total; i++) {
    const img = document.createElement('img');
    img.className = 'cow-icon';
    
    // Use cow images as icons
    if (i < factoryCount) {
      img.src = 'images/red_cow.png';
      img.alt = 'Factory farmed cow';
    } else {
      img.src = 'images/green_cow.png';
      img.alt = 'Free range cow';
    }
    
    // Stagger the animation delay
    img.style.animationDelay = `${i * 0.015}s`;
    
    grid.appendChild(img);
  }

  container.appendChild(grid);
})();

/* ===== CARD FLIP + SLIDE UP ON EXIT ===== */
(function statsScrollFlip() {
  const section = document.getElementById("stats");
  if (!section) return;

  const sticky = document.getElementById("statsSticky");
  const front = document.getElementById("statFront");
  const back = document.getElementById("statBack");
  const docEl = document.documentElement;

  function update() {
    const vh = window.innerHeight || docEl.clientHeight;
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const scrollY = window.scrollY || docEl.scrollTop;

    // start and end of the "pinned" window for this section
    const start = sectionTop;
    const end = sectionTop + sectionHeight - vh;

    // toggle fixed positioning for the sticky wrapper
    if (scrollY >= start && scrollY <= end) {
      sticky.classList.add("is-fixed");
      sticky.classList.remove("slide-up");
    } else if (scrollY < start) {
      sticky.classList.remove("is-fixed");
      sticky.classList.remove("slide-up");
    } else {
      // scrolled past = slide up
      sticky.classList.add("slide-up");
    }

    // progress from 0 to 1 while in this section's scroll window
    const maxScroll = Math.max(end - start, 1);
    const raw = (scrollY - start) / maxScroll;
    const progress = clamp(raw, 0, 1);

    // text card -> flip -> pictogram card
    const flipStart = 0.25;  // 0–25% = text stays still
    const flipEnd = 0.75;    // 25–75% = flip
    let t = 0;

    if (progress <= flipStart) {
      t = 0;
    } else if (progress >= flipEnd) {
      t = 1;
    } else {
      t = (progress - flipStart) / (flipEnd - flipStart);
    }

    const angle = 180 * t;

    // Keeping card centered
    front.style.transform = `translate(-50%, -50%) rotateY(${-angle}deg)`;
    back.style.transform = `translate(-50%, -50%) rotateY(${180 - angle}deg)`;

    // After flip, reveal cows with staggered animation
    if (t > 0.4) {
      section.classList.add("cows-visible");
    } else {
      section.classList.remove("cows-visible");
    }
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

/* ===== CAGE RINGS RADIAL CHART (GLOBAL SHARE) ===== */
(function initCageRings() {
  const svg = d3.select("#cage-viz");
  if (svg.empty()) return;

  const csvFile =
    "data/Sentience Institute Global Farmed & Factory Farmed Animals Estimates - Estimates.csv";

  d3.text(csvFile)
    .then((raw) => {
      const lines = raw.split(/\r?\n/);

      const headerIndex = lines.findIndex((l) =>
        l.includes("2012 FAO data")
      );
      if (headerIndex < 0) {
        console.error("Could not find header row with '2012 FAO data'.");
        return;
      }

      const tableLines = [];
      for (let i = headerIndex; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();
        if (trimmed.startsWith("*") || trimmed.startsWith("SOURCES")) break;
        if (!trimmed) continue;
        tableLines.push(line);
      }

      const tableCsv = tableLines.join("\n");

      const table = d3.csvParse(tableCsv, (row) => {
        const keys = Object.keys(row);
        const out = {};

        const firstKey = keys[0];
        out.Category = (row[firstKey] || "").trim();

        for (let i = 1; i < keys.length; i++) {
          const k = keys[i];
          let v = (row[k] || "").toString().trim();

          if (!v) {
            out[k] = null;
            continue;
          }

          if (v.includes("%")) {
            out[k] = parseFloat(v.replace("%", ""));
          } else {
            const cleaned = v.replace(/,/g, "");
            const num = Number(cleaned);
            out[k] = isNaN(num) ? null : num;
          }
        }

        return out;
      });

      const col2019 = "2019 estimated****";

      function getValContains(partialLabel, col) {
        const row = table.find((d) =>
          d.Category.toLowerCase().includes(partialLabel.toLowerCase())
        );
        return row && row[col] != null ? row[col] : null;
      }

      const landPctRaw = getValContains(
        "Percent farmed land animals",
        col2019
      );
      const allPctRaw = getValContains(
        "Percent all farmed vertebrates",
        col2019
      );

      if (landPctRaw == null || allPctRaw == null) {
        console.error("Could not find needed percentage rows:", table);
        return;
      }

      const pctLand = landPctRaw / 100;
      const pctAll = allPctRaw / 100;

      drawCageRadial(svg, pctLand, pctAll);
    })
    .catch((err) => {
      console.error("Error loading CSV text:", err);
    });

  function drawCageRadial(svg, pctLand, pctAll) {
    const fmtPercent = d3.format(".0%");

    const width = svg.node().getBoundingClientRect().width || 520;
    const height = +svg.attr("height") || 520;

    svg.attr("viewBox", `0 0 ${width} ${height}`);

    const centerX = width / 2;
    const centerY = height / 2 + 10;

    const g = svg
      .append("g")
      .attr("transform", `translate(${centerX}, ${centerY})`);

    const innerRadius = 80;
    const ringThickness = 48;

    const arc = d3
      .arc()
      .startAngle(0)
      .cornerRadius(18);

    const twoPi = Math.PI * 2;

    const rings = [
      {
        key: "all",
        label: "All farmed vertebrates",
        percent: pctAll,
        color: "#ff6b6b",
        radius: innerRadius + ringThickness * 1.7,
        description:
          "Includes all farmed vertebrates: land animals (cows, pigs, chickens, sheep, goats, ducks, turkeys, etc.) plus farmed fish such as salmon, carp, tilapia, catfish and others."
      },
      {
        key: "land",
        label: "Land farm animals",
        percent: pctLand,
        color: "#f7b267",
        radius: innerRadius + ringThickness * 0.4,
        description:
          "Includes farmed land vertebrates such as chickens, broiler hens, egg-laying hens, pigs, cows, cattle, sheep, goats, ducks, turkeys and other birds raised for meat, milk or eggs."
      }
    ];

    const tooltip = d3
      .select("body")
      .append("div")
      .attr("id", "cage-tooltip")
      .style("position", "fixed")
      .style("pointer-events", "none")
      .style("background", "rgba(15, 15, 20, 0.95)")
      .style("color", "#f8f5f2")
      .style("padding", "8px 10px")
      .style("border-radius", "8px")
      .style("font-size", "0.8rem")
      .style("max-width", "260px")
      .style("line-height", "1.4")
      .style("box-shadow", "0 10px 20px rgba(0, 0, 0, 0.4)")
      .style("opacity", 0)
      .style("z-index", 9999);

    g.selectAll(".ring-bg")
      .data(rings)
      .enter()
      .append("path")
      .attr("class", "ring-bg")
      .attr("d", (d) =>
        arc({
          innerRadius: d.radius - ringThickness / 2,
          outerRadius: d.radius + ringThickness / 2,
          endAngle: twoPi
        })
      )
      .attr("fill", "#1a1b20");

    g.selectAll(".ring-val")
      .data(rings)
      .enter()
      .append("path")
      .attr("class", "ring-val")
      .attr("d", (d) =>
        arc({
          innerRadius: d.radius - ringThickness / 2,
          outerRadius: d.radius + ringThickness / 2,
          endAngle: twoPi * d.percent
        })
      )
      .attr("fill", (d) => d.color)
      .on("mouseover", function (event, d) {
        tooltip
          .style("opacity", 1)
          .html(
            `<strong>${d.label}</strong><br>` +
              `Approximately <strong>${fmtPercent(
                d.percent
              )}</strong> of this group live in factory farms.<br><br>` +
              `<strong>Includes:</strong> ${d.description}`
          );
      })
      .on("mousemove", function (event) {
        tooltip
          .style("left", event.clientX + 12 + "px")
          .style("top", event.clientY + 12 + "px");
      })
      .on("mouseout", function () {
        tooltip.style("opacity", 0);
      });

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("y", -6)
      .attr("fill", "#ffffff")
      .attr("font-size", 16)
      .attr("font-weight", 600)
      .text("Share of animals");

    g.append("text")
      .attr("text-anchor", "middle")
      .attr("y", 18)
      .attr("fill", "#ffffff")
      .attr("font-size", 16)
      .attr("font-weight", 600)
      .text("in factory farms");

    const legendGroup = svg
      .append("g")
      .attr("transform", `translate(${centerX}, ${height - 40})`);

    const items = [
      { color: "#ff6b6b", label: "All farmed vertebrates" },
      { color: "#f7b267", label: "Land farm animals" }
    ];

    const itemGroup = legendGroup
      .selectAll(".cage-legend-item")
      .data(items)
      .enter()
      .append("g")
      .attr("class", "cage-legend-item")
      .attr("transform", (d, i) => `translate(${i === 0 ? -140 : 30}, 0)`);

    itemGroup
      .append("circle")
      .attr("r", 6)
      .attr("fill", (d) => d.color);

    itemGroup
      .append("text")
      .attr("x", 12)
      .attr("y", 4)
      .attr("fill", "#f8f5f2")
      .attr("font-size", 12)
      .text((d) => d.label);
  }
})();
