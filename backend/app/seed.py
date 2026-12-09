"""Seed demo catalog.  Usage:  uv run python -m app.seed [--reset]"""

import random
import sys
from datetime import timedelta

from sqlmodel import Session, SQLModel, select

from .config import settings
from .db import engine, init_db
from .models import Category, Product, ProductImage, User, Variant, utcnow


def img(photo_id: str, w: int = 900) -> str:
    return f"https://images.unsplash.com/{photo_id}?w={w}&q=80&auto=format&fit=crop"


CATEGORIES = [
    ("مانتو، کت و پالتو", "outerwear", "پالتوهای بلند، کت‌های تک و کاپشن برای روزهای سرد", "photo-1539109136881-3be0616acf4b"),
    ("پیراهن و لباس مجلسی", "dresses", "پیراهن‌های روزمره، ماکسی و لباس‌های مجلسی", "photo-1595777457583-95e059d581b8"),
    ("تیشرت و تاپ", "tops", "تیشرت‌های نخی، گرافیکی و بیسیک", "photo-1562157873-818bc0726f68"),
    ("شلوار و جین", "pants", "جین، جاگر و شلوارهای گشاد مد روز", "photo-1509631179647-0177331693ae"),
    ("بافت و هودی", "knitwear", "پلیور، هودی و بافت‌های گرم و نرم", "photo-1558769132-cb1aea458c5e"),
]

C = {  # color palette name -> hex
    "مشکی": "#1f1f1f", "سفید": "#f7f5ef", "استخوانی": "#e9e3d5", "کرم": "#efe2c4", "طوسی": "#9a9a9a",
    "سرمه‌ای": "#1f2a44", "زرشکی": "#7b1e2b", "قرمز": "#c8102e", "آبی آسمانی": "#9cc3e6", "فیروزه‌ای": "#30b5b0",
    "صورتی": "#e8b4b8", "خردلی": "#e0a526", "نارنجی": "#f07f1f", "زیتونی": "#6b6b3a", "مسی": "#b8734a",
    "آبی جین": "#4a6a8f", "جین تیره": "#2c3a4f", "قهوه‌ای": "#6f4e37",
}
LETTER = ["S", "M", "L", "XL"]
WIDE = ["XS", "S", "M", "L", "XL"]
JEANS = ["30", "32", "34", "36"]
FREE = ["FREE"]

