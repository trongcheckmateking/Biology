"""Two isolated browsers and the real Firebase Auth and Firestore emulators.
Run only against the loopback demo project. No email leaves this machine.
"""
import json
import os
import shutil
import uuid
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.error import HTTPError
from urllib.request import Request, urlopen

from e2e.support import Handler, ROOT
from playwright.sync_api import sync_playwright

PROJECT = "demo-bioroots"
AUTH = "http://127.0.0.1:9099/"
STORE = "http://127.0.0.1:8180/v1/projects/demo-bioroots/databases/(default)/documents/"
PASSWORD = "OnlyForTests-0001"
NEW = "OnlyForTests-0002"
EMAIL = uuid.uuid4().hex + "@example.test"


def api(url, body=None, token=None, method=None, expected=200):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = "Bearer " + token
    data = None if body is None else json.dumps(body).encode()
    try:
        with urlopen(Request(url, data, headers, method=method), timeout=15) as res:
            assert res.status == expected
            return json.load(res)
    except HTTPError as error:
        assert error.code == expected, (error.code, expected)


def auth(action, body, expected=200):
    path = "identitytoolkit.googleapis.com/v1/accounts:" + action + "?key=demo-key"
    return api(AUTH + path, body, expected=expected)


def code(email, kind):
    mail = api(AUTH + "emulator/v1/projects/" + PROJECT + "/oobCodes")
    return next(entry["oobCode"] for entry in reversed(mail["oobCodes"])
                if entry["email"] == email and entry["requestType"] == kind)


def identity(email, action="signInWithPassword", password=PASSWORD):
    return auth(action, {"email": email, "password": password, "returnSecureToken": True})


def rules():
    owner = identity(EMAIL)
    email = "second-" + EMAIL
    other = identity(email, "signUp")
    auth("sendOobCode", {"requestType": "VERIFY_EMAIL", "idToken": other["idToken"]})
    auth("update", {"oobCode": code(email, "VERIFY_EMAIL")})
    other = identity(email)
    token = owner["idToken"]
    uid = owner["localId"]
    for part in ["profiles", "reading"]:
        path = STORE + part + "/" + uid
        data = api(path, token=token)
        api(path, expected=403)
        api(STORE + part, token=token, expected=403)
        foreign = other["idToken"]
        api(path, token=foreign, expected=403)
        api(path, {"fields": data["fields"]}, foreign, "PATCH", 403)
        api(path, token=foreign, method="DELETE", expected=403)
        if part == "profiles":
            assert set(data["fields"]) == {"name", "photo", "blood", "phone", "contactEmail", "height"}
            for key, bad in [("name", "a" * 61), ("blood", "Z+"), ("height","281"), ("phone","<x>"), ("contactEmail","invalid"), ("entries", "[]"),
                             ("photo", "https://invalid.test/avatar.jpg")]:
                fields = dict(data["fields"])
                fields[key] = {"stringValue": bad}
                api(path, {"fields": fields}, token, "PATCH", 403)
        else:
            for ids in [["tim", "tim"], ["unknown"]]:
                values = [{"stringValue": item} for item in ids]
                fields = {"ids": {"arrayValue": {"values": values}}}
                api(path, {"fields": fields}, token, "PATCH", 403)
    print("OK · owner-only reads, no listing, verified accounts only, strict schemas")


def login(page, password=PASSWORD):
    page.fill("#email", EMAIL)
    page.fill("#password", password)
    page.click("#emailForm .primary")
    page.wait_for_selector("#profileForm")


def visit(page, route):
    page.evaluate("(route) => location.hash = route", route)


def logout(page):
    page.click("#accountLink")
    page.click("#signOut")
    page.wait_for_function("document.querySelector('#accountName').textContent==='Tài khoản'")
    assert not page.locator("#miniAvatar img").count()


def no_leak(page):
    snapshot = page.evaluate("JSON.stringify([localStorage, sessionStorage, location.href])")
    for secret in [PASSWORD, EMAIL, "idToken", "refreshToken", "Thảo", "data:image/jpeg", "blood"]:
        assert secret not in snapshot
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")


