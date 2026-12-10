(function () {
  "use strict";

  var accountKey = "drishti_account";
  var createView = document.getElementById("create-account-view");
  var dashboardView = document.getElementById("dashboard-view");
  var form = document.getElementById("account-form");
  var error = document.getElementById("form-error");
  var accountName = document.getElementById("account-name");
  var westernLink = document.getElementById("western-link");
  var vedicLink = document.getElementById("vedic-link");
  var signOut = document.getElementById("sign-out");

  function readAccount() {
    try {
      return JSON.parse(localStorage.getItem(accountKey));
    } catch {
      return null;
    }
  }

  function showDashboard(account) {
    accountName.textContent = account.name;
    createView.hidden = true;
    dashboardView.hidden = false;
  }

  function showCreateAccount() {
    dashboardView.hidden = true;
    createView.hidden = false;
  }

  westernLink.href = window.DRISHTI_CONFIG.westernUrl;
  vedicLink.href = window.DRISHTI_CONFIG.vedicUrl;

  var account = readAccount();
  if (account && account.name && account.email) {
    showDashboard(account);
  } else {
    showCreateAccount();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    error.textContent = "";

    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim().toLowerCase();
    var password = form.elements.password.value;

    if (!name || !email || password.length < 8) {
      error.textContent = "Enter your name, email and a password with at least 8 characters.";
      return;
    }

    try {
      localStorage.setItem(accountKey, JSON.stringify({
        name: name,
        email: email,
        createdAt: new Date().toISOString()
      }));
      showDashboard({ name: name, email: email });
      form.reset();
    } catch {
      error.textContent = "Your browser could not save the account.";
    }
  });

  signOut.addEventListener("click", function () {
    localStorage.removeItem(accountKey);
    showCreateAccount();
  });
}());
