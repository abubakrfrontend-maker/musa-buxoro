# ═══════════════════════════════════════════════════════════
# MUSA BUXORO — bot sozlamalari
#
# Xuddi shu qiymatlarning boshqa ikki nusxasi:
#   src/config/brand.ts     — mini app va admin panel (brauzer)
#   src/config/firebase.ts  — Firebase web config
#   api/_lib/site.ts        — server (Vercel/Railway funksiyalari)
#
# Hamma narsa `bot/.env` dan o'qiladi (namuna: bot/.env.example) —
# yangi bot, domen yoki admin kelganda KOD O'ZGARMAYDI, faqat .env.
# MAXFIY qiymatlar (BOT_TOKEN) ham o'sha yerda; .env esa .gitignore'da.
# ═══════════════════════════════════════════════════════════
import glob
import json
import os
from pathlib import Path


def _load_env() -> None:
    """
    bot/.env faylini o'qib, os.environ ga yozadi.

    python-dotenv qo'shmaslik uchun qo'lda: bot yagona bog'liqligi
    aiogram bo'lib qolsin. Allaqachon mavjud env o'zgaruvchisi
    ustidan yozilmaydi — server muhitida env kuchliroq bo'ladi.
    """
    path = Path(__file__).with_name(".env")
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, _, value = line.partition("=")
        os.environ.setdefault(key.strip(), value.strip().strip('"').strip("'"))


_load_env()


def _env(name: str, default: str = "") -> str:
    return os.environ.get(name, "").strip() or default


# ── Telegram ──
# Token .env dan keladi. Bo'sh bo'lsa bot ishga tushmaydi (bot.py tekshiradi).
BOT_TOKEN    = _env("BOT_TOKEN")
# Linko katalogini sinxronlash uchun /api/linko-cron kaliti.
# Bo'sh bo'lsa bot sinxronni chaqirmaydi (Vercel cron baribir ishlaydi).
CRON_SECRET  = _env("CRON_SECRET")
# Botning username'i (`@` siz) — bot/.env → BOT_USERNAME
BOT_USERNAME = _env("BOT_USERNAME", "musabuxoro_bot").lstrip("@")
# Mijozlar otzivi (rasm + fikr) shu guruhga joylanadi. Bot guruhda a'zo bo'lishi kerak.
# TODO(BUXORO): bot/.env → REVIEW_GROUP (masalan @musa_buxoro_group)
REVIEW_GROUP     = "@" + _env("REVIEW_GROUP", "YANGI_GURUH").lstrip("@")
REVIEW_GROUP_URL = "https://t.me/" + REVIEW_GROUP.lstrip("@")
# Egalar — panel orqali o'chirib bo'lmaydi. Telegram ID'lar, vergul bilan.
# TODO(BUXORO): bot/.env → ADMIN_IDS (o'z ID'ingizni @userinfobot dan olasiz)
ADMIN_IDS    = {int(x) for x in _env("ADMIN_IDS").replace(" ", "").split(",") if x.isdigit()}
# BotFather /setdomain da ham aynan shu domen ko'rsatilgan bo'lishi kerak.
# TODO(BUXORO): bot/.env → MINI_APP_URL (yangi Vercel/Railway domeni)
MINI_APP_URL = _env("MINI_APP_URL", "https://YANGI-DOMEN.example").rstrip("/")
# Admin panel — o'sha domendagi alohida sahifa. Bot uni faqat
# adminlarga ko'rsatadi va u Telegram oynasida to'liq ekranda ochiladi.
ADMIN_PANEL_URL = f"{MINI_APP_URL}/admin.html"