# (name, slug, category, photo ids, price, compare_at, sizes, colors, featured, description)
PRODUCTS = [
    ("پالتو بلند آبی آسمانی", "sky-blue-long-coat", "outerwear", ["photo-1539109136881-3be0616acf4b"], 5_200_000, None, LETTER, ["آبی آسمانی", "استخوانی"], True,
     "پالتو بلند با پارچه فوتر ترکیبی پشم، یقه انگلیسی و جیب‌های پهلو. مناسب استایل‌های رسمی و روزمره زمستانی."),
    ("پالتو زرشکی کلاسیک", "burgundy-classic-coat", "outerwear", ["photo-1483985988355-763728e1935b"], 4_650_000, 5_400_000, LETTER, ["زرشکی", "مشکی"], True,
     "پالتو کلاسیک با یقه پهن و دکمه‌های پنهان. آستر ساتن و دوخت تمیز برای ماندگاری چندین فصل."),
    ("بامبر جکت مسی", "copper-bomber-jacket", "outerwear", ["photo-1591047139829-d91aecb6caea"], 2_890_000, None, LETTER, ["مسی", "زیتونی", "مشکی"], False,
     "بامبر سبک با پارچه ضدآب، کشباف یقه و سرآستین و زیپ فلزی. انتخابی بی‌دردسر برای پاییز."),
    ("کت چهارخانه سرمه‌ای", "navy-plaid-coat", "outerwear", ["photo-1485968579580-b6d095142e6e"], 3_450_000, None, WIDE, ["سرمه‌ای"], False,
     "کت بلند با طرح چهارخانه کلاسیک و فرم آزاد. روی هودی یا پیراهن به یک اندازه شیک است."),
    ("کت تک طوسی چهارخانه", "grey-check-blazer", "outerwear", ["photo-1608234808654-2a8875faa7fd"], 3_200_000, 3_800_000, WIDE, ["طوسی"], True,
     "بلیزر دوخت دقیق با سرشانه نرم، دو جیب فلپ‌دار و آستر کامل. برای محیط کار و مهمانی‌های عصرانه."),
    ("کاپشن کتان زیتونی", "olive-utility-jacket", "outerwear", ["photo-1544022613-e87ca75a784a"], 3_750_000, None, LETTER, ["زیتونی", "قهوه‌ای"], False,
     "کاپشن یوتیلیتی با پارچه کتان ضخیم، چهار جیب کاربردی و کمر قابل تنظیم."),
    ("کاپشن چرم مشکی", "black-leather-jacket", "outerwear", ["photo-1520975954732-35dd22299614"], 6_800_000, 7_600_000, LETTER, ["مشکی"], True,
     "کاپشن بایکری چرم طبیعی با زیپ‌های مورب و آستر گرم. یک قطعه ماندگار برای کمد لباس."),
    ("کت و شلوار سرمه‌ای", "navy-suit", "outerwear", ["photo-1617137968427-85924c800a22"], 7_900_000, 8_900_000, ["M", "L", "XL", "XXL"], ["سرمه‌ای"], False,
     "کت و شلوار اسلیم‌فیت با پارچه فاستونی، مناسب مراسم و محیط‌های رسمی."),
    ("پیراهن مجلسی قرمز", "red-evening-dress", "dresses", ["photo-1612336307429-8a898d10e223"], 5_450_000, None, WIDE, ["قرمز", "مشکی"], True,
     "لباس مجلسی با دامن آبشاری و آستین بلند. پارچه کرپ سنگین با ریزش زیبا."),
    ("ماکسی دامن‌دار قرمز", "red-maxi-dress", "dresses", ["photo-1595777457583-95e059d581b8"], 3_900_000, 4_600_000, WIDE, ["قرمز", "فیروزه‌ای"], True,
     "ماکسی بلند با دامن پرچین و بالاتنه جذب. سبک و خنک برای مهمانی‌های تابستانی."),
    ("پیراهن کلوش گلدار", "red-floral-flare-dress", "dresses", ["photo-1572804013309-59a88b7e92f1"], 2_650_000, None, WIDE, ["قرمز"], False,
     "پیراهن کلوش با طرح گل‌های ریز، یقه هفت و کمربند هم‌رنگ."),
    ("پیراهن گلدار تابستانی", "floral-summer-dress", "dresses", ["photo-1496747611176-843222e1e57c"], 2_350_000, 2_790_000, WIDE, ["استخوانی", "صورتی"], False,
     "پیراهن نخی سبک با طرح گل‌های آبرنگی و چاک جلو. همراه همیشگی سفرهای تابستانی."),
    ("تیشرت نخی سفید بیسیک", "white-basic-tee", "tops", ["photo-1521572163474-6864f9cf17ab", "photo-1562157873-818bc0726f68"], 450_000, None, LETTER, ["سفید", "مشکی", "سرمه‌ای"], True,
     "تیشرت پنبه ۱۰۰٪ با یقه گرد و دوخت دوبل. پایه هر استایلی."),
    ("تیشرت مشکی لوگودار", "black-logo-tee", "tops", ["photo-1618354691373-d851c5c3a990"], 590_000, None, LETTER, ["مشکی"], False,
     "تیشرت مشکی با لوگوی گلدوزی‌شده روی سینه. پارچه سوپرپنبه ضدچروک."),
    ("تیشرت گرافیکی اسکلت", "skeleton-graphic-tee", "tops", ["photo-1503342217505-b0a15ec3261c"], 690_000, None, WIDE, ["مشکی"], False,
     "تیشرت کراپ با چاپ گرافیکی و فیت آزاد. ترکیبش با جین روشن عالی است."),
    ("تیشرت اورجینال طرح‌دار", "original-print-tee", "tops", ["photo-1576566588028-4147f3842f27"], 720_000, 890_000, LETTER, ["استخوانی"], False,
     "تیشرت اورسایز با چاپ سیلک باکیفیت که با شستشو رنگ نمی‌دهد."),
    ("تیشرت قرمز استریت", "red-street-tee", "tops", ["photo-1529139574466-a303027c1d8b"], 650_000, None, LETTER, ["قرمز", "سفید"], False,
     "تیشرت آستین‌کوتاه با چاپ استریتی؛ زیر کاپشن یا تنها، همیشه به چشم می‌آید."),
    ("شلوار راه‌راه گشاد", "striped-wide-leg-pants", "pants", ["photo-1509631179647-0177331693ae"], 1_350_000, 1_650_000, WIDE, ["مشکی", "سفید"], True,
     "شلوار پاگشاد فاق‌بلند با راه‌راه عمودی که قد را بلندتر نشان می‌دهد."),
    ("شلوار جاگر صورتی", "pink-jogger-pants", "pants", ["photo-1594633312681-425c7b97ccd1"], 1_190_000, None, WIDE, ["صورتی", "استخوانی"], False,
     "جاگر کرپ با کمر کش و جیب‌های فلپ‌دار؛ راحت مثل شلوار خانه، شیک مثل شلوار بیرون."),
    ("جین تیره کلاسیک", "dark-classic-jeans", "pants", ["photo-1542272604-787c3835535d"], 1_750_000, None, JEANS, ["جین تیره", "مشکی"], False,
     "جین راسته با پارچه دنیم ۱۲ اونس و رنگ ثابت. فیت کلاسیک که هیچ‌وقت از مد نمی‌افتد."),
    ("جین اسکینی روشن", "light-skinny-jeans", "pants", ["photo-1584370848010-d7fe6bc767ec"], 1_490_000, 1_790_000, JEANS, ["آبی جین"], False,
     "جین اسکینی کش‌دار با شستشوی روشن، فاق متوسط و پنج جیب."),
    ("ست هودی و جاگر خردلی", "mustard-hoodie-set", "knitwear", ["photo-1515886657613-9f3515b0c78f"], 1_890_000, 2_300_000, WIDE, ["خردلی", "طوسی"], True,
     "ست دورس پنبه‌ای شامل هودی کراپ و جاگر. نرم، گرم و پرانرژی."),
    ("سویشرت نارنجی", "orange-sweatshirt", "knitwear", ["photo-1578587018452-892bacefd3f2"], 1_280_000, None, LETTER, ["نارنجی", "فیروزه‌ای", "استخوانی"], False,
     "سویشرت یقه گرد با پارچه دورس سه‌نخ و کشباف سرآستین."),
    ("پانچو بافت کرم", "cream-knit-poncho", "knitwear", ["photo-1434389677669-e08b4cac3105"], 1_450_000, None, FREE, ["کرم"], False,
     "پانچو بافت دست‌دوز با ریشه‌های بلند؛ لایه‌ای سبک برای عصرهای خنک."),
    ("پلیور بافت طوسی", "grey-knit-sweater", "knitwear", ["photo-1556905055-8f358a7a47b2"], 1_650_000, None, LETTER, ["طوسی", "استخوانی"], False,
     "پلیور بافت درشت با الیاف اکریلیک نرم، یقه گرد و فیت کمی آزاد."),
]


