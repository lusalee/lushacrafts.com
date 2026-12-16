/* ============================================================
 * Lusha Crafts — Growth / Lead-capture script
 * 功能: GA4 转化追踪 + FormSubmit 询盘表单 + 移动端固定询盘条
 * GA4_ID: 把下面的 'G-XXXXXXXXXX' 换成真实测量 ID 即全站生效
 * ============================================================ */
(function () {
  'use strict';

  var GA4_ID = 'G-XXXXXXXXXX'; // <<< 替换成真实 GA4 测量 ID
  var EMAIL = 'lisalee@lushacrafts.com';
  var WA = 'https://wa.me/8618688661920';

  /* ---------- 1. GA4 + dataLayer 转化追踪 ---------- */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  if (/^G-[A-Z0-9]+$/.test(GA4_ID)) {
    gtag('config', GA4_ID, { 'send_page_view': true });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(s);
  }
  // 统一事件函数：即使 GA4 未配好，事件仍进 dataLayer，之后配好可追溯
  function track(name, params) {
    gtag('event', name, params || {});
  }
  window.__lcTrack = track;

  // 页面浏览
  track('page_view', { page_path: location.pathname, page_title: document.title });

  /* ---------- 2. 点击转化追踪 (委托) ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (/wa\.me|api\.whatsapp/i.test(href)) {
      track('contact_whatsapp', { page_path: location.pathname, link_text: (a.textContent || '').trim().slice(0, 40) });
    } else if (/^mailto:/i.test(href)) {
      track('contact_email', { page_path: location.pathname });
    } else if (/tel:/i.test(href)) {
      track('contact_phone', { page_path: location.pathname });
    }
  }, true);

  /* ---------- 3. 询盘表单: FormSubmit 后端 + mailto 兜底 ---------- */
  var form = document.getElementById('inquiryForm');
  if (form && !form.dataset.lcBound) {
    form.dataset.lcBound = '1';
    // 清除旧的 mailto 内联处理器，避免与新后端双重提交
    form.removeAttribute('onsubmit');
    // 加一个状态提示元素
    if (!form.querySelector('[data-form-status]')) {
      var st = document.createElement('p');
      st.setAttribute('data-form-status', '');
      st.setAttribute('style', 'font-size:14px;margin-top:12px;min-height:20px;');
      form.appendChild(st);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = form.querySelector('[data-form-status]');
      var btn = form.querySelector('button[type=submit]');
      var val = function (n) { var el = form.querySelector('[name="' + n + '"]'); return el ? el.value.trim() : ''; };
      var payload = {
        _subject: 'Website inquiry — ' + (val('name') || 'New lead'),
        _replyto: val('email'),
        _captcha: 'false',
        name: val('name'),
        email: val('email'),
        phone: val('phone'),
        product: val('product'),
        message: val('message'),
        page: location.href
      };
      if (status) { status.textContent = 'Sending…'; status.style.color = '#666'; }
      if (btn) { btn.disabled = true; }

      fetch('https://formsubmit.co/ajax/' + EMAIL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function () {
        track('generate_lead', { method: 'formsubmit', page_path: location.pathname });
        if (status) { status.style.color = '#2d6a4f'; status.textContent = 'Thank you! Your inquiry has been sent. We will reply within 24 hours.'; }
        form.reset();
        if (btn) { btn.disabled = false; }
      })
      .catch(function () {
        // 兜底：打开邮件客户端，预填内容，保证不丢询盘
        track('generate_lead', { method: 'mailto_fallback', page_path: location.pathname });
        var body = 'Name/Company: ' + payload.name + '\nEmail: ' + payload.email + '\n'
          + (payload.phone ? 'Phone/WhatsApp: ' + payload.phone + '\n' : '')
          + (payload.product ? 'Product: ' + payload.product + '\n' : '')
          + '\nRequirements:\n' + (payload.message || '(not specified)');
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(payload._subject) + '&body=' + encodeURIComponent(body);
        if (status) { status.style.color = '#b45309'; status.textContent = 'Opening your email app to send the inquiry…'; }
        if (btn) { btn.disabled = false; }
      });
    });
  }

  /* ---------- 4. 移动端固定询盘条 ---------- */
  if (!document.getElementById('lc-mobile-cta') && window.innerWidth <= 768) {
    // 隐藏旧悬浮按钮，避免与新固定条重叠
    var oldFloat = document.querySelector('.wa-float');
    if (oldFloat) oldFloat.style.display = 'none';
    var bar = document.createElement('div');
    bar.id = 'lc-mobile-cta';
    bar.setAttribute('style',
      'position:fixed;left:0;right:0;bottom:0;z-index:9999;display:flex;gap:8px;' +
      'padding:10px 12px;background:#fff;border-top:1px solid #d8e6dc;box-shadow:0 -2px 12px rgba(0,0,0,.08);' +
      'padding-bottom:calc(10px + env(safe-area-inset-bottom));');
    var waHref = WA + '?text=' + encodeURIComponent("Hi, I'd like a quote for your artificial plants. Please send catalogue & price.");
    bar.innerHTML =
      '<a href="' + waHref + '" target="_blank" rel="noopener" data-lc="sticky_wa" style="flex:1;text-align:center;background:#25D366;color:#fff;padding:13px 8px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;">💬 WhatsApp</a>' +
      '<a href="mailto:' + EMAIL + '?subject=Quote%20request" data-lc="stub" style="flex:1;text-align:center;background:#2d6a4f;color:#fff;padding:13px 8px;border-radius:8px;font-weight:700;font-size:15px;text-decoration:none;">📧 Get Quote</a>';
    document.body.appendChild(document.createElement('div')).style.height = '70px';
    document.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var t = e.target.closest('[data-lc]');
      if (t) track('mobile_sticky_cta', { type: t.getAttribute('data-lc'), page_path: location.pathname });
    });
  }
})();
