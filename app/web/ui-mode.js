
(() => {
  'use strict';

  const STORAGE_KEY =
    'ns_ui_mode';

  const MODES =
    new Set([
      'classic',
      'eclipse'
    ]);


  function getMode() {

    const bootMode =
      window.__NS_UI_MODE;

    if (MODES.has(bootMode)) {
      return bootMode;
    }

    try {

      const saved =
        localStorage.getItem(
          STORAGE_KEY
        );

      if (MODES.has(saved)) {
        return saved;
      }

    } catch (_) {}

    return 'eclipse';
  }


  function setMode(mode) {

    if (!MODES.has(mode)) {
      return;
    }

    const current =
      getMode();

    if (mode === current) {
      return;
    }

    try {

      localStorage.setItem(
        STORAGE_KEY,
        mode
      );

    } catch (_) {}


    /*
      Keep username typed into the login page
      during the interface reload.
      Password is deliberately NOT persisted here.
    */

    const username =
      document
        .getElementById(
          'login-user'
        )
        ?.value
        ?.trim();

    if (username) {

      try {

        sessionStorage.setItem(
          'ns_ui_switch_username',
          username
        );

      } catch (_) {}
    }


    document.documentElement
      .dataset.uiMode =
        mode;


    location.reload();
  }


  function restoreUsernameDraft() {

    let draft = '';

    try {

      draft =
        sessionStorage.getItem(
          'ns_ui_switch_username'
        ) || '';

      sessionStorage.removeItem(
        'ns_ui_switch_username'
      );

    } catch (_) {}


    if (!draft) {
      return;
    }


    const input =
      document.getElementById(
        'login-user'
      );


    if (
      input &&
      !input.value
    ) {

      input.value =
        draft;

      input.dispatchEvent(
        new Event(
          'input',
          {
            bubbles: true
          }
        )
      );
    }
  }


  function createPicker() {

    if (
      document.getElementById(
        'ns-interface-picker'
      )
    ) {

      updatePicker();
      return;
    }


    const authView =
      document.getElementById(
        'auth-view'
      );

    const card =
      authView?.querySelector(
        '.auth-card'
      );

    const header =
      card?.querySelector(
        '.auth-header'
      );


    if (
      !card ||
      !header
    ) {

      return;
    }


    const picker =
      document.createElement(
        'section'
      );


    picker.id =
      'ns-interface-picker';

    picker.className =
      'ns-interface-picker';

    picker.setAttribute(
      'aria-label',
      'Choose interface style'
    );


    picker.innerHTML = `

      <div
        class="ns-interface-picker-head"
      >

        <span
          class="ns-interface-picker-label"
        >
          Interface Style
        </span>

        <span
          class="ns-interface-picker-note"
        >
          Same features · different experience
        </span>

      </div>


      <div
        class="ns-interface-options"
        role="group"
        aria-label="Interface style"
      >

        <button
          type="button"
          class="ns-interface-option"
          data-ui-choice="classic"
          aria-pressed="false"
        >

          <span
            class="ns-interface-badge"
          >
            ORIGINAL
          </span>

          <span
            class="ns-interface-option-name"
          >
            CLASSIC
          </span>

          <span
            class="ns-interface-option-desc"
          >
            Original command panel
          </span>

        </button>


        <button
          type="button"
          class="ns-interface-option"
          data-ui-choice="eclipse"
          aria-pressed="false"
        >

          <span
            class="ns-interface-badge"
          >
            NEW
          </span>

          <span
            class="ns-interface-option-name"
          >
            ECLIPSE
          </span>

          <span
            class="ns-interface-option-desc"
          >
            Modern gaming interface
          </span>

        </button>

      </div>
    `;


    header.insertAdjacentElement(
      'afterend',
      picker
    );


    picker.addEventListener(
      'click',
      event => {

        const button =
          event.target.closest(
            '[data-ui-choice]'
          );


        if (!button) {
          return;
        }


        setMode(
          button.dataset.uiChoice
        );
      }
    );


    updatePicker();
  }


  function updatePicker() {

    const mode =
      getMode();


    document.documentElement
      .dataset.uiMode =
        mode;


    document
      .querySelectorAll(
        '[data-ui-choice]'
      )
      .forEach(
        button => {

          const active =
            button.dataset.uiChoice ===
            mode;

          button.classList.toggle(
            'active',
            active
          );

          button.setAttribute(
            'aria-pressed',
            String(active)
          );
        }
      );
  }


  function updateThemeColor() {

    const meta =
      document.querySelector(
        'meta[name="theme-color"]'
      );


    if (!meta) {
      return;
    }


    meta.content =
      getMode() === 'eclipse'
        ? '#08070a'
        : '#050507';
  }


  function loadEclipseRuntime() {

    if (
      getMode() !==
      'eclipse'
    ) {

      return;
    }


    if (
      document.querySelector(
        'script[data-ns-eclipse-runtime]'
      )
    ) {

      return;
    }


    const script =
      document.createElement(
        'script'
      );


    script.src =
      '/panel/ui-v10.js?v=5';

    script.async =
      false;

    script.dataset
      .nsEclipseRuntime =
        'true';


    document.head.appendChild(
      script
    );
  }


  function exposeApi() {

    window.NinjaInterface = {

      get:
        getMode,

      set:
        setMode,

      modes: [
        'classic',
        'eclipse'
      ]

    };
  }


  /*
    Load Eclipse runtime as soon as this controller executes.
    ui-v10.js itself safely handles both loading and already-
    parsed DOM states.
  */

  loadEclipseRuntime();

  exposeApi();


  function init() {

    createPicker();

    restoreUsernameDraft();

    updatePicker();

    updateThemeColor();
  }


  if (
    document.readyState ===
    'loading'
  ) {

    document.addEventListener(
      'DOMContentLoaded',
      init,
      {
        once: true
      }
    );

  } else {

    init();
  }


  /*
    Eclipse rearranges the login panel DOM.
    Watch briefly so the selector remains correctly initialized.
  */

  const observer =
    new MutationObserver(
      () => {

        if (
          document.getElementById(
            'auth-view'
          )
        ) {

          createPicker();
        }
      }
    );


  observer.observe(
    document.documentElement,
    {
      childList: true,
      subtree: true
    }
  );


  window.setTimeout(
    () => observer.disconnect(),
    5000
  );

})();
