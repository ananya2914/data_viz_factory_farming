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

  const grid = document.createElement('div');
  grid.className = 'pictogram-grid';

  for (let i = 0; i < total; i++) {
    const img = document.createElement('img');
    img.className = 'cow-icon';
    
    if (i < factoryCount) {
      img.src = 'images/red_cow.png';
      img.alt = 'Factory farmed cow';
    } else {
      img.src = 'images/green_cow.png';
      img.alt = 'Free range cow';
    }
    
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

    const start = sectionTop;
    const end = sectionTop + sectionHeight - vh;

    if (scrollY >= start && scrollY <= end) {
      sticky.classList.add("is-fixed");
      sticky.classList.remove("slide-up");
    } else if (scrollY < start) {
      sticky.classList.remove("is-fixed");
      sticky.classList.remove("slide-up");
    } else {
      sticky.classList.add("slide-up");
    }

    const maxScroll = Math.max(end - start, 1);
    const raw = (scrollY - start) / maxScroll;
    const progress = clamp(raw, 0, 1);

    const flipStart = 0.25;
    const flipEnd = 0.75;
    let t = 0;

    if (progress <= flipStart) {
      t = 0;
    } else if (progress >= flipEnd) {
      t = 1;
    } else {
      t = (progress - flipStart) / (flipEnd - flipStart);
    }

    const angle = 180 * t;

    front.style.transform = `translate(-50%, -50%) rotateY(${-angle}deg)`;
    back.style.transform = `translate(-50%, -50%) rotateY(${180 - angle}deg)`;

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


//Sankey
const sankeyColorGradient = [
    { id: 'grad-green-orange', from: '#7CB342', to: '#FF8A65' },
    { id: 'grad-green-red', from: '#9CCC65', to: '#E53935' },
    { id: 'grad-blue-orange', from: '#29B6F6', to: '#FF8A65' },
    { id: 'grad-orange-red', from: '#FFA726', to: '#E53935' },
    { id: 'grad-yellow-red', from: '#FFCA28', to: '#B71C1C' },
    { id: 'grad-orange-darkred', from: '#FF8A65', to: '#C62828' }
  ];

const nodeMetadata = {
  'Feed Crops': { layer: 0, color: '#8FBC8F' },
  'Pasture Land': { layer: 0, color: '#90EE90' },
  'Water': { layer: 0, color: '#87CEEB' },
  'Energy': { layer: 0, color: '#FFE4B5' },
  'Antibiotics': { layer: 0, color: '#F0E68C' },
  'Cattle': { layer: 1, color: '#F4A460' },
  'Manure': { layer: 1, color: '#D2B48C' },
  'Poultry': { layer: 1, color: '#DEB887' },
  'Meat': { layer: 2, color: '#FFB6C1' },
  'Dairy': { layer: 2, color: '#FFB6C1' },
  'Methane': { layer: 2, color: '#F08080' },
  'N2O': { layer: 2, color: '#FA8072' },
  'Deforestation': { layer: 2, color: '#E9967A' },
  'Water Runoff': { layer: 2, color: '#F4A5A5' },
  'AMR & Health': { layer: 2, color: '#FFB4B4' },
  'Economic Impacts': { layer: 2, color: '#FFC1C1' }
};

function sankeyChart() {
  d3.csv("data/sankey_flows.csv").then(csvData => {
    const nodeNames = new Set();
    csvData.forEach(d => {
      nodeNames.add(d.source);
      nodeNames.add(d.target);
    });
    
    const nodes = Array.from(nodeNames).map((name, id) => ({
      id,
      name,
      layer: nodeMetadata[name]?.layer || 0,
      color: nodeMetadata[name]?.color || '#999'
    }));
    
    const nameToId = {};
    nodes.forEach(n => nameToId[n.name] = n.id);
    
    const links = csvData
      .filter(d => d.value && d.value.trim() !== '')
      .map(d => ({
        source: nameToId[d.source],
        target: nameToId[d.target],
        value: parseFloat(d.value)
      }));
    
    const sankeyDescription = {};
    csvData.forEach(d => {
      const key = `${d.source} -> ${d.target}`;
      sankeyDescription[key] = `${d.description} (${d.ref})`;
    });
    
    buildSankey({ nodes, links }, sankeyDescription);
  }).catch(error => {
    console.error("Error loading Sankey data:", error);
  });
}

function buildSankey(data, sankeyDescription) {
  d3.selectAll('.sankey-tooltip').remove();
  const container = document.getElementById('sankeyContainer');
  container.innerHTML = '';
  const margin = { top: 20, right: 140, bottom: 20, left: 140 };
  const width = Math.min(1100, container.clientWidth);
  const height = Math.min(Math.max(container.clientHeight * 0.85, 350), 500); 

  const svg = d3.select(container)
    .append('svg')
    .attr('width', width)
    .attr('height', height)
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('preserveAspectRatio', 'xMidYMid meet')
    .style('max-width', '100%')
    .style('height', 'auto')
    .style('display', 'block');

  const defs = svg.append('defs');
  const filter = defs.append('filter')
    .attr('id', 'glow')
    .attr('x', '-50%')
    .attr('y', '-50%')
    .attr('width', '200%')
    .attr('height', '200%');
  filter.append('feGaussianBlur')
    .attr('stdDeviation', '3')
    .attr('result', 'coloredBlur');

  const merged = filter.append('feMerge');
  merged.append('feMergeNode').attr('in', 'coloredBlur');
  merged.append('feMergeNode').attr('in', 'SourceGraphic');

  sankeyColorGradient.forEach(grad => {
    const gradients = defs.append('linearGradient')
      .attr('id', grad.id)
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '100%')
      .attr('y2', '0%');

    gradients.append('stop')
      .attr('offset', '0%')
      .attr('stop-color', grad.from)
      .attr('stop-opacity', 0.75);

    gradients.append('stop')
      .attr('offset', '100%')
      .attr('stop-color', grad.to)
      .attr('stop-opacity', 0.9);
  });

  const sankey = d3.sankey()
    .nodeId(d => d.id)
    .nodeWidth(18)
    .nodePadding(12)
    .extent([[margin.left, margin.top], [width - margin.right, height - margin.bottom]]);

  const { nodes, links } = sankey({
    nodes: data.nodes.map(d => Object.assign({}, d)),
    links: data.links.map(d => Object.assign({}, d))
  });

  function linkGradient(link) {
    const sourceName = link.source.name;
    const sourceLayer = link.source.layer;
    const targetLayer = link.target.layer;

    if (sourceLayer === 0 && targetLayer === 1) {
      if (sourceName.includes('Water')) return 'url(#grad-blue-orange)';
      if (sourceName.includes('Energy')) return 'url(#grad-orange-red)';
      if (sourceName.includes('Antibiotics')) return 'url(#grad-yellow-red)';
      return 'url(#grad-green-orange)';
    } else if (sourceLayer === 1 && targetLayer === 2) {
      return 'url(#grad-orange-darkred)';
    } else if (sourceLayer === 0 && targetLayer === 2) {
      return 'url(#grad-green-red)';
    }

    return link.source.color || '#8FBC8F';
  }

  const linkKeys = svg.append('g')
    .attr('class', 'links')
    .selectAll('path')
    .data(links)
    .join('path')
    .attr('d', d3.sankeyLinkHorizontal())
    .attr('stroke', d => linkGradient(d))
    .attr('stroke-width', d => Math.max(2, d.width))
    .attr('fill', 'none')
    .attr('opacity', 0.25)
    .style('mix-blend-mode', 'normal')
    .each(function (d, i) {
      const length = this.getTotalLength();
      d3.select(this)
        .attr('data-length', length)
        .attr('data-index', i)
        .style('stroke-dasharray', `${length} ${length}`)
        .style('stroke-dashoffset', length);
    })
    .on('mouseenter', function (event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('opacity', 1)
        .attr('stroke-width', d => Math.max(4, d.width + 5))
        .style('filter', 'url(#glow)');

      linkKeys.filter(l => l !== d)
        .transition()
        .duration(200)
        .attr('opacity', 0.15);

      const flowLink = `${d.source.name} -> ${d.target.name}`;
      const description = sankeyDescription[flowLink] || 'Resource flow';
      const resultLabel = d.target.layer === 2 ? 'Environmental Impact' : 'Process Flow';

      tooltipShow(event, `
        <div style="max-width: 300px;">
          <div style="font-size: 10px; text-transform: uppercase; color: #aaa; margin-bottom: 6px; letter-spacing: 0.08em;">
            ${resultLabel}
          </div>
          <div style="font-weight: 700; margin-bottom: 8px; font-size: 15px; color: var(--text-main);">
            ${d.source.name} -> ${d.target.name}
          </div>
          <div style="font-size: 24px; color: '#e6483a'; margin-bottom: 10px; font-weight: 800;">
            ${Math.round(d.value)}%
          </div>
          <div style="font-size: 12px; line-height: 1.6; color: #666;">
            ${description}
          </div>
        </div>
      `);
    })
    .on('mouseleave', function () {
      linkKeys
        .transition()
        .duration(300)
        .attr('opacity', 0.6)
        .attr('stroke-width', d => Math.max(2, d.width))
        .style('filter', 'none');
      tooltipHide();
    });

  const node = svg.append('g')
    .attr('class', 'nodes')
    .selectAll('g')
    .data(nodes)
    .join('g');

  node.append('rect')
    .attr('x', d => d.x0)
    .attr('y', d => d.y0)
    .attr('height', d => d.y1 - d.y0)
    .attr('width', d => d.x1 - d.x0)
    .attr('fill', d => d.color)
    .attr('stroke', d => d.layer === 2 ? '#e6483a' : '#fff')
    .attr('stroke-width', d => d.layer === 2 ? 3 : 2)
    .attr('opacity', 0)
    .attr('rx', 4)
    .on('mouseenter', function (event, d) {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('opacity', 1)
        .attr('stroke-width', d => d.layer === 2 ? 4 : 3)
        .style('filter', 'url(#glow)');

      linkKeys
        .transition()
        .duration(200)
        .attr('opacity', l => (l.source === d || l.target === d) ? 0.8 : 0.15);

      const total = d.sourceLinks.reduce((sum, l) => sum + l.value, 0) ||
        d.targetLinks.reduce((sum, l) => sum + l.value, 0);

      const nodeCategory = d.layer === 0 ? 'Input' : d.layer === 1 ? 'Process' : 'Impact';

      tooltipShow(event, `
        <div style="max-width: 240px;">
          <div style="font-size: 11px; text-transform: uppercase; color: #aaa; margin-bottom: 6px; letter-spacing: 0.08em;">
            ${nodeCategory}
          </div>
          <div style="font-weight: 700; margin-bottom: 6px; font-size: 16px;">
            ${d.name}
          </div>
          <div style="font-size: 24px; color: 'e6483a'; font-weight: 800;">
            ${Math.round(total)}%
          </div>
        </div>
      `);
    })
    .on('mouseleave', function () {
      d3.select(this)
        .transition()
        .duration(200)
        .attr('opacity', 0.9)
        .attr('stroke-width', d => d.layer === 2 ? 3 : 2)
        .style('filter', 'none');

      linkKeys
        .transition()
        .duration(300)
        .attr('opacity', 0.6);
      tooltipHide();
    });

  node.append('text')
    .attr('x', d => d.x0 < width / 2 ? d.x1 + 6 : d.x0 - 6)
    .attr('y', d => (d.y1 + d.y0) / 2)
    .attr('dy', '0.35em')
    .attr('text-anchor', d => d.x0 < width / 2 ? 'start' : 'end')
    .attr('font-size', '12px')
    .attr('font-weight', '600')
    .attr('fill', d => d.layer === 2 ? '#B71C1C' : '#2d2d2d')
    .attr('opacity', 0)
    .text(d => d.name);

  let animationStart = false;
  const docItem = document.documentElement;

  function scrollSankeyCard() {
    const section = document.getElementById('sankey');
    const sticky = document.getElementById('sankeySticky');
    const vh = window.innerHeight || docItem.clientHeight;
    const topSection = section.offsetTop;
    const heightSection = section.offsetHeight;
    const scrollY = window.scrollY || docItem.scrollTop;
    const start = topSection;
    const end = topSection + heightSection - vh;

    if (scrollY >= start && scrollY <= end) {
      sticky.classList.add('is-fixed');
      sticky.classList.remove('slide-up');
    } else if (scrollY < start) {
      sticky.classList.remove('is-fixed', 'slide-up');
    } else {
      sticky.classList.remove('is-fixed');
      sticky.classList.add('slide-up');
    }

    const maxScroll = Math.max(end - start, 1);
    const raw = (scrollY - start) / maxScroll;
    const progress = clamp(raw, 0, 1);

    if (scrollY >= start - vh * 0.3 && !animationStart) {
      animationStart = true;
      animateSankey();
    }

    if (progress > 0 && progress <= 1) {
      updateAnimation(progress);
    }
  }

  function animateSankey() {
    node.selectAll('rect')
      .transition()
      .duration(800)
      .delay((d, i) => i * 60)
      .attr('opacity', 0.9);

    node.selectAll('text')
      .transition()
      .duration(800)
      .delay((d, i) => i * 60)
      .attr('opacity', 1);
  }

  function updateAnimation(progress) {
    linkKeys.each(function (d, i) {
      const path = d3.select(this);
      const length = parseFloat(path.attr('data-length'));
      const totalLinks = links.length;

      const startProgress = (i / totalLinks) * 0.2;
      const endProgress = startProgress + 0.7;

      let ribbonProgress = 0;

      if (progress <= startProgress) {
        ribbonProgress = 0;
      } else if (progress >= endProgress) {
        ribbonProgress = 1;
      } else {
        ribbonProgress = (progress - startProgress) / (endProgress - startProgress);
      }

      const easedProgress = easeOutCubic(ribbonProgress);
      const dashOffset = length * (1 - easedProgress);
      const opacity = 0.25 + Math.min(0.5, easedProgress * 0.75);

      const feedToCattle = linkKeys
        .filter(d => d.source.name === 'Feed Crops' && d.target.name === 'Cattle');

      feedToCattle
        .attr('stroke', '#8FBC8F')
        .attr('opacity', 0.9)
        .attr('stroke-width', d => Math.max(6, d.width + 4));
      feedToCattle.raise();

      path
        .style('stroke-dashoffset', dashOffset)
        .attr('opacity', opacity);
    });
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  const scrollHandler = () => {
    requestAnimationFrame(scrollSankeyCard);
  };

  window.addEventListener('scroll', scrollHandler, { passive: true });
  window.addEventListener('resize', scrollHandler);

  setTimeout(scrollSankeyCard, 100);

  let tooltip = d3.select('body').select('.sankey-tooltip');
  if (tooltip.empty()) {
    tooltip = d3.select('body')
      .append('div')
      .attr('class', 'sankey-tooltip')
      .style('position', 'absolute')
      .style('background', '#fff')
      .style('color', '#2d2d2d')
      .style('padding', '16px 20px')
      .style('border-radius', '12px')
      .style('font-size', '13px')
      .style('pointer-events', 'none')
      .style('opacity', 0)
      .style('z-index', '1000')
      .style('box-shadow', '0 8px 24px rgba(0, 0, 0, 0.15)')
      .style('border', '1px solid rgba(0, 0, 0, 0.08)');
  }

  function tooltipShow(event, html) {
    tooltip
      .html(html)
      .transition()
      .duration(200)
      .style('opacity', 1)
      .style('left', (event.pageX + 16) + 'px')
      .style('top', (event.pageY - 16) + 'px');
  }

  function tooltipHide() {
    tooltip
      .transition()
      .duration(200)
      .style('opacity', 0);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', sankeyChart);
} else {
  sankeyChart();
}


//AMR Thermometer
function initAmrThermometerD3() {
  const container = document.getElementById("amrThermoSvg");
  if (!container || typeof d3 === "undefined") return;

  d3.csv("data/AMR_Deaths.csv").then(data => {
    const amrData = data
      .map(d => ({
        year: +d.Year,
        antibioticIndex: +d["Estimated Resistance Burden Index (Index Points)"],
        amrPercent: Math.min(100, (+d["Estimated Resistance Burden Index (Index Points)"] / 165) * 100), // Scale to percentage
        deathsMillions: d["Annual Deaths Directly Attributable to AMR (Millions)"] ? +d["Annual Deaths Directly Attributable to AMR (Millions)"] : null,
        projected: +d.Year > 2024
      }))
      .filter(d => !isNaN(d.year) && d.year >= 2015); 
    
    renderThermometer(amrData);
  }).catch(error => {
    console.error("Error loading AMR data:", error);
  });
}

function renderThermometer(amrData) {
  const container = document.getElementById("amrThermoSvg");
  if (!container) return;

  const width = Math.max(container.clientWidth, 960);
  const height = 700;

  const svg = d3.select("#amrThermoSvg")
    .append("svg")
    .attr("width", "100%")
    .attr("height", height)
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("preserveAspectRatio", "xMidYMid meet");

  const defs = svg.append("defs");

  function defineGradient(id, stops, vertical = true) {
    const grad = defs.append("linearGradient")
      .attr("id", id)
      .attr("x1", "0%")
      .attr("y1", "100%")
      .attr("x2", vertical ? "0%" : "100%")
      .attr("y2", vertical ? "0%" : "0%");
    stops.forEach(stop => {
      grad.append("stop")
        .attr("offset", stop.offset)
        .attr("stop-color", stop.color);
    });
  }

  defineGradient("tubeGradient", [
    { offset: "0%", color: "#d6d6d6" },
    { offset: "50%", color: "#f4f4f4" },
    { offset: "100%", color: "#ffffff" }
  ]);

  defineGradient("antFillGradient", [
    { offset: "0%", color: "#ffb74d" },
    { offset: "100%", color: "#f4511e" }
  ]);

  defineGradient("amrFillGradient", [
    { offset: "0%", color: "#ff8a80" },
    { offset: "100%", color: "#c62828" }
  ]);

  const textShadow = defs.append('filter')
    .attr('id', 'textShadow')
    .attr('x', '-50%')
    .attr('y', '-50%')
    .attr('width', '200%')
    .attr('height', '200%');
  textShadow.append('feGaussianBlur')
    .attr('in', 'SourceAlpha')
    .attr('stdDeviation', '2')
    .attr('result', 'blur');
  const tsMerge = textShadow.append('feMerge');
  tsMerge.append('feMergeNode').attr('in', 'blur');
  tsMerge.append('feMergeNode').attr('in', 'SourceGraphic');

  const antBulb = defs.append("radialGradient")
    .attr("id", "antBulbGradient")
    .attr("cx", "30%")
    .attr("cy", "30%")
    .attr("r", "70%");
  antBulb.append("stop").attr("offset", "0%").attr("stop-color", "#fff4e3");
  antBulb.append("stop").attr("offset", "100%").attr("stop-color", "#ff6f3c");

  const amrBulb = defs.append("radialGradient")
    .attr("id", "amrBulbGradient")
    .attr("cx", "30%")
    .attr("cy", "30%")
    .attr("r", "70%");
  amrBulb.append("stop").attr("offset", "0%").attr("stop-color", "#ffe3e3");
  amrBulb.append("stop").attr("offset", "100%").attr("stop-color", "#e33b3b");

  const center = width / 2;
  const columnGap = 320;
  const tubeHeight = 320;
  const tubeWidth = 56;
  const bulbRadius = 42;
  const tubeTopY = 110;
  const tubeBottomY = tubeTopY + tubeHeight;
  const valueBaseY = tubeBottomY + bulbRadius + 80;

  const antibioticsX = center - columnGap / 2;
  const amrX = center + columnGap / 2;

  const yAntibiotic = d3.scaleLinear()
    .domain([0, 200])
    .range([tubeBottomY, tubeTopY]);

  const yAmr = d3.scaleLinear()
    .domain([0, 100])
    .range([tubeBottomY, tubeTopY]);

  const gAnt = svg.append("g");
  const gAmr = svg.append("g");

  const titleGroup = svg.append("g")
    .attr("transform", `translate(${center}, 48)`);

  titleGroup.append("text")
    .attr("text-anchor", "middle")
    .attr("font-size", 30)
    .attr("font-weight", 800)
    .attr("fill", "#ffffff")
    .attr("filter", "url(#textShadow)")
    .text("The Antibiotic-Resistance Temperature");

  titleGroup.append("text")
    .attr("y", 30)
    .attr("text-anchor", "middle")
    .attr("font-size", 16)
    .attr("font-weight", 600)
    .attr("fill", "#ffffff")
    .attr("opacity", 0.95)
    .attr("filter", "url(#textShadow)")
    .text("As antibiotics in factory farms heat up, human resistance rises in parallel.");

  function addColumnHeader(group, x, title, sub) {
    const labelBase = valueBaseY + 40;
    group.append("text")
      .attr("x", x)
      .attr("y", labelBase)
      .attr("text-anchor", "middle")
      .attr("font-size", 18)
      .attr("font-weight", 800)
      .attr("fill", "#ffffff")
      .attr("filter", "url(#textShadow)")
      .text(title);

    group.append("text")
      .attr("x", x)
      .attr("y", labelBase + 22)
      .attr("text-anchor", "middle")
      .attr("font-size", 14)
      .attr("font-weight", 600)
      .attr("fill", "#ffffff")
      .attr("opacity", 0.95)
      .attr("filter", "url(#textShadow)")
      .text(sub);
  }

  addColumnHeader(gAnt, antibioticsX, "Livestock antibiotic intensity", "(mg antibiotics per kg of animals)");
  addColumnHeader(gAmr, amrX, "Human AMR burden", "(% bloodstream infections resistant)");

  function drawTube(group, x) {
    group.append("rect")
      .attr("x", x - tubeWidth / 2)
      .attr("y", tubeTopY)
      .attr("width", tubeWidth)
      .attr("height", tubeHeight)
      .attr("rx", tubeWidth / 2)
      .attr("fill", "url(#tubeGradient)")
      .attr("stroke", "rgba(0,0,0,0.12)")
      .attr("stroke-width", 1.5);
  }

  drawTube(gAnt, antibioticsX);
  drawTube(gAmr, amrX);

  const antFill = gAnt.append("rect")
    .attr("x", antibioticsX - (tubeWidth - 8) / 2)
    .attr("y", tubeBottomY)
    .attr("width", tubeWidth - 8)
    .attr("height", 0)
    .attr("fill", "url(#antFillGradient)");

  const amrFill = gAmr.append("rect")
    .attr("x", amrX - (tubeWidth - 8) / 2)
    .attr("y", tubeBottomY)
    .attr("width", tubeWidth - 8)
    .attr("height", 0)
    .attr("fill", "url(#amrFillGradient)");

  function drawBulb(group, x, gradientId) {
    group.append("circle")
      .attr("cx", x)
      .attr("cy", tubeBottomY + bulbRadius - 4)
      .attr("r", bulbRadius)
      .attr("fill", `url(#${gradientId})`)
      .attr("stroke", "rgba(0,0,0,0.15)")
      .attr("stroke-width", 1.5);
  }

  drawBulb(gAnt, antibioticsX, "antBulbGradient");
  drawBulb(gAmr, amrX, "amrBulbGradient");

  const antValue = gAnt.append("text")
    .attr("x", antibioticsX)
    .attr("y", valueBaseY)
    .attr("text-anchor", "middle")
    .attr("filter", "url(#textShadow)");

  const antValueNumber = antValue.append("tspan")
    .attr("font-size", 32)
    .attr("font-weight", 900)
    .attr("fill", "#ffffff");

  antValue.append("tspan")
    .attr("x", antibioticsX)
    .attr("dy", 28)
    .attr("font-size", 15)
    .attr("font-weight", 700)
    .attr("fill", "#ffffff")
    .attr("opacity", 0.95)
   

 const amrValue = gAmr.append("text")
    .attr("x", amrX)
    .attr("y", valueBaseY)
    .attr("text-anchor", "middle")
    .attr("filter", "url(#textShadow)");

  const amrValueNumber = amrValue.append("tspan")
    .attr("font-size", 32)
    .attr("font-weight", 900)
    .attr("fill", "#ffffff");

  amrValue.append("tspan")
    .attr("x", amrX)
    .attr("dy", 28)
    .attr("font-size", 15)
    .attr("font-weight", 700)
    .attr("fill", "#ffffff")
    .attr("opacity", 0.95);
    

  const deathsText = svg.append("text")
    .attr("x", center)
    .attr("y", valueBaseY + 100)
    .attr("text-anchor", "middle")
    .attr("font-size", 16)
    .attr("font-weight", 700)
    .attr("fill", "#ffffff")
    .attr("opacity", 0.98)
    .attr("filter", "url(#textShadow)");


  const legendX = amrX + tubeWidth / 2 + 140; 
  const legendYTop = tubeTopY + 10;


  const safeLegendX = Math.min(legendX, width - 200);

  const legendGroup = svg.append("g")
    .attr("transform", `translate(${safeLegendX}, ${legendYTop})`);

  legendGroup.append("text")
    .attr("text-anchor", "start")
    .attr("font-size", 16)
    .attr("font-weight", 800)
    .attr("fill", "#ffffff")
    .attr("filter", "url(#textShadow)")
    .text("Color Guide");

   const legendItems = [
    { label: "Antibiotic Use", fill: "url(#antFillGradient)" },
    { label: "AMR Resistance", fill: "url(#amrFillGradient)" }
  ];

  const itemGap = 54;
  legendItems.forEach((item, i) => {
    const y = 24 + i * itemGap;

    legendGroup.append("rect")
      .attr("x", 0)
      .attr("y", y)
      .attr("width", 24)
      .attr("height", 24)
      .attr("rx", 4)
      .attr("fill", item.fill)
      .attr("stroke", "rgba(255,255,255,0.85)")
      .attr("stroke-width", 1);

    legendGroup.append("text")
      .attr("x", 34)
      .attr("y", y + 18)
      .attr("text-anchor", "start")
      .attr("font-size", 14)
      .attr("font-weight", 700)
      .attr("fill", "#ffffff")
      .attr("filter", "url(#textShadow)")
      .text(item.label);
  });

  function setYear(year) {
    const row = amrData.find(d => d.year === year);
    if (!row) return;

    const antValue = clamp(row.antibioticIndex, 0, 200);
    const amrValue = clamp(row.amrPercent, 0, 100);

    const antY = yAntibiotic(antValue);
    const amrY = yAmr(amrValue);

    antFill.transition().duration(650)
      .attr("y", antY)
      .attr("height", tubeBottomY - antY);

    amrFill.transition().duration(650)
      .attr("y", amrY)
      .attr("height", tubeBottomY - amrY);

    antValueNumber.text(antValue.toFixed(1));
    amrValueNumber.text(`${amrValue.toFixed(0)}%`);

    if (row.deathsMillions) {
      const label = row.projected
        ? `≈${row.deathsMillions.toFixed(1)} million deaths from factory-farm superbugs (projected)`
        : `≈${row.deathsMillions.toFixed(1)} million deaths from factory-farm superbugs (estimate)`;
      deathsText.text(label);
    } else {
      deathsText.text("");
    }

    document.querySelectorAll(".amr-year-button").forEach(btn => {
      const isActive = Number(btn.dataset.year) === year;
      if (isActive) {
        btn.style.background = '#f4511e';
        btn.style.borderColor = '#d84315';
        btn.style.color = '#fff';
      } else {
        btn.style.background = '#fff';
        btn.style.borderColor = '#ddd';
        btn.style.color = '#555';
      }
    });
  }

  const yearButtonsEl = document.getElementById("amrYearButtons");
  if (yearButtonsEl) {
    yearButtonsEl.innerHTML = "";

    amrData.forEach(d => {
      const btn = document.createElement("button");
      btn.className = "amr-year-button";
      btn.textContent = d.projected ? `${d.year}` : d.year;
      btn.dataset.year = d.year;
      btn.style.cssText = `
        padding: 0.5rem 1rem;
        margin: 0.25rem;
        background: #fff;
        border: 2px solid #ddd;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.9rem;
        font-weight: 600;
        color: #555;
        transition: all 0.3s ease;
      `;
      
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('Button clicked:', d.year); // log
        setYear(Number(d.year));
      });
      
      btn.addEventListener('mouseenter', () => {
        const isActive = btn.style.background === 'rgb(244, 81, 30)';
        if (!isActive) {
          btn.style.background = '#f0f0f0';
          btn.style.borderColor = '#999';
        }
      });
      
      btn.addEventListener('mouseleave', () => {
        const isActive = btn.style.background === 'rgb(244, 81, 30)';
        if (!isActive) {
          btn.style.background = '#fff';
          btn.style.borderColor = '#ddd';
        }
      });
      
      yearButtonsEl.appendChild(btn);
    });
  }

  setYear(2019);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAmrThermometerD3);
} else {
  initAmrThermometerD3();
}

