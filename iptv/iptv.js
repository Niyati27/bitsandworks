(() => {
  'use strict';

  const PHONE = '+14378736711';
  const WHATSAPP_NUM = '14378736711';
  const REQUIRED_PREFIX = '001A79';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Toast ---------- */
  const toastEl = $('#toast');
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
  }

  /* ---------- Clipboard Copy ---------- */
  async function copyText(text, triggerBtn) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }

      if (triggerBtn && triggerBtn.classList.contains('copy-btn')) {
        const orig = triggerBtn.dataset.origLabel || triggerBtn.textContent;
        triggerBtn.dataset.origLabel = orig;
        triggerBtn.textContent = 'Copied';
        triggerBtn.classList.add('is-copied');
        setTimeout(() => {
          triggerBtn.textContent = orig;
          triggerBtn.classList.remove('is-copied');
        }, 1600);
      }
      showToast(`Copied: ${text.length > 36 ? text.slice(0, 36) + '…' : text}`);
    } catch {
      showToast('Could not copy automatically — please select and copy.');
    }
  }

  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => copyText(btn.dataset.copy, btn));
  });

  /* ---------- Mobile Menu ---------- */
  const menuBtn = $('.menu-toggle');
  const mobileNav = $('#mobile-nav');
  if (menuBtn && mobileNav) {
    const closeMenu = () => {
      menuBtn.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };
    menuBtn.addEventListener('click', () => {
      const open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', String(!open));
      mobileNav.hidden = open;
    });
    $$('a', mobileNav).forEach((link) => link.addEventListener('click', closeMenu));
  }

  /* ---------- Setup Guide Tabs ---------- */
  const tabs = $$('[role="tab"]');
  const panels = $$('[role="tabpanel"]');
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      panels.forEach((p) => {
        const active = p.id === targetId;
        p.classList.toggle('is-active', active);
        p.hidden = !active;
      });
    });
  });

  /* ---------- FAQ Accordion ---------- */
  $$('.faq__q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const answer = btn.nextElementSibling;
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!expanded));
      if (answer) answer.hidden = expanded;
    });
  });

  /* ---------- MAC Formatter, Validator & Order Builder ---------- */
  const macInput = $('#mac-input');
  const macHint = $('#mac-hint');
  const planSelect = $('#plan-select');
  const deviceSelect = $('#device-select');
  const nameInput = $('#customer-name');
  const previewEl = $('#order-preview');
  const smsLink = $('#sms-order-link');
  const smsLabel = $('#sms-order-label');
  const waLink = $('#whatsapp-order-link');
  const copyOrderBtn = $('#copy-order-btn');

  function isTrialSelected() {
    return !planSelect || planSelect.value.toLowerCase().includes('free trial');
  }

  function cleanHex(value) {
    return value.toUpperCase().replace(/[^0-9A-F]/g, '').slice(0, 12);
  }

  function formatMac(hex) {
    const groups = hex.match(/.{1,2}/g) || [];
    return groups.join(':');
  }

  function buildOrderMessage() {
    const hex = cleanHex(macInput ? macInput.value : '');
    const macFormatted = hex.length ? formatMac(hex) : '00:1A:79:XX:XX:XX';
    const plan = planSelect ? planSelect.value : '2-Day Free Trial - $0';
    const device = deviceSelect ? deviceSelect.value : 'STBemu';
    const name = nameInput ? nameInput.value.trim() : '';
    const trial = isTrialSelected();

    const lines = [
      trial
        ? 'Hi! I would like to start the 2-day free IPTV trial ($0).'
        : 'Hi! I would like to continue / activate my IPTV service.',
      `Plan: ${plan}`,
      `Device / App: ${device}`,
      `MAC Address: ${macFormatted}`,
    ];
    if (name) lines.push(`Name: ${name}`);
    lines.push(
      trial
        ? 'No payment needed to start — I will pay via Interac if I decide to continue.'
        : 'Payment: Interac e-Transfer to niyatipatel2702@gmail.com'
    );
    return lines.join('\n');
  }

  function updateOrderState() {
    if (!macInput) return;
    const hex = cleanHex(macInput.value);

    const hasValidPrefix = hex.startsWith(REQUIRED_PREFIX);
    const isComplete = hex.length === 12 && hasValidPrefix;

    macInput.classList.toggle('is-valid', isComplete);
    macInput.classList.toggle('is-invalid', hex.length >= 6 && !hasValidPrefix);

    if (macHint) {
      macHint.classList.remove('is-valid', 'is-invalid');
      if (isComplete) {
        macHint.textContent = 'Looks good! Valid 00:1A:79 MAC address ready to send.';
        macHint.classList.add('is-valid');
      } else if (hex.length >= 6 && !hasValidPrefix) {
        macHint.textContent = 'MAC address must start with 00:1A:79: (check STBemu / Smart STB Virtual MAC).';
        macHint.classList.add('is-invalid');
      } else {
        const remaining = Math.max(0, 12 - hex.length);
        macHint.textContent = hex.length < 6
          ? 'Start with 00:1A:79: followed by the remaining 6 characters.'
          : `Enter ${remaining} more hex character${remaining === 1 ? '' : 's'} (0–9, A–F).`;
      }
    }

    const message = buildOrderMessage();
    if (previewEl) previewEl.textContent = message;

    const encoded = encodeURIComponent(message);
    if (smsLink) smsLink.href = `sms:${PHONE}?body=${encoded}`;
    if (smsLabel) smsLabel.textContent = isTrialSelected() ? 'Request Free Trial' : 'Text Order & MAC';
    if (waLink) waLink.href = `https://wa.me/${WHATSAPP_NUM}?text=${encoded}`;
  }

  if (macInput) {
    macInput.addEventListener('input', () => {
      const hex = cleanHex(macInput.value);
      const trailingColon = macInput.value.endsWith(':') && hex.length > 0 && hex.length % 2 === 0 && hex.length < 12;
      macInput.value = formatMac(hex) + (trailingColon ? ':' : '');
      updateOrderState();
    });

    macInput.addEventListener('paste', (e) => {
      const text = (e.clipboardData || window.clipboardData)?.getData('text') || '';
      if (!text) return;
      e.preventDefault();
      macInput.value = formatMac(cleanHex(text));
      updateOrderState();
    });
  }

  [planSelect, deviceSelect, nameInput].forEach((el) => {
    if (el) el.addEventListener('input', updateOrderState);
    if (el) el.addEventListener('change', updateOrderState);
  });

  if (copyOrderBtn) {
    copyOrderBtn.addEventListener('click', () => copyText(buildOrderMessage()));
  }

  /* ---------- Plan Card Buttons ---------- */
  $$('[data-select-plan]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (planSelect) {
        planSelect.value = btn.dataset.selectPlan;
        updateOrderState();
      }
      const target = $('#activate');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => macInput?.focus(), 450);
    });
  });

  updateOrderState();
})();
