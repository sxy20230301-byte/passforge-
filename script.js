(function () {
  'use strict';

  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const NUMBER = '0123456789';
  const SYMBOL = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  const AMBIGUOUS_LOWER = 'l';
  const AMBIGUOUS_UPPER = 'OI';
  const AMBIGUOUS_NUMBER = '01';

  const MIN_LENGTH = 8;
  const MAX_LENGTH = 64;
  const DEFAULT_LENGTH = 16;

  const elements = {
    length: document.getElementById('length'),
    lengthValue: document.getElementById('length-value'),
    optLower: document.getElementById('opt-lower'),
    optUpper: document.getElementById('opt-upper'),
    optNumber: document.getElementById('opt-number'),
    optSymbol: document.getElementById('opt-symbol'),
    optNoAmbiguous: document.getElementById('opt-no-ambiguous'),
    optNoRepeat: document.getElementById('opt-no-repeat'),
    optMinTypes: document.getElementById('opt-min-types'),
    btnGenerate: document.getElementById('btn-generate'),
    btnCopy: document.getElementById('btn-copy'),
    btnRegenerate: document.getElementById('btn-regenerate'),
    passwordOutput: document.getElementById('password-output'),
    strengthBar: document.getElementById('strength-bar'),
    strengthFill: document.getElementById('strength-fill'),
    strengthLabel: document.getElementById('strength-label'),
    toast: document.getElementById('toast'),
  };

  let lastPassword = '';

  function removeAmbiguous(str, excludeAmbiguous) {
    if (!excludeAmbiguous) return str;
    let s = str;
    'lOI01'.split('').forEach(function (c) {
      s = s.replace(new RegExp(c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), '');
    });
    return s;
  }

  function getCharacterSets() {
    const noAmbiguous = elements.optNoAmbiguous.checked;
    return {
      lower: removeAmbiguous(LOWER, noAmbiguous) || LOWER.replace(/l/g, ''),
      upper: removeAmbiguous(UPPER, noAmbiguous) || UPPER.replace(/O|I/g, ''),
      number: removeAmbiguous(NUMBER, noAmbiguous) || NUMBER.replace(/0|1/g, ''),
      symbol: SYMBOL,
    };
  }

  function buildCharset() {
    const sets = getCharacterSets();
    const parts = [];
    if (elements.optLower.checked) parts.push(sets.lower);
    if (elements.optUpper.checked) parts.push(sets.upper);
    if (elements.optNumber.checked) parts.push(sets.number);
    if (elements.optSymbol.checked) parts.push(sets.symbol);
    return {
      full: parts.join(''),
      parts: parts.filter(function (p) { return p.length > 0; }),
    };
  }

  function secureRandomInt(max) {
    if (typeof crypto === 'undefined' || !crypto.getRandomValues) {
      throw new Error('需要支持 crypto.getRandomValues 的浏览器');
    }
    var buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }

  function generatePassword() {
    const length = Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, parseInt(elements.length.value, 10)));
    const noRepeat = elements.optNoRepeat.checked;
    const minTypes = elements.optMinTypes.checked;
    const { full, parts } = buildCharset();

    if (parts.length === 0) {
      return { error: '请至少勾选一种字符类型' };
    }
    if (noRepeat && full.length < length) {
      return { error: '不重复字符时，字符集大小不能小于长度，请增加类型或长度' };
    }

    var chars = full.split('');
    var result = [];
    var used = noRepeat ? new Set() : null;

    function pickFrom(str) {
      var s = str.split('');
      return s[secureRandomInt(s.length)];
    }

    if (minTypes && parts.length >= 1) {
      var count = Math.min(3, parts.length);
      for (var i = 0; i < count; i++) {
        var part = parts[i];
        var c = pickFrom(part);
        if (noRepeat) {
          var tries = 0;
          while (used.has(c) && tries < 100) {
            c = pickFrom(part);
            tries++;
          }
          used.add(c);
        }
        result.push(c);
      }
    }

    for (var j = result.length; j < length; j++) {
      var c;
      var tries = 0;
      do {
        c = chars[secureRandomInt(chars.length)];
        tries++;
      } while (noRepeat && used.has(c) && tries < 1000);
      if (noRepeat && used.has(c)) break;
      if (noRepeat) used.add(c);
      result.push(c);
    }

    return { password: result.join('') };
  }

  function showStrength(password) {
    if (!password) {
      elements.strengthBar.setAttribute('aria-hidden', 'true');
      elements.strengthLabel.textContent = '';
      return;
    }
    var length = password.length;
    var types = 0;
    if (/[a-z]/.test(password)) types++;
    if (/[A-Z]/.test(password)) types++;
    if (/[0-9]/.test(password)) types++;
    if (/[^a-zA-Z0-9]/.test(password)) types++;

    var score = 0;
    if (length >= 8) score += 1;
    if (length >= 12) score += 1;
    if (length >= 16) score += 1;
    if (length >= 20) score += 1;
    score += types;

    var level, label, pct;
    if (score <= 2) {
      level = 'weak';
      label = '弱';
      pct = 25;
    } else if (score <= 4) {
      level = 'medium';
      label = '中';
      pct = 50;
    } else if (score <= 6) {
      level = 'strong';
      label = '强';
      pct = 75;
    } else {
      level = 'very-strong';
      label = '很强';
      pct = 100;
    }

    elements.strengthBar.setAttribute('aria-hidden', 'false');
    elements.strengthFill.className = 'strength-fill strength-' + level;
    elements.strengthFill.style.width = pct + '%';
    elements.strengthLabel.textContent = '强度：' + label + '（长度 ' + length + '，' + types + ' 类字符）';
  }

  function setOutput(password, error) {
    if (error) {
      elements.passwordOutput.textContent = error;
      elements.passwordOutput.classList.add('is-error');
      elements.btnCopy.disabled = true;
      elements.btnRegenerate.disabled = true;
      elements.strengthBar.setAttribute('aria-hidden', 'true');
      elements.strengthLabel.textContent = '';
      return;
    }
    elements.passwordOutput.textContent = password;
    elements.passwordOutput.classList.remove('is-error');
    elements.btnCopy.disabled = false;
    elements.btnRegenerate.disabled = false;
    lastPassword = password;
    showStrength(password);
  }

  function runGenerate() {
    try {
      var out = generatePassword();
      if (out.error) {
        setOutput('', out.error);
      } else {
        setOutput(out.password, null);
      }
    } catch (e) {
      setOutput('', '生成失败：' + e.message);
    }
  }

  function copyToClipboard() {
    if (!lastPassword) return;
    var t = elements.toast;
    navigator.clipboard.writeText(lastPassword).then(
      function () {
        t.textContent = '已复制到剪贴板';
        t.classList.add('is-visible');
        setTimeout(function () {
          t.classList.remove('is-visible');
        }, 2000);
      },
      function () {
        t.textContent = '复制失败，请手动选择复制';
        t.classList.add('is-visible');
        setTimeout(function () {
          t.classList.remove('is-visible');
        }, 2000);
      }
    );
  }

  function updateLengthLabel() {
    elements.lengthValue.textContent = elements.length.value;
  }

  elements.length.addEventListener('input', updateLengthLabel);
  elements.btnGenerate.addEventListener('click', runGenerate);
  elements.btnRegenerate.addEventListener('click', runGenerate);
  elements.btnCopy.addEventListener('click', copyToClipboard);

  updateLengthLabel();
})();
