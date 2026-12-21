"""Tests de bout en bout de Folio (Playwright, Chromium).

Lancement :  python tests/test_e2e.py
Chaque scénario est joué en desktop (1440x900) et en mobile (390x844, tactile).
À la fin de chaque scénario : aucune erreur console et aucun débordement horizontal.
"""
import re
import sys
import time
from datetime import datetime
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
FORMATS = {
    "desktop": dict(viewport={"width": 1440, "height": 900}),
    "mobile": dict(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, device_scale_factor=2),
}
SCENARIOS = []


def scenario(title):
    def deco(fn):
        SCENARIOS.append((title, fn))
        return fn
    return deco


def is_mobile(page):
    return page.viewport_size["width"] < 800


def tap(page, locator):
    locator.scroll_into_view_if_needed()
    if is_mobile(page):
        locator.tap()
    else:
        locator.click()


def num(text):
    return float(re.sub(r"[^\d,\-]", "", text).replace(",", "."))


def val(page, sel):
    return num(page.locator(sel).inner_text())


def goto_section(page, sel, offset=80):
    page.evaluate(f"""() => {{ const el = document.querySelector('{sel}');
        window.scrollTo({{ top: el.getBoundingClientRect().top + window.scrollY - {offset}, behavior: 'instant' }}); }}""")
    page.wait_for_timeout(250)


def set_range(page, sel, value):
    page.evaluate(f"""() => {{ const r = document.querySelector('{sel}'); r.value = {value};
        r.dispatchEvent(new Event('input', {{ bubbles: true }})); }}""")
    page.wait_for_timeout(80)


def state(page, expr):
    return page.evaluate(f"() => {{ const s = JSON.parse(localStorage.getItem('folio-state')); return {expr}; }}")


def spine(page, bid):
    return page.locator(f'#shelf .bk[data-id="{bid}"]')


def pull(page, bid):
    """Tire un livre de l'étagère en touchant / cliquant sur sa tranche."""
    goto_section(page, "#shelf", 140)
    el = spine(page, bid)
    b = el.bounding_box()
    x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] * .3
    if is_mobile(page):
        page.touchscreen.tap(x, y)
    else:
        page.mouse.click(x, y)
    page.wait_for_timeout(950)


def stand(page, sid):
    return page.locator(f'#stands .stand[data-id="{sid}"]')


def drag_book(page, bid, sid):
    """Glisse une couverture du stock vers un présentoir de la vitrine.
    Si le présentoir est hors écran, le livre est amené près du bord haut :
    la page défile toute seule pendant le glisser."""
    card = page.locator(f'#tray .tcard[data-id="{bid}"]')
    page.evaluate(f"""() => {{ const c = document.querySelector('#tray .tcard[data-id="{bid}"]');
        window.scrollTo({{ top: c.getBoundingClientRect().top + window.scrollY - window.innerHeight + 160, behavior: 'instant' }}); }}""")
    page.wait_for_timeout(150)
    b = card.bounding_box()
    page.mouse.move(b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)
    page.mouse.down()
    page.mouse.move(b["x"] + b["width"] / 2 + 10, b["y"] + b["height"] / 2 - 15, steps=4)
    podium = stand(page, sid).locator(".podium")
    for _ in range(80):
        t = podium.bounding_box()
        if t["y"] > 90 and t["y"] + t["height"] < page.viewport_size["height"] - 90:
            break
        page.mouse.move(b["x"] + b["width"] / 2, 40, steps=2)
        page.wait_for_timeout(60)
    t = podium.bounding_box()
    page.mouse.move(t["x"] + t["width"] / 2, t["y"] + t["height"] / 2, steps=8)
    page.wait_for_timeout(60)
    page.mouse.up()
    page.wait_for_timeout(250)


