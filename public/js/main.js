(function () {
  'use strict';

  // Year
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  // Cookie banner
  var banner = document.getElementById('cookieBanner');
  function setCookie(n, v, d) { var e = new Date(); e.setTime(e.getTime() + d * 86400000); document.cookie = n + '=' + v + ';expires=' + e.toUTCString() + ';path=/'; }
  function getCookie(n) { var m = document.cookie.match(new RegExp('(^| )' + n + '=([^;]+)')); return m ? m[2] : null; }
  if (banner && !getCookie('cookies_accepted')) { banner.style.display = 'flex'; }
  var accept = document.getElementById('cookieAccept');
  var decline = document.getElementById('cookieDecline');
  if (accept) accept.addEventListener('click', function () { setCookie('cookies_accepted', 'true', 365); banner.style.display = 'none'; });
  if (decline) decline.addEventListener('click', function () { setCookie('cookies_accepted', 'false', 365); banner.style.display = 'none'; });

  // Masks
  function maskPhone(v) {
    v = v.replace(/\D/g, '').slice(0, 11);
    if (v.length <= 10) {
      v = v.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
    } else {
      v = v.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
    }
    return v;
  }
  function maskCnpj(v) {
    v = v.replace(/\D/g, '').slice(0, 14);
    v = v.replace(/^(\d{2})(\d)/, '$1.$2');
    v = v.replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3');
    v = v.replace(/\.(\d{3})(\d)/, '.$1/$2');
    v = v.replace(/(\d{4})(\d)/, '$1-$2');
    return v;
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function validCnpj(v) {
    v = v.replace(/\D/g, '');
    if (v.length !== 14 || /^(\d)\1+$/.test(v)) return false;
    var t = v.length - 2, d = v.substring(t), n = v.substring(0, t), s = 0, p = t - 7;
    for (var i = t; i >= 1; i--) { s += parseInt(n.charAt(t - i), 10) * p--; if (p < 2) p = 9; }
    var r = s % 11 < 2 ? 0 : 11 - (s % 11);
    if (r !== parseInt(d.charAt(0), 10)) return false;
    t++; n = v.substring(0, t); s = 0; p = t - 7;
    for (var i = t; i >= 1; i--) { s += parseInt(n.charAt(t - i), 10) * p--; if (p < 2) p = 9; }
    r = s % 11 < 2 ? 0 : 11 - (s % 11);
    return r === parseInt(d.charAt(1), 10);
  }

  var telefone = document.getElementById('telefone');
  var cnpj = document.getElementById('cnpj');
  if (telefone) telefone.addEventListener('input', function () { this.value = maskPhone(this.value); });
  if (cnpj) cnpj.addEventListener('input', function () { this.value = maskCnpj(this.value); });

  // Service preselect
  document.querySelectorAll('[data-service]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var s = document.getElementById('servico');
      if (s) {
        var val = btn.getAttribute('data-service');
        Array.prototype.forEach.call(s.options, function (o) {
          if (o.value === val || o.text === val) o.selected = true;
        });
      }
    });
  });

  // Form submission
  var form = document.getElementById('budgetForm');
  var status = document.getElementById('formStatus');
  var submitBtn = document.getElementById('submitBtn');
  function showError(id, show) {
    var el = document.querySelector('.field-error[data-for="' + id + '"]');
    if (el) el.style.display = show ? 'block' : 'none';
  }
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var nome = document.getElementById('nome').value.trim();
      var tel = document.getElementById('telefone').value.replace(/\D/g, '');
      var email = document.getElementById('email').value.trim();
      var servico = document.getElementById('servico').value;
      var msg = document.getElementById('mensagem').value.trim();
      var consent = document.getElementById('consent').checked;
      var cnpjVal = document.getElementById('cnpj').value.trim();

      showError('nome', !nome);
      showError('telefone', tel.length < 10);
      showError('email', !validEmail(email));
      showError('servico', !servico);
      showError('mensagem', !msg);
      showError('consent', !consent);
      showError('cnpj', cnpjVal && !validCnpj(cnpjVal));

      if (!nome || tel.length < 10 || !validEmail(email) || !servico || !msg || !consent) ok = false;
      if (cnpjVal && !validCnpj(cnpjVal)) ok = false;
      if (!ok) return;

      if (status) { status.className = 'status loading'; status.textContent = 'Enviando...'; status.style.display = 'block'; }
      if (submitBtn) submitBtn.disabled = true;

      emailjs.sendForm('service_y5jul64', 'template_chy841b', '#budgetForm')
        .then(function () {
          if (status) { status.className = 'status success'; status.textContent = 'Solicitação enviada com sucesso. Entraremos em contato.'; }
          form.reset();
        })
        .catch(function (err) {
          if (status) { status.className = 'status error'; status.textContent = 'Não foi possível enviar agora. Tente novamente ou use o formulário de contato.'; }
          console.error(err);
        })
        .finally(function () {
          if (submitBtn) submitBtn.disabled = false;
        });
    });
  }
})();
