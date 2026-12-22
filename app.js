(function () {
  var KEY = "practice-tags:";
  function find(id) { return (window.PRACTICE_PRODUCTS || []).filter(function (p) { return p.id === id; })[0]; }
  function tagsOf(p) {
    var kept = localStorage.getItem(KEY + p.id);
    if (kept !== null) { try { return JSON.parse(kept); } catch (e) {} }
    return p.tags.slice();
  }
  function shown(list) { return list.length ? list.join(", ") : "None"; }
  window.PracticeTags = { find: find, tagsOf: tagsOf, shown: shown };

  // The list page
  var rows = document.getElementById("rows");
  if (rows) {
    (window.PRACTICE_PRODUCTS || []).forEach(function (p) {
      var tr = document.createElement("tr");
      tr.innerHTML = '<td><a href="products/' + p.id + '/">' + p.id + '</a></td><td><a href="products/' + p.id + '/">' +
        p.title + '</a></td><td class="t"></td>';
      tr.querySelector(".t").textContent = shown(tagsOf(p));
      rows.appendChild(tr);
    });
    var sf = document.getElementById("search");
    sf.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var q = document.getElementById("q").value.trim().toLowerCase();
      var hit = (window.PRACTICE_PRODUCTS || []).filter(function (p) {
        return p.id.toLowerCase() === q || p.title.toLowerCase().indexOf(q) >= 0;
      })[0];
      var msg = document.getElementById("nohit");
      if (hit) location.href = "products/" + hit.id + "/";
      else msg.textContent = "No practice record matches \u201c" + q + "\u201d.";
    });
    document.getElementById("reset").addEventListener("click", function () {
      (window.PRACTICE_PRODUCTS || []).forEach(function (p) { localStorage.removeItem(KEY + p.id); });
      location.reload();
    });
  }

  // A record page
  var page = document.querySelector("[data-product]");
  if (page) {
    var p = find(page.getAttribute("data-product"));
    if (!p) { page.textContent = "No such practice record."; return; }
    document.title = p.title + " \u2014 Practice Tags";
    document.getElementById("title").textContent = p.title;
    document.getElementById("number").textContent = p.id;
    document.getElementById("color").textContent = p.color;
    document.getElementById("size").textContent = p.size;
    document.getElementById("made").textContent = p.made;
    var box = document.getElementById("tags"), saved = document.getElementById("saved");
    var list = tagsOf(p);
    // The box shows the record's tags. Click into it and it empties so you can type a new tag; Save adds it.
    function show() { box.value = list.join(", "); }
    show();
    box.addEventListener("focus", function () { if (box.value === list.join(", ")) box.value = ""; });
    box.addEventListener("blur", function () { if (!box.value.trim()) show(); });
    document.getElementById("tagform").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var typed = box.value.split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      var added = [];
      typed.forEach(function (t) {
        var has = list.some(function (x) { return x.toLowerCase() === t.toLowerCase(); });
        if (!has) { list.push(t); added.push(t); }
      });
      localStorage.setItem(KEY + p.id, JSON.stringify(list));
      show();
      box.blur();
      saved.textContent = added.length ? "Saved. Added " + added.join(", ") + "." : "Saved. Nothing new to add.";
    });
  }
})();
