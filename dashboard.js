/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   dashboard.js  –  Quantity Calculator logic
   Quantity Measurement App
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

'use strict';

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   AUTH GUARD  –  redirect to login if no session
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
(function guardDashboard() {
  const raw = sessionStorage.getItem('qm_user');
  if (!raw) {
    window.location.href = 'index.html';
    return;
  }

  try {
    const user = JSON.parse(raw);
    const welcomeEl = document.getElementById('welcome-msg');
    if (welcomeEl && user.name) {
      welcomeEl.textContent = 'Hello, ' + user.name;
    }
  } catch (_) {
    window.location.href = 'index.html';
  }
})();

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CONFIGURATION DATA
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** All supported measurement types with their units and icons. */
const TYPE_CONFIGS = [
  {
    label: 'Length',
    icon:  '📏',
    type:  'LengthUnit',
    units: ['FEET', 'INCHES', 'YARDS', 'CENTIMETERS'],
  },
  {
    label: 'Weight',
    icon:  '⚖️',
    type:  'WeightUnit',
    units: ['GRAM', 'KILOGRAM', 'POUND'],
  },
  {
    label: 'Temperature',
    icon:  '🌡️',
    type:  'TemperatureUnit',
    units: ['CELSIUS', 'FAHRENHEIT', 'KELVIN'],
  },
  {
    label: 'Volume',
    icon:  '🧴',
    type:  'VolumeUnit',
    units: ['LITRE', 'MILLILITRE', 'GALLON'],
  },
];

/** Supported action modes. */
const ACTIONS = ['comparison', 'conversion', 'arithmetic'];

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CONVERSION FACTORS  (all relative to SI base unit)
   Length  → metres  | Weight → kilograms | Volume → litres
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
const CONVERSION_FACTORS = {
  LengthUnit: {
    FEET:        0.3048,
    INCHES:      0.0254,
    YARDS:       0.9144,
    CENTIMETERS: 0.01,
  },
  WeightUnit: {
    GRAM:     0.001,
    KILOGRAM: 1,
    POUND:    0.453592,
  },
  VolumeUnit: {
    LITRE:      1,
    MILLILITRE: 0.001,
    GALLON:     3.78541,
  },
};

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   REACTIVE STATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */
let selectedConfig = TYPE_CONFIGS[0];   // active measurement type
let selectedAction = 'comparison';       // active action tab
let selectedOp     = '+';               // active arithmetic operator

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   UNIT CONVERSION HELPERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Convert a value in the given unit to its SI base unit.
 * Handles Temperature specially (non-linear).
 */
function toSI(value, unit, type) {
  if (type === 'TemperatureUnit') {
    if (unit === 'CELSIUS')    return value + 273.15;
    if (unit === 'FAHRENHEIT') return (value - 32) * (5 / 9) + 273.15;
    if (unit === 'KELVIN')     return value;
  }
  return value * CONVERSION_FACTORS[type][unit];
}

/**
 * Convert an SI base-unit value back to the target unit.
 */
function fromSI(si, unit, type) {
  if (type === 'TemperatureUnit') {
    if (unit === 'CELSIUS')    return si - 273.15;
    if (unit === 'FAHRENHEIT') return (si - 273.15) * (9 / 5) + 32;
    if (unit === 'KELVIN')     return si;
  }
  return si / CONVERSION_FACTORS[type][unit];
}

/**
 * Round a number to at most `decimals` significant decimal places.
 * @param {number} n
 * @param {number} [decimals=6]
 */