def seed(reset: bool = False) -> None:
    if reset:
        SQLModel.metadata.drop_all(engine)
    init_db()
    rnd = random.Random(42)
    with Session(engine) as s:
        if s.exec(select(Product)).first():
            print("Catalog already seeded (use --reset to wipe).")
            return
        cats: dict[str, Category] = {}
        for i, (name, slug, desc, photo) in enumerate(CATEGORIES):
            cats[slug] = Category(name=name, slug=slug, description=desc, image=img(photo, 800), sort_order=i)
            s.add(cats[slug])
        s.flush()

        now = utcnow()
        for i, (name, slug, cat, photos, price, compare, sizes, colors, featured, desc) in enumerate(PRODUCTS):
            p = Product(
                name=name,
                slug=slug,
                description=desc,
                price=price,
                compare_at_price=compare,
                category_id=cats[cat].id,
                is_featured=featured,
                sold_count=rnd.randint(3, 120),
                created_at=now - timedelta(days=len(PRODUCTS) - i, hours=rnd.randint(0, 23)),
                images=[ProductImage(url=img(ph), sort_order=j) for j, ph in enumerate(photos)],
                variants=[
                    Variant(size=sz, color_name=c, color_hex=C[c], stock=rnd.choice([0, 2, 5, 8, 12, 20]) if rnd.random() < 0.9 else 0)
                    for c in colors
                    for sz in sizes
                ],
            )
            # make sure every product is purchasable
            if all(v.stock == 0 for v in p.variants):
                p.variants[0].stock = 6
            s.add(p)

        for phone in settings.admin_phones:
            if not s.exec(select(User).where(User.phone == phone)).first():
                s.add(User(phone=phone, full_name="مدیر فروشگاه", is_admin=True))
        s.commit()
        print(f"Seeded {len(CATEGORIES)} categories and {len(PRODUCTS)} products. Admin phone(s): {settings.admin_phones}")


if __name__ == "__main__":
    seed(reset="--reset" in sys.argv)