/* ===== CAGE RINGS RADIAL CHART ===== */
(function initCageRings() {
  const svgCage = d3.select("#cage-viz");
  if (svgCage.empty()) return;

  const cageData = [
    { species: "Broiler chickens", percent: 0.99 },
    { species: "Pigs", percent: 0.98 },
    { species: "Egg-laying hens", percent: 0.90 },
    { species: "Dairy cows", percent: 0.75 },
    { species: "Beef cattle", percent: 0.70 }
  ];

  const widthCage = svgCage.node().getBoundingClientRect().width;
  const heightCage = +svgCage.attr("height");

  // Move the rings a bit LEFT to make more room for the legend on the right
  const centerX = widthCage * 0.32;
  const centerY = heightCage / 2;

  const gCage = svgCage
    .append("g")
    .attr("transform", `translate(${centerX}, ${centerY})`);

  const ringWidth = 22;
  const ringGap = 8;
  const innerRadiusBase = 35;
  const ringColors = ["#ff4b5c", "#ff6f61", "#ff8e53", "#ffb347", "#ffd166"];

  // ==== RADIAL CHART ====
  const ringGroups = gCage
    .selectAll(".ring-group")
    .data(cageData)
    .enter()
    .append("g")
    .attr("class", "ring-group")
    .each(function (d, i) {
      const innerR = innerRadiusBase + i * (ringWidth + ringGap);
      const outerR = innerR + ringWidth;
      d.innerR = innerR;
      d.outerR = outerR;

      const trackArc = d3.arc()
        .innerRadius(innerR)
        .outerRadius(outerR)
        .startAngle(0)
        .endAngle(2 * Math.PI);

      const valueArc = d3.arc()
        .innerRadius(innerR)
        .outerRadius(outerR)
        .startAngle(0)
        .endAngle(2 * Math.PI * d.percent);

      const g = d3.select(this);

      g.append("path")
        .attr("class", "ring-track")
        .attr("d", trackArc)
        .attr("fill", "#1a1b20");

      g.append("path")
        .attr("class", "ring-fill")
        .attr("d", valueArc)
        .attr("fill", ringColors[i % ringColors.length]);
    });

  const centerTitle1 = gCage
    .append("text")
    .attr("class", "cage-center-title")
    .attr("text-anchor", "middle")
    .attr("y", -24)
    .attr("fill", "#f5f5f5")
    .style("font-family", "Playfair Display, serif")
    .style("font-size", "14px")
    .text("Hover");

  const centerTitle2 = gCage
    .append("text")
    .attr("class", "cage-center-subtitle")
    .attr("text-anchor", "middle")
    .attr("y", -6)
    .attr("fill", "#f5f5f5")
    .style("font-family", "Playfair Display, serif")
    .style("font-size", "14px")
    .text("to view");

  const centerPercent = gCage
    .append("text")
    .attr("class", "cage-center-percent")
    .attr("text-anchor", "middle")
    .attr("y", 44)
    .attr("fill", "#ffd166")
    .style("font-family", "Playfair Display, serif")
    .style("font-size", "24px")
    .style("font-weight", "700");

  const centerSpecies = gCage
    .append("text")
    .attr("class", "cage-center-species")
    .attr("text-anchor", "middle")
    .attr("y", 66)
    .attr("fill", "#f5f5f5")
    .style("font-family", "Lato, sans-serif")
    .style("font-size", "12px");

  function setActive(d) {
    centerTitle1.text("Share in factory farms");
    centerTitle2.text("");
    centerPercent.text(`${Math.round(d.percent * 100)}%`);
    centerSpecies.text(d.species);

    ringGroups
      .classed("hovered", rd => rd === d)
      .classed("dimmed", rd => rd !== d);

    legendItems.classed("hovered", rd => rd === d);
  }

  function clearActive() {
    centerTitle1.text("");
    centerTitle2.text("Hover to view");
    centerPercent.text("");
    centerSpecies.text("");

    ringGroups.classed("hovered", false).classed("dimmed", false);
    legendItems.classed("hovered", false);
  }

  ringGroups
    .on("mouseenter", (event, d) => setActive(d))
    .on("mouseleave", clearActive);

  const legendX = widthCage * 0.74;
  const legendY = 40;

  const legend = svgCage
    .append("g")
    .attr("transform", `translate(${legendX}, ${legendY})`);

  legend
    .append("text")
    .attr("class", "cage-legend-title")
    .attr("x", 0)
    .attr("y", 0)
    .text("Species and % in factory farms");

  const legendItems = legend
    .selectAll(".legend-item")
    .data(cageData)
    .enter()
    .append("g")
    .attr("class", "legend-item")
    .attr("transform", (d, i) => `translate(0, ${20 + i * 22})`)
    .on("mouseenter", (event, d) => setActive(d))
    .on("mouseleave", clearActive);

  legendItems
    .append("rect")
    .attr("x", 0)
    .attr("y", -10)
    .attr("width", 14)
    .attr("height", 14)
    .attr("rx", 3)
    .attr("ry", 3)
    .attr("fill", (d, i) => ringColors[i % ringColors.length]);

  legendItems
    .append("text")
    .attr("class", "cage-legend-text")
    .attr("x", 22)
    .attr("y", 0)
    .text(d => `${d.species}: ${Math.round(d.percent * 100)}%`);
})();