function round(n, decimals = 6) {
  return parseFloat(n.toFixed(decimals));
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   RENDER HELPERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** Re-render the type-selection grid. */
function renderTypes() {
  const grid = document.getElementById('type-grid');
  grid.innerHTML = TYPE_CONFIGS.map((cfg, i) => `
    <button
      class="type-btn ${cfg === selectedConfig ? 'active' : ''}"
      onclick="handleTypeChange(${i})"
      aria-pressed="${cfg === selectedConfig}"
    >
      <span class="t-icon">${cfg.icon}</span>
      <span>${cfg.label}</span>
    </button>
  `).join('');
}

/** Re-render the action tabs. */
function renderActions() {
  const container = document.getElementById('action-tabs');
  container.innerHTML = ACTIONS.map(action => `
    <button
      class="tab-btn ${action === selectedAction ? 'active' : ''}"
      onclick="handleActionChange('${action}')"
      aria-pressed="${action === selectedAction}"
    >
      ${action.charAt(0).toUpperCase() + action.slice(1)}
    </button>
  `).join('');
}

/** Populate both unit <select> elements for the active type. */
function populateUnits() {
  const s1    = document.getElementById('unit1');
  const s2    = document.getElementById('unit2');
  const units = selectedConfig.units;
  const opts  = units.map(u => `<option value="${u}">${u}</option>`).join('');

  s1.innerHTML = opts;
  s2.innerHTML = opts;

  s1.value = units[0];
  s2.value = units[1] || units[0];
}

/** Update value/unit labels and readonly states based on selected action. */
function syncActionUI() {
  const lbl1 = document.getElementById('lbl-val1');
  const lbl2 = document.getElementById('lbl-val2');
  const val2 = document.getElementById('val2');
  const opRow = document.getElementById('arith-op-row');

  if (selectedAction === 'arithmetic') {
    lbl1.textContent = 'Value 1';
    lbl2.textContent = 'Value 2';
    val2.readOnly    = false;
    val2.value       = val2.value || '1';
    opRow.style.display = 'flex';
  } else if (selectedAction === 'conversion') {
    lbl1.textContent = 'From';
    lbl2.textContent = 'To (result)';
    val2.readOnly    = true;
    val2.value       = '0';
    opRow.style.display = 'none';
  } else {
    // comparison
    lbl1.textContent = 'From';
    lbl2.textContent = 'To';
    val2.readOnly    = false;
    val2.value       = val2.value || '1';
    opRow.style.display = 'none';
  }
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   EVENT HANDLERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/**
 * Called when a type button is clicked.
 * @param {number} index - Index into TYPE_CONFIGS.
 */
function handleTypeChange(index) {
  selectedConfig = TYPE_CONFIGS[index];

  /* Temperature does not support arithmetic – fall back to comparison */
  if (selectedConfig.type === 'TemperatureUnit' && selectedAction === 'arithmetic') {
    selectedAction = 'comparison';
  }

  renderTypes();
  renderActions();
  populateUnits();
  syncActionUI();
  resetOutput();
}

/**
 * Called when an action tab button is clicked.
 * @param {string} action - One of 'comparison' | 'conversion' | 'arithmetic'.
 */
function handleActionChange(action) {
  selectedAction = action;
  renderActions();
  syncActionUI();
  resetOutput();
}

/**
 * Called when an operator button (+, −, ÷) is clicked.
 * @param {HTMLElement} btn - The clicked button element.
 * @param {string}      op  - The operator symbol.
 */
function setOp(btn, op) {
  selectedOp = op;
  document.querySelectorAll('.op-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   CALCULATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** Main calculation entry point – called by the Calculate button. */
function calculate() {
  const v1   = parseFloat(document.getElementById('val1').value);
  const v2   = parseFloat(document.getElementById('val2').value);
  const u1   = document.getElementById('unit1').value;
  const u2   = document.getElementById('unit2').value;
  const type = selectedConfig.type;

  resetOutput();

  /* ── Validate inputs ── */
  if (isNaN(v1)) {
    showError('Please enter a valid number in the first field.');
    return;
  }
  if (selectedAction !== 'conversion' && isNaN(v2)) {
    showError('Please enter a valid number in the second field.');
    return;
  }

  /* ── Temperature arithmetic guard ── */
  if (type === 'TemperatureUnit' && selectedAction === 'arithmetic') {
    showError('Arithmetic operations are not supported for Temperature.');
    return;
  }

  /* ── Dispatch to calculation function ── */
  let resultText = '';

  if (selectedAction === 'conversion') {
    resultText = calcConversion(v1, u1, u2, type);
  } else if (selectedAction === 'comparison') {
    resultText = calcComparison(v1, u1, v2, u2, type);
  } else if (selectedAction === 'arithmetic') {
    const arithResult = calcArithmetic(v1, u1, v2, u2, type, selectedOp);
    if (arithResult.error) { showError(arithResult.error); return; }
    resultText = arithResult.text;
  }

  showResult(resultText);
}

/* ── Conversion ──────────────────────────────── */
/**
 * Convert v1 from u1 to u2 and return a formatted result string.
 * Also updates the "To" input field with the converted value.
 */
function calcConversion(v1, u1, u2, type) {
  const si  = toSI(v1, u1, type);
  const out = round(fromSI(si, u2, type));

  /* Show result inside the readonly "To" input */
  document.getElementById('val2').value = out;

  return `${v1} ${u1} = ${out} ${u2}`;
}

/* ── Comparison ──────────────────────────────── */
/**
 * Compare v1 (u1) with v2 (u2) and return a human-readable result string.
 */
function calcComparison(v1, u1, v2, u2, type) {
  const si1 = toSI(v1, u1, type);
  const si2 = toSI(v2, u2, type);
  const eps = 1e-9;

  if (Math.abs(si1 - si2) < eps) {
    return `${v1} ${u1} is equal to ${v2} ${u2}`;
  } else if (si1 > si2) {
    return `${v1} ${u1} is greater than ${v2} ${u2}`;
  } else {
    return `${v1} ${u1} is less than ${v2} ${u2}`;
  }
}

/* ── Arithmetic ──────────────────────────────── */
/**
 * Perform arithmetic on two quantities and return
 * { text, error } where error is null on success.
 *
 * Strategy:
 *   - Convert both values to SI.
 *   - Apply the operator.
 *   - For + / –  convert the result back to unit1.
 *   - For ÷     return the dimensionless ratio.
 */
function calcArithmetic(v1, u1, v2, u2, type, op) {
  const si1 = v1 * CONVERSION_FACTORS[type][u1];
  const si2 = v2 * CONVERSION_FACTORS[type][u2];

  if (op === '/') {
    if (si2 === 0) return { error: 'Division by zero is not allowed.' };
    const ratio = round(si1 / si2);
    return { text: `${v1} ${u1} ÷ ${v2} ${u2} = ${ratio} (ratio)` };
  }

  let resSI;
  let sym;

  if (op === '+') {
    resSI = si1 + si2;
    sym   = '+';
  } else {
    resSI = si1 - si2;
    sym   = '−';
  }

  const resOut = round(resSI / CONVERSION_FACTORS[type][u1]);
  return { text: `${v1} ${u1} ${sym} ${v2} ${u2} = ${resOut} ${u1}` };
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   OUTPUT DISPLAY HELPERS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** Display a successful result. */
function showResult(text) {
  document.getElementById('result-text').textContent = text;
  document.getElementById('result-box').style.display = 'block';
  document.getElementById('error-box').style.display  = 'none';
}

/** Display an error message. */
function showError(text) {
  document.getElementById('error-text').textContent   = '⚠️ ' + text;
  document.getElementById('error-box').style.display  = 'block';
  document.getElementById('result-box').style.display = 'none';
}

/** Hide both result and error boxes. */
function resetOutput() {
  document.getElementById('result-box').style.display = 'none';
  document.getElementById('error-box').style.display  = 'none';
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   LOGOUT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** Clear the session and redirect to the login page. */
function handleLogout() {
  sessionStorage.removeItem('qm_user');
  window.location.href = 'index.html';
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
   INITIALISATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */

/** Bootstrap the dashboard UI once the DOM is ready. */
(function init() {
  renderTypes();
  renderActions();
  populateUnits();
  syncActionUI();
})();
