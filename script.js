/* global document, window */

window.addEventListener("DOMContentLoaded", function () {
  var mobileMenuBtn = document.querySelector(".mobile-menu-btn");
  var navMenu = document.querySelector(".nav-menu");
  var navLinks = document.querySelectorAll(".nav-menu a");
  var formCadastro = document.querySelector(".form-cadastro");

  if (mobileMenuBtn && navMenu) {
    mobileMenuBtn.addEventListener("click", function () {
      navMenu.classList.toggle("active");
    });
  }

  if (navLinks.length > 0) {
    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        if (navMenu) {
          navMenu.classList.remove("active");
        }
      });
    });
  }

  if (formCadastro) {
    formCadastro.addEventListener("submit", function (event) {
      event.preventDefault();

      var nomeInput = document.getElementById("nome");
      var emailInput = document.getElementById("email");
      var senhaInput = document.getElementById("senha");
      var mensagemEl = document.getElementById("mensagem-formulario");

      var nome = nomeInput ? nomeInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var senha = senhaInput ? senhaInput.value.trim() : "";

      if (mensagemEl) {
        mensagemEl.textContent = "";
        mensagemEl.className = "mensagem-formulario";
      }

      if (nome === "" || email === "" || senha === "") {
        if (mensagemEl) {
          mensagemEl.textContent = "Preencha todos os campos para continuar.";
          mensagemEl.classList.add("mensagem-erro");
        }
        return;
      }

      if (mensagemEl) {
        mensagemEl.textContent = "Cadastro simulado com sucesso no Organize Já! Projeto acadêmico, sem envio real de dados.";
        mensagemEl.classList.add("mensagem-sucesso");
      }

      formCadastro.reset();
    });
  }
});