/* ===== GHG COMPARISON ===== */
(function initGHGComparison() {
  const beefContainer = document.getElementById("beefClouds");
  const tofuContainer = document.getElementById("tofuClouds");
  const ghgSection = document.getElementById("ghg-comparison");
  
  if (!beefContainer || !tofuContainer || !ghgSection) return;

  const beefEmissions = 100;
  const tofuEmissions = 3.2;
  
  const cloudScale = 3.2;
  const beefClouds = Math.round(beefEmissions / cloudScale);
  const tofuClouds = Math.round(tofuEmissions / cloudScale);
  
  const cloudSize = 120;
  
  function createBeefCloud(index, total) {
    const cloud = document.createElement('img');
    cloud.src = 'images/gas_cloud.png';
    cloud.alt = 'Greenhouse gas cloud';
    cloud.className = 'ghg-cloud';
    cloud.dataset.index = index;
    
    const columns = Math.ceil(Math.sqrt(total * 1.8));
    const row = Math.floor(index / columns);
    const col = index % columns;
    
    const baseX = (col / (columns - 1)) * 110 - 55;
    const baseY = (row / Math.ceil(total / columns)) * 70 - 15;
    const randomX = (Math.random() - 0.5) * 15;
    const randomY = (Math.random() - 0.5) * 12;
    
    cloud.style.left = `calc(50% + ${baseX + randomX}%)`;
    cloud.style.top = `${Math.max(baseY + randomY, 0)}%`;
    
    cloud.style.width = `${cloudSize}px`;
    cloud.style.height = `${cloudSize}px`;
    
    cloud.style.animationDuration = `${3.5 + Math.random() * 2}s`;
    
    return cloud;
  }
  
  // Create all beef clouds (hidden initially)
  const beefCloudElements = [];
  for (let i = 0; i < beefClouds; i++) {
    const cloud = createBeefCloud(i, beefClouds);
    beefContainer.appendChild(cloud);
    beefCloudElements.push(cloud);
  }
  
  // Create tofu cloud
  for (let i = 0; i < tofuClouds; i++) {
    const cloud = document.createElement('img');
    cloud.src = 'images/gas_cloud.png';
    cloud.alt = 'Greenhouse gas cloud';
    cloud.className = 'ghg-cloud';
    
    cloud.style.left = '50%';
    cloud.style.top = '25%';
    cloud.style.animationDuration = '4s';
    
    cloud.style.width = `${cloudSize}px`;
    cloud.style.height = `${cloudSize}px`;
    
    tofuContainer.appendChild(cloud);
  }
  
  // Scrollytelling handler
  const docEl = document.documentElement;
  const sticky = document.getElementById("ghgSticky");
  
  function updateGHGScroll() {
    const vh = window.innerHeight || docEl.clientHeight;
    const sectionTop = ghgSection.offsetTop;
    const sectionHeight = ghgSection.offsetHeight;
    const scrollY = window.scrollY || docEl.scrollTop;
    
    const start = sectionTop;
    const end = sectionTop + sectionHeight - vh;
    
    // Handle positioning
    if (scrollY >= start && scrollY <= end) {
      sticky.classList.add("is-fixed");
      sticky.classList.remove("slide-up");
    } else if (scrollY < start) {
      sticky.classList.remove("is-fixed");
      sticky.classList.remove("slide-up");
    } else {
      sticky.classList.add("slide-up");
    }
    
    // Calculate progress through section
    const maxScroll = Math.max(end - start, 1);
    const raw = (scrollY - start) / maxScroll;
    const progress = clamp(raw, 0, 1);
    
    // Show clouds progressively
    
    const cloudsPerBatch = 6;
    const animationEndProgress = 0.6;
    
    if (progress < animationEndProgress) {
      // During animation phase
      const totalBatches = Math.ceil((beefClouds - 1) / cloudsPerBatch);
      const currentProgress = progress / animationEndProgress;
      const currentBatch = Math.floor(currentProgress * totalBatches);
      const visibleCount = Math.min(1 + (currentBatch + 1) * cloudsPerBatch, beefClouds);
      
      beefCloudElements.forEach((cloud, i) => {
        if (i < visibleCount) {
          setTimeout(() => cloud.classList.add('visible'), i * 30);
        }
      });
      
      // Show tofu cloud immediately
      const tofuClouds = tofuContainer.querySelectorAll('.ghg-cloud');
      tofuClouds.forEach(cloud => cloud.classList.add('visible'));
    } else {

      beefCloudElements.forEach(cloud => cloud.classList.add('visible'));
      const tofuClouds = tofuContainer.querySelectorAll('.ghg-cloud');
      tofuClouds.forEach(cloud => cloud.classList.add('visible'));
    }
  }
  
  window.addEventListener('scroll', updateGHGScroll, { passive: true });
  window.addEventListener('resize', updateGHGScroll);
  updateGHGScroll();
})();


