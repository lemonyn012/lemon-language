(function () {
  var gate = document.getElementById("panel-gate");
  var app = document.getElementById("panel-app");
  var logoutBtn = document.getElementById("btn-logout");
  var gateForm = document.getElementById("gate-form");
  var gateTitle = document.getElementById("gate-title");
  var gateHelp = document.getElementById("gate-help");
  var gateError = document.getElementById("gate-error");
  var gateSubmit = document.getElementById("gate-submit");
  var passwordInput = document.getElementById("gate-password");
  var editor = document.getElementById("editor");
  var editorForm = document.getElementById("editor-form");
  var editorTitle = document.getElementById("editor-title");
  var editorError = document.getElementById("editor-error");
  var listEl = document.getElementById("list");
  var listCount = document.getElementById("list-count");
  var editingId = null;
  var setupToken = new URLSearchParams(location.search).get("setup") || "";

  var SECTION_LABEL = {
    videos: "视频",
    listening: "听力",
    reading: "阅读",
    speaking: "口语",
    writing: "写作",
    exams: "考试",
    resources: "资源",
    morning: "晨读"
  };

  function showError(el, msg) {
    if (!msg) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.textContent = msg;
  }

  function api(path, options) {
    options = options || {};
    return fetch(path, {
      credentials: "same-origin",
      headers: Object.assign({ "content-type": "application/json" }, options.headers || {}),
      method: options.method || "GET",
      body: options.body ? JSON.stringify(options.body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        if (!res.ok) {
          var err = new Error((data && data.error) || ("请求失败 " + res.status));
          err.status = res.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  function setMode(mode) {
    // mode: setup | login | app
    if (mode === "app") {
      gate.hidden = true;
      app.hidden = false;
      logoutBtn.hidden = false;
      return;
    }
    gate.hidden = false;
    app.hidden = true;
    logoutBtn.hidden = true;
    if (mode === "setup") {
      gateTitle.textContent = "设置管理密码";
      gateHelp.textContent = "这是第一次使用。请在本页设置密码，不要把密码发到聊天里。设置成功后，一次性链接会失效。";
      gateSubmit.textContent = "保存密码并进入";
      passwordInput.autocomplete = "new-password";
    } else {
      gateTitle.textContent = "登录";
      gateHelp.textContent = "输入你设置过的管理密码。访客看不到这个后台的内容管理功能。";
      gateSubmit.textContent = "登录";
      passwordInput.autocomplete = "current-password";
    }
  }

  function boot() {
    var statusUrl = "/api/auth/status" + (setupToken ? ("?setup=" + encodeURIComponent(setupToken)) : "");
    api(statusUrl).then(function (status) {
      if (status.authenticated) {
        setMode("app");
        return loadList();
      }
      if (status.setupAllowed) {
        setMode("setup");
        return;
      }
      if (!status.hasPassword) {
        setMode("login");
        showError(gateError, "后台尚未完成首次设置。请使用发给你的一次性设置链接打开本页。");
        gateForm.querySelector("button").disabled = true;
        passwordInput.disabled = true;
        return;
      }
      setMode("login");
    }).catch(function (err) {
      setMode("login");
      showError(gateError, err.message || "无法连接管理接口");
    });
  }

  gateForm.addEventListener("submit", function (event) {
    event.preventDefault();
    showError(gateError, "");
    var password = passwordInput.value;
    var isSetup = gateTitle.textContent.indexOf("设置") >= 0;
    var req = isSetup
      ? api("/api/auth/setup", { method: "POST", body: { token: setupToken, password: password } })
      : api("/api/auth/login", { method: "POST", body: { password: password } });
    gateSubmit.disabled = true;
    req.then(function () {
      passwordInput.value = "";
      if (setupToken) {
        try { history.replaceState(null, "", "/admin/"); } catch (e) {}
        setupToken = "";
      }
      setMode("app");
      return loadList();
    }).catch(function (err) {
      showError(gateError, err.message || "失败");
    }).then(function () {
      gateSubmit.disabled = false;
    });
  });

  logoutBtn.addEventListener("click", function () {
    api("/api/auth/logout", { method: "POST" }).finally(function () {
      location.href = "/admin/";
    });
  });

  function fillEditor(item) {
    editingId = item ? item.id : null;
    editor.hidden = false;
    editorTitle.textContent = item ? "编辑内容" : "添加内容";
    document.getElementById("f-id").value = item ? item.id : "";
    document.getElementById("f-id").disabled = Boolean(item);
    document.getElementById("f-section").value = item ? item.section : "videos";
    document.getElementById("f-lang").value = item ? item.targetLanguage : "en";
    document.getElementById("f-level").value = item ? item.level : "beginner";
    document.getElementById("f-title").value = item ? item.title : "";
    document.getElementById("f-description").value = item ? (item.description || "") : "";
    document.getElementById("f-link").value = item ? (item.link || "待补充") : "待补充";
    document.getElementById("f-type").value = item && item.type ? item.type : "";
    document.getElementById("f-date").value = item && item.date ? item.date : "";
    document.getElementById("f-day").value = item && item.day != null ? item.day : "";
    document.getElementById("f-duration").value = item && item.durationSec != null ? item.durationSec : "";
    document.getElementById("f-body").value = item && item.body ? item.body : "";
    showError(editorError, "");
    editor.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function hideEditor() {
    editingId = null;
    editor.hidden = true;
    editorForm.reset();
    document.getElementById("f-id").disabled = false;
    document.getElementById("f-link").value = "待补充";
  }

  document.getElementById("btn-new").addEventListener("click", function () {
    fillEditor(null);
  });
  document.getElementById("editor-cancel").addEventListener("click", hideEditor);

  editorForm.addEventListener("submit", function (event) {
    event.preventDefault();
    showError(editorError, "");
    var payload = {
      id: document.getElementById("f-id").value.trim() || undefined,
      section: document.getElementById("f-section").value,
      targetLanguage: document.getElementById("f-lang").value,
      level: document.getElementById("f-level").value,
      title: document.getElementById("f-title").value.trim(),
      description: document.getElementById("f-description").value.trim(),
      link: document.getElementById("f-link").value.trim() || "待补充",
      type: document.getElementById("f-type").value.trim() || undefined,
      date: document.getElementById("f-date").value || undefined,
      day: document.getElementById("f-day").value,
      durationSec: document.getElementById("f-duration").value,
      body: document.getElementById("f-body").value
    };
    if (payload.section === "morning" && !payload.type) payload.type = "晨读";
    var req = editingId
      ? api("/api/content/" + encodeURIComponent(editingId), { method: "PUT", body: payload })
      : api("/api/content", { method: "POST", body: payload });
    req.then(function () {
      hideEditor();
      return loadList();
    }).catch(function (err) {
      showError(editorError, err.message || "保存失败");
    });
  });

  function loadList() {
    return api("/api/content?admin=1").then(function (data) {
      var items = (data && data.items) || [];
      listCount.textContent = "共 " + items.length + " 条";
      if (!items.length) {
        listEl.innerHTML = '<p class="admin-help">还没有内容。点上面的「添加内容」开始。</p>';
        return;
      }
      listEl.innerHTML = items.map(function (item) {
        var meta = [
          SECTION_LABEL[item.section] || item.section,
          item.targetLanguage,
          item.level,
          item.date || "",
          item.link || ""
        ].filter(Boolean).join(" · ");
        return '' +
          '<article class="admin-item" data-id="' + escapeHtml(item.id) + '">' +
            '<div class="admin-item-top">' +
              "<div><h3>" + escapeHtml(item.title) + "</h3>" +
              '<p class="admin-meta">' + escapeHtml(meta) + "</p></div>" +
            "</div>" +
            '<div class="admin-item-actions">' +
              '<button type="button" class="btn btn-ghost" data-edit="' + escapeHtml(item.id) + '">编辑</button>' +
              '<button type="button" class="btn-danger" data-del="' + escapeHtml(item.id) + '">删除</button>' +
            "</div>" +
          "</article>";
      }).join("");
    }).catch(function (err) {
      listEl.innerHTML = '<p class="admin-error">' + escapeHtml(err.message || "加载失败") + "</p>";
    });
  }

  listEl.addEventListener("click", function (event) {
    var editBtn = event.target.closest("[data-edit]");
    if (editBtn) {
      var id = editBtn.getAttribute("data-edit");
      api("/api/content?admin=1").then(function (data) {
        var items = (data && data.items) || [];
        var found = null;
        for (var i = 0; i < items.length; i++) if (items[i].id === id) found = items[i];
        if (found) fillEditor(found);
      });
      return;
    }
    var delBtn = event.target.closest("[data-del]");
    if (delBtn) {
      var delId = delBtn.getAttribute("data-del");
      if (!confirm("确定删除「" + delId + "」吗？删除后前台也会立刻看不到。")) return;
      api("/api/content/" + encodeURIComponent(delId), { method: "DELETE" })
        .then(loadList)
        .catch(function (err) { alert(err.message || "删除失败"); });
    }
  });

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  boot();
})();
