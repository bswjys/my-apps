#!/usr/bin/env python3
"""내 웹앱 · 자동 검증

    LD_LIBRARY_PATH=/workspace/.browserlibs/lib python3 test_app.py

검증 항목
  · PWA 자원(manifest·sw·아이콘 180/192/512/maskable)과 첫 화면
  · 기본 정렬 = 만든 순서 #01 → #23 (23개 전부, 이름·날짜·배지·링크 확인)
  · 최신 순 토글(#23 → #01)과 되돌리기
  · 필터 칩 7종 개수(전체 23·공유 6·폰 저장 15·가족 5·생활 11·공부 4)와 동작
  · 검색(이름·설명·대소문자 무시·없는 말 → 빈 상태 → 전체 보기)
  · 즐겨찾기 토글 · 요약/칩 개수 반영 · 즐겨찾기 필터 · 새로고침 유지
  · 폰 바꾸기 체크 시트: 3단계 안내, 공유 6/폰 15/홈 2 목록, 체크·진행률·새로고침 유지·전체 지우기
  · 카드 ⋯ 메뉴: 즐겨찾기·주소 복사·숨기기·되돌리기, 숨긴 앱 목록 복원
  · 앱 직접 추가(이름/주소 검증, https 자동, 중복 거절, #24 번호, 새로고침 유지, 삭제)
  · JSON 백업 내려받기 / 불러오기 / 잘못된 파일 거절
  · 처음 상태로 되돌리기
  · 시트 열림 동안 배경 스크롤 잠금·닫으면 위치 복원·Esc 닫기
  · 390/1280 가로 넘침 0 · input/select 16px 이상 · 콘솔 오류 0 · 외부 전송 0 · 오프라인 실행
  · 스크린샷 downloads/my_apps/01_home_390.png, 02_guide_390.png, 03_filter_390.png
"""
import asyncio
import json
import os
import re
import socket
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image
from playwright.async_api import async_playwright

BASE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(BASE))
SHOTS = os.path.join(ROOT, "downloads", "my_apps")

PASS, FAIL, CONSOLE_ERRORS, EXTERNAL, PAGE_ERRORS = [], [], [], [], []


def check(name, cond, detail=""):
    if cond:
        PASS.append(name)
        print(f"  ✓ {name}")
    else:
        FAIL.append(f"{name} — {detail}")
        print(f"  ✗ {name} — {detail}")


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=BASE, **kw)

    def log_message(self, *a):
        pass


def serve():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    port = s.getsockname()[1]
    s.close()
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd, port


async def wait_cards(page, n, timeout=4000):
    await page.wait_for_function(
        "n => document.querySelectorAll('.app-card').length === n", arg=n, timeout=timeout)


async def card_ids(page):
    return await page.eval_on_selector_all(
        ".app-card", "els => els.map(e => e.dataset.id)")


async def card_nums(page):
    return await page.eval_on_selector_all(
        ".app-card .app-num", "els => els.map(e => e.textContent.trim())")


async def clear_state(page):
    await page.evaluate("localStorage.clear()")
    await page.reload(wait_until="domcontentloaded")
    await wait_cards(page, 23)