/* ===== LAND USE GRID ===== */
(function initLandGrid() {
  const squaresContainer = document.getElementById("landGridSquares");
  const legendContainer = document.getElementById("landGridLegend");
  const statEl = document.getElementById("landGridStat");
  if (!squaresContainer || !legendContainer) return;

  // Configure the categories
  const categoryMeta = {
    "Pasture grazing": {
      color: "#d6662dff",
      type: "Grazing land for livestock"
    },
    "Cropland for animal feed": {
      color: "#cba42dff",
      type: "Crops grown to feed farmed animals"
    },
    "Cropland for human food": {
      color: "#96e0b8",
      type: "Crops grown directly for people"
    }
  };

  // Fallback data if CSV fails
  const fallbackData = [
    { category: "Pasture grazing", share: 67.3 },
    { category: "Cropland for animal feed", share: 20.6 },
    { category: "Cropland for human food", share: 12.1 },
  ];

  function buildGrid(rows) {
    // Merge to known categories
    let categories = rows
      .map(d => ({
        name: d.category,
        share: +d.share,
        meta: categoryMeta[d.category]
      }))
      .filter(d => d.meta && !Number.isNaN(d.share));

    if (!categories.length) {
      categories = fallbackData.map(d => ({
        name: d.category,
        share: d.share,
        meta: categoryMeta[d.category]
      }));
    }

    // Convert % to whole squares (out of 100)
    categories.forEach(c => {
      c.exactSquares = c.share;
      c.squares = Math.round(c.share);
    });

    // Ensure total = 100 by adjusting the largest livestock category
    const totalSquares = categories.reduce((s, c) => s + c.squares, 0);
    let diff = totalSquares - 100;
    if (diff !== 0) {
      // Prefer to adjust pasture first
      let target =
        categories.find(c => c.name === "Pasture grazing") ||
        categories.slice().sort((a, b) => b.squares - a.squares)[0];
      target.squares -= diff;
    }

    // Build square list
    const allSquares = [];
    categories.forEach(c => {
      for (let i = 0; i < c.squares; i++) {
        allSquares.push({
          category: c.name,
          color: c.meta.color,
          type: c.meta.type
        });
      }
    });

    allSquares.length = 100;

    // Clear previous DOM
    squaresContainer.innerHTML = "";
    legendContainer.innerHTML = "";

    // Render the 10x10 grid
    const gridSel = d3
      .select(squaresContainer)
      .selectAll(".land-grid-square")
      .data(allSquares)
      .join("div")
      .attr("class", "land-grid-square")
      .style("background-color", d => d.color)
      .attr("data-category", d => d.category);

    // Hover
    gridSel.on("mouseenter", function (event, d) {
      const cat = d.category;
      d3.selectAll(".land-grid-square").classed(
        "is-dimmed",
        sq => sq.category !== cat
      );
      d3.selectAll(".land-grid-legend-item").classed(
        "is-highlighted",
        l => l.name === cat
      );
    });

    gridSel.on("mouseleave", () => {
      d3.selectAll(".land-grid-square").classed("is-dimmed", false);
      d3.selectAll(".land-grid-legend-item").classed("is-highlighted", false);
    });

    // Build legend with exact percentages
    const legendData = categories.map(c => ({
      name: c.name,
      color: c.meta.color,
      type: c.meta.type,
      share: c.share,
      squares: c.squares
    }));

    const legendItems = d3
      .select(legendContainer)
      .selectAll(".land-grid-legend-item")
      .data(legendData)
      .join("div")
      .attr("class", "land-grid-legend-item");

    legendItems
      .append("div")
      .attr("class", "land-grid-legend-swatch")
      .style("background-color", d => d.color);

    const legendText = legendItems
      .append("div")
      .attr("class", "land-grid-legend-text");

    legendText
      .append("div")
      .attr("class", "land-grid-legend-label")
      .text(d => d.name);

    legendText
      .append("div")
      .attr("class", "land-grid-legend-detail")
      .text(
        d =>
          `${d.squares} of 100 squares (${d.share.toFixed(
            1
          )}%): ${d.type}`
      );

    // Stats
    const livestockSquares = legendData
      .filter(d =>
        ["Pasture grazing", "Cropland for animal feed"].includes(d.name)
      )
      .reduce((s, d) => s + d.squares, 0);
    const humanSquares =
      legendData.find(d => d.name === "Cropland for human food")?.squares || 0;

    if (statEl) {
      statEl.innerHTML = `
        <strong>${livestockSquares} out of 100 farmland squares</strong> are used to grow
        feed or pasture for farmed animals, leaving only
        <strong>${humanSquares}</strong> % to grow crops that feed people directly.
      `;
    }
  }

  // Try to load CSV; fall back if it fails
  if (typeof d3 !== "undefined" && d3.csv) {
    d3.csv("data/land_use.csv", d3.autoType)
      .then(buildGrid)
      .catch(() => buildGrid(fallbackData));
  } else {
    buildGrid(fallbackData);
  }
})();