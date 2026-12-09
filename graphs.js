(function () {
  'use strict';

  const GRAPH_CATALOG = [
    // Unit 1 (5)
    { id: 'ppc_concave', title: 'PPC (Increasing Opportunity Cost)', unit: 'Unit 1' },
    { id: 'ppc_linear', title: 'PPC (Constant Opportunity Cost)', unit: 'Unit 1' },
    { id: 'ppc_shift_out', title: 'PPC Outward Shift (Economic Growth)', unit: 'Unit 1' },
    { id: 'ppc_shift_biased', title: 'PPC Biased Shift (One-Good Tech Gain)', unit: 'Unit 1' },
    { id: 'ppc_shift_in', title: 'PPC Inward Shift (Resource Loss)', unit: 'Unit 1' },

    // Unit 2 (13)
    { id: 'sd_demand_shift_right', title: 'Demand Increase (D Shifts Right)', unit: 'Unit 2' },
    { id: 'sd_demand_shift_left', title: 'Demand Decrease (D Shifts Left)', unit: 'Unit 2' },
    { id: 'sd_supply_shift_right', title: 'Supply Increase (S Shifts Right)', unit: 'Unit 2' },
    { id: 'sd_supply_shift_left', title: 'Supply Decrease (S Shifts Left)', unit: 'Unit 2' },
    { id: 'sd_double_shift', title: 'Double Shift (Indeterminate P or Q)', unit: 'Unit 2' },
    { id: 'price_ceiling', title: 'Binding Price Ceiling (Shortage & DWL)', unit: 'Unit 2' },
    { id: 'price_floor', title: 'Binding Price Floor (Surplus & DWL)', unit: 'Unit 2' },
    { id: 'excise_tax', title: 'Per-Unit Excise Tax (Tax Wedge & DWL)', unit: 'Unit 2' },
    { id: 'tax_incidence_elasticity', title: 'Tax Incidence & Relative Elasticity', unit: 'Unit 2' },
    { id: 'subsidy', title: 'Per-Unit Subsidy (Lower P, Higher Q)', unit: 'Unit 2' },
    { id: 'tariff_trade', title: 'International Trade & Tariff (P_w + t)', unit: 'Unit 2' },
    { id: 'elasticity_tr', title: 'Demand Elasticity & Total Revenue (TR)', unit: 'Unit 2' },
    { id: 'cs_ps_equilibrium', title: 'Market Equilibrium: CS & PS Areas', unit: 'Unit 2' },

    // Unit 3 (7)
    { id: 'production_tp_mp_ap', title: 'Short-Run Production (TP, MP, AP)', unit: 'Unit 3' },
    { id: 'cost_curves_sr', title: 'Short-Run Cost Curves (MC, ATC, AVC)', unit: 'Unit 3' },
    { id: 'lratc_economies', title: 'LRATC: Economies & Diseconomies of Scale', unit: 'Unit 3' },
    { id: 'pc_sr_profit', title: 'Perfect Competition: Short-Run Profit', unit: 'Unit 3' },
    { id: 'pc_sr_loss', title: 'Perfect Competition: SR Loss (Operate)', unit: 'Unit 3' },
    { id: 'pc_shutdown', title: 'Perfect Competition: Shut-Down (P < AVC)', unit: 'Unit 3' },
    { id: 'pc_lr_eq', title: 'Perfect Competition: Long-Run Equilibrium', unit: 'Unit 3' },

    // Unit 4 (7)
    { id: 'monopoly_profit', title: 'Monopoly: Profit-Maximization & DWL', unit: 'Unit 4' },
    { id: 'monopoly_loss', title: 'Monopoly: Short-Run Economic Loss', unit: 'Unit 4' },
    { id: 'natural_monopoly', title: 'Natural Monopoly: Unregulated vs Regulated', unit: 'Unit 4' },
    { id: 'price_discrimination', title: 'Perfect Price Discrimination (D = MR)', unit: 'Unit 4' },
    { id: 'monopoly_tax_vs_lump', title: 'Monopoly: Per-Unit Tax vs Lump-Sum Tax', unit: 'Unit 4' },
    { id: 'monopolistic_comp_lr', title: 'Monopolistic Competition: Long-Run & Excess Capacity', unit: 'Unit 4' },
    { id: 'game_theory_matrix', title: 'Oligopoly Payoff Matrix & Nash Equilibrium', unit: 'Unit 4' },

    // Unit 5 (3)
    { id: 'factor_market_comp', title: 'Competitive Factor Market (MRP = MRC)', unit: 'Unit 5' },
    { id: 'minimum_wage', title: 'Binding Minimum Wage (Labor Surplus)', unit: 'Unit 5' },
    { id: 'monopsony_labor', title: 'Monopsony Labor Market (MRC > S_L)', unit: 'Unit 5' },

    // Unit 6 (3)
    { id: 'neg_externality', title: 'Negative Externality (MSC > MPC & DWL)', unit: 'Unit 6' },
    { id: 'pos_externality', title: 'Positive Externality (MSB > MPB & DWL)', unit: 'Unit 6' },
    { id: 'lorenz_curve', title: 'Lorenz Curve & Gini Coefficient', unit: 'Unit 6' },
  ];

  const COLORS = {
    ink: '#1b2a4a',
    blue: '#004b87',
    indigo: '#4f46e5',
    red: '#c5221f',
    green: '#137333',
    gold: '#b45309',
    muted: '#64748b',
    fillBlue: 'rgba(0,75,135,0.14)',
    fillGreen: 'rgba(19,115,51,0.18)',
    fillRed: 'rgba(197,34,31,0.22)',
    fillGold: 'rgba(244,180,0,0.22)',
  };

  function esc(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function defsArrow() {
    return `<defs>
      <marker id="arr-ink" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="${COLORS.ink}" />
      </marker>
      <marker id="arr-green" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="${COLORS.green}" />
      </marker>
      <marker id="arr-red" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="${COLORS.red}" />
      </marker>
      <marker id="arr-blue" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="${COLORS.blue}" />
      </marker>
    </defs>`;
  }

  function axes(w, h, xLabel, yLabel, pad = 40) {
    return `
      ${defsArrow()}
      <line x1="${pad}" y1="16" x2="${pad}" y2="${h - pad}" stroke="${COLORS.ink}" stroke-width="2" />
      <line x1="${pad}" y1="${h - pad}" x2="${w - 14}" y2="${h - pad}" stroke="${COLORS.ink}" stroke-width="2" />
      <text x="${pad - 5}" y="13" font-size="10.5" font-weight="700" fill="${COLORS.ink}" text-anchor="end">${esc(yLabel)}</text>
      <text x="${w - 12}" y="${h - pad + 15}" font-size="10.5" font-weight="700" fill="${COLORS.ink}" text-anchor="end">${esc(xLabel)}</text>
    `;
  }

  function wrapSvg(body, w = 340, h = 230) {
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" role="img">${body}</svg>`;
  }

  const RENDERERS = {
    // ==================== UNIT 1 ====================
    ppc_concave(cfg) {
      const xl = cfg.xLabel || 'Good X';
      const yl = cfg.yLabel || 'Good Y';
      return {
        caption: 'Bowed-out (concave) PPC: increasing opportunity cost. A = inefficient, B/C = productively efficient, D = unattainable.',
        svg: wrapSvg(`
          ${axes(340, 230, xl, yl)}
          <path d="M 52 36 Q 210 50 280 190" fill="none" stroke="${COLORS.blue}" stroke-width="3" />
          <circle cx="135" cy="145" r="4.5" fill="${COLORS.red}" />
          <text x="143" y="149" font-size="10.5" font-weight="700" fill="${COLORS.red}">A (Inefficient)</text>
          <circle cx="165" cy="76" r="4.5" fill="${COLORS.blue}" />
          <text x="172" y="73" font-size="10.5" font-weight="700" fill="${COLORS.blue}">B</text>
          <circle cx="236" cy="126" r="4.5" fill="${COLORS.blue}" />
          <text x="243" y="123" font-size="10.5" font-weight="700" fill="${COLORS.blue}">C</text>
          <circle cx="255" cy="54" r="4.5" fill="${COLORS.gold}" />
          <text x="261" y="52" font-size="10.5" font-weight="700" fill="${COLORS.gold}">D (Unattainable)</text>
        `),
      };
    },

    ppc_linear(cfg) {
      const xl = cfg.xLabel || 'Good X';
      const yl = cfg.yLabel || 'Good Y';
      return {
        caption: 'Straight-line PPC: constant opportunity cost (resources are equally adaptable between both goods).',
        svg: wrapSvg(`
          ${axes(340, 230, xl, yl)}
          <line x1="40" y1="36" x2="285" y2="190" stroke="${COLORS.blue}" stroke-width="3" />
          <circle cx="122" cy="87" r="4" fill="${COLORS.blue}" />
          <circle cx="204" cy="139" r="4" fill="${COLORS.blue}" />
          <line x1="122" y1="87" x2="122" y2="139" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="122" y1="139" x2="204" y2="139" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="155" y="78" font-size="10.5" font-weight="700" fill="${COLORS.blue}">Constant Slope = Constant OC</text>
        `),
      };
    },

    ppc_shift_out(cfg) {
      const xl = cfg.xLabel || 'Consumer Goods';
      const yl = cfg.yLabel || 'Capital Goods';
      return {
        caption: 'Outward PPC shift (PPC₁ → PPC₂): economic growth from more resources, capital investment, or better technology.',
        svg: wrapSvg(`
          ${axes(340, 230, xl, yl)}
          <path d="M 40 62 Q 165 74 222 190" fill="none" stroke="${COLORS.muted}" stroke-width="2.2" stroke-dasharray="5,4" />
          <path d="M 40 30 Q 225 46 294 190" fill="none" stroke="${COLORS.green}" stroke-width="3" />
          <line x1="162" y1="108" x2="210" y2="82" stroke="${COLORS.green}" stroke-width="2" marker-end="url(#arr-green)" />
          <text x="128" y="128" font-size="10.5" font-weight="700" fill="${COLORS.muted}">PPC₁</text>
          <text x="242" y="90" font-size="11" font-weight="700" fill="${COLORS.green}">PPC₂ (Growth)</text>
        `),
      };
    },

    ppc_shift_biased(cfg) {
      const xl = cfg.xLabel || 'Good X (Tech Gain)';
      const yl = cfg.yLabel || 'Good Y';
      return {
        caption: 'Biased PPC shift: technology or resource gain specific to Good X pivots the X-intercept outward only.',
        svg: wrapSvg(`
          ${axes(340, 230, xl, yl)}
          <path d="M 40 42 Q 155 62 205 190" fill="none" stroke="${COLORS.muted}" stroke-width="2.2" stroke-dasharray="5,4" />
          <path d="M 40 42 Q 215 62 292 190" fill="none" stroke="${COLORS.green}" stroke-width="3" />
          <line x1="196" y1="145" x2="256" y2="145" stroke="${COLORS.green}" stroke-width="2" marker-end="url(#arr-green)" />
          <text x="125" y="138" font-size="10.5" font-weight="700" fill="${COLORS.muted}">PPC₁</text>
          <text x="248" y="125" font-size="10.5" font-weight="700" fill="${COLORS.green}">PPC₂</text>
        `),
      };
    },

    ppc_shift_in(cfg) {
      const xl = cfg.xLabel || 'Good X';
      const yl = cfg.yLabel || 'Good Y';
      return {
        caption: 'Inward PPC shift (PPC₁ → PPC₂): contraction of productive capacity due to resource destruction or labor loss.',
        svg: wrapSvg(`
          ${axes(340, 230, xl, yl)}
          <path d="M 40 32 Q 220 48 286 190" fill="none" stroke="${COLORS.muted}" stroke-width="2.2" stroke-dasharray="5,4" />
          <path d="M 40 72 Q 158 84 212 190" fill="none" stroke="${COLORS.red}" stroke-width="3" />
          <line x1="215" y1="84" x2="170" y2="108" stroke="${COLORS.red}" stroke-width="2" marker-end="url(#arr-red)" />
          <text x="240" y="88" font-size="10.5" font-weight="700" fill="${COLORS.muted}">PPC₁</text>
          <text x="126" y="142" font-size="10.5" font-weight="700" fill="${COLORS.red}">PPC₂ (Contraction)</text>
        `),
      };
    },

    // ==================== UNIT 2 ====================
    sd_demand_shift_right(cfg) {
      return {
        caption: 'Demand increases (D₁ → D₂): equilibrium price rises (P₁ → P₂) and equilibrium quantity rises (Q₁ → Q₂).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <line x1="50" y1="180" x2="280" y2="42" stroke="${COLORS.ink}" stroke-width="2.4" />
          <text x="282" y="44" font-size="11" font-weight="700">S</text>
          <line x1="55" y1="54" x2="235" y2="174" stroke="${COLORS.muted}" stroke-width="2" stroke-dasharray="5,4" />
          <text x="236" y="176" font-size="10.5" font-weight="700" fill="${COLORS.muted}">D₁</text>
          <line x1="105" y1="34" x2="285" y2="154" stroke="${COLORS.blue}" stroke-width="2.6" />
          <text x="286" y="156" font-size="11" font-weight="700" fill="${COLORS.blue}">D₂</text>
          <line x1="180" y1="136" x2="225" y2="116" stroke="${COLORS.blue}" stroke-width="1.8" marker-end="url(#arr-blue)" />
          <line x1="40" y1="120" x2="152" y2="120" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="152" y1="120" x2="152" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="40" y1="95" x2="192" y2="95" stroke="${COLORS.blue}" stroke-dasharray="3,3" />
          <line x1="192" y1="95" x2="192" y2="190" stroke="${COLORS.blue}" stroke-dasharray="3,3" />
          <text x="16" y="123" font-size="10">P₁</text><text x="16" y="98" font-size="10" font-weight="700" fill="${COLORS.blue}">P₂</text>
          <text x="146" y="205" font-size="10">Q₁</text><text x="186" y="205" font-size="10" font-weight="700" fill="${COLORS.blue}">Q₂</text>
        `),
      };
    },

    sd_demand_shift_left(cfg) {
      return {
        caption: 'Demand decreases (D₁ → D₂): equilibrium price falls (P₁ → P₂) and equilibrium quantity falls (Q₁ → Q₂).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <line x1="50" y1="180" x2="280" y2="42" stroke="${COLORS.ink}" stroke-width="2.4" />
          <text x="282" y="44" font-size="11" font-weight="700">S</text>
          <line x1="105" y1="34" x2="285" y2="154" stroke="${COLORS.muted}" stroke-width="2" stroke-dasharray="5,4" />
          <text x="286" y="156" font-size="10.5" font-weight="700" fill="${COLORS.muted}">D₁</text>
          <line x1="55" y1="54" x2="235" y2="174" stroke="${COLORS.red}" stroke-width="2.6" />
          <text x="236" y="176" font-size="11" font-weight="700" fill="${COLORS.red}">D₂</text>
          <line x1="230" y1="118" x2="188" y2="136" stroke="${COLORS.red}" stroke-width="1.8" marker-end="url(#arr-red)" />
          <line x1="40" y1="95" x2="192" y2="95" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="192" y1="95" x2="192" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="40" y1="120" x2="152" y2="120" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <line x1="152" y1="120" x2="152" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <text x="16" y="98" font-size="10">P₁</text><text x="16" y="123" font-size="10" font-weight="700" fill="${COLORS.red}">P₂</text>
          <text x="186" y="205" font-size="10">Q₁</text><text x="146" y="205" font-size="10" font-weight="700" fill="${COLORS.red}">Q₂</text>
        `),
      };
    },

    sd_supply_shift_right(cfg) {
      return {
        caption: 'Supply increases (S₁ → S₂): equilibrium price falls (P₁ → P₂) and equilibrium quantity rises (Q₁ → Q₂).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <line x1="55" y1="38" x2="285" y2="178" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="286" y="178" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="52" y1="160" x2="232" y2="38" stroke="${COLORS.muted}" stroke-width="2" stroke-dasharray="5,4" />
          <text x="234" y="40" font-size="10.5" font-weight="700" fill="${COLORS.muted}">S₁</text>
          <line x1="102" y1="180" x2="282" y2="58" stroke="${COLORS.green}" stroke-width="2.6" />
          <text x="284" y="60" font-size="11" font-weight="700" fill="${COLORS.green}">S₂</text>
          <line x1="180" y1="74" x2="222" y2="94" stroke="${COLORS.green}" stroke-width="1.8" marker-end="url(#arr-green)" />
          <line x1="40" y1="98" x2="146" y2="98" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="146" y1="98" x2="146" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="40" y1="120" x2="188" y2="120" stroke="${COLORS.green}" stroke-dasharray="3,3" />
          <line x1="188" y1="120" x2="188" y2="190" stroke="${COLORS.green}" stroke-dasharray="3,3" />
          <text x="16" y="101" font-size="10">P₁</text><text x="16" y="123" font-size="10" font-weight="700" fill="${COLORS.green}">P₂</text>
          <text x="140" y="205" font-size="10">Q₁</text><text x="182" y="205" font-size="10" font-weight="700" fill="${COLORS.green}">Q₂</text>
        `),
      };
    },

    sd_supply_shift_left(cfg) {
      return {
        caption: 'Supply decreases (S₁ → S₂): equilibrium price rises (P₁ → P₂) and equilibrium quantity falls (Q₁ → Q₂).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <line x1="55" y1="38" x2="285" y2="178" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="286" y="178" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="102" y1="180" x2="282" y2="58" stroke="${COLORS.muted}" stroke-width="2" stroke-dasharray="5,4" />
          <text x="284" y="60" font-size="10.5" font-weight="700" fill="${COLORS.muted}">S₁</text>
          <line x1="52" y1="160" x2="232" y2="38" stroke="${COLORS.red}" stroke-width="2.6" />
          <text x="234" y="40" font-size="11" font-weight="700" fill="${COLORS.red}">S₂</text>
          <line x1="226" y1="96" x2="186" y2="76" stroke="${COLORS.red}" stroke-width="1.8" marker-end="url(#arr-red)" />
          <line x1="40" y1="120" x2="188" y2="120" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="188" y1="120" x2="188" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="40" y1="98" x2="146" y2="98" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <line x1="146" y1="98" x2="146" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <text x="16" y="123" font-size="10">P₁</text><text x="16" y="101" font-size="10" font-weight="700" fill="${COLORS.red}">P₂</text>
          <text x="182" y="205" font-size="10">Q₁</text><text x="140" y="205" font-size="10" font-weight="700" fill="${COLORS.red}">Q₂</text>
        `),
      };
    },

    sd_double_shift(cfg) {
      return {
        caption: 'Double Shift: when both D and S shift simultaneously, one equilibrium variable is definite and the other is indeterminate.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <line x1="58" y1="54" x2="230" y2="170" stroke="${COLORS.muted}" stroke-width="1.8" stroke-dasharray="4,4" />
          <line x1="112" y1="34" x2="284" y2="150" stroke="${COLORS.blue}" stroke-width="2.4" />
          <line x1="58" y1="170" x2="230" y2="54" stroke="${COLORS.muted}" stroke-width="1.8" stroke-dasharray="4,4" />
          <line x1="112" y1="184" x2="284" y2="68" stroke="${COLORS.green}" stroke-width="2.4" />
          <circle cx="144" cy="112" r="4" fill="${COLORS.muted}" />
          <circle cx="198" cy="112" r="4.5" fill="${COLORS.ink}" />
          <line x1="152" y1="112" x2="190" y2="112" stroke="${COLORS.ink}" stroke-width="1.8" marker-end="url(#arr-ink)" />
          <text x="285" y="152" font-size="10" font-weight="700" fill="${COLORS.blue}">D₂</text>
          <text x="285" y="70" font-size="10" font-weight="700" fill="${COLORS.green}">S₂</text>
          <text x="135" y="205" font-size="10">Q₁ → Q₂ (↑ Definite)</text>
          <text x="48" y="32" font-size="9.5" font-weight="700" fill="${COLORS.gold}">P Indeterminate (?)</text>
        `),
      };
    },

    price_ceiling(cfg) {
      return {
        caption: 'Binding Price Ceiling (set below P*): creates persistent shortage (Qd > Qs) and deadweight loss (DWL).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <polygon points="122,88 170,115 122,142" fill="${COLORS.fillRed}" />
          <line x1="50" y1="42" x2="284" y2="180" stroke="${COLORS.blue}" stroke-width="2.4" />
          <line x1="50" y1="184" x2="284" y2="46" stroke="${COLORS.ink}" stroke-width="2.4" />
          <line x1="40" y1="142" x2="285" y2="142" stroke="${COLORS.red}" stroke-width="2.2" />
          <line x1="122" y1="142" x2="122" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <line x1="218" y1="142" x2="218" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <text x="10" y="145" font-size="10" font-weight="700" fill="${COLORS.red}">Pc</text>
          <text x="234" y="136" font-size="9.5" font-weight="700" fill="${COLORS.red}">Ceiling</text>
          <text x="114" y="205" font-size="10" font-weight="700">Qs</text>
          <text x="210" y="205" font-size="10" font-weight="700">Qd</text>
          <text x="148" y="160" font-size="9.5" font-weight="700" fill="${COLORS.red}">Shortage</text>
          <text x="128" y="118" font-size="9" font-weight="700" fill="${COLORS.red}">DWL</text>
        `),
      };
    },

    price_floor(cfg) {
      return {
        caption: 'Binding Price Floor (set above P*): creates persistent surplus (Qs > Qd) and deadweight loss (DWL).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <polygon points="122,86 170,115 122,144" fill="${COLORS.fillRed}" />
          <line x1="50" y1="42" x2="284" y2="180" stroke="${COLORS.blue}" stroke-width="2.4" />
          <line x1="50" y1="184" x2="284" y2="46" stroke="${COLORS.ink}" stroke-width="2.4" />
          <line x1="40" y1="86" x2="285" y2="86" stroke="${COLORS.red}" stroke-width="2.2" />
          <line x1="122" y1="86" x2="122" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <line x1="218" y1="86" x2="218" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <text x="10" y="89" font-size="10" font-weight="700" fill="${COLORS.red}">Pf</text>
          <text x="238" y="80" font-size="9.5" font-weight="700" fill="${COLORS.red}">Floor</text>
          <text x="114" y="205" font-size="10" font-weight="700">Qd</text>
          <text x="210" y="205" font-size="10" font-weight="700">Qs</text>
          <text x="150" y="78" font-size="9.5" font-weight="700" fill="${COLORS.red}">Surplus</text>
          <text x="128" y="118" font-size="9" font-weight="700" fill="${COLORS.red}">DWL</text>
        `),
      };
    },

    excise_tax(cfg) {
      return {
        caption: 'Per-Unit Excise Tax (S → S+t): raises buyer price (Pc), lowers seller price (Pp), generates Tax Revenue (gold), and creates DWL (red).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <rect x="40" y="86" width="90" height="54" fill="${COLORS.fillGold}" />
          <polygon points="130,86 174,113 130,140" fill="${COLORS.fillRed}" />
          <line x1="48" y1="36" x2="284" y2="180" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="285" y="180" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="48" y1="186" x2="275" y2="54" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="276" y="56" font-size="10.5" font-weight="700">S</text>
          <line x1="48" y1="132" x2="220" y2="32" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="222" y="34" font-size="10.5" font-weight="700" fill="${COLORS.red}">S + tax</text>
          <line x1="130" y1="86" x2="130" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="12" y="90" font-size="10" font-weight="700">Pc</text>
          <text x="12" y="143" font-size="10" font-weight="700">Pp</text>
          <text x="58" y="117" font-size="10" font-weight="700" fill="${COLORS.gold}">Tax Rev</text>
          <text x="135" y="117" font-size="9" font-weight="700" fill="${COLORS.red}">DWL</text>
          <text x="122" y="205" font-size="10" font-weight="700">Qt</text>
          <text x="168" y="205" font-size="10">Q*</text>
        `),
      };
    },

    tax_incidence_elasticity(cfg) {
      return {
        caption: 'Tax Incidence Rule: the more inelastic side bears the larger share of the tax burden (here steep inelastic D → buyers pay most).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <rect x="40" y="68" width="102" height="52" fill="${COLORS.fillBlue}" />
          <rect x="40" y="120" width="102" height="14" fill="${COLORS.fillGold}" />
          <line x1="112" y1="24" x2="188" y2="186" stroke="${COLORS.blue}" stroke-width="2.6" />
          <text x="188" y="180" font-size="10.5" font-weight="700" fill="${COLORS.blue}">D (Inelastic)</text>
          <line x1="48" y1="154" x2="280" y2="96" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="278" y="92" font-size="10.5" font-weight="700">S (Elastic)</text>
          <line x1="142" y1="68" x2="142" y2="134" stroke="${COLORS.red}" stroke-width="2.2" />
          <text x="52" y="98" font-size="9.5" font-weight="700" fill="${COLORS.blue}">Buyer Burden</text>
          <text x="52" y="131" font-size="8.5" font-weight="700" fill="${COLORS.gold}">Seller</text>
        `),
      };
    },

    subsidy(cfg) {
      return {
        caption: 'Per-Unit Subsidy (S → S−sub): expands output (Q* → Qs), lowers buyer price (Pc), raises seller price (Pp).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <line x1="48" y1="40" x2="280" y2="180" stroke="${COLORS.blue}" stroke-width="2.4" />
          <line x1="50" y1="164" x2="240" y2="44" stroke="${COLORS.ink}" stroke-width="2.2" />
          <line x1="90" y1="186" x2="280" y2="66" stroke="${COLORS.green}" stroke-width="2.5" />
          <line x1="196" y1="72" x2="196" y2="190" stroke="${COLORS.green}" stroke-dasharray="3,3" />
          <text x="282" y="68" font-size="10" font-weight="700" fill="${COLORS.green}">S − sub</text>
          <text x="190" y="205" font-size="10" font-weight="700" fill="${COLORS.green}">Qsub</text>
          <text x="148" y="205" font-size="10">Q*</text>
        `),
      };
    },

    tariff_trade(cfg) {
      return {
        caption: 'Import Tariff (Pw → Pw+t): domestic Qs rises, Qd falls, imports shrink, tariff revenue (gold) & two DWL triangles (red) appear.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <rect x="115" y="128" width="95" height="24" fill="${COLORS.fillGold}" />
          <polygon points="88,152 115,128 115,152" fill="${COLORS.fillRed}" />
          <polygon points="210,128 238,152 210,152" fill="${COLORS.fillRed}" />
          <line x1="48" y1="36" x2="282" y2="184" stroke="${COLORS.blue}" stroke-width="2.3" />
          <line x1="48" y1="184" x2="275" y2="42" stroke="${COLORS.ink}" stroke-width="2.3" />
          <line x1="40" y1="152" x2="285" y2="152" stroke="${COLORS.green}" stroke-width="2" />
          <line x1="40" y1="128" x2="285" y2="128" stroke="${COLORS.red}" stroke-width="2" />
          <text x="8" y="155" font-size="9.5" font-weight="700" fill="${COLORS.green}">Pw</text>
          <text x="2" y="131" font-size="9" font-weight="700" fill="${COLORS.red}">Pw+t</text>
          <text x="136" y="144" font-size="9.5" font-weight="700" fill="${COLORS.gold}">Tariff Rev</text>
        `),
      };
    },

    elasticity_tr(cfg) {
      return {
        caption: 'Linear Demand Elasticity & TR: upper half is Elastic (|PED|>1, MR>0); midpoint is Unit Elastic (|PED|=1, TR max); lower half is Inelastic (|PED|<1, MR<0).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / TR')}
          <line x1="40" y1="32" x2="284" y2="190" stroke="${COLORS.blue}" stroke-width="2.6" />
          <line x1="40" y1="32" x2="162" y2="190" stroke="${COLORS.indigo}" stroke-width="2" stroke-dasharray="4,3" />
          <circle cx="162" cy="111" r="4.5" fill="${COLORS.gold}" />
          <line x1="162" y1="111" x2="162" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="72" y="64" font-size="10" font-weight="700" fill="${COLORS.green}">Elastic (|PED|&gt;1)</text>
          <text x="170" y="108" font-size="10" font-weight="700" fill="${COLORS.gold}">Unit Elastic (TR Max)</text>
          <text x="200" y="160" font-size="10" font-weight="700" fill="${COLORS.red}">Inelastic (|PED|&lt;1)</text>
          <text x="148" y="205" font-size="10" font-weight="700">MR=0</text>
        `),
      };
    },

    cs_ps_equilibrium(cfg) {
      return {
        caption: 'Competitive Market Equilibrium (P*, Q*): maximizes Total Surplus = Consumer Surplus (blue) + Producer Surplus (gold), DWL = 0.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price')}
          <polygon points="40,40 172,115 40,115" fill="${COLORS.fillBlue}" />
          <polygon points="40,115 172,115 40,190" fill="${COLORS.fillGold}" />
          <line x1="40" y1="40" x2="284" y2="178" stroke="${COLORS.blue}" stroke-width="2.5" />
          <line x1="40" y1="190" x2="284" y2="52" stroke="${COLORS.ink}" stroke-width="2.5" />
          <line x1="40" y1="115" x2="172" y2="115" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="172" y1="115" x2="172" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="72" y="96" font-size="11.5" font-weight="700" fill="${COLORS.blue}">CS</text>
          <text x="72" y="148" font-size="11.5" font-weight="700" fill="${COLORS.gold}">PS</text>
          <text x="14" y="119" font-size="10.5" font-weight="700">P*</text>
          <text x="166" y="205" font-size="10.5" font-weight="700">Q*</text>
        `),
      };
    },

    // ==================== UNIT 3 ====================
    production_tp_mp_ap(cfg) {
      return {
        caption: 'Short-Run Production: MP rises (increasing returns), peaks, then falls (diminishing marginal returns), crossing AP at AP max.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Labor (L)', cfg.yLabel || 'MP / AP')}
          <path d="M 42 184 Q 110 42 150 96 T 275 190" fill="none" stroke="${COLORS.red}" stroke-width="2.5" />
          <path d="M 42 184 Q 145 86 190 112 T 285 152" fill="none" stroke="${COLORS.blue}" stroke-width="2.4" />
          <circle cx="172" cy="107" r="4" fill="${COLORS.ink}" />
          <text x="112" y="54" font-size="10.5" font-weight="700" fill="${COLORS.red}">MP</text>
          <text x="266" y="144" font-size="10.5" font-weight="700" fill="${COLORS.blue}">AP</text>
          <text x="176" y="96" font-size="9.5" font-weight="700">MP = AP at AP max</text>
        `),
      };
    },

    cost_curves_sr(cfg) {
      return {
        caption: 'Short-Run Cost Curves: MC intersects AVC and ATC at their exact minimum points; vertical gap (ATC − AVC) = AFC.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Cost ($)')}
          <path d="M 62 154 Q 112 180 164 118 T 264 34" fill="none" stroke="${COLORS.red}" stroke-width="2.6" />
          <text x="266" y="36" font-size="11" font-weight="700" fill="${COLORS.red}">MC</text>
          <path d="M 64 52 Q 178 148 278 78" fill="none" stroke="${COLORS.blue}" stroke-width="2.5" />
          <text x="280" y="80" font-size="11" font-weight="700" fill="${COLORS.blue}">ATC</text>
          <path d="M 64 126 Q 158 176 278 120" fill="none" stroke="${COLORS.green}" stroke-width="2.3" />
          <text x="280" y="122" font-size="11" font-weight="700" fill="${COLORS.green}">AVC</text>
          <circle cx="152" cy="136" r="3.8" fill="${COLORS.green}" />
          <circle cx="186" cy="102" r="3.8" fill="${COLORS.blue}" />
          <text x="192" y="100" font-size="9.5" fill="${COLORS.blue}">ATC min</text>
          <text x="114" y="168" font-size="9.5" fill="${COLORS.green}">AVC min</text>
        `),
      };
    },

    lratc_economies(cfg) {
      return {
        caption: 'Long-Run Average Total Cost (LRATC): falling = Economies of Scale; flat = Constant Returns; rising = Diseconomies of Scale.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity (Long Run)', cfg.yLabel || 'LRATC ($)')}
          <path d="M 52 54 Q 120 146 175 146 Q 230 146 292 54" fill="none" stroke="${COLORS.blue}" stroke-width="3" />
          <line x1="140" y1="142" x2="140" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="210" y1="142" x2="210" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="58" y="176" font-size="9.5" font-weight="700" fill="${COLORS.green}">Economies</text>
          <text x="150" y="176" font-size="9.5" font-weight="700" fill="${COLORS.blue}">CRS</text>
          <text x="220" y="176" font-size="9.5" font-weight="700" fill="${COLORS.red}">Diseconomies</text>
        `),
      };
    },

    pc_sr_profit(cfg) {
      return {
        caption: 'Perfect Competition Short-Run Profit: P > ATC at Q* (where MR = MC). Green box = economic profit; attracts long-run entry.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Firm Quantity', cfg.yLabel || 'Price / Cost')}
          <rect x="40" y="76" width="166" height="36" fill="${COLORS.fillGreen}" />
          <line x1="40" y1="76" x2="292" y2="76" stroke="${COLORS.green}" stroke-width="2.4" />
          <text x="226" y="70" font-size="10" font-weight="700" fill="${COLORS.green}">P = D = MR</text>
          <path d="M 65 162 Q 130 174 206 76 T 264 26" fill="none" stroke="${COLORS.red}" stroke-width="2.5" />
          <text x="266" y="30" font-size="10.5" font-weight="700" fill="${COLORS.red}">MC</text>
          <path d="M 68 88 Q 168 158 278 96" fill="none" stroke="${COLORS.blue}" stroke-width="2.2" />
          <text x="280" y="98" font-size="10.5" font-weight="700" fill="${COLORS.blue}">ATC</text>
          <line x1="206" y1="76" x2="206" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="102" y="98" font-size="10.5" font-weight="700" fill="${COLORS.green}">Economic Profit</text>
          <text x="200" y="205" font-size="10.5" font-weight="700">Q*</text>
        `),
      };
    },

    pc_sr_loss(cfg) {
      return {
        caption: 'Perfect Competition SR Loss (Operate): ATC > P > AVC at MR = MC. Red box = loss; firm operates in SR since P > AVC, exits in LR.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Firm Quantity', cfg.yLabel || 'Price / Cost')}
          <rect x="40" y="88" width="150" height="34" fill="${COLORS.fillRed}" />
          <line x1="40" y1="122" x2="292" y2="122" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="224" y="116" font-size="10" font-weight="700" fill="${COLORS.blue}">P = D = MR</text>
          <path d="M 65 168 Q 126 178 190 122 T 266 34" fill="none" stroke="${COLORS.red}" stroke-width="2.5" />
          <text x="268" y="36" font-size="10.5" font-weight="700" fill="${COLORS.red}">MC</text>
          <path d="M 68 58 Q 178 118 278 68" fill="none" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="280" y="70" font-size="10.5" font-weight="700">ATC</text>
          <path d="M 68 128 Q 158 164 278 128" fill="none" stroke="${COLORS.green}" stroke-width="2" />
          <text x="280" y="130" font-size="10.5" font-weight="700" fill="${COLORS.green}">AVC</text>
          <line x1="190" y1="88" x2="190" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="92" y="109" font-size="10" font-weight="700" fill="${COLORS.red}">Economic Loss</text>
          <text x="184" y="205" font-size="10.5" font-weight="700">Q*</text>
        `),
      };
    },

    pc_shutdown(cfg) {
      return {
        caption: 'Short-Run Shut-Down Rule: P < AVC_min, so revenue fails to cover variable costs; firm produces Q = 0 (loses only TFC).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Firm Quantity', cfg.yLabel || 'Price / Cost')}
          <line x1="40" y1="164" x2="292" y2="164" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="206" y="158" font-size="10" font-weight="700" fill="${COLORS.red}">P &lt; AVC min (Shut Down)</text>
          <path d="M 65 148 Q 124 156 186 96 T 258 32" fill="none" stroke="${COLORS.red}" stroke-width="2.4" />
          <path d="M 68 106 Q 154 156 276 106" fill="none" stroke="${COLORS.green}" stroke-width="2.3" />
          <text x="278" y="108" font-size="10.5" font-weight="700" fill="${COLORS.green}">AVC</text>
          <path d="M 68 56 Q 170 112 276 62" fill="none" stroke="${COLORS.blue}" stroke-width="2.1" />
          <text x="278" y="64" font-size="10.5" font-weight="700" fill="${COLORS.blue}">ATC</text>
        `),
      };
    },

    pc_lr_eq(cfg) {
      return {
        caption: 'Perfect Competition Long-Run Equilibrium: P = MR = MC = ATC_min (zero economic profit, productive & allocative efficiency).',
        svg: wrapSvg(`
          <!-- Left: Market -->
          <line x1="28" y1="16" x2="28" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <line x1="28" y1="184" x2="162" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <text x="95" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Market</text>
          <line x1="40" y1="42" x2="148" y2="164" stroke="${COLORS.blue}" stroke-width="2.2" />
          <text x="148" y="160" font-size="10" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="40" y1="164" x2="148" y2="42" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="148" y="42" font-size="10" font-weight="700">S</text>
          <line x1="28" y1="103" x2="345" y2="103" stroke="${COLORS.green}" stroke-width="1.8" stroke-dasharray="4,3" />
          <text x="8" y="106" font-size="10" font-weight="700">P_LR</text>
          <!-- Right: Firm -->
          <line x1="202" y1="16" x2="202" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <line x1="202" y1="184" x2="348" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <text x="275" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Firm (Zero Profit)</text>
          <line x1="202" y1="103" x2="342" y2="103" stroke="${COLORS.green}" stroke-width="2.2" />
          <text x="292" y="96" font-size="9.5" font-weight="700" fill="${COLORS.green}">D=MR=P_LR</text>
          <path d="M 218 145 Q 252 162 282 103 T 325 36" fill="none" stroke="${COLORS.red}" stroke-width="2.2" />
          <text x="326" y="38" font-size="10" font-weight="700" fill="${COLORS.red}">MC</text>
          <path d="M 222 64 Q 282 142 338 64" fill="none" stroke="${COLORS.blue}" stroke-width="2" />
          <text x="338" y="64" font-size="10" font-weight="700" fill="${COLORS.blue}">ATC</text>
          <line x1="282" y1="103" x2="282" y2="184" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="272" y="196" font-size="10" font-weight="700">Q_LR</text>
        `, 360, 220),
      };
    },

    // ==================== UNIT 4 ====================
    monopoly_profit(cfg) {
      return {
        caption: 'Monopoly Profit: produces Qm where MR = MC, charges Pm from D. Green = profit (Pm > ATC); Red = DWL (Pm > MC).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <rect x="40" y="78" width="90" height="32" fill="${COLORS.fillGreen}" />
          <polygon points="130,78 130,136 176,108" fill="${COLORS.fillRed}" />
          <line x1="44" y1="30" x2="288" y2="178" stroke="${COLORS.blue}" stroke-width="2.5" />
          <text x="288" y="172" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="44" y1="30" x2="168" y2="190" stroke="${COLORS.indigo}" stroke-width="2.2" />
          <text x="169" y="186" font-size="10.5" font-weight="700" fill="${COLORS.indigo}">MR</text>
          <path d="M 58 162 Q 120 144 176 108 T 264 38" fill="none" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="266" y="40" font-size="11" font-weight="700" fill="${COLORS.red}">MC</text>
          <path d="M 64 90 Q 158 142 272 96" fill="none" stroke="${COLORS.green}" stroke-width="2.1" />
          <text x="274" y="98" font-size="10.5" font-weight="700" fill="${COLORS.green}">ATC</text>
          <line x1="130" y1="78" x2="130" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="14" y="82" font-size="10" font-weight="700">Pm</text>
          <text x="122" y="205" font-size="10" font-weight="700">Qm</text>
          <text x="68" y="98" font-size="9.5" font-weight="700" fill="${COLORS.green}">Profit</text>
          <text x="136" y="112" font-size="9" font-weight="700" fill="${COLORS.red}">DWL</text>
        `),
      };
    },

    monopoly_loss(cfg) {
      return {
        caption: 'Monopoly Short-Run Loss: produces Qm where MR = MC, but ATC > Pm > AVC (shaded red box = economic loss).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <rect x="40" y="64" width="88" height="28" fill="${COLORS.fillRed}" />
          <line x1="44" y1="42" x2="282" y2="184" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="282" y="180" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="44" y1="42" x2="164" y2="190" stroke="${COLORS.indigo}" stroke-width="2.1" />
          <text x="166" y="186" font-size="10.5" font-weight="700" fill="${COLORS.indigo}">MR</text>
          <path d="M 60 166 Q 118 152 174 114 T 264 42" fill="none" stroke="${COLORS.red}" stroke-width="2.4" />
          <path d="M 62 46 Q 158 96 276 58" fill="none" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="278" y="60" font-size="10.5" font-weight="700">ATC</text>
          <line x1="128" y1="64" x2="128" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="66" y="82" font-size="9.5" font-weight="700" fill="${COLORS.red}">Loss</text>
          <text x="120" y="205" font-size="10" font-weight="700">Qm</text>
        `),
      };
    },

    natural_monopoly(cfg) {
      return {
        caption: 'Natural Monopoly (falling LRATC > MC): Unregulated (MR=MC → Pm, Qm), Fair-Return (P=ATC → Qfr), Socially Optimal (P=MC → Qso, requires subsidy).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <line x1="42" y1="30" x2="286" y2="186" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="286" y="182" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="42" y1="30" x2="164" y2="190" stroke="${COLORS.indigo}" stroke-width="2" />
          <text x="165" y="186" font-size="10" font-weight="700" fill="${COLORS.indigo}">MR</text>
          <path d="M 52 54 Q 145 128 286 144" fill="none" stroke="${COLORS.green}" stroke-width="2.3" />
          <text x="288" y="144" font-size="10.5" font-weight="700" fill="${COLORS.green}">ATC</text>
          <line x1="40" y1="158" x2="288" y2="158" stroke="${COLORS.red}" stroke-width="2.3" />
          <text x="288" y="162" font-size="10.5" font-weight="700" fill="${COLORS.red}">MC</text>
          <circle cx="138" cy="91" r="3.8" fill="${COLORS.ink}" />
          <circle cx="204" cy="133" r="3.8" fill="${COLORS.green}" />
          <circle cx="242" cy="158" r="3.8" fill="${COLORS.red}" />
          <text x="130" y="205" font-size="9.5" font-weight="700">Qm</text>
          <text x="196" y="205" font-size="9.5" font-weight="700" fill="${COLORS.green}">Qfr</text>
          <text x="234" y="205" font-size="9.5" font-weight="700" fill="${COLORS.red}">Qso</text>
        `),
      };
    },

    price_discrimination(cfg) {
      return {
        caption: 'Perfect (1st-Degree) Price Discrimination: MR = D; firm produces Qpc where D = MC, capturing all CS as profit with DWL = 0.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <polygon points="40,34 210,136 40,136" fill="${COLORS.fillGreen}" />
          <line x1="40" y1="34" x2="286" y2="182" stroke="${COLORS.blue}" stroke-width="2.6" />
          <text x="228" y="140" font-size="10.5" font-weight="700" fill="${COLORS.blue}">D = MR</text>
          <line x1="40" y1="136" x2="286" y2="136" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="288" y="139" font-size="10.5" font-weight="700" fill="${COLORS.red}">MC</text>
          <line x1="210" y1="136" x2="210" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="64" y="112" font-size="10.5" font-weight="700" fill="${COLORS.green}">All Surplus → Profit (CS=0, DWL=0)</text>
          <text x="200" y="205" font-size="10" font-weight="700">Qpc</text>
        `),
      };
    },

    monopoly_tax_vs_lump(cfg) {
      return {
        caption: 'Monopoly Tax: Per-unit tax shifts MC up (MC₁ → MC₂), lowering Q and raising P. Lump-sum tax shifts only ATC up (Q & P unchanged).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <line x1="42" y1="30" x2="284" y2="182" stroke="${COLORS.blue}" stroke-width="2.4" />
          <line x1="42" y1="30" x2="164" y2="190" stroke="${COLORS.indigo}" stroke-width="2.1" />
          <line x1="40" y1="146" x2="280" y2="146" stroke="${COLORS.muted}" stroke-width="2" stroke-dasharray="4,3" />
          <text x="282" y="149" font-size="10" fill="${COLORS.muted}">MC₁</text>
          <line x1="40" y1="112" x2="280" y2="112" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="282" y="115" font-size="10" font-weight="700" fill="${COLORS.red}">MC₂ (+t)</text>
          <line x1="130" y1="86" x2="130" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="104" y1="69" x2="104" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <text x="96" y="205" font-size="9.5" font-weight="700" fill="${COLORS.red}">Q₂</text>
          <text x="124" y="205" font-size="9.5">Q₁</text>
        `),
      };
    },

    monopolistic_comp_lr(cfg) {
      return {
        caption: 'Monopolistic Competition Long-Run: D tangent to ATC at Q_LR (zero profit), P > MC (allocatively inefficient), Excess Capacity (Q_ATCmin − Q_LR).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <line x1="48" y1="42" x2="274" y2="178" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="275" y="176" font-size="11" font-weight="700" fill="${COLORS.blue}">D</text>
          <line x1="48" y1="42" x2="160" y2="190" stroke="${COLORS.indigo}" stroke-width="2" />
          <text x="161" y="186" font-size="10.5" font-weight="700" fill="${COLORS.indigo}">MR</text>
          <path d="M 65 156 Q 112 142 154 102 T 248 38" fill="none" stroke="${COLORS.red}" stroke-width="2.2" />
          <text x="250" y="40" font-size="10.5" font-weight="700" fill="${COLORS.red}">MC</text>
          <path d="M 66 64 Q 150 130 256 76" fill="none" stroke="${COLORS.green}" stroke-width="2.2" />
          <text x="258" y="78" font-size="10.5" font-weight="700" fill="${COLORS.green}">ATC</text>
          <line x1="118" y1="84" x2="118" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <circle cx="118" cy="84" r="4" fill="${COLORS.green}" />
          <text x="106" y="205" font-size="9.5" font-weight="700">Q_LR</text>
          <text x="148" y="205" font-size="9.5" font-weight="700" fill="${COLORS.green}">← Excess Cap →</text>
        `),
      };
    },

    game_theory_matrix(cfg) {
      return {
        caption: 'Payoff Matrix (Prisoner’s Dilemma): inspect best responses cell-by-cell; (Low, Low) is the Nash Equilibrium even though (High, High) yields higher joint profit.',
        svg: wrapSvg(`
          <rect x="20" y="16" width="300" height="196" rx="8" fill="#ffffff" stroke="${COLORS.ink}" stroke-width="1.5" />
          <text x="212" y="38" font-size="11" font-weight="700" fill="${COLORS.blue}" text-anchor="middle">Firm B (Column)</text>
          <text x="155" y="58" font-size="10" font-weight="700" fill="${COLORS.blue}" text-anchor="middle">High Price</text>
          <text x="268" y="58" font-size="10" font-weight="700" fill="${COLORS.blue}" text-anchor="middle">Low Price</text>
          <text x="58" y="106" font-size="10" font-weight="700" fill="${COLORS.red}" text-anchor="middle">High</text>
          <text x="58" y="170" font-size="10" font-weight="700" fill="${COLORS.red}" text-anchor="middle">Low</text>
          <text x="34" y="138" font-size="10" font-weight="700" fill="${COLORS.red}" transform="rotate(-90 34 138)" text-anchor="middle">Firm A</text>
          <rect x="98" y="68" width="112" height="64" fill="#f8fafc" stroke="${COLORS.muted}" />
          <rect x="210" y="68" width="102" height="64" fill="#f8fafc" stroke="${COLORS.muted}" />
          <rect x="98" y="132" width="112" height="66" fill="#f8fafc" stroke="${COLORS.muted}" />
          <rect x="210" y="132" width="102" height="66" fill="${COLORS.fillGold}" stroke="${COLORS.gold}" stroke-width="2" />
          <text x="154" y="104" font-size="11" font-weight="700" text-anchor="middle">$100, $100</text>
          <text x="261" y="104" font-size="11" font-weight="700" text-anchor="middle">$40, $120*</text>
          <text x="154" y="168" font-size="11" font-weight="700" text-anchor="middle">$120*, $40</text>
          <text x="261" y="162" font-size="11" font-weight="700" fill="${COLORS.ink}" text-anchor="middle">$60*, $60*</text>
          <text x="261" y="182" font-size="9" font-weight="700" fill="${COLORS.gold}" text-anchor="middle">Nash Eq</text>
        `),
      };
    },

    // ==================== UNIT 5 ====================
    factor_market_comp(cfg) {
      return {
        caption: 'Competitive Factor Market: market sets wage W*; firm faces horizontal S_L = MRC = W* and hires L* where MRP = MRC.',
        svg: wrapSvg(`
          <line x1="28" y1="16" x2="28" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <line x1="28" y1="184" x2="162" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <text x="95" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Labor Market</text>
          <line x1="40" y1="45" x2="148" y2="162" stroke="${COLORS.blue}" stroke-width="2.2" />
          <text x="146" y="156" font-size="10" font-weight="700" fill="${COLORS.blue}">D_L</text>
          <line x1="40" y1="162" x2="148" y2="45" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="146" y="45" font-size="10" font-weight="700">S_L</text>
          <line x1="28" y1="103" x2="345" y2="103" stroke="${COLORS.green}" stroke-width="1.8" stroke-dasharray="4,3" />
          <text x="10" y="106" font-size="10" font-weight="700">W*</text>
          <line x1="202" y1="16" x2="202" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <line x1="202" y1="184" x2="348" y2="184" stroke="${COLORS.ink}" stroke-width="1.8" />
          <text x="275" y="206" font-size="10.5" font-weight="700" text-anchor="middle">Firm Hiring</text>
          <line x1="202" y1="103" x2="342" y2="103" stroke="${COLORS.green}" stroke-width="2.2" />
          <text x="276" y="96" font-size="9.5" font-weight="700" fill="${COLORS.green}">MRC = W*</text>
          <line x1="216" y1="42" x2="328" y2="166" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="328" y="164" font-size="10" font-weight="700" fill="${COLORS.blue}">MRP</text>
          <line x1="271" y1="103" x2="271" y2="184" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="266" y="196" font-size="10" font-weight="700">L*</text>
        `, 360, 220),
      };
    },

    minimum_wage(cfg) {
      return {
        caption: 'Binding Minimum Wage (W_min > W*): acts as a price floor in labor market, creating unemployment / labor surplus (Qs − Qd).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Labor (L)', cfg.yLabel || 'Wage ($)')}
          <line x1="50" y1="42" x2="284" y2="180" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="285" y="180" font-size="10.5" font-weight="700" fill="${COLORS.blue}">D_L</text>
          <line x1="50" y1="184" x2="284" y2="46" stroke="${COLORS.ink}" stroke-width="2.4" />
          <text x="285" y="48" font-size="10.5" font-weight="700">S_L</text>
          <line x1="40" y1="86" x2="285" y2="86" stroke="${COLORS.red}" stroke-width="2.3" />
          <line x1="122" y1="86" x2="122" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <line x1="218" y1="86" x2="218" y2="190" stroke="${COLORS.red}" stroke-dasharray="3,3" />
          <text x="4" y="89" font-size="9.5" font-weight="700" fill="${COLORS.red}">Wmin</text>
          <text x="132" y="78" font-size="9.5" font-weight="700" fill="${COLORS.red}">Unemployment (Qs − Qd)</text>
          <text x="112" y="205" font-size="10" font-weight="700">Qd</text>
          <text x="210" y="205" font-size="10" font-weight="700">Qs</text>
        `),
      };
    },

    monopsony_labor(cfg) {
      return {
        caption: 'Monopsony Labor Market: MRC lies above S_L. Firm hires Lm where MRP = MRC, but pays lower wage Wm off S_L (Lm < Lc, Wm < Wc).',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Labor (L)', cfg.yLabel || 'Wage / MRP')}
          <line x1="44" y1="44" x2="278" y2="178" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="278" y="172" font-size="11" font-weight="700" fill="${COLORS.blue}">MRP</text>
          <line x1="44" y1="172" x2="274" y2="75" stroke="${COLORS.green}" stroke-width="2.2" />
          <text x="275" y="76" font-size="11" font-weight="700" fill="${COLORS.green}">S_L</text>
          <line x1="44" y1="172" x2="194" y2="34" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="196" y="36" font-size="11" font-weight="700" fill="${COLORS.red}">MRC</text>
          <line x1="126" y1="91" x2="126" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="40" y1="137" x2="126" y2="137" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <circle cx="126" cy="91" r="4" fill="${COLORS.red}" />
          <circle cx="126" cy="137" r="4" fill="${COLORS.green}" />
          <text x="118" y="205" font-size="10.5" font-weight="700">Lm</text>
          <text x="10" y="140" font-size="10.5" font-weight="700">Wm</text>
        `),
      };
    },

    // ==================== UNIT 6 ====================
    neg_externality(cfg) {
      return {
        caption: 'Negative Externality: MSC > MPC by MEC. Market overproduces (Q_mkt > Q_soc), creating DWL (red). Optimal Pigouvian tax = MEC.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Cost')}
          <polygon points="132,96 178,70 178,122" fill="${COLORS.fillRed}" />
          <line x1="44" y1="44" x2="278" y2="178" stroke="${COLORS.blue}" stroke-width="2.4" />
          <text x="234" y="148" font-size="9.5" font-weight="700" fill="${COLORS.blue}">MSB = MPB</text>
          <line x1="44" y1="184" x2="262" y2="82" stroke="${COLORS.ink}" stroke-width="2.2" />
          <text x="264" y="84" font-size="10.5" font-weight="700">MPC (S)</text>
          <line x1="44" y1="140" x2="262" y2="38" stroke="${COLORS.red}" stroke-width="2.4" />
          <text x="264" y="40" font-size="10.5" font-weight="700" fill="${COLORS.red}">MSC</text>
          <line x1="132" y1="96" x2="132" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="178" y1="122" x2="178" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="116" y="205" font-size="10" font-weight="700" fill="${COLORS.red}">Q_soc</text>
          <text x="168" y="205" font-size="10" font-weight="700">Q_mkt</text>
          <text x="154" y="100" font-size="9" font-weight="700" fill="${COLORS.red}">DWL</text>
        `),
      };
    },

    pos_externality(cfg) {
      return {
        caption: 'Positive Externality: MSB > MPB by MEB. Market underproduces (Q_mkt < Q_soc), creating DWL (red). Optimal Pigouvian subsidy = MEB.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Quantity', cfg.yLabel || 'Price / Benefit')}
          <polygon points="138,118 138,70 184,96" fill="${COLORS.fillRed}" />
          <line x1="44" y1="182" x2="268" y2="54" stroke="${COLORS.ink}" stroke-width="2.3" />
          <text x="268" y="54" font-size="10" font-weight="700">MSC=MPC</text>
          <line x1="44" y1="68" x2="246" y2="180" stroke="${COLORS.blue}" stroke-width="2.3" />
          <text x="248" y="180" font-size="10" font-weight="700" fill="${COLORS.blue}">MPB (D)</text>
          <line x1="88" y1="42" x2="290" y2="154" stroke="${COLORS.green}" stroke-width="2.5" />
          <text x="290" y="152" font-size="10.5" font-weight="700" fill="${COLORS.green}">MSB</text>
          <line x1="138" y1="118" x2="138" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <line x1="184" y1="96" x2="184" y2="190" stroke="${COLORS.muted}" stroke-dasharray="3,3" />
          <text x="122" y="205" font-size="10" font-weight="700">Q_mkt</text>
          <text x="176" y="205" font-size="10" font-weight="700" fill="${COLORS.green}">Q_soc</text>
          <text x="142" y="99" font-size="9" font-weight="700" fill="${COLORS.red}">DWL</text>
        `),
      };
    },

    lorenz_curve(cfg) {
      return {
        caption: 'Lorenz Curve & Gini Coefficient: Gini = A / (A + B). Greater bow away from the 45° line of perfect equality means higher income inequality.',
        svg: wrapSvg(`
          ${axes(340, 230, cfg.xLabel || 'Cumulative % Population', cfg.yLabel || 'Cum. % Income')}
          <path d="M 40 190 L 284 36 Q 210 175 40 190 Z" fill="${COLORS.fillBlue}" />
          <line x1="40" y1="190" x2="284" y2="36" stroke="${COLORS.ink}" stroke-width="2" stroke-dasharray="5,4" />
          <path d="M 40 190 Q 210 175 284 36" fill="none" stroke="${COLORS.blue}" stroke-width="3" />
          <text x="145" y="128" font-size="12" font-weight="700" fill="${COLORS.blue}">A</text>
          <text x="232" y="166" font-size="12" font-weight="700" fill="${COLORS.ink}">B</text>
          <text x="120" y="72" font-size="9.5" font-weight="700" fill="${COLORS.muted}">45° Perfect Equality</text>
          <text x="180" y="182" font-size="9.5" font-weight="700" fill="${COLORS.blue}">Lorenz Curve</text>
        `),
      };
    },
  };

  function render(type, config) {
    if (!type || !RENDERERS[type]) return null;
    const cfg = config && typeof config === 'object' ? config : {};
    const out = RENDERERS[type](cfg);
    return {
      svg: out.svg,
      title: cfg.title || (GRAPH_CATALOG.find((g) => g.id === type)?.title || ''),
      caption: cfg.note || cfg.subtitle || out.caption,
    };
  }

  window.AP_MICRO_GRAPHS = {
    catalog: GRAPH_CATALOG,
    render,
  };
})();