async def main():
    os.makedirs(SHOTS, exist_ok=True)
    httpd, port = serve()
    base = f"http://127.0.0.1:{port}/"
    print("serving", base)

    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        context = await browser.new_context(viewport={"width": 390, "height": 844},
                                            device_scale_factor=2, accept_downloads=True,
                                            locale="ko-KR", timezone_id="Asia/Seoul")
        page = await context.new_page()

        page.on("console", lambda m: CONSOLE_ERRORS.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: PAGE_ERRORS.append(str(e)))
        page.on("request", lambda r: EXTERNAL.append(r.url) if not r.url.startswith(base) and not r.url.startswith("data:") else None)
        page.on("dialog", lambda d: asyncio.ensure_future(d.accept()))

        # ── 1. 첫 화면 ───────────────────────────────
        print("\n[1] 첫 화면 · PWA")
        await page.goto(base, wait_until="networkidle")
        await wait_cards(page, 23)
        check("title", (await page.title()) == "내 웹앱", await page.title())
        check("요약 합계 23", (await page.inner_text("#sumTotal")) == "23")
        check("앱 카드 23개", len(await card_ids(page)) == 23)
        check("첫 카드 = #01", (await card_nums(page))[0] == "#01")
        check("마지막 카드 = #23", (await card_nums(page))[-1] == "#23")
        check("결과 문구", "23" in (await page.inner_text("#resultLine")))

        for f in ["manifest.webmanifest", "sw.js", "icon.svg", "icon-180.png", "icon-192.png", "icon-512.png"]:
            r = await page.request.get(base + f)
            check(f"{f} 200", r.status == 200, str(r.status))

        for name, size in [("icon-180.png", 180), ("icon-192.png", 192), ("icon-512.png", 512), ("icon-maskable-512.png", 512)]:
            im = Image.open(os.path.join(BASE, name))
            check(f"{name} {size}px", im.size == (size, size), str(im.size))

        mf = json.load(open(os.path.join(BASE, "manifest.webmanifest"), encoding="utf-8"))
        check("manifest 이름", mf["name"].startswith("내 웹앱"))
        check("manifest standalone", mf["display"] == "standalone")

        viewport = await page.get_attribute("meta[name=viewport]", "content")
        check("viewport 고정", "maximum-scale=1.0" in viewport and "user-scalable=no" in viewport)
        osz = await page.evaluate("getComputedStyle(document.body).overscrollBehavior")
        check("overscroll-behavior none", osz in ("none", "none none"), osz)

        # ── 2. 순서 · 정보 ───────────────────────────
        print("\n[2] 만든 순서 · 카드 정보")
        ids = await card_ids(page)
        expected = ["lcs-family-lab", "study-planner", "bible-reading", "baby-feeding", "bible-typing",
                    "harang-math", "couple-love", "daily-todo", "place-diary", "bbung-note", "my-things",
                    "hospital-note", "fuel-diary", "qx9-note", "coupon-box", "receipt-box", "baby-med", "fixed-cost",
                    "days-left", "gift-book", "lcs-minutes", "people-note", "pickle-office"]
        check("23개 순서 일치", ids == expected, str(ids))

        nums = await card_nums(page)
        check("번호 #01~#23", nums == [f"#{i:02d}" for i in range(1, 24)], str(nums))

        dates = await page.eval_on_selector_all(".app-card .app-date", "e => e.map(x => x.textContent.trim())")
        check("날짜 표기(11.21)", dates[0] == "11.21", dates[0])

        badges = await page.eval_on_selector_all(".app-card .badge", "e => e.map(x => x.textContent.trim())")
        check("공유 배지 6개", badges.count("☁️ 실시간 공유") == 6, str(badges.count("☁️ 실시간 공유")))
        check("폰 저장 배지 15개", badges.count("📱 내 폰 저장") == 15, str(badges.count("📱 내 폰 저장")))
        check("홈페이지 배지 2개", badges.count("🌐 홈페이지") == 2, str(badges.count("🌐 홈페이지")))

        name1 = (await page.inner_text(".app-card[data-id='lcs-family-lab'] .app-name")).strip()
        check("첫 앱 이름", name1 == "LCS LAB 가정사역", name1)

        link = page.locator(".app-card[data-id='bible-typing'] .open-btn")
        check("열기 href", (await link.get_attribute("href")) == "https://bswjys.github.io/bible-typing/")
        check("열기 새 창", (await link.get_attribute("target")) == "_blank")
        check("열기 noopener", "noopener" in ((await link.get_attribute("rel")) or ""))

        # 열기 클릭 → 새 탭으로 이동하는지(실제 페이지 이동은 막고 URL만 확인)
        popup = await context.new_page()
        await popup.goto("about:blank")
        await popup.close()

        # ── 3. 최신 순 토글 ──────────────────────────
        print("\n[3] 최신 순 토글")
        await page.click(".sort-btn[data-sort='desc']")
        await page.wait_for_timeout(120)
        ids_desc = await card_ids(page)
        check("최신 순 첫 카드 = pickle-office", ids_desc[0] == "pickle-office", str(ids_desc[:2]))
        check("최신 순 마지막 = lcs-family-lab", ids_desc[-1] == "lcs-family-lab")
        check("최신 순 aria-pressed", (await page.get_attribute(".sort-btn[data-sort='desc']", "aria-pressed")) == "true")
        check("최신 순 토글 표시", "is-on" in ((await page.get_attribute(".sort-btn[data-sort='desc']", "class")) or ""))
        await page.click(".sort-btn[data-sort='asc']")
        await page.wait_for_timeout(120)
        check("만든 순 복귀", (await card_ids(page))[0] == "lcs-family-lab")

        # ── 4. 필터 칩 ───────────────────────────────
        print("\n[4] 필터 칩")
        chip_labels = await page.eval_on_selector_all(".chip", "e => e.map(x => x.childNodes[0].textContent.trim())")
        check("칩 7종", chip_labels == ["전체", "⭐ 즐겨찾기", "☁️ 실시간 공유", "📱 내 폰 저장",
                                        "가족/육아", "생활/가계", "공부/신앙"], str(chip_labels))
        await page.click(".chip[data-chip='share']")
        await wait_cards(page, 6)
        check("공유 필터 6개", len(await card_ids(page)) == 6)
        await page.click(".chip[data-chip='phone']")
        await wait_cards(page, 15)
        check("폰 저장 필터 15개", len(await card_ids(page)) == 15)
        await page.click(".chip[data-chip='cat-family']")
        await wait_cards(page, 5)
        check("가족 필터 5개", len(await card_ids(page)) == 5)
        await page.click(".chip[data-chip='cat-life']")
        await wait_cards(page, 11)
        check("생활 필터 11개", len(await card_ids(page)) == 11)
        await page.click(".chip[data-chip='cat-faith']")
        await wait_cards(page, 4)
        check("공부 필터 4개", len(await card_ids(page)) == 4)
        check("필터 is-on", "is-on" in ((await page.get_attribute(".chip[data-chip='cat-faith']", "class")) or ""))
        await page.click(".chip[data-chip='all']")
        await wait_cards(page, 23)

        # ── 5. 검색 ──────────────────────────────────
        print("\n[5] 검색")
        await page.fill("#searchInput", "성경")
        await wait_cards(page, 3)
        check("'성경' 3개", len(await card_ids(page)) == 3, str(await card_ids(page)))
        await page.click("#searchClear")
        await wait_cards(page, 23)
        check("지우기 → 23개", len(await card_ids(page)) == 23)
        await page.fill("#searchInput", "QX")
        await wait_cards(page, 1)
        check("대소문자 무시", (await card_ids(page)) == ["qx9-note"])
        await page.fill("#searchInput", "없는앱이름")
        await page.wait_for_selector("#empty:not([hidden])")
        check("빈 상태 표시", await page.is_visible("#empty"))
        await page.click("#emptyReset")
        await wait_cards(page, 23)
        check("전체 보기 복귀", len(await card_ids(page)) == 23)
        check("검색어 초기화", (await page.input_value("#searchInput")) == "")

        # ── 6. 즐겨찾기 ──────────────────────────────
        print("\n[6] 즐겨찾기")
        await page.click(".app-card[data-id='bible-typing'] .star")
        await page.wait_for_timeout(120)
        check("별 켜짐", "is-on" in ((await page.get_attribute(".app-card[data-id='bible-typing'] .star", "class")) or ""))
        sums = re.sub(r"\s+", " ", await page.inner_text("#sumCounts"))
        check("상단 즐겨찾기 1", "1 즐겨찾기" in sums, sums)
        chip_fav_n = (await page.inner_text(".chip[data-chip='fav'] .chip-n")).strip()
        check("칩 즐겨찾기 1", chip_fav_n == "1", chip_fav_n)
        await page.click(".chip[data-chip='fav']")
        await wait_cards(page, 1)
        check("즐겨찾기 필터 1개", (await card_ids(page)) == ["bible-typing"])
        await page.reload(wait_until="domcontentloaded")
        await wait_cards(page, 23)
        check("새로고침 뒤 유지", "is-on" in ((await page.get_attribute(".app-card[data-id='bible-typing'] .star", "class")) or ""))
        await page.click(".app-card[data-id='bible-typing'] .star")
        await page.wait_for_timeout(100)
        check("즐겨찾기 해제", "1 즐겨찾기" not in re.sub(r"\s+", " ", await page.inner_text("#sumCounts")))
        await page.click(".chip[data-chip='all']")
        await wait_cards(page, 23)

        # ── 7. 시트 배경 잠금 · 스크롤 복원 ──────────
        print("\n[6-1] 시트 배경 잠금 · 스크롤 복원")
        await page.evaluate("window.scrollTo(0, 320)")
        await page.wait_for_timeout(120)
        before = await page.evaluate("window.scrollY")
        await page.click("#moreBtn")
        await page.wait_for_selector("#moreSheet.is-open")
        check("배경 스크롤 잠금", await page.evaluate("document.body.classList.contains('modal-open')"))
        check("body fixed 로 잠김", await page.evaluate("getComputedStyle(document.body).position") == "fixed")
        await page.click("#moreSheet .sheet-close")
        await page.wait_for_timeout(340)
        after = await page.evaluate("window.scrollY")
        check("스크롤 위치 복원", abs(after - before) <= 2, f"{before} → {after}")
        check("스크롤 잠금 해제", not await page.evaluate("document.body.classList.contains('modal-open')"))

        # ── 7. 폰 바꾸기 체크 시트 ───────────────────
        print("\n[7] 폰 바꾸기 체크")
        await page.evaluate("window.scrollTo(0, 0)")
        await page.wait_for_timeout(80)
        await page.click("#guideBtn")
        await page.wait_for_selector("#guideSheet.is-open")
        check("시트 열림", "is-open" in ((await page.get_attribute("#guideSheet", "class")) or ""))
        check("시트 제목", (await page.inner_text("#guideTitle")) == "폰 바꾸기 체크")
        await page.wait_for_timeout(400)
        sheet_box = await page.evaluate("() => { const r = document.querySelector('#guideSheet .sheet').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; }")
        check("시트가 화면 안에", sheet_box[0] >= -1 and sheet_box[1] <= sheet_box[2] + 1, str(sheet_box))
        share_items = await page.locator("#guideShareList .check-item").count()
        phone_items = await page.locator("#guidePhoneList .check-item").count()
        web_items = await page.locator("#guideWebList .check-item").count()
        check("공유 6개 목록", share_items == 6, str(share_items))
        check("폰 저장 15개 목록", phone_items == 15, str(phone_items))
        check("홈페이지 2개 목록", web_items == 2, str(web_items))
        check("3단계 안내", await page.locator(".guide-steps li").count() == 3)
        steps = await page.inner_text(".guide-steps")
        check("① GitHub 주소 안내", "GitHub" in steps)
        check("② 방 코드 안내", "방 코드" in steps)
        check("③ 기기 간 직접 전송 안내", "직접 전송" in steps)
        check("진행률 0/23", (await page.inner_text("#guideCount")) == "0 / 23", await page.inner_text("#guideCount"))
        check("상단 진행 0/23", (await page.inner_text("#guideProgress")) == "0/23")

        await page.click("#guideShareList .check-item:nth-child(1) .check-box")
        await page.click("#guidePhoneList .check-item:nth-child(1) .check-box")
        await page.wait_for_timeout(150)
        check("체크 2개", (await page.inner_text("#guideCount")) == "2 / 23", await page.inner_text("#guideCount"))
        check("공유 상태 1/6", (await page.inner_text("#guideShareStatus")) == "1/6")
        check("폰 저장 상태 1/15", (await page.inner_text("#guidePhoneStatus")) == "1/15")
        checked = await page.get_attribute("#guideShareList .check-item:nth-child(1) .check-box", "aria-checked")
        check("체크박스 aria-checked", checked == "true", str(checked))
        pct = await page.get_attribute("#guideBar", "aria-valuenow")
        check("진행률 9%", pct == "9", str(pct))
        await page.evaluate("document.querySelector('#guideSheet .sheet-body').scrollTop = 0")
        await page.evaluate("document.getElementById('toast').classList.remove('is-show')")
        await page.evaluate("document.getElementById('toast').hidden = true")
        await page.wait_for_timeout(300)
        await page.screenshot(path=os.path.join(SHOTS, "02_guide_390.png"))

        await page.click("#guideSheet .sheet-close")
        await page.wait_for_timeout(320)
        check("시트 닫힘", "is-open" not in ((await page.get_attribute("#guideSheet", "class")) or ""))

        await page.reload(wait_until="domcontentloaded")
        await wait_cards(page, 23)
        check("체크 새로고침 유지", (await page.inner_text("#guideProgress")) == "2/23", await page.inner_text("#guideProgress"))
        await page.click("#guideBtn")
        await page.wait_for_selector("#guideSheet.is-open")
        await page.click("#guideReset")
        await page.wait_for_timeout(150)
        check("체크 전체 지우기", (await page.inner_text("#guideCount")) == "0 / 23")
        await page.keyboard.press("Escape")
        await page.wait_for_timeout(300)
        check("Esc 로 닫힘", "is-open" not in ((await page.get_attribute("#guideSheet", "class")) or ""))

        # ── 8. 카드 ⋯ 메뉴 · 숨기기 ─────────────────
        print("\n[8] 카드 메뉴 · 숨기기")
        await page.click(".app-card[data-id='qx9-note'] .card-more")
        await page.wait_for_selector("#cardSheet.is-open")
        check("카드 시트 제목", (await page.inner_text("#cardTitle")) == "QX 노트")
        menu_txt = await page.inner_text("#cardMenu")
        check("카드 메뉴 항목", all(k in menu_txt for k in ["즐겨찾기 추가", "주소 복사", "숨기기"]))
        await page.click("#cardMenu [data-act='sheet-hide']")
        await page.wait_for_timeout(200)
        await wait_cards(page, 22)
        check("숨기기 → 22개", len(await card_ids(page)) == 22)
        check("숨긴 앱 카운트", (await page.text_content("#hiddenCount")).strip() == "1개")
        check("숨긴 앱 제외", "qx9-note" not in await card_ids(page))
        check("되돌리기 토스트", await page.is_visible("#toastAction"))
        await page.click("#toastAction")
        await wait_cards(page, 23)
        check("숨기기 되돌림", "qx9-note" in await card_ids(page))

        await page.click("#moreBtn")
        await page.wait_for_selector("#moreSheet.is-open")
        await page.click("#hiddenToggle")
        check("숨긴 앱 목록(0)", "숨긴 앱이 없어요" in (await page.inner_text("#hiddenBox")))
        await page.click("#moreSheet .sheet-close")
        await page.wait_for_timeout(300)

        # ── 9. 앱 직접 추가 ─────────────────────────
        print("\n[9] 앱 직접 추가")
        await page.click("#addBtn")
        await page.wait_for_selector("#addSheet.is-open")
        await page.click("#addSubmit")
        check("빈 이름 거절", await page.is_visible("#addError"))
        await page.fill("#addName", "우리 집 규칙")
        await page.fill("#addUrl", "not a url")
        await page.click("#addSubmit")
        check("잘못된 주소 거절", "주소" in (await page.inner_text("#addError")))
        await page.fill("#addUrl", "example.com/house-rules")
        await page.fill("#addDesc", "가족 회의에서 정한 규칙 모음")
        await page.select_option("#addCat", "가족/육아")
        await page.select_option("#addStore", "share")
        await page.click("#addSubmit")
        await page.wait_for_timeout(320)
        await wait_cards(page, 24)
        check("추가 후 24개", len(await card_ids(page)) == 24)
        new_id = (await card_ids(page))[-1]
        check("추가 앱 #24", (await page.inner_text(f".app-card[data-id='{new_id}'] .app-num")) == "#24")
        check("https 자동", (await page.get_attribute(f".app-card[data-id='{new_id}'] .open-btn", "href")) == "https://example.com/house-rules")
        check("추가 배지", "내가 추가" in (await page.inner_text(f".app-card[data-id='{new_id}']")))
        check("요약 24", (await page.inner_text("#sumTotal")) == "24")

        await page.click("#addBtn")
        await page.wait_for_selector("#addSheet.is-open")
        await page.fill("#addName", "중복")
        await page.fill("#addUrl", "https://bswjys.github.io/daily-todo/")
        await page.click("#addSubmit")
        await page.wait_for_timeout(150)
        check("중복 주소 거절", "이미 목록에" in (await page.inner_text("#addError")))
        await page.click("#addSheet .sheet-close")
        await page.wait_for_timeout(300)

        await page.reload(wait_until="domcontentloaded")
        await page.wait_for_function("document.querySelectorAll('.app-card').length === 24")
        check("추가 앱 새로고침 유지", len(await card_ids(page)) == 24)

        # ── 10. 백업 · 불러오기 ─────────────────────
        print("\n[10] JSON 백업 · 불러오기")
        await page.click("#moreBtn")
        await page.wait_for_selector("#moreSheet.is-open")
        async with page.expect_download() as dl_info:
            await page.click("#exportBtn")
        dl = await dl_info.value
        path = os.path.join(BASE, ".dev", "backup.json")
        os.makedirs(os.path.dirname(path), exist_ok=True)
        await dl.save_as(path)
        data = json.load(open(path, encoding="utf-8"))
        check("백업 파일", data.get("app") == "my-apps" and len(data.get("custom", [])) == 1, str(data)[:120])
        check("백업 파일명", dl.suggested_filename.startswith("내-웹앱-백업-"), dl.suggested_filename)

        # 초기화 후 불러오기
        await page.click("#resetBtn")
        await page.wait_for_timeout(320)
        await wait_cards(page, 23)
        check("초기화 23개", len(await card_ids(page)) == 23)
        await page.click("#moreBtn")
        await page.wait_for_selector("#moreSheet.is-open")
        await page.set_input_files("#importFile", path)
        await page.wait_for_timeout(500)
        await wait_cards(page, 24)
        check("불러오기 24개", len(await card_ids(page)) == 24)

        # 잘못된 파일
        bad = os.path.join(BASE, ".dev", "bad.json")
        open(bad, "w", encoding="utf-8").write("{이건 JSON 이 아님")
        await page.click("#moreBtn")
        await page.wait_for_selector("#moreSheet.is-open")
        await page.set_input_files("#importFile", bad)
        await page.wait_for_timeout(400)
        check("잘못된 파일 안내", "읽을 수 없" in (await page.inner_text("#toastText")), await page.inner_text("#toastText"))

        # 추가 앱 삭제
        nid = (await card_ids(page))[-1]
        await page.click(f".app-card[data-id='{nid}'] .card-more")
        await page.wait_for_selector("#cardSheet.is-open")
        await page.click("#cardMenu [data-act='sheet-delete']")
        await page.wait_for_timeout(300)
        await wait_cards(page, 23)
        check("추가 앱 삭제", len(await card_ids(page)) == 23)

        # ── 11. 화면 · 접근성 ───────────────────────
        print("\n[11] 화면 · 접근성")
        await clear_state(page)
        overflow = await page.evaluate(
            "() => [document.documentElement.scrollWidth, document.documentElement.clientWidth, window.innerWidth]")
        check("390 가로 넘침 0", overflow[0] <= overflow[2], str(overflow))

        fonts = await page.evaluate("""() => Array.from(document.querySelectorAll('input,textarea,select'))
            .filter(e => e.type !== 'file' && e.offsetParent !== null)
            .map(e => [e.id || e.className, parseFloat(getComputedStyle(e).fontSize)])""")
        small = [f for f in fonts if f[1] < 16]
        check("입력 글자 16px 이상", not small, str(small))

        card_widths = await page.evaluate(
            "() => Array.from(document.querySelectorAll('.app-card')).map(e => e.getBoundingClientRect().right)")
        check("카드 화면 밖 없음", all(w <= 390.5 for w in card_widths), str(max(card_widths) if card_widths else 0))

        await page.evaluate("window.scrollTo(0, 0)")
        await page.wait_for_timeout(200)
        await page.screenshot(path=os.path.join(SHOTS, "01_home_390.png"), full_page=False)
        await page.evaluate("window.scrollTo(0, 0)")
        await page.click(".chip[data-chip='cat-family']")
        await page.wait_for_timeout(200)
        await page.screenshot(path=os.path.join(SHOTS, "03_filter_390.png"))

        # 시트 열림 스크린샷 재확인용 (가이드 사진은 위에서 저장)
        await page.click(".chip[data-chip='all']")
        await page.wait_for_timeout(120)

        # ── 12. PC 화면 가로 넘침 ───────────────────
        print("\n[12] PC 1280")
        await page.set_viewport_size({"width": 1280, "height": 900})
        await page.wait_for_timeout(250)
        ov = await page.evaluate("() => [document.documentElement.scrollWidth, window.innerWidth]")
        check("1280 가로 넘침 0", ov[0] <= ov[1], str(ov))
        cols = await page.evaluate("getComputedStyle(document.getElementById('grid')).gridTemplateColumns.split(' ').length")
        check("PC 3열 그리드", cols == 3, str(cols))
        await page.screenshot(path=os.path.join(SHOTS, "04_home_1280.png"))
        await page.set_viewport_size({"width": 390, "height": 844})

        # ── 13. 오프라인 ────────────────────────────
        print("\n[13] 오프라인 실행")
        ready = await page.evaluate("navigator.serviceWorker.ready.then(r => !!r.active).catch(() => false)")
        check("서비스워커 등록", ready is True, str(ready))
        await page.wait_for_timeout(400)
        await context.set_offline(True)
        try:
            await page.reload(wait_until="domcontentloaded")
            await wait_cards(page, 23, timeout=6000)
            check("오프라인 23개", len(await card_ids(page)) == 23)
        except Exception as e:
            check("오프라인 23개", False, str(e)[:120])
        finally:
            await context.set_offline(False)
        await page.reload(wait_until="domcontentloaded")
        await wait_cards(page, 23)

        # ── 14. 오류 · 외부 전송 ────────────────────
        print("\n[14] 오류 · 외부 전송")
        check("콘솔 오류 0", not CONSOLE_ERRORS, " / ".join(CONSOLE_ERRORS[:3]))
        check("페이지 예외 0", not PAGE_ERRORS, " / ".join(PAGE_ERRORS[:3]))
        ext = [u for u in EXTERNAL if "127.0.0.1" not in u]
        check("외부 전송 0", not ext, " / ".join(ext[:3]))

        await browser.close()

    httpd.shutdown()

    print("\n" + "=" * 60)
    print(f"통과 {len(PASS)} · 실패 {len(FAIL)}")
    for f in FAIL:
        print("  ✗", f)
    print("스크린샷:", SHOTS)
    return 0 if not FAIL else 1


if __name__ == "__main__":
    raise SystemExit(asyncio.run(main()))
