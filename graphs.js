(function () {
  'use strict';

  const GRAPH_CATALOG = [
    { id: 'ppc', title: 'Production Possibilities Curve (PPC)', unit: 'Unit 1' },
    { id: 'supply_demand', title: 'Supply, Demand, Surplus & Tax DWL', unit: 'Unit 2' },
    { id: 'cost_curves', title: 'Short-Run Cost Curves (MC, ATC, AVC)', unit: 'Unit 3' },
    { id: 'perfect_comp', title: 'Perfect Competition (Side-by-Side)', unit: 'Unit 3' },
    { id: 'monopoly', title: 'Monopoly & Natural Monopoly Regulation', unit: 'Unit 4' },
    { id: 'monopolistic_comp', title: 'Monopolistic Competition (Long-Run)', unit: 'Unit 4' },
    { id: 'factor_market', title: 'Competitive Factor Market (MRP = MRC)', unit: 'Unit 5' },
    { id: 'monopsony', title: 'Monopsony Labor Market', unit: 'Unit 5' },
    { id: 'externality', title: 'Negative Externality & Pigouvian Tax', unit: 'Unit 6' },
  ];

  function axes(w, h, xLabel, yLabel, pad = 38) {
    return `
      <line x1="${pad}" y1="16" x2="${pad}" y2="${h - pad}" stroke="#1b2a4a" stroke-width="2" />
      <line x1="${pad}" y1="${h - pad}" x2="${w - 16}" y2="${h - pad}" stroke="#1b2a4a" stroke-width="2" />
      <text x="${pad - 6}" y="14" font-size="11" font-weight="700" fill="#1b2a4a" text-anchor="end">${yLabel}</text>
      <text x="${w - 14}" y="${h - pad + 16}" font-size="11" font-weight="700" fill="#1b2a4a" text-anchor="end">${xLabel}</text>
    `;
  }

  function renderPPC() {
    return {
      caption: 'Bowed-out PPC: Increasing Opportunity Cost. A = Inefficient, B/C = Efficient, D = Unattainable.',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Good X', 'Good Y')}
        <path d="M 50 42 Q 195 55 265 192" fill="none" stroke="#004b87" stroke-width="3" />
        <path d="M 50 28 Q 220 42 290 192" fill="none" stroke="#137333" stroke-width="1.8" stroke-dasharray="5,4" />
        <text x="275" y="102" font-size="10" fill="#137333" font-weight="700">Growth (PPC₂)</text>
        <circle cx="135" cy="145" r="4.5" fill="#c5221f" />
        <text x="142" y="148" font-size="11" font-weight="700" fill="#c5221f">A (Inefficient)</text>
        <circle cx="155" cy="82" r="4.5" fill="#004b87" />
        <text x="162" y="80" font-size="11" font-weight="700" fill="#004b87">B</text>
        <circle cx="222" cy="128" r="4.5" fill="#004b87" />
        <text x="229" y="126" font-size="11" font-weight="700" fill="#004b87">C</text>
        <circle cx="240" cy="60" r="4.5" fill="#8a6200" />
        <text x="246" y="58" font-size="11" font-weight="700" fill="#8a6200">D (Unattainable)</text>
      </svg>`
    };
  }

  function renderSupplyDemand() {
    return {
      caption: 'Market Equilibrium (P*, Q*) with Consumer Surplus (blue), Producer Surplus (gold), and Tax DWL (red).',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Quantity', 'Price')}
        <polygon points="38,40 165,115 38,115" fill="rgba(0,75,135,0.12)" />
        <polygon points="38,115 165,115 38,190" fill="rgba(244,180,0,0.18)" />
        <polygon points="125,91 165,115 125,139" fill="rgba(197,34,31,0.28)" />
        <line x1="38" y1="40" x2="275" y2="180" stroke="#004b87" stroke-width="2.5" />
        <text x="268" y="170" font-size="12" font-weight="700" fill="#004b87">D</text>
        <line x1="38" y1="190" x2="275" y2="50" stroke="#1b2a4a" stroke-width="2.5" />
        <text x="268" y="45" font-size="12" font-weight="700" fill="#1b2a4a">S</text>
        <line x1="38" y1="115" x2="165" y2="115" stroke="#64748b" stroke-dasharray="4,3" />
        <line x1="165" y1="115" x2="165" y2="192" stroke="#64748b" stroke-dasharray="4,3" />
        <line x1="125" y1="91" x2="125" y2="139" stroke="#c5221f" stroke-width="2" />
        <text x="18" y="119" font-size="11" font-weight="700">P*</text>
        <text x="160" y="206" font-size="11" font-weight="700">Q*</text>
        <text x="68" y="96" font-size="11" font-weight="700" fill="#004b87">CS</text>
        <text x="68" y="146" font-size="11" font-weight="700" fill="#8a6200">PS</text>
        <text x="131" y="119" font-size="9.5" font-weight="700" fill="#c5221f">DWL</text>
      </svg>`
    };
  }

  function renderCostCurves() {
    return {
      caption: 'MC intersects AVC and ATC at their exact minimum points; vertical gap between ATC and AVC is AFC.',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Quantity', 'Cost ($)')}
        <path d="M 65 150 Q 115 178 165 120 T 255 36" fill="none" stroke="#c5221f" stroke-width="2.5" />
        <text x="256" y="36" font-size="11" font-weight="700" fill="#c5221f">MC</text>
        <path d="M 65 55 Q 175 148 265 78" fill="none" stroke="#004b87" stroke-width="2.5" />
        <text x="266" y="78" font-size="11" font-weight="700" fill="#004b87">ATC</text>
        <path d="M 65 125 Q 155 175 265 120" fill="none" stroke="#137333" stroke-width="2.2" />
        <text x="266" y="122" font-size="11" font-weight="700" fill="#137333">AVC</text>
        <circle cx="152" cy="137" r="3.8" fill="#137333" />
        <circle cx="182" cy="103" r="3.8" fill="#004b87" />
        <text x="188" y="101" font-size="9.5" fill="#004b87">ATC min</text>
        <text x="115" y="166" font-size="9.5" fill="#137333">AVC min</text>
      </svg>`
    };
  }

  function renderPerfectComp() {
    return {
      caption: 'Side-by-Side Perfect Competition: Market sets P*; Firm takes P* = D = MR = AR and produces where MR = MC.',
      svg: `<svg viewBox="0 0 360 220" width="360" height="220" xmlns="http://www.w3.org/2000/svg">
        <!-- Left: Market -->
        <line x1="28" y1="16" x2="28" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <line x1="28" y1="184" x2="162" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <text x="95" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Market</text>
        <line x1="40" y1="42" x2="148" y2="164" stroke="#004b87" stroke-width="2.2" />
        <text x="148" y="160" font-size="10" font-weight="700" fill="#004b87">D</text>
        <line x1="40" y1="164" x2="148" y2="42" stroke="#1b2a4a" stroke-width="2.2" />
        <text x="148" y="42" font-size="10" font-weight="700">S</text>
        <line x1="28" y1="103" x2="345" y2="103" stroke="#137333" stroke-width="1.8" stroke-dasharray="4,3" />
        <text x="12" y="106" font-size="10" font-weight="700">P*</text>

        <!-- Right: Firm -->
        <line x1="202" y1="16" x2="202" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <line x1="202" y1="184" x2="348" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <text x="275" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Representative Firm</text>
        <line x1="202" y1="103" x2="342" y2="103" stroke="#137333" stroke-width="2.2" />
        <text x="304" y="96" font-size="9.5" font-weight="700" fill="#137333">D=MR=P*</text>
        <path d="M 218 145 Q 252 162 282 103 T 325 36" fill="none" stroke="#c5221f" stroke-width="2.2" />
        <text x="326" y="38" font-size="10" font-weight="700" fill="#c5221f">MC</text>
        <path d="M 220 68 Q 275 135 335 76" fill="none" stroke="#004b87" stroke-width="2" />
        <text x="335" y="76" font-size="10" font-weight="700" fill="#004b87">ATC</text>
        <line x1="282" y1="103" x2="282" y2="184" stroke="#64748b" stroke-dasharray="3,3" />
        <text x="276" y="196" font-size="10" font-weight="700">Qf</text>
      </svg>`
    };
  }

  function renderMonopoly() {
    return {
      caption: 'Monopoly: Produces Qm where MR = MC, charges Pm from D. P > MC creates DWL (red). Fair-return: P=ATC; Socially optimal: P=MC.',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Quantity', 'Price / Cost')}
        <!-- DWL triangle -->
        <polygon points="122,82 122,138 168,112" fill="rgba(197,34,31,0.24)" />
        <!-- Demand & MR -->
        <line x1="42" y1="32" x2="276" y2="178" stroke="#004b87" stroke-width="2.4" />
        <text x="272" y="170" font-size="11" font-weight="700" fill="#004b87">D</text>
        <line x1="42" y1="32" x2="162" y2="192" stroke="#6366f1" stroke-width="2.2" />
        <text x="163" y="186" font-size="11" font-weight="700" fill="#6366f1">MR</text>
        <!-- MC & ATC -->
        <path d="M 55 162 Q 112 146 168 112 T 256 42" fill="none" stroke="#c5221f" stroke-width="2.4" />
        <text x="258" y="44" font-size="11" font-weight="700" fill="#c5221f">MC</text>
        <path d="M 62 72 Q 155 138 265 92" fill="none" stroke="#137333" stroke-width="2" />
        <text x="266" y="92" font-size="11" font-weight="700" fill="#137333">ATC</text>
        <!-- Qm, Pm -->
        <line x1="122" y1="82" x2="122" y2="192" stroke="#64748b" stroke-dasharray="4,3" />
        <line x1="38" y1="82" x2="122" y2="82" stroke="#64748b" stroke-dasharray="4,3" />
        <circle cx="122" cy="82" r="4" fill="#004b87" />
        <circle cx="122" cy="138" r="3.5" fill="#c5221f" />
        <text x="14" y="86" font-size="10.5" font-weight="700">Pm</text>
        <text x="116" y="206" font-size="10.5" font-weight="700">Qm</text>
        <text x="130" y="114" font-size="9.5" font-weight="700" fill="#c5221f">DWL</text>
      </svg>`
    };
  }

  function renderMonopolisticComp() {
    return {
      caption: 'Monopolistic Competition Long-Run: Zero economic profit (P = ATC tangent at Q_LR), with Excess Capacity (Q_ATCmin − Q_LR).',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Quantity', 'Price / Cost')}
        <line x1="48" y1="45" x2="265" y2="178" stroke="#004b87" stroke-width="2.3" />
        <text x="266" y="176" font-size="11" font-weight="700" fill="#004b87">D</text>
        <line x1="48" y1="45" x2="158" y2="192" stroke="#6366f1" stroke-width="2" />
        <text x="158" y="186" font-size="10.5" font-weight="700" fill="#6366f1">MR</text>
        <path d="M 65 155 Q 112 142 152 104 T 242 40" fill="none" stroke="#c5221f" stroke-width="2.2" />
        <text x="244" y="42" font-size="11" font-weight="700" fill="#c5221f">MC</text>
        <path d="M 65 65 Q 145 128 245 78" fill="none" stroke="#137333" stroke-width="2.2" />
        <text x="246" y="78" font-size="11" font-weight="700" fill="#137333">ATC</text>
        <line x1="115" y1="86" x2="115" y2="192" stroke="#64748b" stroke-dasharray="4,3" />
        <circle cx="115" cy="86" r="4" fill="#137333" />
        <text x="105" y="206" font-size="10" font-weight="700">Q_LR</text>
        <text x="148" y="206" font-size="9.5" fill="#137333">Excess Cap →</text>
      </svg>`
    };
  }

  function renderFactorMarket() {
    return {
      caption: 'Competitive Factor Market: Market wage W* is taken as horizontal MRC = W* by the firm, which hires where MRP = MRC.',
      svg: `<svg viewBox="0 0 360 220" width="360" height="220" xmlns="http://www.w3.org/2000/svg">
        <line x1="28" y1="16" x2="28" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <line x1="28" y1="184" x2="162" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <text x="95" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Labor Market</text>
        <line x1="40" y1="45" x2="148" y2="162" stroke="#004b87" stroke-width="2.2" />
        <text x="146" y="156" font-size="10" font-weight="700" fill="#004b87">D_L</text>
        <line x1="40" y1="162" x2="148" y2="45" stroke="#1b2a4a" stroke-width="2.2" />
        <text x="146" y="45" font-size="10" font-weight="700">S_L</text>
        <line x1="28" y1="103" x2="345" y2="103" stroke="#137333" stroke-width="1.8" stroke-dasharray="4,3" />
        <text x="10" y="106" font-size="10" font-weight="700">W*</text>

        <line x1="202" y1="16" x2="202" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <line x1="202" y1="184" x2="348" y2="184" stroke="#1b2a4a" stroke-width="1.8" />
        <text x="275" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Firm Hiring</text>
        <line x1="202" y1="103" x2="342" y2="103" stroke="#137333" stroke-width="2.2" />
        <text x="285" y="96" font-size="9.5" font-weight="700" fill="#137333">S_L = MRC = W*</text>
        <line x1="216" y1="42" x2="328" y2="166" stroke="#004b87" stroke-width="2.4" />
        <text x="328" y="164" font-size="10" font-weight="700" fill="#004b87">MRP</text>
        <line x1="271" y1="103" x2="271" y2="184" stroke="#64748b" stroke-dasharray="3,3" />
        <text x="266" y="196" font-size="10" font-weight="700">L*</text>
      </svg>`
    };
  }

  function renderMonopsony() {
    return {
      caption: 'Monopsony: MRC lies above S_L. Firm hires Qm where MRP = MRC, but pays lower wage Wm off S_L.',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Labor (L)', 'Wage / MRP')}
        <line x1="42" y1="44" x2="270" y2="178" stroke="#004b87" stroke-width="2.4" />
        <text x="268" y="170" font-size="11" font-weight="700" fill="#004b87">MRP</text>
        <line x1="42" y1="172" x2="265" y2="75" stroke="#137333" stroke-width="2.2" />
        <text x="266" y="75" font-size="11" font-weight="700" fill="#137333">S_L</text>
        <line x1="42" y1="172" x2="188" y2="35" stroke="#c5221f" stroke-width="2.4" />
        <text x="190" y="38" font-size="11" font-weight="700" fill="#c5221f">MRC</text>
        <line x1="122" y1="91" x2="122" y2="192" stroke="#64748b" stroke-dasharray="4,3" />
        <line x1="38" y1="137" x2="122" y2="137" stroke="#64748b" stroke-dasharray="4,3" />
        <circle cx="122" cy="91" r="4" fill="#c5221f" />
        <circle cx="122" cy="137" r="4" fill="#137333" />
        <text x="115" y="206" font-size="10.5" font-weight="700">Lm</text>
        <text x="12" y="140" font-size="10.5" font-weight="700">Wm</text>
      </svg>`
    };
  }

  function renderExternality() {
    return {
      caption: 'Negative Externality: MSC > MPC by MEC. Market produces Q_mkt > Q_soc, creating DWL (red). Pigouvian tax = MEC.',
      svg: `<svg viewBox="0 0 320 230" width="320" height="230" xmlns="http://www.w3.org/2000/svg">
        ${axes(320, 230, 'Quantity', 'Price / Cost')}
        <polygon points="128,96 172,70 172,122" fill="rgba(197,34,31,0.25)" />
        <line x1="42" y1="45" x2="268" y2="178" stroke="#004b87" stroke-width="2.4" />
        <text x="235" y="152" font-size="10" font-weight="700" fill="#004b87">MSB = MPB</text>
        <line x1="42" y1="184" x2="255" y2="82" stroke="#1b2a4a" stroke-width="2.2" />
        <text x="256" y="82" font-size="10.5" font-weight="700">MPC (S)</text>
        <line x1="42" y1="142" x2="255" y2="40" stroke="#c5221f" stroke-width="2.4" />
        <text x="256" y="42" font-size="10.5" font-weight="700" fill="#c5221f">MSC</text>
        <line x1="128" y1="96" x2="128" y2="192" stroke="#64748b" stroke-dasharray="4,3" />
        <line x1="172" y1="122" x2="172" y2="192" stroke="#64748b" stroke-dasharray="4,3" />
        <text x="116" y="206" font-size="10" font-weight="700" fill="#c5221f">Q_soc</text>
        <text x="164" y="206" font-size="10" font-weight="700">Q_mkt</text>
        <text x="150" y="100" font-size="9.5" font-weight="700" fill="#c5221f">DWL</text>
      </svg>`
    };
  }

  function render(type) {
    switch (type) {
      case 'ppc': return renderPPC();
      case 'supply_demand': return renderSupplyDemand();
      case 'cost_curves': return renderCostCurves();
      case 'perfect_comp': return renderPerfectComp();
      case 'monopoly': return renderMonopoly();
      case 'monopolistic_comp': return renderMonopolisticComp();
      case 'factor_market': return renderFactorMarket();
      case 'monopsony': return renderMonopsony();
      case 'externality': return renderExternality();
      default: return renderSupplyDemand();
    }
  }

  window.AP_MICRO_GRAPHS = {
    catalog: GRAPH_CATALOG,
    render,
  };
})();