# ---------------------------------------------------------------- Scénarios
@scenario("Chargement : titre, indicateurs, étagère, liseuse, conseiller, vitrine, graphiques")
def t_load(page):
    expect(page).to_have_title(re.compile("Folio"))
    expect(page.locator("h1")).to_contain_text("a sa place")
    expect(page.locator("#kpiTitles")).to_have_text("12")
    expect(page.locator("#kpiStock")).to_have_text("67")
    expect(page.locator("#kpiResa")).to_have_text("3")
    expect(page.locator("#kpiOrders")).to_have_text("14")
    expect(page.locator("#heroCover svg")).to_have_count(1)
    expect(page.locator("#shelf .bk")).to_have_count(12)
    expect(page.locator("#shelf .bk.out")).to_have_count(1)
    expect(page.locator("#rTitle")).to_have_text("La Cartographe")
    expect(page.locator("#rStock")).to_have_text("3 ex.")
    expect(page.locator("#skyStars .star")).to_have_count(12)
    expect(page.locator("#skyLinks .link")).to_have_count(3)
    expect(page.locator("#bestMatch")).to_contain_text("Le Sel des jours")
    expect(page.locator("#ranks li:visible")).to_have_count(6)
    expect(page.locator("#stands .stand")).to_have_count(3)
    expect(page.locator("#tray .tcard")).to_have_count(12)
    expect(page.locator("#windowScore")).to_have_text("37")
    expect(page.locator("#bars .bar")).to_have_count(7)
    expect(page.locator("#donutLegend li")).to_have_count(6)
    expect(page.locator("#topList li")).to_have_count(5)
    expect(page.locator("#sCa")).to_have_text(re.compile(r"4\s?612"))


@scenario("Aucun débordement horizontal sur toute la page")
def t_overflow(page):
    for sel in ["#etagere", "#reader", "#conseiller", "#vitrine", "#panier", "#chiffres"]:
        goto_section(page, sel)
        assert page.evaluate("document.documentElement.scrollWidth") <= page.viewport_size["width"], sel


@scenario("Thème clair / sombre mémorisé après rechargement")
def t_theme(page):
    btn = page.locator("#themeBtn")
    expect(btn).to_have_attribute("aria-label", "Passer au thème clair")
    tap(page, btn)
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    page.wait_for_timeout(600)
    page.reload()
    expect(page.locator("html")).to_have_attribute("data-theme", "light")
    expect(btn).to_have_attribute("aria-label", "Passer au thème sombre")
    page.wait_for_timeout(700)
    assert page.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(246, 240, 228)"
    tap(page, btn)
    expect(page.locator("html")).to_have_attribute("data-theme", "dark")


@scenario("Navigation : liens d'ancre et menu mobile")
def t_nav(page):
    if is_mobile(page):
        burger = page.locator("#burger")
        assert page.evaluate("getComputedStyle(document.querySelector('#nav')).opacity") == "0"
        tap(page, burger)
        expect(burger).to_have_attribute("aria-expanded", "true")
        expect(page.locator("#nav")).to_have_class(re.compile("open"))
        page.wait_for_timeout(300)
        page.locator("#nav a[href='#vitrine']").tap()
        expect(burger).to_have_attribute("aria-expanded", "false")
    else:
        page.locator("#nav a[href='#vitrine']").click()
    page.wait_for_timeout(1100)
    top = page.evaluate("document.querySelector('#vitrine').getBoundingClientRect().top")
    assert abs(top) < 120, top


@scenario("Étagère : tirer un livre le pose dans la liseuse, filtres par genre")
def t_shelf(page):
    pull(page, "nuit")
    expect(spine(page, "nuit")).to_have_class(re.compile("out"))
    expect(spine(page, "carto")).not_to_have_class(re.compile("out"))
    expect(page.locator("#rTitle")).to_have_text("Nuit sur la médina")
    expect(page.locator("#rAuthor")).to_have_text("par Karim Haddad")
    expect(page.locator("#rGenre")).to_have_text("Polar")
    expect(page.locator("#rPrice")).to_have_text(re.compile(r"29,000\sDT"))
    expect(page.locator("#rbCover svg")).to_have_count(1)
    assert state(page, "s.sel") == "nuit"
    goto_section(page, "#genres", 120)
    tap(page, page.locator("#genres .chip[data-g='polar']"))
    expect(page.locator("#genres .chip[data-g='polar']")).to_have_attribute("aria-checked", "true")
    expect(page.locator("#shelf .bk.dim")).to_have_count(9)
    tap(page, page.locator("#genres .chip[data-g='jeunesse']"))
    expect(page.locator("#shelf .bk.dim")).to_have_count(10)
    tap(page, page.locator("#genres .chip[data-g='all']"))
    expect(page.locator("#shelf .bk.dim")).to_have_count(0)