def devices(desktop, mobile, base):
    desktop.goto(base)
    desktop.click('[data-save="gene"]')
    visit(desktop, "ho-so")
    desktop.click("#localMode")
    desktop.click("#toggleSignup")
    desktop.fill("#username", "local")
    desktop.fill("#password", "OnlyLocal-Pass123")
    desktop.fill("#repeat", "OnlyLocal-Pass123")
    desktop.click("#loginForm .primary")
    desktop.fill("#displayName", "Thảo")
    desktop.select_option("#blood", "B+")
    desktop.fill("#phone", "+1 202 555 0113")
    desktop.fill("#contactEmail", "reader@example.test")
    desktop.fill("#profileHeight", "163,5")
    desktop.set_input_files("#photo", str(ROOT.parent / "dist-emulator/icon-192.png"))
    desktop.wait_for_selector("#avatar img")
    desktop.click("#profileForm .primary")
    desktop.wait_for_selector('#profileForm :text("Đã lưu hồ sơ")')
    desktop.click("#logout")
    desktop.click('[data-mode="register"]')
    desktop.fill("#email", EMAIL)
    desktop.fill("#password", PASSWORD)
    desktop.fill("#repeat", PASSWORD)
    desktop.click("#emailForm .primary")
    desktop.wait_for_selector('#emailForm :text("Đã gửi thư xác minh")')
    desktop.fill("#password", PASSWORD)
    desktop.click("#emailForm .primary")
    desktop.wait_for_selector('#emailForm :text("Hãy xác minh email")')
    ticket = identity(EMAIL)
    path = STORE + "profiles/" + ticket["localId"]
    api(path, token=ticket["idToken"], expected=403)
    auth("update", {"oobCode": code(EMAIL, "VERIFY_EMAIL")})
    login(desktop)
    assert not desktop.input_value("#displayName")
    desktop.click("#profileForm ~ details:first-of-type summary")
    desktop.fill("#localUser", "local")
    desktop.fill("#localPassword", "OnlyLocal-Pass123")
    desktop.click("#importForm button")
    desktop.wait_for_selector("#avatar img")
    assert desktop.input_value("#displayName") == "Thảo"
    desktop.click("#profileForm .primary")
    desktop.wait_for_selector('#profileForm :text("Đã lưu hồ sơ")')
    no_leak(desktop)
    desktop.click(".journalLink")
    desktop.wait_for_selector("#copySaved")
    assert not desktop.locator(".savedRow").count()
    desktop.once("dialog", lambda d: d.accept())
    desktop.click("#copySaved")
    desktop.wait_for_selector(".savedRow [data-save=gene]:enabled")
    mobile.goto(base + "#ho-so")
    login(mobile)
    mobile.wait_for_selector("#avatar img")
    assert mobile.input_value("#displayName") == "Thảo"
    assert mobile.input_value("#blood") == "B+"
    assert mobile.input_value("#phone") == "+1 202 555 0113"
    assert mobile.input_value("#contactEmail") == "reader@example.test"
    assert mobile.input_value("#profileHeight") == "163.5"
    no_leak(mobile)
    mobile.click(".journalLink")
    mobile.wait_for_selector(".savedRow [data-save=gene]")
    print("OK · explicit local import, verification and cross-device sign-in")
    rules()
    for page in [desktop, mobile]:
        visit(page, "home")
    desktop.click("[data-save=tim]")
    desktop.wait_for_selector('[data-save=tim][aria-pressed=true]:enabled')
    mobile.click("[data-save=quang]")
    mobile.wait_for_selector('[data-save=quang][aria-pressed=true]:enabled')
    mobile.wait_for_selector('[data-save=tim][aria-pressed=true]')
    mobile.click("[data-save=gene]")
    mobile.wait_for_selector('[data-save=gene][aria-pressed=false]:enabled')
    visit(desktop, "da-luu")
    desktop.click("#syncSaved")
    desktop.wait_for_selector(".savedRow [data-save=quang]")
    assert desktop.locator(".savedRow").count() == 2
    assert desktop.evaluate("localStorage['bioroots.bookmarks.v1']") == '["gene"]'
    assert not mobile.evaluate("localStorage['bioroots.bookmarks.v1']")
    # A second reader on the same device must not inherit the first reader's shelf.
    logout(mobile)
    visit(mobile, "ho-so")
    mobile.fill("#email", "second-" + EMAIL)
    mobile.fill("#password", PASSWORD)
    mobile.click("#emailForm .primary")
    mobile.wait_for_selector("#displayName")
    assert not mobile.input_value("#displayName")
    mobile.click(".journalLink")
    mobile.wait_for_selector("#shelfInfo")
    assert not mobile.locator(".savedRow").count()
    logout(mobile)
    visit(mobile, "ho-so")
    login(mobile)
    for page in [desktop, mobile]:
        visit(page, "ho-so")
        page.wait_for_selector("#displayName")
    mobile.fill("#displayName", "Giữ bản đang sửa")
    desktop.fill("#displayName", "Bản đã lưu")
    desktop.click("#profileForm .primary")
    desktop.wait_for_selector('#profileForm :text("Đã lưu hồ sơ")')
    mobile.click("#profileForm .primary")
    mobile.wait_for_selector("#reloadProfile")
    assert mobile.input_value("#displayName") == "Giữ bản đang sửa"
    mobile.once("dialog", lambda d: d.accept())
    mobile.click("#reloadProfile")
    assert mobile.input_value("#displayName") == "Bản đã lưu"
    print("OK · concurrent changes merge per bookmark, stale profile rejected")
    visit(mobile, "home")
    mobile.context.set_offline(True)
    mobile.click("[data-save=tim]")
    mobile.wait_for_selector('#saveNotice:text("Kiểm tra mạng")')
    assert mobile.get_attribute("[data-save=tim]", "aria-pressed") == "true"
    mobile.context.set_offline(False)
    logout(mobile)
    visit(mobile, "da-luu")
    mobile.wait_for_selector("#shelfInfo")
    assert not mobile.locator(".savedRow").count()
    no_leak(mobile)
    visit(mobile, "ho-so")
    mobile.click("[data-mode=reset]")
    for email in ["unknown-" + EMAIL, EMAIL]:
        mobile.fill("#email", email)
        mobile.click("#emailForm .primary")
        mobile.wait_for_selector('#emailForm :text("Nếu email đã đăng ký")')
    change = {"oobCode": code(EMAIL, "PASSWORD_RESET"), "newPassword": NEW}
    auth("resetPassword", change)
    auth("resetPassword", change, 400)
    mobile.click("[data-mode=login]")
    mobile.fill("#password", PASSWORD)
    mobile.click("#emailForm .primary")
    mobile.wait_for_selector('#emailForm :text("Không đăng nhập được")')
    login(mobile, NEW)
    assert mobile.input_value("#displayName") == "Bản đã lưu"
    mobile.click(".journalLink")
    mobile.wait_for_selector(".savedRow [data-save=tim]")
    assert mobile.locator(".savedRow").count() == 2
    print("OK · offline failure, isolation, one-time reset and restored data")
    desktop.evaluate("window.dispatchEvent(new Event('focus'))")
    desktop.wait_for_selector("#emailForm")
    visit(desktop, "da-luu")
    desktop.wait_for_selector(".savedRow [data-save=gene]")
    assert desktop.locator(".savedRow").count() == 1
    mobile.clock.install()
    mobile.click("#accountLink")
    mobile.click("[data-settings]")
    mobile.click('[data-panel="account"]')
    mobile.select_option('[name="lock"]', "1")
    mobile.keyboard.press("Escape")
    mobile.clock.fast_forward(61000)
    mobile.wait_for_function("document.querySelector('#accountName').textContent==='Tài khoản'")
    assert not mobile.locator(".savedRow").count()
    visit(mobile, "ho-so")
    login(mobile, NEW)
    mobile.click("details:last-of-type summary")
    mobile.fill("#erasePassword", PASSWORD)
    mobile.once("dialog", lambda d: d.accept())
    mobile.click("#eraseForm button")
    mobile.wait_for_selector('#eraseForm :text("Chưa xác nhận")')
    assert mobile.input_value("#displayName") == "Bản đã lưu"
    mobile.fill("#erasePassword", NEW)
    mobile.once("dialog", lambda d: d.accept())
    mobile.click("#eraseForm button")
    mobile.wait_for_selector("#emailForm")
    auth("signInWithPassword", {"email": EMAIL, "password": NEW, "returnSecureToken": True}, 400)
    print("OK · password reset locks previous device, idle lock and deletion")


