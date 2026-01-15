/* Vaccine Mandate Decision Aid (AU · FR · IT)
   - No external libraries required.
   - All data stored locally via localStorage (can be cleared in Export tab).
*/

(function(){
  'use strict';

  const BUILTIN_PREF = {"meta": {"source": "User-provided MXL and LC estimates (means in preference space) by country and outbreak frame", "coding": "Dummy coding with stated references (scope2 vs scope1; exemption2/3 vs exemption1; coverage2/3 vs coverage1).", "note": "Predicted support is computed for a single configured mandate alternative vs opt-out using ASC_policy and ASC_optout."}, "mxl": {"AUS": {"mild": {"beta": {"ASC_policy": 0.464, "ASC_optout": -0.572, "scope2": -0.319, "exemption2": -0.157, "exemption3": -0.267, "coverage2": 0.171, "coverage3": 0.158, "lives": 0.072}}, "severe": {"beta": {"ASC_policy": 0.535, "ASC_optout": -0.694, "scope2": 0.19, "exemption2": -0.181, "exemption3": -0.305, "coverage2": 0.371, "coverage3": 0.398, "lives": 0.079}}}, "ITA": {"mild": {"beta": {"ASC_policy": 0.625, "ASC_optout": -0.238, "scope2": -0.276, "exemption2": -0.176, "exemption3": -0.289, "coverage2": 0.185, "coverage3": 0.148, "lives": 0.039}}, "severe": {"beta": {"ASC_policy": 0.799, "ASC_optout": -0.463, "scope2": 0.174, "exemption2": -0.178, "exemption3": -0.207, "coverage2": 0.305, "coverage3": 0.515, "lives": 0.045}}}, "FRA": {"mild": {"beta": {"ASC_policy": 0.899, "ASC_optout": 0.307, "scope2": -0.16, "exemption2": -0.121, "exemption3": -0.124, "coverage2": 0.232, "coverage3": 0.264, "lives": 0.049}}, "severe": {"beta": {"ASC_policy": 0.884, "ASC_optout": 0.083, "scope2": -0.019, "exemption2": -0.192, "exemption3": -0.247, "coverage2": 0.267, "coverage3": 0.398, "lives": 0.052}}}}, "lc": {"AUS": {"mild": {"classes": [{"name": "resisters", "share": 0.2532, "beta": {"ASC_policy": 0.11, "ASC_optout": 2.96, "scope2": -0.26, "exemption2": 0.11, "exemption3": 0.15, "coverage2": -0.09, "coverage3": -0.26, "lives": 0.02}}, {"name": "supporters", "share": 0.7468, "beta": {"ASC_policy": 0.28, "ASC_optout": -1.01, "scope2": -0.19, "exemption2": -0.18, "exemption3": -0.21, "coverage2": 0.1, "coverage3": 0.17, "lives": 0.04}}]}, "severe": {"classes": [{"name": "supporters", "share": 0.7776, "beta": {"ASC_policy": 0.27, "ASC_optout": -0.82, "scope2": 0.12, "exemption2": -0.15, "exemption3": -0.23, "coverage2": 0.16, "coverage3": 0.24, "lives": 0.04}}, {"name": "resisters", "share": 0.2224, "beta": {"ASC_policy": 0.15, "ASC_optout": 2.68, "scope2": -0.0, "exemption2": -0.09, "exemption3": 0.06, "coverage2": 0.09, "coverage3": 0.05, "lives": 0.01}}]}}, "ITA": {"mild": {"classes": [{"name": "resisters", "share": 0.2995, "beta": {"ASC_policy": 0.1, "ASC_optout": 2.7, "scope2": -0.24, "exemption2": -0.12, "exemption3": 0.07, "coverage2": -0.09, "coverage3": -0.18, "lives": 0.01}}, {"name": "supporters", "share": 0.7005, "beta": {"ASC_policy": 0.42, "ASC_optout": -0.96, "scope2": -0.18, "exemption2": -0.14, "exemption3": -0.24, "coverage2": 0.13, "coverage3": 0.18, "lives": 0.03}}]}, "severe": {"classes": [{"name": "supporters", "share": 0.7477, "beta": {"ASC_policy": 0.44, "ASC_optout": -0.74, "scope2": 0.17, "exemption2": -0.12, "exemption3": -0.23, "coverage2": 0.2, "coverage3": 0.36, "lives": 0.03}}, {"name": "resisters", "share": 0.2523, "beta": {"ASC_policy": 0.34, "ASC_optout": 2.6, "scope2": -0.06, "exemption2": -0.17, "exemption3": 0.09, "coverage2": -0.06, "coverage3": -0.02, "lives": 0.0}}]}}, "FRA": {"mild": {"classes": [{"name": "resisters", "share": 0.2831, "beta": {"ASC_policy": 0.45, "ASC_optout": 2.75, "scope2": -0.18, "exemption2": 0.07, "exemption3": 0.18, "coverage2": -0.01, "coverage3": -0.02, "lives": 0.01}}, {"name": "supporters", "share": 0.7169, "beta": {"ASC_policy": 0.56, "ASC_optout": -0.68, "scope2": -0.11, "exemption2": -0.16, "exemption3": -0.15, "coverage2": 0.12, "coverage3": 0.19, "lives": 0.03}}]}, "severe": {"classes": [{"name": "resisters", "share": 0.2496, "beta": {"ASC_policy": 0.41, "ASC_optout": 2.4, "scope2": -0.2, "exemption2": -0.1, "exemption3": -0.05, "coverage2": 0.11, "coverage3": 0.18, "lives": 0.0}}, {"name": "supporters", "share": 0.7504, "beta": {"ASC_policy": 0.53, "ASC_optout": -0.57, "scope2": 0.06, "exemption2": -0.12, "exemption3": -0.18, "coverage2": 0.15, "coverage3": 0.27, "lives": 0.04}}]}}}};


  const BUILD = new Date().toISOString().slice(0,19).replace('T',' ') + 'Z';
  const LS_KEY = 'vmda_state_v1';
  const UPTAKE_CALIBRATION = {
    FRA: { deathsPerPP: 0.45 },
    ITA: { deathsPerPP: 0.25 }
  };


  // ---- Utilities ----
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const fmtInt = (x) => Number.isFinite(x) ? x.toLocaleString(undefined, {maximumFractionDigits:0}) : '-';
  const fmtNum = (x, d=2) => Number.isFinite(x) ? x.toLocaleString(undefined, {minimumFractionDigits:d, maximumFractionDigits:d}) : '-';
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  function safeNumber(v){
    const x = Number(String(v).replace(/,/g,'').trim());
    return Number.isFinite(x) ? x : 0;
  }

  
  // ---- Toast notifications ----
  function showToast(message, kind){
    try{
      const container = document.getElementById('toastContainer');
      if(!container) return;
      const div = document.createElement('div');
      div.className = 'toast toast-' + (kind || 'success');
      div.innerHTML = '<div class="toast-icon">' + (kind === 'error' ? '!' : '✓') + '</div><div>' + message + '</div>';
      container.appendChild(div);
      // Force reflow so the transition triggers
      void div.offsetWidth;
      div.classList.add('show');
      setTimeout(()=>{
        div.classList.remove('show');
        setTimeout(()=>{ div.remove(); }, 300);
      }, 3500);
    }catch(e){
      // Fails silently if DOM is not ready
    }
  }

function download(filename, content, mime){
    const blob = new Blob([content], {type: mime || 'application/octet-stream'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function esc(s){
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // ---- Evidence-aware defaults (only where the costing documentation provides an anchor) ----
  // These are NOT treated as truth for any setting; they are just pre-filled values to save time and must be reviewed.
  // The UI labels some as "Evidence anchor" (reported in the costing file) and others as blanks.
    // Cost inventory: mapping to the costing taxonomy. Amounts are total costs over the chosen horizon.
  const COST_LINES = [
    {
      id:'it_systems',
      label:'IT systems (certificate apps and back-end infrastructure)',
      hint:'One-off and upgrade costs for digital certificates, QR systems, and back-end infrastructure.',
      defaultByCountry:{ AUS:3500000, FRA:7000000, ITA:5000000 },
      tagByCountry:{ AUS:'Proxy', FRA:'Evidence anchor', ITA:'Proxy' }
    },
    {
      id:'public_admin',
      label:'Public sector staffing and administration',
      hint:'Programme design, monitoring, reporting, helplines, and coordination work over the mandate horizon.',
      defaultByCountry:{ AUS:11000000, FRA:5000000, ITA:5000000 },
      tagByCountry:{ AUS:'Proxy', FRA:'Proxy', ITA:'Proxy' }
    },
    {
      id:'enforcement_ops',
      label:'Enforcement operations (inspectors, field checks)',
      hint:'Police or inspector time dedicated to mandate checks, distinct from routine duties.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'penalty_processing',
      label:'Penalty processing and administration',
      hint:'Issuing and processing fines, appeals, and related back-office work.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:7500000 },
      tagByCountry:{ ITA:'Evidence anchor (Green Pass fines)' }
    },
    {
      id:'employer_hr',
      label:'Employer HR compliance time',
      hint:'HR and line manager time to check certificates, follow up non-compliance, and update rosters.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'employer_process',
      label:'Employer process changes and IT',
      hint:'Adjustments to rosters, payroll, and workplace IT for mandate implementation.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'testing_resource',
      label:'Testing resources (if tests allowed as alternative)',
      hint:'Laboratory and pharmacy resource costs for PCR and rapid antigen tests used instead of vaccination.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'testing_time',
      label:'Testing time and inconvenience',
      hint:'Time and travel borne by workers or citizens to obtain repeated tests.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'exemptions_admin',
      label:'Medical exemption consultations and administration',
      hint:'Clinical and administrative work to issue and record medical exemptions.',
      defaultByCountry:{ AUS:0, FRA:1350000, ITA:2000000 },
      tagByCountry:{ FRA:'Proxy', ITA:'Proxy' }
    },
    {
      id:'workforce_turnover',
      label:'Workforce exits, redeployment, and replacement',
      hint:'Recruitment, training, and overtime costs linked to staff departures or redeployment.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'adverse_events',
      label:'Serious vaccine adverse events and compensation schemes',
      hint:'Expected compensation payments and investigation costs for rare serious adverse events.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    },
    {
      id:'legal_system',
      label:'Legal challenges and court costs',
      hint:'Defence of mandate regulations in courts and tribunals.',
      defaultByCountry:{ AUS:0, FRA:0, ITA:0 },
      tagByCountry:{}
    }
  ];


  // References shown in UI (no raw URLs; cite externally in papers)
  const REFERENCES = [
    { label: 'WHO. WHO guide for standardization of economic evaluations of immunization programmes (2nd ed.). (2019).', key:'WHO-2019' },
    { label: 'Walker DG, Hutubessy R, Beutels P. WHO Guide for standardisation of economic evaluations of immunization programmes. Vaccine (2010).', key:'Walker-2010' },
    { label: 'OECD. Mortality risk valuation in policy assessment (2025).', key:'OECD-2025' },
    { label: 'Australian Government Office of Impact Analysis. Value of a statistical life (updated 2024).', key:'OIA-2024' }
  ];

  // ---- State ----
  const state = loadState();

  function blankScenario(){
    return {
      id: cryptoRandomId(),
      name: '',
      createdAt: new Date().toISOString(),
      context: {
        country: 'AUS',
        frame: 'mild',
        population: 0,
        horizonMonths: 12
      },
      design: {
        scope: 'scope1',
        exemptions: 'exemption1',
        coverage: 'coverage2',
        livesPer100k: 10
      }
    };
  }

  function defaultInputs(){
    return {
      current: blankScenario(),
      scenarios: [],
      currency: 'AUD',
      discountRatePct: 0,
      costs: {
        includeTestingAlt: 'no',
        unvaccinatedTestingSharePct: 0,
        lines: {} // id -> value
      },
      benefits: {
        valuationMethod: 'VSL',
        vsl: 0,
        vsly: 0,
        lifeYearsPerDeath: 0,
        willingnessToPayQaly: 0,
        qalysPerDeath: 0,
        includeMorbidity: 'no',
        hospAverted: 0,
        icuAverted: 0,
        longCovidAverted: 0,
        costPerHosp: 0,
        costPerICU: 0,
        costPerLongCovid: 0,
        policyAcceptabilityWeight: 'no',
        uptakeIncreasePct: 0,
        deathsPerPP: 0
      },
      preferenceModel: {
        mode: 'builtin_mxl', // builtin_mxl | builtin_lc | none | coeff | bundle
        coeff: null,
        bundles: null
      }
    };
  }

  function loadState(){
    try{
      const raw = localStorage.getItem(LS_KEY);
      if(!raw) return defaultInputs();
      const parsed = JSON.parse(raw);
      // light validation
      if(!parsed || typeof parsed !== 'object') return defaultInputs();
      return Object.assign(defaultInputs(), parsed);
    }catch(_){
      return defaultInputs();
    }
  }

  function saveState(){
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  }

  function cryptoRandomId(){
    // Avoid non-crypto environments
    const buf = new Uint8Array(8);
    (window.crypto || window.msCrypto).getRandomValues(buf);
    return Array.from(buf).map(b=>b.toString(16).padStart(2,'0')).join('');
  }

  // ---- Tabs / Nav ----
  function initNav(){
    const toggle = $('#navToggle');
    const menu = $('#navMenu');
    toggle.addEventListener('click', ()=>{
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    $$('#navMenu a.nav-link').forEach(a=>{
      a.addEventListener('click', (e)=>{
        e.preventDefault();
        const tab = a.dataset.tab;
        openTab(tab);
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded','false');
      });
    });

    // hash-based init
    const hash = (location.hash || '').replace('#','');
    const wanted = ['intro','attributes','configure','costs','benefits','results','scenarios','ai','evidence','export'].includes(hash) ? hash : 'intro';
    openTab(wanted, false);
  }

  function openTab(tab, push=true){
    $$('#navMenu .nav-link').forEach(a => a.classList.toggle('is-active', a.dataset.tab === tab));
    $$('.tab-panel').forEach(p => p.classList.toggle('is-active', p.dataset.tabpanel === tab));
    if(push) history.replaceState(null,'', '#'+tab);
  }

  // ---- Configure tab ----
  function initConfigure(){
    $('#country').value = state.current.context.country;
    $('#frame').value = state.current.context.frame;
    $('#population').value = state.current.context.population ? state.current.context.population : '';
    $('#horizonMonths').value = state.current.context.horizonMonths;

    $('#scope').value = state.current.design.scope;
    $('#exemptions').value = state.current.design.exemptions;
    $('#coverage').value = state.current.design.coverage;
    $('#livesPer100k').value = state.current.design.livesPer100k;

    // inputs bind
    $('#country').addEventListener('change', () => { state.current.context.country = $('#country').value; saveState(); });
    $('#frame').addEventListener('change', () => { state.current.context.frame = $('#frame').value; saveState(); });
    $('#population').addEventListener('input', () => { state.current.context.population = safeNumber($('#population').value); saveState(); });
    $('#horizonMonths').addEventListener('input', () => { state.current.context.horizonMonths = Math.max(1, safeNumber($('#horizonMonths').value)); saveState(); });

    $('#scope').addEventListener('change', () => { state.current.design.scope = $('#scope').value; saveState(); });
    $('#exemptions').addEventListener('change', () => { state.current.design.exemptions = $('#exemptions').value; saveState(); });
    $('#coverage').addEventListener('change', () => { state.current.design.coverage = $('#coverage').value; saveState(); });
    $('#livesPer100k').addEventListener('input', () => { state.current.design.livesPer100k = Math.max(0, safeNumber($('#livesPer100k').value)); saveState(); });


    // Summary panel initial fill
    updateConfigSummary();

    const applyConfigBtn = $('#applyConfigBtn');
    if(applyConfigBtn){
      applyConfigBtn.addEventListener('click', ()=>{
        updateConfigSummary(true);
        showToast('Configuration applied. Summary updated.');
      });
    }

    const viewResultsBtn = $('#viewResultsBtn');
    if(viewResultsBtn){
      viewResultsBtn.addEventListener('click', ()=>{
        if(state.scenarios.length === 0){
          showToast('Save at least one scenario before viewing the full results table.', 'error');
          return;
        }
        openTab('results');
      });
    }

    const copyBriefingBtn = $('#copyBriefingBtn');
    if(copyBriefingBtn){
      copyBriefingBtn.addEventListener('click', ()=>{
        const txt = $('#currentBriefingText') ? $('#currentBriefingText').value : '';
        if(!txt){
          showToast('There is no briefing text yet. Apply a configuration first.', 'error');
          return;
        }
        navigator.clipboard.writeText(txt).then(()=>{
          showToast('Briefing text copied to clipboard.');
        }).catch(()=>{
          showToast('Copy failed. You can still select and copy the text manually.', 'error');
        });
      });
    }


    $('#resetBtn').addEventListener('click', ()=>{
      state.current = blankScenario();
      saveState();
      initConfigure();
      renderScenariosTable();
      renderResults();
    });

    $('#saveScenarioBtn').addEventListener('click', ()=>{
      const s = structuredClone(state.current);
      s.name = scenarioDefaultName(s);
      state.scenarios.push(s);
      state.current = blankScenario();
      saveState();
      initConfigure();
      renderScenariosTable();
      renderResults();
      showToast('Scenario saved for comparison.','success');
    });

    renderScenariosTable();
  }

  function scenarioDefaultName(s){
    const c = s.context.country;
    const frame = s.context.frame;
    const sc = s.design.scope;
    const ex = s.design.exemptions;
    const cov = s.design.coverage;
    const lives = s.design.livesPer100k;
    return `${c}-${frame}-${sc}-${ex}-${cov}-L${lives}`;
  }

  function labelFor(code){
    const m = {
      scope1:'High-risk only',
      scope2:'All occupations & public spaces',
      exemption1:'Medical only',
      exemption2:'Medical + religious',
      exemption3:'Medical + religious + personal belief',
      coverage1:'Lift at 50%',
      coverage2:'Lift at 70%',
      coverage3:'Lift at 90%'
    };
    return m[code] || code;
  }

  function renderScenariosTable(){
    const tbody = $('#scenariosTbody');
    tbody.innerHTML = '';
    if(state.scenarios.length === 0){
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="8" class="muted">No saved scenarios yet.</td>`;
      tbody.appendChild(tr);
      updateScenarioSelector();
      return;
    }
    state.scenarios.forEach((s, idx)=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${esc(s.name)}</td>
        <td>${esc(s.context.country)}</td>
        <td>${esc(s.context.frame)}</td>
        <td>${esc(labelFor(s.design.scope))}</td>
        <td>${esc(labelFor(s.design.exemptions))}</td>
        <td>${esc(labelFor(s.design.coverage))}</td>
        <td>${esc(String(s.design.livesPer100k))}</td>
        <td class="right">
          <button class="btn" data-act="clone" data-idx="${idx}">Clone</button>
          <button class="btn danger" data-act="delete" data-idx="${idx}">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('button[data-act]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.act;
        if(!Number.isFinite(idx)) return;
        if(act === 'delete'){
          state.scenarios.splice(idx,1);
          saveState();
          renderScenariosTable();
          renderResults();
        }else if(act === 'clone'){
          const copy = structuredClone(state.scenarios[idx]);
          copy.id = cryptoRandomId();
          copy.name = copy.name + '-copy';
          copy.createdAt = new Date().toISOString();
          state.scenarios.push(copy);
          saveState();
          renderScenariosTable();
          renderResults();
          showToast('Scenario duplicated for further editing.','success');
        }
      });
    });

    updateScenarioSelector();
  }

  // ---- Costs ----
  function initCosts(){
    $('#currency').value = state.currency;
    $('#discountRate').value = state.discountRatePct;
    $('#includeTestingAlt').value = state.costs.includeTestingAlt;
    $('#unvaccinatedTestingShare').value = state.costs.unvaccinatedTestingSharePct;

    $('#currency').addEventListener('change', ()=>{ state.currency = $('#currency').value; saveState(); renderResults(); });
    $('#discountRate').addEventListener('input', ()=>{ state.discountRatePct = clamp(safeNumber($('#discountRate').value), 0, 100); saveState(); renderResults(); });
    $('#includeTestingAlt').addEventListener('change', ()=>{ state.costs.includeTestingAlt = $('#includeTestingAlt').value; saveState(); renderResults(); });
    $('#unvaccinatedTestingShare').addEventListener('input', ()=>{ state.costs.unvaccinatedTestingSharePct = clamp(safeNumber($('#unvaccinatedTestingShare').value), 0, 100); saveState(); renderResults(); });

    renderCostLines();

    $('#applyCostsBtn').addEventListener('click', ()=>{
      COST_LINES.forEach(line=>{
        const el = document.getElementById('cost_'+line.id);
        if(el) state.costs.lines[line.id] = safeNumber(el.value);
      });
      saveState();
      renderResults();
      openTab('benefits');
    });

    $('#resetCostsBtn').addEventListener('click', ()=>{
      state.costs.lines = {};
      saveState();
      renderCostLines();
      renderResults();
    });
  }

  function renderCostLines(){
    const wrap = $('#costLines');
    wrap.innerHTML = '';
    const country = state.current.context.country || 'AUS';

    COST_LINES.forEach(line=>{
      const tag = (line.tagByCountry && line.tagByCountry[country]) ? line.tagByCountry[country] : '';
      const dflt = (line.defaultByCountry && Number.isFinite(line.defaultByCountry[country])) ? line.defaultByCountry[country] : 0;
      const val = (line.id in state.costs.lines) ? state.costs.lines[line.id] : dflt;

      const div = document.createElement('div');
      div.className = 'field';
      div.innerHTML = `
        <label for="cost_${esc(line.id)}">${esc(line.label)} ${tag ? `<span class="pill">${esc(tag)}</span>` : ''}</label>
        <input id="cost_${esc(line.id)}" type="number" min="0" step="100" value="${esc(String(val||0))}" />
        <div class="help">${esc(line.hint)}</div>
      `;
      wrap.appendChild(div);
    });

    // styling for tag pills
    if(!document.getElementById('pillStyle')){
      const st = document.createElement('style');
      st.id = 'pillStyle';
      st.textContent = `.pill{display:inline-block;margin-left:8px;padding:2px 8px;border-radius:999px;background:#eef4fb;border:1px solid var(--border);font-weight:650;color:var(--muted);font-size:.82rem;}`;
      document.head.appendChild(st);
    }
  }

  function totalCostsForScenario(s){
    const horizonFactor = (s.context.horizonMonths || 12) / 12;
    let total = 0;

    // Apply only relevant lines; testing lines included only if testing alternative is enabled
    COST_LINES.forEach(line=>{
      const v = safeNumber(state.costs.lines[line.id] || 0);
      if((line.id === 'testing_resource' || line.id === 'testing_time') && state.costs.includeTestingAlt !== 'yes'){
        return;
      }
      total += v * horizonFactor;
    });

    return total;
  }

  function costBreakdownForScenario(s){
    const horizonFactor = (s.context.horizonMonths || 12) / 12;
    const rows = [];
    COST_LINES.forEach(line=>{
      if((line.id === 'testing_resource' || line.id === 'testing_time') && state.costs.includeTestingAlt !== 'yes'){
        return;
      }
      const v = safeNumber(state.costs.lines[line.id] || 0) * horizonFactor;
      rows.push({label: line.label, value: v});
    });
    return rows;
  }

  // ---- Benefits ----
  function initBenefits(){
    $('#valuationMethod').value = state.benefits.valuationMethod;
    $('#vsl').value = state.benefits.vsl || '';
    $('#vsly').value = state.benefits.vsly || '';
    $('#lifeYearsPerDeath').value = state.benefits.lifeYearsPerDeath || '';
    $('#willingnessToPayQaly').value = state.benefits.willingnessToPayQaly || '';
    $('#qalysPerDeath').value = state.benefits.qalysPerDeath || '';

    $('#includeMorbidity').value = state.benefits.includeMorbidity;
    $('#hospAverted').value = state.benefits.hospAverted;
    $('#icuAverted').value = state.benefits.icuAverted;
    $('#longCovidAverted').value = state.benefits.longCovidAverted;
    $('#costPerHosp').value = state.benefits.costPerHosp;
    $('#costPerICU').value = state.benefits.costPerICU;
    $('#costPerLongCovid').value = state.benefits.costPerLongCovid;

    $('#prefModelMode').value = state.preferenceModel.mode || 'builtin_mxl';
    $('#policyAcceptabilityWeight').value = state.benefits.policyAcceptabilityWeight;

    // Uptake linkage fields
    $('#uptakeIncreasePct').value = state.benefits.uptakeIncreasePct || '';
    const country = state.current && state.current.context && state.current.context.country ? state.current.context.country : 'AUS';
    let deathsPerPP = state.benefits.deathsPerPP || 0;
    if(!deathsPerPP && UPTAKE_CALIBRATION[country]){
      deathsPerPP = UPTAKE_CALIBRATION[country].deathsPerPP;
    }
    if($('#deathsPerPP')){
      $('#deathsPerPP').value = deathsPerPP || '';
    }
    updateUptakeSuggested();

    showHideValuationFields();
    showHideMorbidity();


    const uptakePctEl = $('#uptakeIncreasePct');
    if(uptakePctEl){
      uptakePctEl.addEventListener('input', ()=>{
        state.benefits.uptakeIncreasePct = safeNumber(uptakePctEl.value);
        updateUptakeSuggested();
        saveState();
      });
    }

    const deathsPerPPEl = $('#deathsPerPP');
    if(deathsPerPPEl){
      deathsPerPPEl.addEventListener('input', ()=>{
        state.benefits.deathsPerPP = safeNumber(deathsPerPPEl.value);
        updateUptakeSuggested();
        saveState();
      });
    }

    const applySuggestedLivesBtn = $('#applySuggestedLivesBtn');
    if(applySuggestedLivesBtn){
      applySuggestedLivesBtn.addEventListener('click', ()=>{
        const suggEl = $('#suggestedLivesPer100k');
        const v = safeNumber(suggEl.value);
        if(v > 0){
          $('#livesPer100k').value = v.toFixed(2);
          state.current.design.livesPer100k = v;
          saveState();
          renderResults();
          showToast('Lives saved per 100,000 updated from uptake evidence.');
        }else{
          showToast('Enter a positive suggested value before applying.', 'error');
        }
      });
    }

    $('#valuationMethod').addEventListener('change', ()=>{
      state.benefits.valuationMethod = $('#valuationMethod').value;
      saveState();
      showHideValuationFields();
      renderResults();
    });

    $('#includeMorbidity').addEventListener('change', ()=>{
      state.benefits.includeMorbidity = $('#includeMorbidity').value;
      saveState();
      showHideMorbidity();
      renderResults();
    });

    $('#prefModelMode').addEventListener('change', ()=>{
      state.preferenceModel.mode = $('#prefModelMode').value;
      state.preferenceModel.coeff = null;
      state.preferenceModel.bundles = null;
      saveState();
      togglePrefUpload();
    renderPreferenceStatus();
      renderResults();
    });

    $('#policyAcceptabilityWeight').addEventListener('change', ()=>{
      state.benefits.policyAcceptabilityWeight = $('#policyAcceptabilityWeight').value;
      saveState();
      renderResults();
    });

    $('#prefFile').addEventListener('change', async (e)=>{
      const file = e.target.files && e.target.files[0];
      if(!file) return;
      try{
        const txt = await file.text();
        const json = JSON.parse(txt);
        if(state.preferenceModel.mode === 'coeff'){
          state.preferenceModel.coeff = json;
          state.preferenceModel.bundles = null;
        }else if(state.preferenceModel.mode === 'bundle'){
          state.preferenceModel.bundles = json;
          state.preferenceModel.coeff = null;
        }else{
          // ignore
        }
        saveState();
        togglePrefUpload();
    renderPreferenceStatus();
        renderResults();
      }catch(err){
        renderPreferenceStatus('Failed to load JSON: ' + (err && err.message ? err.message : 'unknown error'));
      }finally{
        $('#prefFile').value = '';
      }
    });

    $('#applyBenefitsBtn').addEventListener('click', ()=>{
      state.benefits.vsl = safeNumber($('#vsl').value);
      state.benefits.vsly = safeNumber($('#vsly').value);
      state.benefits.lifeYearsPerDeath = safeNumber($('#lifeYearsPerDeath').value);
      state.benefits.willingnessToPayQaly = safeNumber($('#willingnessToPayQaly').value);
      state.benefits.qalysPerDeath = safeNumber($('#qalysPerDeath').value);

      state.benefits.hospAverted = safeNumber($('#hospAverted').value);
      state.benefits.icuAverted = safeNumber($('#icuAverted').value);
      state.benefits.longCovidAverted = safeNumber($('#longCovidAverted').value);
      state.benefits.costPerHosp = safeNumber($('#costPerHosp').value);
      state.benefits.costPerICU = safeNumber($('#costPerICU').value);
      state.benefits.costPerLongCovid = safeNumber($('#costPerLongCovid').value);

      saveState();
      renderResults();
      openTab('results');
    });

    $('#resetBenefitsBtn').addEventListener('click', ()=>{
      state.benefits = defaultInputs().benefits;
      state.preferenceModel = defaultInputs().preferenceModel;
      saveState();
      initBenefits();
      renderResults();
    });

    togglePrefUpload();
    renderPreferenceStatus();
  }

  function showHideValuationFields(){
    const method = $('#valuationMethod').value;
    $$('[data-show-when]').forEach(el=>{
      const rule = el.getAttribute('data-show-when'); // e.g. valuationMethod:VSL
      const [k,v] = rule.split(':');
      if(k === 'valuationMethod'){
        el.style.display = (method === v) ? '' : 'none';
      }
    });
  }

  
  
  function updateUptakeSuggested(){
    const uptakeEl = $('#uptakeIncreasePct');
    const deathsEl = $('#deathsPerPP');
    const suggEl = $('#suggestedLivesPer100k');
    if(!uptakeEl || !deathsEl || !suggEl) return;
    const u = safeNumber(uptakeEl.value);
    const d = safeNumber(deathsEl.value);
    const suggested = (u > 0 && d > 0) ? u * d : 0;
    suggEl.value = suggested ? suggested.toFixed(2) : '';
    const help = $('#deathsPerPPHelp');
    if(help){
      const country = state.current && state.current.context && state.current.context.country ? state.current.context.country : 'AUS';
      let msg = 'Defaults are country specific when a country is selected.';
      if(country === 'FRA'){
        msg += ' For France, the default of 0.45 deaths per 100,000 per percentage point is calibrated from evaluations of the French health pass.';
      }else if(country === 'ITA'){
        msg += ' For Italy, the default of 0.25 deaths per 100,000 per percentage point comes from similar evaluations of the Italian green pass.';
      }else{
        msg += ' For Australia, please use local modelling or national guidance to populate this value.';
      }
      help.textContent = msg;
    }
  }

  function togglePrefUpload(){
    const mode = $('#prefModelMode').value;
    const show = (mode === 'coeff' || mode === 'bundle');
    const fld = $('#prefUploadField');
    if(fld) fld.style.display = show ? '' : 'none';
  }
function showHideMorbidity(){
    const on = $('#includeMorbidity').value === 'yes';
    $('#morbidityBlock').classList.toggle('is-hidden', !on);
    if(!document.getElementById('morbStyle')){
      const st = document.createElement('style');
      st.id = 'morbStyle';
      st.textContent = `.morbidity-block.is-hidden{display:none}`;
      document.head.appendChild(st);
    }
  }

  function livesSavedTotal(s){
    const pop = safeNumber(s.context.population || 0);
    const horizonFactor = (s.context.horizonMonths || 12) / 12;
    const livesPer100k = safeNumber(s.design.livesPer100k || 0);
    if(pop <= 0) return 0;
    // Simple proportional scaling by horizon
    return (livesPer100k * (pop / 100000)) * horizonFactor;
  }

  function benefitsMonetary(s){
    const method = state.benefits.valuationMethod;
    const deathsAverted = livesSavedTotal(s);

    let healthValue = null;
    if(method === 'VSL'){
      const vsl = safeNumber(state.benefits.vsl);
      if(vsl > 0) healthValue = deathsAverted * vsl;
    }else if(method === 'VSLY'){
      const vsly = safeNumber(state.benefits.vsly);
      const ly = safeNumber(state.benefits.lifeYearsPerDeath);
      if(vsly > 0 && ly > 0) healthValue = deathsAverted * ly * vsly;
    }else if(method === 'QALY'){
      const wtp = safeNumber(state.benefits.willingnessToPayQaly);
      const q = safeNumber(state.benefits.qalysPerDeath);
      if(wtp > 0 && q > 0) healthValue = deathsAverted * q * wtp;
    }else if(method === 'NONE'){
      healthValue = null;
    }

    let morbidityValue = 0;
    if(state.benefits.includeMorbidity === 'yes'){
      morbidityValue += safeNumber(state.benefits.hospAverted) * safeNumber(state.benefits.costPerHosp);
      morbidityValue += safeNumber(state.benefits.icuAverted) * safeNumber(state.benefits.costPerICU);
      morbidityValue += safeNumber(state.benefits.longCovidAverted) * safeNumber(state.benefits.costPerLongCovid);
    }

    // Only add morbidity value if healthValue is monetary OR method is NONE (then morbidity could still be monetary)
    if(healthValue === null && method !== 'NONE'){
      // Not enough info to monetise; return null as "monetisation not available"
      return null;
    }

    if(method === 'NONE'){
      // report only morbidityValue (if any)
      return morbidityValue > 0 ? morbidityValue : null;
    }

    return (healthValue || 0) + morbidityValue;
  }

  function benefitBreakdownForScenario(s){
    const rows = [];
    const deathsAverted = livesSavedTotal(s);
    rows.push({label:'Deaths averted (from lives saved per 100,000)', value: deathsAverted, type:'physical'});
    const method = state.benefits.valuationMethod;

    const monetary = benefitsMonetary(s);
    if(monetary !== null){
      rows.push({label:'Total monetised benefits', value: monetary, type:'money'});
    }else{
      rows.push({label:'Monetised benefits', value: null, type:'money'});
    }

    if(state.benefits.includeMorbidity === 'yes'){
      rows.push({label:'Hospitalisations averted', value: safeNumber(state.benefits.hospAverted), type:'physical'});
      rows.push({label:'ICU admissions averted', value: safeNumber(state.benefits.icuAverted), type:'physical'});
      rows.push({label:'Long COVID cases averted', value: safeNumber(state.benefits.longCovidAverted), type:'physical'});
    }
    return rows;
  }

  // ---- Preference model (support) ----
  function renderPreferenceStatus(msg){
    const el = $('#prefStatus');
    const mode = state.preferenceModel.mode;
    if(msg){
      el.textContent = msg;
      return;
    }
    let text = '';
    if(mode === 'none'){
      text = 'No preference model loaded.';
    }else if(mode === 'builtin_mxl'){
      text = 'Built-in MXL estimates loaded (the country-by-frame means).';
    }else if(mode === 'builtin_lc'){
      text = 'Built-in latent class estimates loaded (class shares + class-specific utilities).';
    }else if(mode === 'coeff'){
      text = state.preferenceModel.coeff ? 'Coefficient JSON loaded.' : 'Awaiting coefficient JSON upload.';
    }else if(mode === 'bundle'){
      text = state.preferenceModel.bundles ? 'Predicted support table loaded.' : 'Awaiting predicted support table upload.';
    }else{
      text = 'Preference model not configured.';
    }
    el.textContent = text;
  }

  function utilityPolicy(beta, s){
    const lives = safeNumber(s.design.livesPer100k);
    let V = 0;
    V += (beta.ASC_policy || 0);
    V += (beta.scope2 || 0) * (s.design.scope === 'scope2' ? 1 : 0);
    V += (beta.exemption2 || 0) * (s.design.exemptions === 'exemption2' ? 1 : 0);
    V += (beta.exemption3 || 0) * (s.design.exemptions === 'exemption3' ? 1 : 0);
    V += (beta.coverage2 || 0) * (s.design.coverage === 'coverage2' ? 1 : 0);
    V += (beta.coverage3 || 0) * (s.design.coverage === 'coverage3' ? 1 : 0);
    V += (beta.lives || 0) * lives;
    return V;
  }

  function utilityOptOut(beta){
    return (beta.ASC_optout || 0);
  }

  function binarySupportFromBetas(beta, s){
    // Probability of choosing the policy alternative vs opting out:
    // p = exp(V_policy) / (exp(V_policy) + exp(V_optout))
    const Vp = utilityPolicy(beta, s);
    const Vo = utilityOptOut(beta);
    const p = Math.exp(Vp) / (Math.exp(Vp) + Math.exp(Vo));
    return Number.isFinite(p) ? clamp(p, 0, 1) : null;
  }

  function predictedSupport(s){
    const mode = state.preferenceModel.mode;
    if(mode === 'none') return null;

    if(mode === 'builtin_mxl'){
      const model = BUILTIN_PREF.mxl?.[s.context.country]?.[s.context.frame];
      const beta = model?.beta;
      return beta ? binarySupportFromBetas(beta, s) : null;
    }

  function predictedSupportForScenario(s){
    return predictedSupport(s);
  }

    if(mode === 'builtin_lc'){
      const block = BUILTIN_PREF.lc?.[s.context.country]?.[s.context.frame];
      const classes = block?.classes;
      if(!Array.isArray(classes) || classes.length === 0) return null;
      let p = 0;
      let wsum = 0;
      for(const c of classes){
        const w = safeNumber(c.share);
        const beta = c.beta || {};
        const pc = binarySupportFromBetas(beta, s);
        if(pc === null) continue;
        p += w * pc;
        wsum += w;
      }
      if(wsum <= 0) return null;
      return clamp(p / wsum, 0, 1);
    }

    if(mode === 'bundle' && state.preferenceModel.bundles && Array.isArray(state.preferenceModel.bundles.support)){
      const keyLives = safeNumber(s.design.livesPer100k);
      const found = state.preferenceModel.bundles.support.find(r =>
        r.country === s.context.country &&
        r.frame === s.context.frame &&
        r.scope === s.design.scope &&
        r.exemptions === s.design.exemptions &&
        r.coverage === s.design.coverage &&
        safeNumber(r.livesPer100k) === keyLives
      );
      if(found && Number.isFinite(Number(found.pSupport))) return Number(found.pSupport);
      return null;
    }

    if(mode === 'coeff' && state.preferenceModel.coeff){
      try{
        const m = state.preferenceModel.coeff.models;
        if(!m) return null;
        const model = m[s.context.country] && m[s.context.country][s.context.frame];
        const beta = model && model.beta;
        if(!beta) return null;

        // Support computed as policy vs opt-out using ASC_policy and ASC_optout (preferred).
        // Backward-compat: if ASC_policy not provided, assume 0.
        const b = {
          ASC_policy: beta.ASC_policy || 0,
          ASC_optout: beta.ASC_optout || beta.ASC_noMandate || 0,
          scope2: beta.scope2 || 0,
          exemption2: beta.exemption2 || 0,
          exemption3: beta.exemption3 || 0,
          coverage2: beta.coverage2 || 0,
          coverage3: beta.coverage3 || 0,
          lives: beta.lives || 0
        };
        return binarySupportFromBetas(b, s);
      }catch(_){
        return null;
      }
    }

    return null;
  }

  // ---- Results ----
  function initResults(){
    updateScenarioSelector();
    $('#selectedScenario').addEventListener('change', ()=>{ renderSelectedScenario(); });

    $('#runSensitivityBtn').addEventListener('click', ()=>{
      runSensitivity();
      showToast('Sensitivity ranges updated.','success');
    });

    const copilotBtn = $('#copilotBtn');
    if(copilotBtn){
      copilotBtn.addEventListener('click', ()=>{ openAiBriefing('copilot'); });
    }
    const chatgptBtn = $('#chatgptBtn');
    if(chatgptBtn){
      chatgptBtn.addEventListener('click', ()=>{ openAiBriefing('chatgpt'); });
    }

    renderResults();
  }

  function updateScenarioSelector(){
    const sel = $('#selectedScenario');
    if(!sel) return;
    sel.innerHTML = '';
    if(state.scenarios.length === 0){
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = 'No saved scenarios';
      sel.appendChild(opt);
      renderSelectedScenario();
      return;
    }
    state.scenarios.forEach((s, idx)=>{
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = s.name;
      sel.appendChild(opt);
    });
    if(sel.value === '' || Number(sel.value) >= state.scenarios.length) sel.value = '0';
    renderSelectedScenario();
  }

  
function renderResults(){
  const tbody = $('#resultsTbody');
  tbody.innerHTML = '';
  const topBody = $('#topOptionsTbody');
  if(topBody){
    topBody.innerHTML = '';
  }

  if(state.scenarios.length === 0){
    const tr = document.createElement('tr');
    tr.innerHTML = `<td colspan="9" class="muted">Save at least one scenario to view results.</td>`;
    tbody.appendChild(tr);
    if(topBody){
      const tr2 = document.createElement('tr');
      tr2.innerHTML = `<td colspan="6" class="muted">No scenarios have been saved yet.</td>`;
      topBody.appendChild(tr2);
    }
    renderSelectedScenario();
    return;
  }

  const metrics = [];

  function classifyFeasibility(bcr, ps, totalCosts){
    if(!Number.isFinite(bcr) || !Number.isFinite(ps)){
      return { label:'Data needed', level:'neutral' };
    }
    const veryHighCost = totalCosts > 0 && totalCosts > 1e9;
    if(bcr >= 1.5 && ps >= 0.65 && !veryHighCost){
      return { label:'High', level:'good' };
    }
    if(bcr >= 1.0 && ps >= 0.5){
      return { label:'Moderate', level:'medium' };
    }
    return { label:'Low', level:'low' };
  }

  state.scenarios.forEach((s, idx)=>{
    const lives = livesSavedTotal(s);
    const costs = totalCostsForScenario(s);
    const benefits = benefitsMonetary(s);
    const net = (benefits !== null) ? (benefits - costs) : null;
    const bcr = (benefits !== null && costs > 0) ? (benefits / costs) : null;
    const ps = predictedSupportForScenario(s);
    const weightedNet = (ps !== null && net !== null) ? net * ps : null;
    const feas = classifyFeasibility(bcr, ps, costs);

    metrics.push({
      index: idx,
      scenario: s,
      lives,
      costs,
      benefits,
      net,
      bcr,
      ps,
      weightedNet,
      feasibility: feas
    });

    const tr = document.createElement('tr');
    const feasChip = `<span class="chip chip-${feas.level}"><span class="chip-dot"></span><span>${feas.label}</span></span>`;
    tr.innerHTML = `
      <td>${esc(s.name)}</td>
      <td class="right">${fmtNum(lives,2)}</td>
      <td class="right">${benefits === null ? '-' : fmtInt(benefits)}</td>
      <td class="right">${fmtInt(costs)}</td>
      <td class="right">${net === null ? '-' : fmtInt(net)}</td>
      <td class="right">${bcr === null ? '-' : fmtNum(bcr,2)}</td>
      <td class="right">${ps === null ? '-' : fmtNum(ps,2)}</td>
      <td class="right">${feasChip}</td>
      <td class="right">${weightedNet === null ? '-' : fmtInt(weightedNet)}</td>
    `;
    tbody.appendChild(tr);
  });

  // Top policy options table (ranked)
  if(topBody){
    const ranked = metrics
      .filter(m => Number.isFinite(m.bcr) && Number.isFinite(m.ps))
      .slice()
      .sort((a,b)=>{
        if(b.bcr === a.bcr){
          return (b.ps || 0) - (a.ps || 0);
        }
        return (b.bcr || 0) - (a.bcr || 0);
      });

    if(ranked.length === 0){
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="6" class="muted">Top options will appear here once benefits and costs are populated.</td>`;
      topBody.appendChild(tr);
    }else{
      ranked.slice(0,10).forEach((m, i)=>{
        const s = m.scenario;
        const feas = m.feasibility;
        const chip = `<span class="chip chip-${feas.level}"><span class="chip-dot"></span><span>${feas.label}</span></span>`;
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${i+1}</td>
          <td>${esc(s.name)}</td>
          <td class="right">${fmtNum(m.bcr,2)}</td>
          <td class="right">${fmtInt(m.net)}</td>
          <td class="right">${fmtNum(m.ps,2)}</td>
          <td class="right">${chip}</td>
        `;
        topBody.appendChild(tr);
      });
    }
  }

  renderSelectedScenario();
}
function renderSelectedScenario(){
    const idx = Number($('#selectedScenario') ? $('#selectedScenario').value : NaN);
    const kpiBlock = $('#kpiBlock');
    const costTbody = $('#costBreakdownTbody');
    const benTbody = $('#benefitBreakdownTbody');

    kpiBlock.innerHTML = '';
    costTbody.innerHTML = '';
    benTbody.innerHTML = '';

    if(!Number.isFinite(idx) || idx < 0 || idx >= state.scenarios.length){
      kpiBlock.innerHTML = `<div class="muted">Select a scenario.</div>`;
      return;
    }

    const s = state.scenarios[idx];
    const lives = livesSavedTotal(s);
    const costs = totalCostsForScenario(s);
    const benefits = benefitsMonetary(s);
    const net = (benefits !== null) ? (benefits - costs) : null;
    const bcr = (benefits !== null && costs > 0) ? (benefits / costs) : null;
    const ps = predictedSupport(s);

    const kpis = [
      {k:'Total lives saved', v: fmtNum(lives,2)},
      {k:'Total costs ('+state.currency+')', v: fmtInt(costs)},
      {k:'Total benefits ('+state.currency+')', v: benefits === null ? '-' : fmtInt(benefits)},
      {k:'Net benefit ('+state.currency+')', v: net === null ? '-' : fmtInt(net)},
      {k:'Benefit-cost ratio', v: bcr === null ? '-' : fmtNum(bcr,2)},
      {k:'Predicted support', v: ps === null ? '-' : fmtNum(ps,2)}
    ];

    kpis.forEach(x=>{
      const div = document.createElement('div');
      div.className = 'kpi';
      div.innerHTML = `<div class="k">${esc(x.k)}</div><div class="v">${esc(x.v)}</div>`;
      kpiBlock.appendChild(div);
    });

    const cb = costBreakdownForScenario(s);
    cb.forEach(r=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${esc(r.label)}</td><td class="right">${fmtInt(r.value)}</td>`;
      costTbody.appendChild(tr);
    });

    const bb = benefitBreakdownForScenario(s);
    bb.forEach(r=>{
      const tr = document.createElement('tr');
      const val = (r.type === 'money')
        ? (r.value === null ? '-' : fmtInt(r.value))
        : fmtNum(safeNumber(r.value),2);
      tr.innerHTML = `<td>${esc(r.label)}</td><td class="right">${esc(val)}</td>`;
      benTbody.appendChild(tr);
    });
  }

  function runSensitivity(){
    const idx = Number($('#selectedScenario').value);
    if(!Number.isFinite(idx) || idx < 0 || idx >= state.scenarios.length){
      $('#sensOutput').textContent = 'Select a scenario first.';
      return;
    }
    const s0 = structuredClone(state.scenarios[idx]);
    const p = $('#sensParam').value;
    const lo = safeNumber($('#sensLow').value);
    const hi = safeNumber($('#sensHigh').value);

    const out = [];

    function evalAt(x){
      const s = structuredClone(s0);
      if(p === 'livesPer100k'){
        s.design.livesPer100k = x;
      }else if(p === 'vsl'){
        state.benefits.vsl = x; // temporary
      }else if(p === 'totalCosts'){
        // multiply all cost lines by x
        // (done on the fly)
      }

      const lives = livesSavedTotal(s);
      let costs = totalCostsForScenario(s);
      if(p === 'totalCosts'){
        costs = costs * x;
      }
      const benefits = benefitsMonetary(s);
      const net = (benefits !== null) ? (benefits - costs) : null;
      const bcr = (benefits !== null && costs > 0) ? (benefits / costs) : null;
      return {x, lives, costs, benefits, net, bcr};
    }

    const a = evalAt(lo);
    const b = evalAt(hi);

    // Restore vsl if we modified it
    if(p === 'vsl'){
      state.benefits.vsl = safeNumber($('#vsl').value);
      saveState();
    }

    out.push(`<div><strong>${esc(p)}</strong>: low=${esc(String(lo))}, high=${esc(String(hi))}</div>`);
    out.push(`<div class="divider"></div>`);
    out.push(`<div><strong>Low</strong> → Lives saved: ${fmtNum(a.lives,2)}; Costs: ${fmtInt(a.costs)}; Benefits: ${a.benefits===null?'-':fmtInt(a.benefits)}; Net: ${a.net===null?'-':fmtInt(a.net)}; BCR: ${a.bcr===null?'-':fmtNum(a.bcr,2)}</div>`);
    out.push(`<div><strong>High</strong> → Lives saved: ${fmtNum(b.lives,2)}; Costs: ${fmtInt(b.costs)}; Benefits: ${b.benefits===null?'-':fmtInt(b.benefits)}; Net: ${b.net===null?'-':fmtInt(b.net)}; BCR: ${b.bcr===null?'-':fmtNum(b.bcr,2)}</div>`);

    $('#sensOutput').innerHTML = out.join('');
  }

  
  // ---- AI briefing helpers ----
  function buildAiPromptForScenario(s){
    const lives = livesSavedTotal(s);
    const costs = totalCostsForScenario(s);
    const benefits = benefitsMonetary(s);
    const net = (benefits !== null) ? (benefits - costs) : null;
    const bcr = (benefits !== null && costs > 0) ? (benefits / costs) : null;
    const ps = predictedSupportForScenario(s);

    const ctx = s.context || {};
    const d = s.design || {};
    const c = s.costs || {};
    const b = s.benefits || {};

    const lines = [];

    lines.push('You are helping a national public health agency prepare a short briefing on COVID-19 vaccine mandate options.');
    lines.push('');
    lines.push('1. Policy context');
    lines.push(`- Country: ${ctx.country || 'not specified'}`);
    lines.push(`- Outbreak frame: ${ctx.frame || 'not specified'}`);
    lines.push(`- Target population: ${ctx.population || 'not specified'} (coverage: ${d.coverage || 'not specified'})`);
    lines.push('');
    lines.push('2. Mandate design in this scenario');
    lines.push(`- Scope of mandate: ${d.scope || 'not specified'}`);
    lines.push(`- Mandate instrument: ${d.mandateType || 'not specified'}`);
    lines.push(`- Testing alternative allowed: ${c.includeTestingAlt === 'yes' ? 'yes' : 'no'}`);
    lines.push(`- Exemptions: ${d.exemptions || 'not specified'}`);
    lines.push(`- Policy stringency level: ${d.stringency || 'not specified'}`);
    lines.push('');
    lines.push('3. Quantitative summary (use numbers as indicative, not precise forecasts)');
    lines.push(`- Total lives saved (model-based): ${Number.isFinite(lives) ? lives.toFixed(2) : 'not available'}`);
    lines.push(`- Total monetised benefits: ${benefits !== null ? benefits.toLocaleString() : 'not monetised'}`);
    lines.push(`- Total costs (programme + compliance): ${Number.isFinite(costs) ? costs.toLocaleString() : 'not available'}`);
    lines.push(`- Net benefit (benefits minus costs): ${net !== null ? net.toLocaleString() : 'not available'}`);
    lines.push(`- Benefit-cost ratio: ${Number.isFinite(bcr) ? bcr.toFixed(2) : 'not available'}`);
    lines.push(`- Predicted public support for the mandate option: ${ps !== null ? ps.toFixed(2) : 'not available'} (0-1 scale)`);
    lines.push('');
    lines.push('4. Evidence base');
    lines.push('- The figures come from a discrete choice experiment on preferences for COVID-19 vaccine mandate features in Australia, France, and Italy, combined with a costing framework that separates government programme costs, employer compliance costs, and citizen burden.');
    lines.push('- The numbers are scenario-specific and should be interpreted as indicative rather than exact forecasts.');
    lines.push('');
    lines.push('5. Task for you');
    lines.push('Using the information above, write a concise briefing for senior decision makers that:');
    lines.push('- explains the mandate design and target group in plain language;');
    lines.push('- interprets the benefit-cost metrics and predicted support;');
    lines.push('- highlights key trade-offs (equity, acceptability, implementation burden);');
    lines.push('- compares this option to at least two generic alternatives (no mandate, and a lighter-touch mandate with testing alternative);');
    lines.push('- ends with 3-5 clear recommendations or decision points for the minister or director-general.');
    lines.push('');
    lines.push('Use neutral, policy-ready language and keep the main text to about 600-800 words.');

    return lines.join('\n');
  }

  function openAiBriefing(target){
    const sel = $('#selectedScenario');
    const idx = Number(sel ? sel.value : NaN);
    if(!Number.isFinite(idx) || idx < 0 || idx >= state.scenarios.length){
      showToast('Select a scenario first.','error');
      return;
    }
    const s = state.scenarios[idx];
    const prompt = buildAiPromptForScenario(s);
    try{
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(prompt).then(()=>{
          showToast('Briefing prompt copied to clipboard. A new tab has opened.','success');
        }).catch(()=>{
          showToast('Prompt ready. Copy it manually from this page if needed.','error');
        });
      }else{
        showToast('Prompt ready. Copy it manually from this page if needed.','error');
      }
    }catch(e){
      showToast('Prompt ready. Copy it manually from this page if needed.','error');
    }
    const url = target === 'copilot' ? 'https://copilot.microsoft.com/' : 'https://chatgpt.com/';
    window.open(url, '_blank', 'noopener');
  }

// ---- Export ----
  function initExport(){
    $('#exportJsonBtn').addEventListener('click', ()=>{
      const pkg = {
        exportedAt: new Date().toISOString(),
        build: BUILD,
        currency: state.currency,
        discountRatePct: state.discountRatePct,
        costs: state.costs,
        benefits: state.benefits,
        preferenceModel: {
          mode: state.preferenceModel.mode,
          note: 'Preference JSON files themselves are not exported by default; include them separately for auditing if needed.'
        },
        scenarios: state.scenarios,
        results: state.scenarios.map(s => ({
          name: s.name,
          livesSavedTotal: livesSavedTotal(s),
          totalCosts: totalCostsForScenario(s),
          monetisedBenefits: benefitsMonetary(s),
          predictedSupport: predictedSupport(s)
        }))
      };
      download('vaccine_mandate_decision_aid_export.json', JSON.stringify(pkg, null, 2), 'application/json');
    });

    $('#exportCsvBtn').addEventListener('click', ()=>{
      const rows = [];
      rows.push(['scenario','country','frame','scope','exemptions','coverage','livesPer100k','population','horizonMonths','livesSavedTotal','totalCosts','monetisedBenefits','netBenefit','bcr','predictedSupport'].join(','));
      state.scenarios.forEach(s=>{
        const lives = livesSavedTotal(s);
        const costs = totalCostsForScenario(s);
        const ben = benefitsMonetary(s);
        const net = (ben!==null) ? (ben-costs) : '';
        const bcr = (ben!==null && costs>0) ? (ben/costs) : '';
        const ps = predictedSupport(s);
        rows.push([
          csv(s.name),
          s.context.country,
          s.context.frame,
          s.design.scope,
          s.design.exemptions,
          s.design.coverage,
          s.design.livesPer100k,
          s.context.population,
          s.context.horizonMonths,
          lives,
          costs,
          ben===null?'':ben,
          net,
          bcr,
          ps===null?'':ps
        ].join(','));
      });
      download('vaccine_mandate_results.csv', rows.join('\n'), 'text/csv');
      showToast('CSV of results created.','success');
    });

    $('#printBtn').addEventListener('click', ()=>{ window.print(); showToast('Print dialogue opened.','success'); });

    $('#clearAllBtn').addEventListener('click', ()=>{
      localStorage.removeItem(LS_KEY);
      location.reload();
    });

    // References list
    const ol = $('#refsList');
    ol.innerHTML = '';
    REFERENCES.forEach(r=>{
      const li = document.createElement('li');
      li.textContent = r.label;
      ol.appendChild(li);
    });
  }

  function csv(x){
    const s = String(x ?? '');
    if(/[",\n]/.test(s)) return '"' + s.replace(/"/g,'""') + '"';
    return s;
  }

  // ---- Boot ----
  function init(){
    $('#buildStamp').textContent = `Build: ${BUILD}`;
    initNav();
    initConfigure();
    initCosts();
    initBenefits();
    initResults();
    initExport();

    // Re-render cost lines when current country changes (useful for evidence anchors)
    $('#country').addEventListener('change', ()=>{ renderCostLines(); });

    // Initial renders
    togglePrefUpload();
    renderPreferenceStatus();
    renderResults();
  }


function updateConfigSummary(applyMetrics){
    const c = state.current.context;
    const d = state.current.design;
    const countryName = humanReadable('country', c.country);
    const frameName = humanReadable('frame', c.frame);
    const scopeName = humanReadable('scope', d.scope);
    const exemptionName = humanReadable('exemptions', d.exemptions);

    const pop = c.population || 0;
    const horizon = c.horizonMonths || 0;
    const livesPer100k = d.livesPer100k || 0;

    const countryEl = $('#summaryCountry');
    const frameEl = $('#summaryFrame');
    const scopeEl = $('#summaryScope');
    const exEl = $('#summaryExemptions');
    const covEl = $('#summaryCoverage');
    const livesEl = $('#summaryLivesPer100k');
    const popEl = $('#summaryPopulation');
    const horEl = $('#summaryHorizon');

    if(countryEl) countryEl.textContent = countryName;
    if(frameEl) frameEl.textContent = frameName;
    if(scopeEl) scopeEl.textContent = scopeName;
    if(exEl) exEl.textContent = exemptionName;
    if(covEl) covEl.textContent = humanReadable('coverage', d.coverage);
    if(livesEl) livesEl.textContent = livesPer100k ? livesPer100k.toFixed(2) : 'Not set';
    if(popEl) popEl.textContent = pop ? pop.toLocaleString() : 'Not set';
    if(horEl) horEl.textContent = horizon ? horizon + ' months' : 'Not set';

    const endorsementChip = $('#endorsementChip');
    const endorsementText = $('#endorsementText');
    const headlineEl = $('#headlineRecommendation');
    const briefingEl = $('#currentBriefingText');

    if(!applyMetrics){
      if(endorsementChip){
        endorsementChip.classList.remove('chip-good','chip-medium','chip-low');
        endorsementChip.classList.add('chip-neutral');
      }
      if(endorsementText){
        endorsementText.textContent = 'No assessment yet';
      }
      if(headlineEl){
        headlineEl.textContent = 'Apply a configuration to see a concise recommendation that combines endorsement, perceived programme value, costs and indicative benefits.';
      }
      if(briefingEl){
        briefingEl.value = '';
      }
      return;
    }

    // Build a temporary scenario object for metrics
    const s = structuredClone(state.current);
    const livesTotal = livesSavedTotal(s);
    const benefits = benefitsMonetary(s);
    const costs = totalCostsForScenario(s);
    const net = (benefits != null && costs != null) ? (benefits - costs) : null;
    const bcr = (benefits != null && costs > 0) ? (benefits / costs) : null;
    const support = predictedSupport(s);

    let level = 'neutral';
    if(bcr != null && support != null){
      if(bcr >= 1.5 && support >= 0.6){
        level = 'good';
      }else if(bcr >= 1.0 && support >= 0.4){
        level = 'medium';
      }else{
        level = 'low';
      }
    }

    if(endorsementChip){
      endorsementChip.classList.remove('chip-good','chip-medium','chip-low','chip-neutral');
      if(level === 'good') endorsementChip.classList.add('chip-good');
      else if(level === 'medium') endorsementChip.classList.add('chip-medium');
      else if(level === 'low') endorsementChip.classList.add('chip-low');
      else endorsementChip.classList.add('chip-neutral');
    }
    if(endorsementText){
      if(level === 'good') endorsementText.textContent = 'Favourable on costs and public support';
      else if(level === 'medium') endorsementText.textContent = 'Balanced but may need safeguards';
      else if(level === 'low') endorsementText.textContent = 'Challenging on costs or support';
      else endorsementText.textContent = 'No assessment yet';
    }

    if(headlineEl){
      if(bcr == null || support == null){
        headlineEl.textContent = 'The configuration is incomplete. Please add cost and benefit inputs so that benefit cost ratios and predicted support can be assessed.';
      }else{
        const supportPct = (support * 100).toFixed(0);
        const bcrTxt = bcr.toFixed(2);
        const livesTxt = livesTotal != null ? livesTotal.toFixed(1) + ' lives saved over the horizon.' : 'lives saved not yet quantified.';
        headlineEl.textContent =
          'For this configuration in ' + countryName + ', the model suggests a benefit cost ratio of ' + bcrTxt +
          ' and predicted public support of about ' + supportPct + ' percent. Based on the current inputs this option would result in ' + livesTxt +
          ' Use this as a starting point and check feasibility, equity and implementation risks before deciding.';
      }
    }

    if(briefingEl){
      let lines = [];
      lines.push('Configuration: ' + countryName + ', ' + frameName + ', scope ' + scopeName + ', exemptions ' + exemptionName + '.');
      if(pop){
        lines.push('Population covered: ' + pop.toLocaleString() + ' people over ' + horizon + ' months.');
      }
      if(livesPer100k){
        const lt = livesTotal != null ? livesTotal.toFixed(1) : '';
        lines.push('Health impact: around ' + livesPer100k.toFixed(2) + ' Covid 19 deaths averted per 100,000, which corresponds to ' + (lt || 'an estimated number of') + ' lives saved across the covered population.');
      }
      if(benefits != null && costs != null){
        const netTxt = net.toFixed(0);
        lines.push('Economic results: monetised benefits of ' + formatCurrency(benefits, state.currency) + ', programme and compliance costs of ' + formatCurrency(costs, state.currency) + ', and a net benefit of ' + formatCurrency(net, state.currency) + '.');
      }
      if(bcr != null){
        lines.push('The implied benefit cost ratio is ' + bcr.toFixed(2) + '.');
      }
      if(support != null){
        lines.push('The stated preference model indicates predicted support of about ' + (support * 100).toFixed(0) + ' percent among the population described in the survey.');
      }
      lines.push('Interpret these figures in light of operational capacity, legal constraints and distributional impacts, which are not fully captured in this summary.');

      briefingEl.value = lines.join(' ');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
  