@scenario("Livre 3D : rotation au glisser, ouverture, dos, livre épuisé réservé")
def t_book3d(page):
    goto_section(page, "#stage", 90)
    before = page.evaluate("getComputedStyle(document.querySelector('#rbook')).getPropertyValue('--ry')").strip()
    b = page.locator("#stage").bounding_box()
    cx, cy = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    page.mouse.move(cx, cy)
    page.mouse.down()
    page.mouse.move(cx + 120, cy + 10, steps=10)
    page.mouse.up()
    after = page.evaluate("getComputedStyle(document.querySelector('#rbook')).getPropertyValue('--ry')").strip()
    assert before == "-28deg" and after != before, (before, after)
    assert float(after.replace("deg", "")) > 30, after
    goto_section(page, "#openBtn", 300)
    tap(page, page.locator("#openBtn"))
    expect(page.locator("#rbook")).to_have_class(re.compile("open"))
    expect(page.locator("#openBtn")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#openBtn")).to_have_text("Fermer le livre")
    expect(page.locator("#rbPage1")).to_contain_text("Sud tunisien")
    expect(page.locator("#rbInside")).to_contain_text("dessine")
    tap(page, page.locator("#turnBtn"))
    expect(page.locator("#rbook")).not_to_have_class(re.compile("open"))
    expect(page.locator("#turnBtn")).to_have_text("Voir la couverture")
    assert page.evaluate("document.querySelector('#rbook').style.getPropertyValue('--ry')") == "180deg"
    expect(page.locator("#rbBack")).to_contain_text("464 pages")
    # livre épuisé : réservation
    pull(page, "ombres")
    expect(page.locator("#rStock")).to_have_text("Épuisé")
    expect(page.locator("#addBtn")).to_have_text("Me prévenir au retour")
    goto_section(page, "#addBtn", 300)
    tap(page, page.locator("#addBtn"))
    expect(page.locator("#rNote")).to_contain_text("Ombres portées")
    expect(page.locator("#kpiResa")).to_have_text("4")
    expect(page.locator("#cartCount")).to_have_text("0")


@scenario("Conseiller : curseurs, constellation et classement en direct")
def t_advisor(page):
    goto_section(page, "#conseiller")
    expect(page.locator("#oMood")).to_have_text("Douce-amère")
    set_range(page, "#rMood", 90)
    expect(page.locator("#oMood")).to_have_text("Sombre")
    set_range(page, "#rPace", 90)
    expect(page.locator("#oPace")).to_have_text("Haletant")
    set_range(page, "#rImag", 5)
    expect(page.locator("#oImag")).to_have_text("Pas du tout")
    expect(page.locator("#bestMatch")).to_contain_text("Nuit sur la médina")
    expect(page.locator("#ranks li").first).to_have_attribute("data-id", "nuit")
    you = page.evaluate("document.querySelector('#skyYou').style.transform")
    assert "51" in you and "238" in you, you
    expect(page.locator("#skyStars .star.top")).to_have_count(3)
    expect(page.locator("#skyStars .star[data-id='nuit']")).to_have_class(re.compile("top"))
    set_range(page, "#rLen", 100)
    expect(page.locator("#oLen")).to_have_text("100 pages")
    s_nuit = num(page.locator("#ranks li[data-id='nuit'] .pc").inner_text())
    assert s_nuit < 70, s_nuit
    assert state(page, "s.adv.len") == 100


@scenario("Conseiller : envies prêtes et ajout au panier depuis le classement")
def t_presets(page):
    goto_section(page, "#conseiller")
    tap(page, page.locator(".presets .chip[data-preset='frisson']"))
    expect(page.locator(".presets .chip[data-preset='frisson']")).to_have_class(re.compile("on"))
    expect(page.locator("#bestMatch")).to_contain_text("Nuit sur la médina")
    expect(page.locator("#bestMatch")).to_contain_text("96 %")
    tap(page, page.locator(".presets .chip[data-preset='enfant']"))
    expect(page.locator("#bestMatch")).to_contain_text("Petit Phare")
    expect(page.locator("#oLen")).to_have_text("60 pages")
    tap(page, page.locator("#ranks li[data-id='phare'] .add-mini"))
    expect(page.locator("#cartCount")).to_have_text("1")
    expect(page.locator("#toast")).to_contain_text("Petit Phare")
    tap(page, page.locator(".presets .chip[data-preset='frisson']"))
    tap(page, page.locator("#ranks li[data-id='ombres'] .add-mini"))
    expect(page.locator("#toast")).to_contain_text("épuisé")
    expect(page.locator("#cartCount")).to_have_text("1")
    # toucher une étoile pose le livre dans la liseuse
    goto_section(page, "#sky", 120)
    page.locator("#skyStars .star[data-id='tozeur'] circle.core").dispatch_event("click")
    expect(page.locator("#rTitle")).to_have_text("Dernier train pour Tozeur")


@scenario("Vitrine : glisser-déposer et refus (genre, épuisé, déjà exposé, complet)")
def t_window_drag(page):
    drag_book(page, "carto", "coeur")
    expect(stand(page, "coeur").locator(".cnt")).to_have_text("2/3")
    expect(page.locator("#tray .tcard[data-id='carto']")).to_have_class(re.compile("shown"))
    assert state(page, "s.win.coeur") == ["sel", "carto"]
    expect(page.locator("#windowScore")).not_to_have_text("37")
    drag_book(page, "phare", "polar")
    expect(page.locator("#toast")).to_contain_text("Refusé")
    expect(stand(page, "polar").locator(".cnt")).to_have_text("1/3")
    drag_book(page, "ombres", "polar")
    expect(page.locator("#toast")).to_contain_text("épuisé")
    drag_book(page, "sel", "coeur")
    expect(page.locator("#toast")).to_contain_text("déjà en vitrine")
    drag_book(page, "horloges", "coeur")
    expect(stand(page, "coeur").locator(".cnt")).to_have_text("3/3")
    drag_book(page, "bleu", "coeur")
    expect(page.locator("#toast")).to_contain_text("complet")
    expect(stand(page, "coeur").locator(".cnt")).to_have_text("3/3")
    drag_book(page, "tozeur", "polar")
    expect(stand(page, "polar").locator(".cnt")).to_have_text("2/3")
    expect(page.locator("#sWin")).to_have_text("5")


@scenario("Vitrine : sélection au toucher, clavier et retrait d'un livre")
def t_window_tap(page):
    goto_section(page, "#tray", 300)
    tap(page, page.locator("#tray .tcard[data-id='phare']"))
    expect(page.locator("#tray .tcard[data-id='phare']")).to_have_class(re.compile("sel"))
    expect(page.locator("#trayHint")).to_contain_text("Petit Phare")
    expect(stand(page, "kids")).to_have_class(re.compile("armed"))
    tap(page, stand(page, "kids").locator("h4"))
    expect(stand(page, "kids").locator(".cnt")).to_have_text("1/3")
    expect(stand(page, "kids").locator(".pslot.filled")).to_have_count(1)
    # clavier
    page.locator("#tray .tcard[data-id='encre']").focus()
    page.keyboard.press("Enter")
    expect(page.locator("#tray .tcard[data-id='encre']")).to_have_attribute("aria-pressed", "true")
    stand(page, "kids").focus()
    page.keyboard.press("Enter")
    expect(stand(page, "kids").locator(".cnt")).to_have_text("2/3")
    # retrait
    tap(page, stand(page, "kids").locator(".rm[data-id='phare']"))
    expect(stand(page, "kids").locator(".cnt")).to_have_text("1/3")
    expect(page.locator("#toast")).to_contain_text("retiré")
    assert state(page, "s.win.kids") == ["encre"]


@scenario("Panier : ajout depuis la liseuse, stock limité, quantités, marque-page offert")
def t_cart(page):
    goto_section(page, "#addBtn", 300)
    for _ in range(4):
        tap(page, page.locator("#addBtn"))
        page.wait_for_timeout(120)
    expect(page.locator("#toast")).to_contain_text("Plus que 3 exemplaires")
    expect(page.locator("#cartCount")).to_have_text("3")
    goto_section(page, "#panier")
    expect(page.locator("#cartList li")).to_have_count(1)
    expect(page.locator("#cartList li button[data-d='1']")).to_be_disabled()
    expect(page.locator("#gift")).to_have_class(re.compile("won"))
    expect(page.locator("#cTotal")).to_have_text(re.compile(r"84,000\sDT"))
    tap(page, page.locator("#cartList li button[data-d='-1']"))
    expect(page.locator("#cQty")).to_have_text("2")
    expect(page.locator("#gift")).not_to_have_class(re.compile("won"))
    expect(page.locator("#giftTxt")).to_contain_text("4,000 DT")
    tap(page, page.locator("#fWrap"))
    expect(page.locator("#cTotal")).to_have_text(re.compile(r"59,000\sDT"))
    tap(page, page.locator("#cartList li button[data-d='-1']"))
    tap(page, page.locator("#cartList li button[data-d='-1']"))
    expect(page.locator("#cartList li")).to_have_count(0)
    expect(page.locator("#cartEmpty")).to_be_visible()
    expect(page.locator("#cTotal")).to_have_text(re.compile(r"0,000\sDT"))


@scenario("Commande : panier vide, nom, téléphone et créneau contrôlés")
def t_form(page):
    goto_section(page, "#orderForm", 100)
    tap(page, page.locator("#orderBtn"))
    expect(page.locator("#eCart")).to_have_text("Votre panier est vide.")
    expect(page.locator("#eName")).not_to_be_empty()
    expect(page.locator("#ePhone")).to_contain_text("8 chiffres")
    expect(page.locator("#eSlot")).not_to_be_empty()
    expect(page.locator("#modal")).to_be_hidden()
    page.fill("#fPhone", "9a8-12 3456")
    expect(page.locator("#fPhone")).to_have_value("98123456")
    page.fill("#fPhone", "1234567")
    page.fill("#fName", "Sa")
    tap(page, page.locator("#orderBtn"))
    expect(page.locator("#eName")).to_contain_text("3 caractères")
    expect(page.locator("#ePhone")).to_contain_text("8 chiffres")
    assert page.locator("#fSlot option[value='a']").is_disabled()


@scenario("Commande validée : modale, code, stock, indicateurs, ventes du jour")
def t_order(page):
    pull(page, "sel")
    goto_section(page, "#addBtn", 300)
    tap(page, page.locator("#addBtn"))
    tap(page, page.locator("#addBtn"))
    goto_section(page, "#orderForm", 100)
    page.fill("#fName", "Salma Ben Ali")
    page.fill("#fPhone", "98123456")
    page.select_option("#fSlot", "b")
    tap(page, page.locator("#orderBtn"))
    expect(page.locator("#modal")).to_be_visible()
    expect(page.locator("#modalText")).to_contain_text("Merci Salma ! 2 livres pour 49,000")
    expect(page.locator("#modalText")).to_contain_text("aujourd'hui 17:00 – 19:00")
    expect(page.locator("#modalCode")).to_have_text(re.compile(r"^FOL-[A-Z0-9]{4}$"))
    expect(page.locator("#modalClose")).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.locator("#modal")).to_be_hidden()
    expect(page.locator("#kpiOrders")).to_have_text("15")
    expect(page.locator("#kpiStock")).to_have_text("65")
    expect(page.locator("#cartCount")).to_have_text("0")
    expect(page.locator("#fName")).to_have_value("")
    expect(page.locator("#sSold")).to_have_text("138")
    expect(page.locator("#topList li").first).to_have_attribute("data-id", "sel")
    expect(page.locator("#topList li").first).to_contain_text("23")
    assert state(page, "s.sales[6]") == 469
    assert state(page, "s.stock.sel") == 6


