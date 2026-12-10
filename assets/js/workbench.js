/* =========================================================
   Pacifique Fashaho Portfolio
   Technical Workbench
   File: assets/js/workbench.js
========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");
  const supportedLanguages = new Set(["en", "fr"]);
  const documentLanguage = (root.lang || "en")
    .toLowerCase()
    .split("-")[0];
  const language = supportedLanguages.has(documentLanguage)
    ? documentLanguage
    : "en";

  const workbenchScenarioSets = {
    en: {
      windows: {
        label: "Windows and software",
        result: "Why is this PC slow?",
        linkLabel: "My Windows troubleshooting guide",
        href: "project-it-support-case-study.html",
        steps: [
          "I ask which task slowed down and when it started.",
          "I check whether one app or the whole PC is slow.",
          "I look at CPU, memory and disk use in Task Manager.",
          "After a change, I ask the user to try the same task again."
        ]
      },
      network: {
        label: "Shared printer",
        result: "Who else can print?",
        linkLabel: "See the printer example",
        href: "project-network-printer-case-study.html",
        steps: [
          "I ask whether a colleague can print to the same device.",
          "If they can, I check the selected printer and the queue on this PC.",
          "If nobody can print, I check the printer and its network connection.",
          "I try a test page, then ask the user to print their document."
        ]
      },
      setup: {
        label: "New workstation",
        result: "Is the computer ready for its user?",
        linkLabel: "See my setup checklist",
        href: "project-workstation-user-setup.html",
        steps: [
          "I ask which apps, files and devices the person needs.",
          "I check Windows updates, drivers and security settings.",
          "I test the network, approved apps and printer.",
          "I ask the user to sign in, open a file and save their work."
        ]
      }
    },
    fr: {
      windows: {
        label: "Windows et logiciels",
        result: "Pourquoi ce PC est-il lent ?",
        linkLabel: "Voir mon guide de dépannage Windows",
        href: "project-it-support-case-study.html",
        steps: [
          "Je demande quelle tâche prend plus de temps et depuis quand.",
          "Je vérifie si une seule application ralentit ou si tout le poste est lent.",
          "Dans le Gestionnaire des tâches, je regarde l’utilisation du processeur, de la mémoire et du disque.",
          "Après chaque modification, je propose à la personne de refaire le même essai."
        ]
      },
      network: {
        label: "Imprimante partagée",
        result: "Qui arrive encore à imprimer ?",
        linkLabel: "Voir l’exemple de l’imprimante",
        href: "project-network-printer-case-study.html",
        steps: [
          "Je demande si un collègue peut imprimer sur la même imprimante.",
          "Si oui, je vérifie l’imprimante sélectionnée et la file d’attente du poste.",
          "Si personne n’y arrive, je vérifie l’imprimante et sa connexion au réseau.",
          "J’imprime une page de test, puis je demande à la personne d’imprimer son document."
        ]
      },
      setup: {
        label: "Nouveau poste",
        result: "Le poste est-il prêt à l’emploi ?",
        linkLabel: "Voir ma liste de vérifications",
        href: "project-workstation-user-setup.html",
        steps: [
          "Je demande à la personne quels logiciels, fichiers et appareils elle utilise.",
          "Je vérifie les mises à jour de Windows, les pilotes et les paramètres de sécurité.",
          "Je teste le réseau, les applications autorisées et l’imprimante.",
          "Je propose à la personne de se connecter, d’ouvrir un fichier et d’enregistrer son travail."
        ]
      }
    }
  };

  const workbenchScenarios =
    workbenchScenarioSets[language] || workbenchScenarioSets.en;
  const commandCopy = language === "fr"
    ? ["Copié.", "Copie impossible. Copiez-les manuellement."]
    : ["Copied.", "Copy failed. Copy them manually."];

  /* =========================
     TECHNICAL WORKBENCH ENGINE
     Phase 4
  ========================= */

  const workbench = document.querySelector("[data-workbench]");

  if (workbench && workbench.dataset.workbenchInitialized !== "true") {
    const controls = workbench.querySelector("[data-workbench-controls]");
    const output = workbench.querySelector("[data-workbench-output]");
    const status = document.getElementById("workbenchStatus");
    const result = workbench.querySelector("[data-workbench-result]");
    const stepsList = document.getElementById("workbenchSteps");
    const caseStudyLink = document.getElementById("workbenchCaseStudyLink");
    const commandTitle = document.getElementById("workbenchCommandTitle");
    const commandOutput = document.getElementById("workbenchCommands");
    const copyCommandsButton = document.getElementById("workbenchCopyCommands");
    const copyCommandsStatus = document.getElementById("workbenchCopyStatus");
    const scenarioButtons = Array.from(
      workbench.querySelectorAll("[data-workbench-scenario]")
    );

    const requiredScenarioKeys = ["windows", "network", "setup"];
    const availableScenarioKeys = scenarioButtons.map(
      (button) => button.dataset.workbenchScenario || ""
    );

    const workbenchIsComplete =
      controls &&
      output &&
      status &&
      result &&
      stepsList &&
      caseStudyLink &&
      commandTitle &&
      commandOutput &&
      copyCommandsButton &&
      copyCommandsStatus &&
      requiredScenarioKeys.every(
        (key) =>
          availableScenarioKeys.includes(key) &&
          Object.prototype.hasOwnProperty.call(workbenchScenarios, key)
      );

    if (workbenchIsComplete) {
      workbench.dataset.workbenchInitialized = "true";

      let sequenceId = 0;
      let pointerFrameId = 0;
      let pendingWorkbenchPointer = null;
      const activeTimers = new Set();

      function clearWorkbenchTimers() {
        activeTimers.forEach((timerId) => {
          window.clearTimeout(timerId);
        });

        activeTimers.clear();
      }

      function setWorkbenchProgress(completedSteps, totalSteps) {
        const progress = totalSteps > 0
          ? Math.round((completedSteps / totalSteps) * 100)
          : 0;

        workbench.style.setProperty(
          "--workbench-progress",
          `${Math.max(0, Math.min(progress, 100))}%`
        );
      }

      function resetWorkbenchPointer() {
        pendingWorkbenchPointer = null;

        if (pointerFrameId) {
          window.cancelAnimationFrame(pointerFrameId);
          pointerFrameId = 0;
        }

        workbench.dataset.workbenchPointer = "idle";
        workbench.style.setProperty("--workbench-pointer-x", "78%");
        workbench.style.setProperty("--workbench-pointer-y", "12%");
      }

      function updateWorkbenchPointer(event) {
        if (prefersReducedMotion.matches) return;

        pendingWorkbenchPointer = {
          clientX: event.clientX,
          clientY: event.clientY
        };

        if (pointerFrameId) return;

        pointerFrameId = window.requestAnimationFrame(() => {
          const pointer = pendingWorkbenchPointer;

          pendingWorkbenchPointer = null;
          pointerFrameId = 0;

          if (!pointer) return;

          const rect = workbench.getBoundingClientRect();

          if (rect.width <= 0 || rect.height <= 0) return;

          const x = Math.max(0, Math.min(
            ((pointer.clientX - rect.left) / rect.width) * 100,
            100
          ));
          const y = Math.max(0, Math.min(
            ((pointer.clientY - rect.top) / rect.height) * 100,
            100
          ));

          workbench.style.setProperty(
            "--workbench-pointer-x",
            `${x.toFixed(2)}%`
          );
          workbench.style.setProperty(
            "--workbench-pointer-y",
            `${y.toFixed(2)}%`
          );
          workbench.dataset.workbenchPointer = "active";
        });
      }

      function cleanupWorkbenchInteractions() {
        clearWorkbenchTimers();
        resetWorkbenchPointer();
      }

      function scheduleWorkbenchStep(callback, delay) {
        const timerId = window.setTimeout(() => {
          activeTimers.delete(timerId);
          callback();
        }, delay);

        activeTimers.add(timerId);
      }

      function setActiveScenarioButton(activeKey) {
        scenarioButtons.forEach((button) => {
          const isActive =
            button.dataset.workbenchScenario === activeKey;

          button.classList.toggle("is-active", isActive);
          button.setAttribute("aria-pressed", String(isActive));
        });
      }

      function updateWorkbenchCommands(scenarioKey) {
        const source = scenarioButtons.find(
          (button) => button.dataset.workbenchScenario === scenarioKey
        );
        commandTitle.textContent = source.dataset.commandTitle;
        commandOutput.textContent = source.dataset.commands;
        copyCommandsStatus.textContent = "";
      }

      function createWorkbenchStep(stepText, index, hidden) {
        const item = document.createElement("li");
        const number = document.createElement("span");
        const label = document.createElement("span");

        number.setAttribute("aria-hidden", "true");
        number.textContent = String(index + 1).padStart(2, "0");
        label.textContent = stepText;

        item.dataset.workbenchStepState = hidden
          ? "pending"
          : "complete";
        item.dataset.workbenchMotion = hidden
          ? "pending"
          : "settled";
        item.hidden = hidden;
        item.append(number, label);

        return item;
      }

      function showCompletedWorkbenchState(
        scenario,
        currentSequenceId,
        { withMotion = false } = {}
      ) {
        if (currentSequenceId !== sequenceId) return;

        const revealState = withMotion ? "visible" : "settled";

        result.textContent = scenario.result;
        result.hidden = false;
        result.dataset.workbenchReveal = revealState;

        caseStudyLink.textContent = scenario.linkLabel;
        caseStudyLink.href = scenario.href;
        caseStudyLink.hidden = false;
        caseStudyLink.dataset.workbenchReveal = revealState;

        setWorkbenchProgress(scenario.steps.length, scenario.steps.length);
        workbench.dataset.workbenchState = "complete";
        output.setAttribute("aria-busy", "false");
      }

      function activateWorkbenchScenario(
        scenarioKey,
        { animate = true } = {}
      ) {
        const scenario = workbenchScenarios[scenarioKey];

        if (!scenario) return;

        sequenceId += 1;
        const currentSequenceId = sequenceId;

        clearWorkbenchTimers();
        setActiveScenarioButton(scenarioKey);
        updateWorkbenchCommands(scenarioKey);

        const shouldAnimate =
          animate && !prefersReducedMotion.matches;

        workbench.dataset.workbenchActiveScenario = scenarioKey;
        workbench.dataset.workbenchState = shouldAnimate
          ? "running"
          : "complete";

        output.setAttribute(
          "aria-busy",
          String(shouldAnimate)
        );

        status.textContent = scenario.label;

        result.textContent = scenario.result;
        result.hidden = false;
        result.removeAttribute("data-workbench-reveal");

        caseStudyLink.textContent = scenario.linkLabel;
        caseStudyLink.href = scenario.href;
        caseStudyLink.hidden = shouldAnimate;
        caseStudyLink.removeAttribute("data-workbench-reveal");

        setWorkbenchProgress(
          shouldAnimate ? 0 : scenario.steps.length,
          scenario.steps.length
        );

        stepsList.replaceChildren();

        const stepItems = scenario.steps.map((stepText, index) => {
          const item = createWorkbenchStep(
            stepText,
            index,
            shouldAnimate
          );

          stepsList.appendChild(item);
          return item;
        });

        if (!shouldAnimate) {
          showCompletedWorkbenchState(
            scenario,
            currentSequenceId,
            { withMotion: false }
          );
          return;
        }

        const initialDelay = 140;
        const stepDelay = 300;

        stepItems.forEach((item, index) => {
          scheduleWorkbenchStep(() => {
            if (currentSequenceId !== sequenceId) return;

            item.hidden = false;
            item.dataset.workbenchStepState = "complete";
            item.dataset.workbenchMotion = "entering";
            setWorkbenchProgress(index + 1, stepItems.length);
          }, initialDelay + index * stepDelay);
        });

        scheduleWorkbenchStep(() => {
          showCompletedWorkbenchState(
            scenario,
            currentSequenceId,
            { withMotion: true }
          );
        }, initialDelay + stepItems.length * stepDelay + 120);
      }

      scenarioButtons.forEach((button) => {
        button.addEventListener("click", () => {
          const scenarioKey =
            button.dataset.workbenchScenario || "";

          activateWorkbenchScenario(scenarioKey);
        });
      });

      copyCommandsButton.addEventListener("click", async () => {
        try {
          if (!navigator.clipboard) throw new Error();
          await navigator.clipboard.writeText(commandOutput.textContent);
          copyCommandsStatus.textContent = commandCopy[0];
        } catch {
          copyCommandsStatus.textContent = commandCopy[1];
        }
      });

      const defaultScenario =
        workbench.dataset.workbenchDefault || "windows";

      activateWorkbenchScenario(
        defaultScenario,
        { animate: false }
      );

      controls.hidden = false;
      copyCommandsButton.hidden = false;

      if (finePointer.matches) {
        workbench.addEventListener(
          "pointermove",
          updateWorkbenchPointer,
          { passive: true }
        );
        workbench.addEventListener(
          "pointerleave",
          resetWorkbenchPointer
        );
      }

      window.addEventListener(
        "pagehide",
        cleanupWorkbenchInteractions,
        { once: true }
      );

      const reducedMotionChangeHandler = () => {
        if (!prefersReducedMotion.matches) return;

        resetWorkbenchPointer();

        const activeScenario =
          workbench.dataset.workbenchActiveScenario ||
          defaultScenario;

        activateWorkbenchScenario(
          activeScenario,
          { animate: false }
        );
      };

      if (prefersReducedMotion.addEventListener) {
        prefersReducedMotion.addEventListener(
          "change",
          reducedMotionChangeHandler
        );
      } else if (prefersReducedMotion.addListener) {
        prefersReducedMotion.addListener(
          reducedMotionChangeHandler
        );
      }
    }
  }
});
