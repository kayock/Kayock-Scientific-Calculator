'use strict';

(function () {
  // Memory state
  let memoryValue = 0;

  // History state
  const history = [];
  const maxHistoryItems = 50;

  // DOM elements cache
  const $ = (id) => document.getElementById(id);
  const elements = {
    expr: $('expr'),
    result: $('result'),
    angleMode: $('angleMode'),
    evalBtn: $('evalBtn'),
    convInput: $('convInput'),
    fromBase: $('fromBase'),
    toBase: $('toBase'),
    convBtn: $('convBtn'),
    convResult: $('convResult'),
    textInput: $('textInput'),
    byteFormat: $('byteFormat'),
    encBtn: $('encBtn'),
    decBtn: $('decBtn'),
    textResult: $('textResult'),
    copyTextBtn: $('copyTextBtn'),
    historyEl: $('history'),
    mcBtn: $('mcBtn'),
    mrBtn: $('mrBtn'),
    mplusBtn: $('mplusBtn'),
    mminusBtn: $('mminusBtn'),
    binDisplay: $('binDisplay'),
    octDisplay: $('octDisplay'),
    decDisplay: $('decDisplay'),
    hexDisplay: $('hexDisplay'),
    keypad: $('keypad')
  };

  // Update all base displays
  function updateBaseDisplays(value) {
    if (typeof value === 'number' && !Number.isSafeInteger(value)) {
      elements.binDisplay.textContent = 'N/A';
      elements.octDisplay.textContent = 'N/A';
      elements.decDisplay.textContent = String(value);
      elements.hexDisplay.textContent = 'N/A';
      return;
    }

    try {
      const bigIntValue = BigInt(value);
      elements.binDisplay.textContent = calc.toBase(bigIntValue, 2);
      elements.octDisplay.textContent = calc.toBase(bigIntValue, 8);
      elements.decDisplay.textContent = calc.toBase(bigIntValue, 10);
      elements.hexDisplay.textContent = calc.toBase(bigIntValue, 16);
    } catch (e) {
      elements.binDisplay.textContent = 'Error';
      elements.octDisplay.textContent = 'Error';
      elements.decDisplay.textContent = 'Error';
      elements.hexDisplay.textContent = 'Error';
    }
  }

  // Add to history
  function addToHistory(expression, result) {
    const item = { expr: expression, result: result, time: new Date().toLocaleTimeString() };
    history.unshift(item);
    if (history.length > maxHistoryItems) {
      history.pop();
    }
    renderHistory();
  }

  // Render history
  function renderHistory() {
    elements.historyEl.innerHTML = '';
    if (history.length === 0) {
      elements.historyEl.textContent = 'No history';
      return;
    }
    history.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'history-item';
      div.innerHTML = `<span>${item.expr}</span><span class="history-result">${item.result}</span>`;
      div.addEventListener('click', () => {
        elements.expr.value = item.expr;
        elements.expr.focus();
      });
      elements.historyEl.appendChild(div);
    });
  }

  // Clear history
  function clearHistory() {
    history.length = 0;
    renderHistory();
  }

  // Memory functions
  function memoryClear() {
    memoryValue = 0;
    updateMemoryButtons();
  }

  function memoryRecall() {
    elements.expr.value = memoryValue + 'M';
    elements.expr.focus();
  }

  function memoryAdd() {
    try {
      const current = calc.evaluate(elements.expr.value, elements.angleMode.value);
      memoryValue += current;
      updateMemoryButtons();
    } catch (e) {
      // Silent fail for memory add
    }
  }

  function memorySubtract() {
    try {
      const current = calc.evaluate(elements.expr.value, elements.angleMode.value);
      memoryValue -= current;
      updateMemoryButtons();
    } catch (e) {
      // Silent fail for memory subtract
    }
  }

  function updateMemoryButtons() {
    if (memoryValue === 0) {
      elements.mcBtn.classList.remove('active');
      elements.mrBtn.classList.remove('active');
      elements.mplusBtn.classList.remove('active');
      elements.mminusBtn.classList.remove('active');
    } else {
      elements.mrBtn.classList.add('active');
      elements.mcBtn.classList.add('active');
      elements.mplusBtn.classList.add('active');
      elements.mminusBtn.classList.add('active');
    }
  }

  // Copy to clipboard
  function copyToClipboard(text, element) {
    navigator.clipboard.writeText(text).then(() => {
      const original = element.textContent;
      element.textContent = '✓';
      setTimeout(() => {
        element.textContent = original;
      }, 1000);
    }).catch(err => {
      console.error('Copy failed:', err);
    });
  }

  // Copy text result
  function copyTextResult() {
    const text = elements.textResult.textContent;
    if (text && !text.startsWith('Error:')) {
      copyToClipboard(text, $('textCopyControls'));
    }
  }

  // Copy base value
  function copyBaseValue(targetId) {
    const value = $(targetId).textContent;
    if (value && value !== 'Error' && value !== 'N/A') {
      copyToClipboard(value, document.querySelector(`[data-target="${targetId}"]`));
    }
  }

  // Evaluate expression
  function evaluateExpression() {
    const expr = elements.expr.value.trim();
    if (!expr) return;

    try {
      const mode = elements.angleMode.value;
      const v = calc.evaluate(expr, mode);
      
      elements.result.value = String(v);
      elements.expr.value = '';
      
      addToHistory(expr, v);
      updateBaseDisplays(v);
    } catch (e) {
      elements.result.value = 'Error: ' + e.message;
    }
  }

  // Convert number
  function convertNumber() {
    const input = elements.convInput.value.trim();
    if (!input) return;

    try {
      const fromVal = Number(elements.fromBase.value);
      const toVal = Number(elements.toBase.value);
      const v = calc.convertNumber(input, fromVal, toVal);
      
      elements.convResult.value = v;
      elements.convInput.value = '';
    } catch (e) {
      elements.convResult.value = 'Error: ' + e.message;
    }
  }

  // Encode text to bytes
  function encodeText() {
    const text = elements.textInput.value;
    if (!text) return;

    try {
      const base = Number(elements.byteFormat.value);
      const bytes = calc.utf8Encode(text);
      const formatted = bytes.map(b => b.toString(base).padStart(base === 2 ? 8 : base === 16 ? 2 : 1, '0')).join(' ');
      
      elements.textResult.value = formatted;
      elements.textInput.value = '';
    } catch (e) {
      elements.textResult.value = 'Error: ' + e.message;
    }
  }

  // Decode bytes to text
  function decodeText() {
    const raw = elements.textInput.value.trim();
    if (!raw) return;

    try {
      const base = Number(elements.byteFormat.value);
      const pattern = base === 16 ? /^[0-9a-fA-F]{2}$/ : base === 2 ? /^[01]{8}$/ : /^\d{1,3}$/;
      const parts = raw ? raw.split(/\s+/) : [];
      
      if (parts.length === 0) {
        elements.textResult.value = 'Error: No bytes provided';
        return;
      }
      
      if (parts.some(p => !pattern.test(p))) {
        throw new Error('Invalid encoded byte');
      }
      
      const bytes = parts.map(p => parseInt(p, base));
      elements.textResult.value = calc.utf8Decode(bytes);
      elements.textInput.value = '';
    } catch (e) {
      elements.textResult.value = 'Error: ' + e.message;
    }
  }

  // Keypad handling
  function handleKeypadInput(key) {
    const specialKeys = {
      'Enter': elements.evalBtn,
      'Backspace': null,
      'Clear': () => {
        elements.expr.value = '';
        elements.result.value = '0';
        clearHistory();
      }
    };

    if (key === 'Enter') {
      evaluateExpression();
      return;
    }

    if (key === 'Backspace') {
      elements.expr.value = elements.expr.value.slice(0, -1);
      elements.expr.focus();
      return;
    }

    if (key === 'Clear') {
      elements.expr.value = '';
      elements.result.value = '0';
      clearHistory();
      return;
    }

    // Handle special functions
    const specialFuncs = {
      'sin': 'sin(',
      'cos': 'cos(',
      'tan': 'tan(',
      'asin': 'asin(',
      'acos': 'acos(',
      'atan': 'atan(',
      'sqrt': 'sqrt(',
      'ln': 'ln(',
      'log': 'log(',
      'abs': 'abs(',
      'pi': 'pi',
      'e': 'e',
      'x2': '^2',
      '1/x': '1/('
    };

    if (specialFuncs[key]) {
      if (key === 'pi' || key === 'e') {
        elements.expr.value += specialFuncs[key];
      } else {
        elements.expr.value += specialFuncs[key];
      }
      elements.expr.focus();
      return;
    }

    // Regular key input
    elements.expr.value += key;
    elements.expr.focus();
  }

  // Initialize
  function init() {
    // Set initial result
    elements.result.value = '0';
    
    // Update base displays with initial value
    updateBaseDisplays(0);
    
    // Set up event listeners
    elements.evalBtn.addEventListener('click', evaluateExpression);
    
    elements.expr.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        evaluateExpression();
      }
    });

    elements.convBtn.addEventListener('click', convertNumber);
    elements.encBtn.addEventListener('click', encodeText);
    elements.decBtn.addEventListener('click', decodeText);
    elements.copyTextBtn.addEventListener('click', copyTextResult);

    // Memory buttons
    elements.mcBtn.addEventListener('click', memoryClear);
    elements.mrBtn.addEventListener('click', memoryRecall);
    elements.mplusBtn.addEventListener('click', memoryAdd);
    elements.mminusBtn.addEventListener('click', memorySubtract);

    // Keypad event listeners
    if (elements.keypad) {
      elements.keypad.addEventListener('click', (e) => {
        if (e.target.classList.contains('key')) {
          const key = e.target.dataset.key;
          if (key) {
            handleKeypadInput(key);
          }
        }
      });

      elements.keypad.addEventListener('keydown', (e) => {
        if (e.target.classList.contains('key')) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
          }
        }
      });
    }

    // Copy buttons for base displays
    document.querySelectorAll('.copy-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetId = e.currentTarget.dataset.target;
        copyBaseValue(targetId);
      });
    });

    // Initialize memory buttons
    updateMemoryButtons();

    // Set focus to expression input
    elements.expr.focus();
  }

  // Run init when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Expose functions globally for testing
  window.initCalculator = init;
  window.updateBaseDisplays = updateBaseDisplays;
  window.addToHistory = addToHistory;
  window.memoryClear = memoryClear;
  window.memoryRecall = memoryRecall;
  window.memoryAdd = memoryAdd;
  window.memorySubtract = memorySubtract;
})();