@scenario("Chiffres : info-bulles (survol, toucher, clavier) et donut")
def t_charts(page):
    goto_section(page, "#chiffres")
    bar = page.locator("#bars .bar[data-i='1']")
    if is_mobile(page):
        bar.tap()
    else:
        bar.hover()
    expect(page.locator("#tip")).to_have_class(re.compile("show"))
    expect(page.locator("#tip")).to_contain_text("980 DT")
    expect(bar).to_have_class(re.compile("peak"))
    page.locator("#bars .bar[data-i='6']").focus()
    expect(page.locator("#tip")).to_contain_text("Aujourd'hui · 420 DT")
    expect(page.locator("#peakTxt")).to_contain_text("980 DT")
    expect(page.locator("#donut circle")).to_have_count(7)
    total = sum(int(t.replace("%", "").strip()) for t in page.locator("#donutLegend b").all_inner_texts())
    assert 98 <= total <= 102, total
    expect(page.locator("#sAvg")).to_have_text("32,5")


@scenario("Persistance et réinitialisation de la démo")
def t_persist(page):
    pull(page, "orbite")
    goto_section(page, "#conseiller")
    set_range(page, "#rImag", 80)
    drag_book(page, "renard", "kids")
    goto_section(page, "#addBtn", 300)
    tap(page, page.locator("#addBtn"))
    page.fill("#fName", "Yassine")
    page.wait_for_timeout(200)
    page.reload()
    page.wait_for_timeout(400)
    expect(page.locator("#rTitle")).to_have_text("Jardin d'orbite")
    expect(spine(page, "orbite")).to_have_class(re.compile("out"))
    expect(page.locator("#oImag")).to_have_text("Totalement")
    expect(stand(page, "kids").locator(".cnt")).to_have_text("1/3")
    expect(page.locator("#cartCount")).to_have_text("1")
    expect(page.locator("#fName")).to_have_value("Yassine")
    goto_section(page, "#chiffres")
    tap(page, page.locator("#resetBtn"))
    expect(page.locator("#rTitle")).to_have_text("La Cartographe")
    expect(page.locator("#oImag")).to_have_text("Un peu")
    expect(stand(page, "kids").locator(".cnt")).to_have_text("0/3")
    expect(page.locator("#cartCount")).to_have_text("0")
    expect(page.locator("#fName")).to_have_value("")
    expect(page.locator("#toast")).to_contain_text("réinitialisée")


