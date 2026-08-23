import json
import os

import pytest
from playwright.sync_api import Page, expect


BASE_URL = os.getenv(
    "E2E_BASE_URL",
    "http://127.0.0.1:8000",
)


SESSION = {
    "sessionkey": "e2e-session",
    "char_id": 123456,
    "char_name": "qa_ninja",
    "level": 42,
    "xp": 123456,
    "gold": 654321,
    "tokens": 100,
}


CORE_BOT_CONTROLS = (
    "toggle-autolevel",
    "toggle-automission-farmer",
    "toggle-autocircus",
    "toggle-autoyokai",
    "toggle-autoyokaiminigame",
    "toggle-automonster",
    "toggle-autodaily",
    "toggle-automissions",
    "toggle-autohunting",
    "btnAutoEudemon",
)


def set_storage(
    page: Page,
    mode: str,
    session=None,
) -> None:
    """
    Navigate once, set browser storage with page.evaluate(),
    then reload.

    Unlike add_init_script(), evaluate() does not re-apply
    the initial mode on every later reload. This allows the
    UI switch tests to verify real persistence behavior.
    """

    page.goto(
        f"{BASE_URL}/panel/",
        wait_until="domcontentloaded",
    )

    payload = {
        "mode": mode,
        "session": session,
    }

    page.evaluate(
        """
        payload => {

          localStorage.setItem(
            'ns_ui_mode',
            payload.mode
          );

          if (payload.session) {

            localStorage.setItem(
              'ns_session',
              JSON.stringify(
                payload.session
              )
            );

          } else {

            localStorage.removeItem(
              'ns_session'
            );
          }
        }
        """,
        payload,
    )

    page.reload(
        wait_until="domcontentloaded"
    )


def boot_mode(
    page: Page,
    mode: str,
) -> None:
    set_storage(
        page,
        mode,
    )


def fake_session(
    page: Page,
    mode: str,
) -> None:
    set_storage(
        page,
        mode,
        SESSION,
    )


@pytest.mark.parametrize(
    "mode",
    [
        "classic",
        "eclipse",
    ],
)
def test_login_interface_mode_boots(
    page: Page,
    mode: str,
):
    boot_mode(
        page,
        mode,
    )

    expect(
        page.locator("html")
    ).to_have_attribute(
        "data-ui-mode",
        mode,
    )

    expect(
        page.locator(
            "#ns-interface-picker"
        )
    ).to_be_visible()

    expect(
        page.locator(
            f'[data-ui-choice="{mode}"]'
        )
    ).to_have_attribute(
        "aria-pressed",
        "true",
    )

    expect(
        page.locator("#login-user")
    ).to_be_visible()

    expect(
        page.locator("#login-pass")
    ).to_be_visible()

    expect(
        page.locator("#login-btn")
    ).to_be_visible()

    expect(
        page.locator("#quick-login-btn")
    ).to_be_visible()


def test_default_mode_is_eclipse(
    page: Page,
):
    page.goto(
        f"{BASE_URL}/panel/",
        wait_until="domcontentloaded",
    )

    expect(
        page.locator("html")
    ).to_have_attribute(
        "data-ui-mode",
        "eclipse",
    )


def test_switch_eclipse_to_classic(
    page: Page,
):
    boot_mode(
        page,
        "eclipse",
    )

    page.locator(
        '[data-ui-choice="classic"]'
    ).click()

    page.wait_for_load_state(
        "domcontentloaded"
    )

    expect(
        page.locator("html")
    ).to_have_attribute(
        "data-ui-mode",
        "classic",
    )

    assert (
        page.evaluate(
            "localStorage.getItem('ns_ui_mode')"
        )
        == "classic"
    )


def test_switch_classic_to_eclipse(
    page: Page,
):
    boot_mode(
        page,
        "classic",
    )

    page.locator(
        '[data-ui-choice="eclipse"]'
    ).click()

    page.wait_for_load_state(
        "domcontentloaded"
    )

    expect(
        page.locator("html")
    ).to_have_attribute(
        "data-ui-mode",
        "eclipse",
    )

    assert (
        page.evaluate(
            "localStorage.getItem('ns_ui_mode')"
        )
        == "eclipse"
    )


@pytest.mark.parametrize(
    "mode",
    [
        "classic",
        "eclipse",
    ],
)
def test_core_bot_controls_exist_in_both_interfaces(
    page: Page,
    mode: str,
):
    fake_session(
        page,
        mode,
    )

    expect(
        page.locator("#app-shell")
    ).to_be_visible()

    for control_id in CORE_BOT_CONTROLS:

        count = page.locator(
            f"#{control_id}"
        ).count()

        assert count >= 1, (
            f"{control_id} missing "
            f"in {mode}"
        )


@pytest.mark.parametrize(
    "mode",
    [
        "classic",
        "eclipse",
    ],
)
@pytest.mark.parametrize(
    "width,height",
    [
        (320, 568),
        (360, 800),
        (390, 844),
        (768, 1024),
        (1440, 900),
    ],
)
def test_no_horizontal_overflow(
    page: Page,
    mode: str,
    width: int,
    height: int,
):
    page.set_viewport_size({
        "width": width,
        "height": height,
    })

    fake_session(
        page,
        mode,
    )

    overflow = page.evaluate(
        """
        document.documentElement.scrollWidth
        -
        document.documentElement.clientWidth
        """
    )

    assert overflow <= 2, (
        f"{mode}: horizontal "
        f"overflow={overflow}px "
        f"at {width}x{height}"
    )


def test_eclipse_assets_are_conditional(
    page: Page,
):
    boot_mode(
        page,
        "classic",
    )

    assert (
        page.locator(
            "#ns-eclipse-stylesheet"
        ).count()
        == 0
    )

    assert (
        page.locator(
            "script[data-ns-eclipse-runtime]"
        ).count()
        == 0
    )

    page.evaluate(
        """
        localStorage.setItem(
          'ns_ui_mode',
          'eclipse'
        )
        """
    )

    page.reload(
        wait_until="domcontentloaded"
    )

    expect(
        page.locator(
            "#ns-eclipse-stylesheet"
        )
    ).to_have_count(1)

    expect(
        page.locator(
            "script[data-ns-eclipse-runtime]"
        )
    ).to_have_count(1)


def test_eclipse_login_title_visible(
    page: Page,
):
    boot_mode(
        page,
        "eclipse",
    )

    title = page.locator(
        "#auth-view .auth-header h1"
    )

    expect(title).to_be_visible()

    assert (
        title.inner_text().strip()
        == "Ninja Sage Bot"
    )


def test_eclipse_login_input_focus_is_not_clipped(
    page: Page,
):
    boot_mode(
        page,
        "eclipse",
    )

    card = page.locator(
        "#auth-view .auth-card"
    )

    overflow = card.evaluate(
        """
        el => getComputedStyle(el).overflow
        """
    )

    assert overflow == "visible"

    username = page.locator(
        "#login-user"
    )

    username.focus()

    border = username.evaluate(
        """
        el =>
          getComputedStyle(el)
            .borderTopColor
        """
    )

    assert border not in (
        "",
        "transparent",
        "rgba(0, 0, 0, 0)",
    )
