/* global document, window, localStorage */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    tasks: "organizej_tasks",
    studies: "organizej_studies",
    appointments: "organizej_appointments",
    profile: "organizej_profile",
    checklist: "organizej_checklist",
    session: "organizej_session",
  };

  const defaultChecklist = [
    { id: "check-planejar-semana", title: "Planejar a semana", checked: false },
    { id: "check-revisar-tarefas", title: "Revisar tarefas pendentes", checked: false },
    { id: "check-estudar", title: "Reservar horario de estudo", checked: false },
    { id: "check-compromissos", title: "Conferir compromissos", checked: false },
    { id: "check-organizar", title: "Organizar prioridades", checked: false },
  ];

  function readStorage(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (error) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function showMessage(target, text, type) {
    if (!target) {
      return;
    }

    target.textContent = text;
    target.className = "form-message";
    target.classList.add(type === "success" ? "form-message-success" : "form-message-error");
  }

  function setActiveNavigation() {
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-menu a").forEach(function (link) {
      const linkPage = link.getAttribute("href").split("#")[0] || "index.html";
      if (linkPage === currentPage) {
        link.classList.add("active");
      }
    });
  }

  function initMobileNavigation() {
    const mobileMenuBtn = document.querySelector(".mobile-menu-btn");
    const navMenu = document.querySelector(".nav-menu");

    if (!mobileMenuBtn || !navMenu) {
      return;
    }

    mobileMenuBtn.addEventListener("click", function () {
      navMenu.classList.toggle("active");
      mobileMenuBtn.setAttribute("aria-expanded", String(navMenu.classList.contains("active")));
    });

    navMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        navMenu.classList.remove("active");
        mobileMenuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  function getTasks() {
    return readStorage(STORAGE_KEYS.tasks, []);
  }

  function saveTasks(tasks) {
    writeStorage(STORAGE_KEYS.tasks, tasks);
  }

  function getStudies() {
    return readStorage(STORAGE_KEYS.studies, []);
  }

  function saveStudies(studies) {
    writeStorage(STORAGE_KEYS.studies, studies);
  }

  function getAppointments() {
    return readStorage(STORAGE_KEYS.appointments, []);
  }

  function saveAppointments(appointments) {
    writeStorage(STORAGE_KEYS.appointments, appointments);
  }

  function getChecklist() {
    const items = readStorage(STORAGE_KEYS.checklist, null);

    if (!items || !Array.isArray(items)) {
      saveChecklist(defaultChecklist);
      return defaultChecklist;
    }

    return items;
  }

  function saveChecklist(items) {
    writeStorage(STORAGE_KEYS.checklist, items);
  }

  function getProfile() {
    return readStorage(STORAGE_KEYS.profile, {
      name: "",
      email: "",
      goal: "",
    });
  }

  function saveProfile(profile) {
    writeStorage(STORAGE_KEYS.profile, profile);
  }

  function getSession() {
    return readStorage(STORAGE_KEYS.session, null);
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  }

  function getSummary() {
    const tasks = getTasks();
    const studies = getStudies();
    const appointments = getAppointments();
    const checklist = getChecklist();
    const completedTasks = tasks.filter(function (task) {
      return task.completed;
    }).length;
    const checkedItems = checklist.filter(function (item) {
      return item.checked;
    }).length;

    return {
      tasks: tasks.length,
      completedTasks,
      pendingTasks: tasks.length - completedTasks,
      studies: studies.length,
      appointments: appointments.length,
      checkedItems,
      checklistTotal: checklist.length,
    };
  }

  function initLoginPage() {
    const form = document.getElementById("login-form");
    const message = document.getElementById("login-message");

    if (!form) {
      return;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const email = form.elements.email.value.trim().toLowerCase();
      const password = form.elements.password.value.trim();

      if (!isValidEmail(email)) {
        showMessage(message, "Informe um e-mail valido para entrar.", "error");
        return;
      }

      if (password.length < 6) {
        showMessage(message, "A senha precisa ter pelo menos 6 caracteres.", "error");
        return;
      }

      writeStorage(STORAGE_KEYS.session, {
        email,
        loggedAt: new Date().toISOString(),
      });

      const profile = getProfile();
      if (!profile.email) {
        saveProfile({ ...profile, email });
      }

      showMessage(message, "Login validado. Redirecionando...", "success");
      window.setTimeout(function () {
        window.location.href = "dashboard.html";
      }, 500);
    });
  }

  function initDashboardPage() {
    const summary = getSummary();
    const profile = getProfile();
    const session = getSession();

    setText("dashboard-name", profile.name || (session && session.email) || "Usuario OrganizeJ");
    setText("summary-tasks", summary.tasks);
    setText("summary-completed", summary.completedTasks);
    setText("summary-studies", summary.studies);
    setText("summary-appointments", summary.appointments);
    setText("summary-checklist", `${summary.checkedItems}/${summary.checklistTotal}`);
  }

  function renderTasks() {
    const list = document.getElementById("tasks-list");
    const empty = document.getElementById("tasks-empty");

    if (!list) {
      return;
    }

    const tasks = getTasks();
    list.innerHTML = "";

    if (empty) {
      empty.hidden = tasks.length > 0;
    }

    tasks.forEach(function (task) {
      const item = document.createElement("li");
      item.className = "data-item";
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(task.title)}</strong>
          <span>${task.completed ? "Concluida" : "Pendente"}</span>
        </div>
        <div class="item-actions">
          <button type="button" class="icon-action" data-toggle-task="${task.id}">
            ${task.completed ? "Reabrir" : "Concluir"}
          </button>
          <button type="button" class="icon-action danger" data-delete-task="${task.id}">Excluir</button>
        </div>
      `;
      list.appendChild(item);
    });
  }

  function initTasksPage() {
    const form = document.getElementById("task-form");
    const message = document.getElementById("task-message");
    const list = document.getElementById("tasks-list");

    renderTasks();

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = form.elements.title.value.trim();

        if (title.length < 3) {
          showMessage(message, "Digite uma tarefa com pelo menos 3 caracteres.", "error");
          return;
        }

        const tasks = getTasks();
        tasks.unshift({
          id: uid("task"),
          title,
          completed: false,
          createdAt: new Date().toISOString(),
        });
        saveTasks(tasks);
        form.reset();
        showMessage(message, "Tarefa adicionada com sucesso.", "success");
        renderTasks();
      });
    }

    if (list) {
      list.addEventListener("click", function (event) {
        const toggleId = event.target.getAttribute("data-toggle-task");
        const deleteId = event.target.getAttribute("data-delete-task");

        if (!toggleId && !deleteId) {
          return;
        }

        let tasks = getTasks();

        if (toggleId) {
          tasks = tasks.map(function (task) {
            return task.id === toggleId ? { ...task, completed: !task.completed } : task;
          });
        }

        if (deleteId) {
          tasks = tasks.filter(function (task) {
            return task.id !== deleteId;
          });
        }

        saveTasks(tasks);
        renderTasks();
      });
    }
  }

  function renderStudies() {
    const list = document.getElementById("studies-list");
    const empty = document.getElementById("studies-empty");

    if (!list) {
      return;
    }

    const studies = getStudies();
    list.innerHTML = "";

    if (empty) {
      empty.hidden = studies.length > 0;
    }

    studies.forEach(function (study) {
      const item = document.createElement("li");
      item.className = "data-item";
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(study.subject)} - ${escapeHtml(study.topic)}</strong>
          <span>${escapeHtml(study.notes || "Sem observacoes")}</span>
        </div>
        <button type="button" class="icon-action danger" data-delete-study="${study.id}">Excluir</button>
      `;
      list.appendChild(item);
    });
  }

  function initStudiesPage() {
    const form = document.getElementById("study-form");
    const message = document.getElementById("study-message");
    const list = document.getElementById("studies-list");

    renderStudies();

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const subject = form.elements.subject.value.trim();
        const topic = form.elements.topic.value.trim();
        const notes = form.elements.notes.value.trim();

        if (subject.length < 2 || topic.length < 2) {
          showMessage(message, "Informe materia e topico para salvar o estudo.", "error");
          return;
        }

        const studies = getStudies();
        studies.unshift({
          id: uid("study"),
          subject,
          topic,
          notes,
          createdAt: new Date().toISOString(),
        });
        saveStudies(studies);
        form.reset();
        showMessage(message, "Registro de estudo salvo.", "success");
        renderStudies();
      });
    }

    if (list) {
      list.addEventListener("click", function (event) {
        const deleteId = event.target.getAttribute("data-delete-study");
        if (!deleteId) {
          return;
        }

        saveStudies(getStudies().filter(function (study) {
          return study.id !== deleteId;
        }));
        renderStudies();
      });
    }
  }

  function renderAppointments() {
    const list = document.getElementById("appointments-list");
    const empty = document.getElementById("appointments-empty");

    if (!list) {
      return;
    }

    const appointments = getAppointments();
    list.innerHTML = "";

    if (empty) {
      empty.hidden = appointments.length > 0;
    }

    appointments.forEach(function (appointment) {
      const item = document.createElement("li");
      item.className = "data-item";
      item.innerHTML = `
        <div>
          <strong>${escapeHtml(appointment.title)}</strong>
          <span>${escapeHtml(appointment.date)} as ${escapeHtml(appointment.time)}</span>
        </div>
        <button type="button" class="icon-action danger" data-delete-appointment="${appointment.id}">Excluir</button>
      `;
      list.appendChild(item);
    });
  }

  function initAppointmentsPage() {
    const form = document.getElementById("appointment-form");
    const message = document.getElementById("appointment-message");
    const list = document.getElementById("appointments-list");

    renderAppointments();

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = form.elements.title.value.trim();
        const date = form.elements.date.value;
        const time = form.elements.time.value;

        if (title.length < 3 || !date || !time) {
          showMessage(message, "Preencha titulo, data e horario.", "error");
          return;
        }

        const appointments = getAppointments();
        appointments.unshift({
          id: uid("appointment"),
          title,
          date,
          time,
          createdAt: new Date().toISOString(),
        });
        saveAppointments(appointments);
        form.reset();
        showMessage(message, "Compromisso salvo.", "success");
        renderAppointments();
      });
    }

    if (list) {
      list.addEventListener("click", function (event) {
        const deleteId = event.target.getAttribute("data-delete-appointment");
        if (!deleteId) {
          return;
        }

        saveAppointments(getAppointments().filter(function (appointment) {
          return appointment.id !== deleteId;
        }));
        renderAppointments();
      });
    }
  }

  function initProgressPage() {
    const summary = getSummary();
    setText("progress-total-tasks", summary.tasks);
    setText("progress-completed-tasks", summary.completedTasks);
    setText("progress-pending-tasks", summary.pendingTasks);
    setText("progress-studies", summary.studies);
    setText("progress-appointments", summary.appointments);
    setText("progress-checklist", summary.checkedItems);
  }

  function initProfilePage() {
    const form = document.getElementById("profile-form");
    const message = document.getElementById("profile-message");
    const profile = getProfile();

    if (!form) {
      return;
    }

    form.elements.name.value = profile.name || "";
    form.elements.email.value = profile.email || "";
    form.elements.goal.value = profile.goal || "";

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim().toLowerCase();
      const goal = form.elements.goal.value.trim();

      if (name.length < 3) {
        showMessage(message, "Informe um nome com pelo menos 3 caracteres.", "error");
        return;
      }

      if (!isValidEmail(email)) {
        showMessage(message, "Informe um e-mail valido.", "error");
        return;
      }

      saveProfile({ name, email, goal });
      showMessage(message, "Perfil salvo com sucesso.", "success");
    });
  }

  function renderChecklist() {
    const list = document.getElementById("checklist-list");
    const progress = document.getElementById("checklist-progress");

    if (!list) {
      return;
    }

    const items = getChecklist();
    const checked = items.filter(function (item) {
      return item.checked;
    }).length;

    list.innerHTML = "";

    if (progress) {
      progress.textContent = `${checked}/${items.length} itens concluidos`;
    }

    items.forEach(function (item) {
      const li = document.createElement("li");
      li.className = "checklist-row";
      li.innerHTML = `
        <label>
          <input type="checkbox" data-toggle-check="${item.id}" ${item.checked ? "checked" : ""}>
          <span>${escapeHtml(item.title)}</span>
        </label>
        <button type="button" class="icon-action danger" data-delete-check="${item.id}">Excluir</button>
      `;
      list.appendChild(li);
    });
  }

  function initChecklistPage() {
    const form = document.getElementById("checklist-form");
    const message = document.getElementById("checklist-message");
    const list = document.getElementById("checklist-list");

    renderChecklist();

    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        const title = form.elements.title.value.trim();

        if (title.length < 3) {
          showMessage(message, "Digite um item com pelo menos 3 caracteres.", "error");
          return;
        }

        const items = getChecklist();
        items.push({
          id: uid("check"),
          title,
          checked: false,
        });
        saveChecklist(items);
        form.reset();
        showMessage(message, "Item adicionado ao checklist.", "success");
        renderChecklist();
      });
    }

    if (list) {
      list.addEventListener("click", function (event) {
        const toggleId = event.target.getAttribute("data-toggle-check");
        const deleteId = event.target.getAttribute("data-delete-check");

        if (!toggleId && !deleteId) {
          return;
        }

        let items = getChecklist();

        if (toggleId) {
          items = items.map(function (item) {
            return item.id === toggleId ? { ...item, checked: !item.checked } : item;
          });
        }

        if (deleteId) {
          items = items.filter(function (item) {
            return item.id !== deleteId;
          });
        }

        saveChecklist(items);
        renderChecklist();
      });
    }
  }

  window.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");

    initMobileNavigation();
    setActiveNavigation();

    const initializers = {
      login: initLoginPage,
      dashboard: initDashboardPage,
      tarefas: initTasksPage,
      estudos: initStudiesPage,
      compromissos: initAppointmentsPage,
      progresso: initProgressPage,
      perfil: initProfilePage,
      checklist: initChecklistPage,
    };

    if (initializers[page]) {
      initializers[page]();
    }
  });
}());