@scenario("Accessibilité : lien d'évitement, libellés, boutons nommés, langue")
def t_a11y(page):
    expect(page.locator("html")).to_have_attribute("lang", "fr")
    if not is_mobile(page):
        page.keyboard.press("Tab")
        expect(page.locator(".skip")).to_be_focused()
    for el in page.locator("input, select").all():
        i = el.get_attribute("id")
        assert page.locator(f"label[for='{i}']").count() or el.evaluate("e => !!e.closest('label')"), i
    for b in page.locator("button").all():
        assert (b.inner_text().strip() or b.get_attribute("aria-label")), b.evaluate("e => e.outerHTML")
    for b in page.locator("#shelf .bk").all():
        assert b.get_attribute("aria-label"), "tranche sans nom"
    expect(page.locator("#genres")).to_have_attribute("role", "radiogroup")
    expect(page.locator(".stand").first).to_have_attribute("role", "button")
    expect(page.locator(".stand").first).to_have_attribute("aria-label", re.compile("Coups de cœur"))
    expect(page.locator("#modal .modal-box")).to_have_attribute("aria-modal", "true")
    expect(page.locator("#toast")).to_have_attribute("role", "status")
    expect(page.locator("#sky")).to_have_attribute("role", "img")


# ---------------------------------------------------------------- Lancement
def run():
    results, t0 = [], time.time()
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for fmt, kw in FORMATS.items():
            for title, fn in SCENARIOS:
                ctx = browser.new_context(**kw, locale="fr-FR")
                page = ctx.new_page()
                errors = []
                page.on("console", lambda m: m.type == "error" and errors.append(m.text))
                page.on("pageerror", lambda e: errors.append(str(e)))
                ok, msg = True, ""
                try:
                    page.goto(URL)
                    page.wait_for_load_state("load")
                    page.wait_for_timeout(300)
                    fn(page)
                    assert not errors, f"erreurs console : {errors}"
                    sw = page.evaluate("document.documentElement.scrollWidth")
                    assert sw <= page.viewport_size["width"], f"débordement horizontal : {sw}px"
                except Exception as e:  # noqa: BLE001
                    ok, msg = False, ((str(e).splitlines() or [repr(e)])[0])[:300]
                results.append((fmt, title, ok, msg))
                print(("OK   " if ok else "ÉCHEC"), fmt, "-", title, ("" if ok else " -> " + msg))
                ctx.close()
        browser.close()
    dur = time.time() - t0
    passed = sum(r[2] for r in results)
    lines = [
        "# Résultats des tests — Folio", "",
        f"- Date : {datetime.now():%Y-%m-%d %H:%M}",
        "- Outil : Playwright (Chromium), fichier ouvert en local (`file://`)",
        "- Formats : desktop 1440×900 et mobile 390×844 (tactile activé)",
        "- Contrôles ajoutés à chaque test : aucune erreur console, aucun débordement horizontal",
        f"- **Résultat : {passed}/{len(results)} réussis** ({dur:.0f} s)", "",
        "| Format | Scénario | Résultat |", "|---|---|---|",
    ] + [f"| {f} | {t} | {'✅' if ok else '❌ ' + m} |" for f, t, ok, m in results]
    (ROOT / "tests" / "RESULTATS.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"\n{passed}/{len(results)} réussis en {dur:.0f} s")
    return passed == len(results)


if __name__ == "__main__":
    sys.exit(0 if run() else 1)