# ── Kompaniya aloqa ma'lumotlari (bot javoblarida ko'rinadi) ──
# Frontend tomonidagi nusxasi: src/config/brand.ts
# bot/.env da qo'yilsa o'sha ustun; admin panel → «Biz bilan aloqa» undan ham ustun
COMPANY_NAME     = "MUSA"
COMPANY_TAGLINE  = "Muzlatilgan mahsulotlar"
SUPPORT_PHONE    = _env("SUPPORT_PHONE", "+998 90 035 01 85")
SUPPORT_EMAIL    = _env("SUPPORT_EMAIL", "abubakrfrontend@gmail.com")
SUPPORT_TELEGRAM = _env("SUPPORT_TELEGRAM", "")  # bo'sh — Telegram qatori chiqmaydi
COMPANY_CITY     = _env("COMPANY_CITY", "Buxoro shahri")
WORK_HOURS       = _env("WORK_HOURS", "09:00 — 20:00")


# ── Firebase ──
def _find_key_file() -> str:
    """
    Service account JSON fayli.

    Firebase Console → Project Settings → Service accounts →
    "Generate new private key". Faylni loyiha ildiziga yoki bot/
    papkasiga qo'ying — nomi `...firebase-adminsdk...json` ko'rinishida
    bo'lsa o'zi topiladi (fayl .gitignore'da). Boshqa nom bo'lsa:
    bot/.env → FIREBASE_KEY_FILE.

    Serverda (Railway) fayl o'rniga FIREBASE_SERVICE_ACCOUNT ishlatiladi.
    """
    explicit = _env("FIREBASE_KEY_FILE")
    if explicit:
        return explicit
    here = Path(__file__).resolve().parent
    found = sorted(
        glob.glob(str(here / "*firebase-adminsdk*.json"))
        + glob.glob(str(here.parent / "*firebase-adminsdk*.json"))
    )
    if len(found) > 1:
        # Bir nechta kalit — qaysi bazaga ulanish noaniq. Tasodifan boshqa
        # shahar bazasiga yozib qo'ymaslik uchun to'xtaymiz.
        raise SystemExit(
            "Bir nechta Firebase kaliti topildi:\n  " + "\n  ".join(found)
            + "\nKeraklisini bot/.env → FIREBASE_KEY_FILE da ko'rsating yoki ortiqchasini olib tashlang."
        )
    return found[0] if found else ""


def _project_id(key_file: str) -> str:
    """Kalitdagi loyiha nomi (bucket nomi shundan yasaladi)."""
    try:
        raw = os.environ.get("FIREBASE_SERVICE_ACCOUNT", "").strip()
        data = json.loads(raw) if raw else json.loads(Path(key_file).read_text(encoding="utf-8"))
        return str(data.get("project_id") or "")
    except (OSError, ValueError):
        return ""


FIREBASE_KEY_FILE       = _find_key_file()
# Storage bucket — mahsulot rasmlari shu yerga yuklanadi. Odatda
# <project-id>.firebasestorage.app; boshqacha bo'lsa bot/.env →
# FIREBASE_STORAGE_BUCKET. src/config/firebase.ts dagi storageBucket
# bilan bir xil bo'lishi shart.
FIREBASE_STORAGE_BUCKET = _env("FIREBASE_STORAGE_BUCKET") or (
    f"{_project_id(FIREBASE_KEY_FILE)}.firebasestorage.app" if _project_id(FIREBASE_KEY_FILE) else ""
)

# ── Server ──
API_HOST     = "0.0.0.0"
API_PORT     = 8080
IMAGES_DIR   = "images"
DB_FILE      = "database.json"

# To'lov sozlamalari — faqat BOSHLANG'ICH qiymat.
# Bot birinchi ishga tushganda bular Firestore'dagi settings/payment
# hujjatiga ko'chiriladi. Undan keyin haqiqiy manba — o'sha hujjat (F-07);
# admin paneldan (Sozlamalar → To'lov) istalgan payt o'zgartiriladi.
# TODO(BUXORO): bot/.env → CARD_NUMBER, CARD_OWNER (yoki admin paneldan)
CARD_NUMBER = _env("CARD_NUMBER")
CARD_OWNER  = _env("CARD_OWNER")
