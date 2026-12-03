(function(){
  "use strict";
  // 上のメニューのドロップダウン：パソコンはカーソル・キーボードで開く（CSS）。矢印のボタンとスマホはタップで開閉
  var dds = document.querySelectorAll(".gnav .dd");
  function closeAll(except){
    for (var i = 0; i < dds.length; i++) {
      if (dds[i] !== except) { dds[i].classList.remove("open"); dds[i].querySelector(".ddb").setAttribute("aria-expanded", "false"); }
    }
  }
  for (var i = 0; i < dds.length; i++) {
    (function(dd){
      var b = dd.querySelector(".ddb");
      b.addEventListener("click", function(e){
        e.preventDefault();
        var open = !dd.classList.contains("open");
        closeAll(dd);
        dd.classList.toggle("open", open);
        b.setAttribute("aria-expanded", open ? "true" : "false");
      });
    })(dds[i]);
  }
  document.addEventListener("keydown", function(e){
    if (e.key === "Escape") { closeAll(null); if (document.activeElement && document.activeElement.closest && document.activeElement.closest(".dd")) document.activeElement.blur(); }
  });
  document.addEventListener("click", function(e){
    if (!e.target.closest || !e.target.closest(".dd")) closeAll(null);
  });
})();
