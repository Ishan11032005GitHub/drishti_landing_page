(function () {
  "use strict";
  var cfg = window.DRISHTI_CONFIG || {};
  var API = String(cfg.apiUrl || "").replace(/\/+$/, "");
  var TOKEN_KEY = "drishtiAuthToken", USER_KEY = "drishtiAuthUser";
  var params = new URLSearchParams(location.search);

  function read(key) { try { return localStorage.getItem(key) || ""; } catch (e) { return ""; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (e) {} }
  function clear() { try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); } catch (e) {} }
  function valid(token) {
    try {
      var part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      while (part.length % 4) part += "=";
      var claims = JSON.parse(atob(part));
      return claims.sub && (!claims.exp || claims.exp * 1000 > Date.now());
    } catch (e) { return false; }
  }
  function origin(url) { try { return new URL(url).origin; } catch (e) { return ""; } }
  function destination() {
    var allowed = [origin(cfg.vedicUrl), origin(cfg.westernUrl)].filter(Boolean);
    var next = params.get("next");
    if (next && allowed.indexOf(origin(next)) !== -1) return next;
    return cfg.vedicUrl;
  }
  function enter(token) {
    var target = destination().replace(/#.*$/, "");
    location.replace(target + "#auth=" + encodeURIComponent(token) + "&fresh=1");
  }
  function loginPage() { return /login\.html$/.test(location.pathname); }

  if (params.get("logout") === "1") clear();
  var token = read(TOKEN_KEY);
  if (token && !valid(token)) { clear(); token = ""; }

  if (!loginPage()) {
    // Entry page: straight into the chat when signed in, otherwise to sign-in.
    if (token) enter(token); else location.replace("login.html");
    return;
  }
  if (token) { enter(token); return; }

  var mode = "login";
  var form = document.getElementById("account-form"),
    errorBox = document.getElementById("form-error"),
    submit = document.getElementById("submit"),
    title = document.getElementById("account-title"),
    nameRow = document.getElementById("name-row"),
    password = document.getElementById("password"),
    notice = document.getElementById("notice");
  if (params.get("expired") === "1") { notice.hidden = false; notice.textContent = "Your session expired. Please sign in again."; }
  if (params.get("logout") === "1") { notice.hidden = false; notice.textContent = "You have been logged out."; }

  function setMode(next) {
    mode = next;
    var register = next === "register";
    nameRow.hidden = !register;
    title.textContent = register ? "Begin your journey" : "Welcome back";
    submit.textContent = register ? "Create account" : "Sign in";
    password.autocomplete = register ? "new-password" : "current-password";
    document.getElementById("tab-login").setAttribute("aria-selected", String(!register));
    document.getElementById("tab-register").setAttribute("aria-selected", String(register));
    errorBox.textContent = "";
  }
  document.getElementById("tab-login").addEventListener("click", function () { setMode("login"); });
  document.getElementById("tab-register").addEventListener("click", function () { setMode("register"); });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    errorBox.textContent = "";
    var email = document.getElementById("email").value.trim(), pass = password.value;
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { errorBox.textContent = "Enter a valid email address."; return; }
    if (pass.length < 8) { errorBox.textContent = "Password must be at least 8 characters."; return; }
    var body = { email: email, password: pass };
    if (mode === "register") body.name = document.getElementById("name").value.trim();
    submit.disabled = true;
    submit.textContent = "Please wait…";
    fetch(API + "/api/auth/" + mode, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok || !data.token) throw new Error(data.error || "Could not sign in. Please try again.");
        write(TOKEN_KEY, data.token);
        write(USER_KEY, JSON.stringify(data.user || {}));
        enter(data.token);
      });
    }).catch(function (error) {
      errorBox.textContent = /failed to fetch|networkerror/i.test(error.message)
        ? "Cannot reach the sign-in service. Check your connection and try again."
        : error.message;
      submit.disabled = false;
      submit.textContent = mode === "register" ? "Create account" : "Sign in";
    });
  });
})();
