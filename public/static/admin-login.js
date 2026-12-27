// 后台登录: 浏览器端按 PBKDF2-HMAC-SHA256 派生密钥后提交一次性证明,
// 明文密码不离开浏览器。参数 (盐、迭代次数) 由登录页 data 属性给出。
(function () {
  var form = document.getElementById("admin-login");
  if (!form) return;

  function hexToBytes(hex) {
    var out = new Uint8Array(hex.length / 2);
    for (var i = 0; i < out.length; i++) {
      out[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return out;
  }

  function bytesToHex(buffer) {
    return Array.from(new Uint8Array(buffer))
      .map(function (b) { return b.toString(16).padStart(2, "0"); })
      .join("");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var button = form.querySelector("button.primary");
    var passwordInput = form.elements.password;
    button.disabled = true;
    button.textContent = "登录中…";
    var encoder = new TextEncoder();
    crypto.subtle.importKey(
      "raw", encoder.encode(passwordInput.value), "PBKDF2", false, ["deriveBits"],
    ).then(function (material) {
      return crypto.subtle.deriveBits({
        name: "PBKDF2",
        hash: "SHA-256",
        salt: hexToBytes(form.dataset.salt),
        iterations: parseInt(form.dataset.iterations, 10),
      }, material, 256);
    }).then(function (bits) {
      return crypto.subtle.importKey(
        "raw", bits, { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
      );
    }).then(function (key) {
      var message = "login|" + form.elements.nonce.value
        + "|" + form.elements.issued.value;
      return crypto.subtle.sign("HMAC", key, encoder.encode(message));
    }).then(function (proof) {
      form.elements.proof.value = bytesToHex(proof);
      passwordInput.value = "";
      passwordInput.disabled = true; // 明文密码不随表单提交
      form.submit();
    }).catch(function () {
      button.disabled = false;
      button.textContent = "登录";
      var alert = form.querySelector('[role="alert"]');
      if (!alert) {
        alert = document.createElement("p");
        alert.setAttribute("role", "alert");
        button.before(alert);
      }
      alert.textContent = "当前浏览器不支持安全登录，请更换浏览器重试。";
    });
  });
})();