def run():
    handler = partial(Handler, directory=str(ROOT.parent / "dist-emulator"))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        base = f"http://127.0.0.1:{server.server_port}/Biology/"
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        desktop = browser.new_page(viewport={"width": 1440, "height": 960})
        phone = browser
        if os.environ.get("WEBKIT_PATH"):
            phone = pw.webkit.launch(executable_path=os.environ["WEBKIT_PATH"])
        mobile = phone.new_page(viewport={"width": 375, "height": 812},
                                has_touch=True, is_mobile=True, color_scheme="dark")
        errors = []

        def inspect(req):
            if req.url.startswith("blob:" + base.removesuffix("Biology/")):
                return  # In-memory image used by the avatar cropper.
            if not req.url.startswith((base, AUTH, "http://127.0.0.1:8180/")):
                errors.append("Unexpected destination")
            if any(item in req.url for item in [EMAIL, PASSWORD, "idToken", "oobCode"]):
                errors.append("Sensitive URL")
            if "OnlyLocal-Pass123" in (req.post_data or ""):
                errors.append("Local password")
            if not req.url.startswith(base) and req.headers.get("referer"):
                errors.append("Referrer")

        for page in [desktop, mobile]:
            page.set_default_timeout(13000)
            page.on("request", inspect)
            page.on("pageerror", lambda err: errors.append(str(err)))
        try:
            devices(desktop, mobile, base)
            assert not errors, set(errors)
        finally:
            if phone != browser:
                phone.close()
            browser.close()
            server.shutdown()


if __name__ == "__main__":
    run()
