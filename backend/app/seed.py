"""Seed the demo catalog (women's clothing, bags and accessories).

Usage:  uv run python -m app.seed [--reset]
"""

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
    ("پیراهن و مجلسی", "dresses", "از پیراهن روزمره تا یک انتخاب خاص برای مهمانی", "photo-1595777457583-95e059d581b8"),
    ("شومیز و تیشرت", "tops", "شومیز، بلوز و تیشرت برای استایل‌های هر روز", "photo-1564257631407-4deb1f99d992"),
    ("شلوار و جین", "pants", "جین، جاگر و شلوارهای گشاد مد روز", "photo-1509631179647-0177331693ae"),
    ("بافت و هودی", "knitwear", "پلیور، هودی و بافت‌های گرم و نرم", "photo-1558769132-cb1aea458c5e"),
    ("کیف", "bags", "کیف‌های دستی، دوشی و کلاچ برای هر حال‌وهوا", "photo-1594223274512-ad4803739b7c"),
    ("اکسسوری", "accessories", "گردنبند، گوشواره، عینک و ساعت؛ جزئیاتی که استایل را کامل می‌کنند", "photo-1515562141207-7a88fb7ce338"),
]

C = {  # color name -> hex
    "مشکی": "#1f1f1f", "سفید": "#f7f5ef", "استخوانی": "#e9e3d5", "کرم": "#efe2c4", "طوسی": "#9a9a9a",
    "سرمه‌ای": "#1f2a44", "زرشکی": "#7b1e2b", "قرمز": "#c8102e", "آبی آسمانی": "#9cc3e6", "فیروزه‌ای": "#30b5b0",
    "صورتی": "#e8b4b8", "خردلی": "#e0a526", "نارنجی": "#f07f1f", "زیتونی": "#6b6b3a", "مسی": "#b8734a",
    "آبی جین": "#4a6a8f", "قهوه‌ای": "#6f4e37", "بنفش": "#5b1f4f", "طلایی": "#c9a14a", "نقره‌ای": "#c0c4c8",
    "گلبهی": "#f3a89a", "حصیری": "#d9a066", "آبی": "#2357a6",
}
LETTER = ["S", "M", "L", "XL"]
WIDE = ["XS", "S", "M", "L", "XL"]
JEANS = ["36", "38", "40", "42"]
FREE = ["FREE"]

# (name, slug, category, photo ids, price, compare_at, sizes, colors, featured, description)
PRODUCTS = [
    # --- outerwear ---
    ("پالتو بلند آبی آسمانی", "sky-blue-long-coat", "outerwear", ["photo-1539109136881-3be0616acf4b"], 5_200_000, None, LETTER, ["آبی آسمانی", "استخوانی"], True,
     "پالتو بلند با پارچه فوتر ترکیبی پشم، یقه انگلیسی و جیب‌های پهلو. مناسب استایل‌های رسمی و روزمرهٔ زمستانی."),
    ("پالتو زرشکی کلاسیک", "burgundy-classic-coat", "outerwear", ["photo-1483985988355-763728e1935b"], 4_650_000, 5_400_000, LETTER, ["زرشکی", "مشکی"], True,
     "پالتو کلاسیک با یقه پهن و دکمه‌های پنهان. آستر ساتن و دوخت تمیز برای ماندگاری چندین فصل."),
    ("پالتو صورتی پاستلی", "pastel-pink-coat", "outerwear", ["photo-1485462537746-965f33f7f6a7"], 4_390_000, None, LETTER, ["صورتی", "کرم"], False,
     "پالتو نیم‌بلند با رنگ پاستلی گرم و فرم آزاد؛ روی شلوار جین یا دامن به یک اندازه دلنشین است."),
    ("مانتو مشکی چین‌دار", "black-ruffle-coat", "outerwear", ["photo-1581044777550-4cfa60707c03"], 3_980_000, 4_500_000, WIDE, ["مشکی"], True,
     "مانتو بلند با ردیف دکمه‌های صدفی و چین‌های ظریف لبه؛ انتخابی خاص برای مراسم رسمی."),
    ("بامبر جکت مسی", "copper-bomber-jacket", "outerwear", ["photo-1591047139829-d91aecb6caea"], 2_890_000, None, LETTER, ["مسی", "زیتونی", "مشکی"], False,
     "بامبر سبک با پارچه ضدآب، کشباف یقه و سرآستین و زیپ فلزی. انتخابی بی‌دردسر برای پاییز."),
    ("کت چهارخانه سرمه‌ای", "navy-plaid-coat", "outerwear", ["photo-1485968579580-b6d095142e6e"], 3_450_000, None, WIDE, ["سرمه‌ای"], False,
     "کت بلند با طرح چهارخانهٔ کلاسیک و فرم آزاد. روی هودی یا شومیز به یک اندازه شیک است."),
    ("کت تک طوسی چهارخانه", "grey-check-blazer", "outerwear", ["photo-1608234808654-2a8875faa7fd"], 3_200_000, 3_800_000, WIDE, ["طوسی"], False,
     "بلیزر با دوخت دقیق، سرشانهٔ نرم، دو جیب فلپ‌دار و آستر کامل؛ برای محیط کار و مهمانی‌های عصرانه."),
    ("کاپشن کتان زیتونی", "olive-utility-jacket", "outerwear", ["photo-1544022613-e87ca75a784a"], 3_750_000, None, LETTER, ["زیتونی", "قهوه‌ای"], False,
     "کاپشن یوتیلیتی با پارچه کتان ضخیم، چهار جیب کاربردی و کمر قابل تنظیم."),
    # --- dresses ---
    ("پیراهن مجلسی قرمز", "red-evening-dress", "dresses", ["photo-1612336307429-8a898d10e223"], 5_450_000, None, WIDE, ["قرمز", "مشکی"], True,
     "لباس مجلسی با دامن آبشاری و آستین بلند. پارچه کرپ سنگین با ریزش زیبا."),
    ("ماکسی دامن‌دار قرمز", "red-maxi-dress", "dresses", ["photo-1595777457583-95e059d581b8"], 3_900_000, 4_600_000, WIDE, ["قرمز", "فیروزه‌ای"], True,
     "ماکسی بلند با دامن پرچین و بالاتنهٔ جذب؛ سبک و خنک برای مهمانی‌های تابستانی."),
    ("سرهمی فیروزه‌ای", "turquoise-jumpsuit", "dresses", ["photo-1495385794356-15371f348c31"], 3_250_000, None, WIDE, ["فیروزه‌ای", "مشکی"], True,
     "سرهمی یقه‌هفت با پارچهٔ ساتن مات و کمر کمربنددار؛ یک قطعه، یک استایل کامل."),
    ("پیراهن یقه‌قایقی بنفش", "plum-off-shoulder-dress", "dresses", ["photo-1566174053879-31528523f8ae"], 4_200_000, 4_900_000, WIDE, ["بنفش", "مشکی"], False,
     "پیراهن مجلسی یقه‌قایقی با پارچهٔ کش‌دار براق که فرم بدن را زیبا نشان می‌دهد."),
    ("پیراهن گیپور سرمه‌ای", "navy-lace-dress", "dresses", ["photo-1551803091-e20673f15770"], 4_750_000, None, WIDE, ["سرمه‌ای"], False,
     "پیراهن بلند گیپور با آستین بلند و برش‌های ظریف کمر، مناسب مهمانی‌های عصرانه."),
    ("پیراهن کلوش گلدار", "red-floral-flare-dress", "dresses", ["photo-1572804013309-59a88b7e92f1"], 2_650_000, None, WIDE, ["قرمز"], False,
     "پیراهن کلوش با طرح گل‌های ریز، یقهٔ هفت و کمربند هم‌رنگ."),
    ("پیراهن گلدار تابستانی", "floral-summer-dress", "dresses", ["photo-1496747611176-843222e1e57c"], 2_350_000, 2_790_000, WIDE, ["استخوانی", "صورتی"], False,
     "پیراهن نخی سبک با طرح گل‌های آبرنگی و چاک جلو؛ همراه همیشگی سفرهای تابستانی."),
    # --- tops ---
    ("شومیز گلدوزی‌شده سفید", "embroidered-white-shirt", "tops", ["photo-1564257631407-4deb1f99d992"], 1_290_000, None, WIDE, ["سفید"], True,
     "شومیز نخی با گلدوزی‌های رنگی دست‌دوز روی سینه و آستین؛ تازه و دخترانه."),
    ("بلوز پفی صورتی", "pink-puff-blouse", "tops", ["photo-1520367745676-56196632073f"], 1_590_000, 1_850_000, WIDE, ["صورتی", "سفید"], False,
     "بلوز رمانتیک با آستین‌های پفی و طرح ریز گل؛ برای روزهایی که حال‌وهوای تازه می‌خواهی."),
    ("شومیز بلند سفید", "long-white-shirt", "tops", ["photo-1630019852942-f89202989a59"], 1_390_000, None, WIDE, ["سفید", "استخوانی"], False,
     "شومیز بلند و آزاد با پارچهٔ لینن؛ هم روی شلوار، هم به‌عنوان پیراهن کوتاه تابستانی."),
    ("تیشرت مشکی تایپوگرافی", "black-typography-tee", "tops", ["photo-1554412933-514a83d2f3c8"], 590_000, None, LETTER, ["مشکی", "سفید"], False,
     "تیشرت پنبه‌ای با چاپ تایپوگرافی ساده؛ بیسیکی که با همه‌چیز ست می‌شود."),
    ("تیشرت گرافیکی کراپ", "graphic-crop-tee", "tops", ["photo-1503342217505-b0a15ec3261c"], 690_000, None, WIDE, ["مشکی"], False,
     "تیشرت کراپ با چاپ گرافیکی و فیت آزاد؛ ترکیبش با جین روشن عالی است."),
    ("تیشرت اورسایز طرح‌دار", "oversized-print-tee", "tops", ["photo-1576566588028-4147f3842f27"], 720_000, 890_000, LETTER, ["استخوانی"], False,
     "تیشرت اورسایز با چاپ سیلک باکیفیت که با شستشو رنگ نمی‌دهد."),
    ("تیشرت قرمز استریت", "red-street-tee", "tops", ["photo-1529139574466-a303027c1d8b"], 650_000, None, LETTER, ["قرمز", "سفید"], False,
     "تیشرت آستین‌کوتاه با چاپ استریتی؛ زیر کاپشن یا تنها، همیشه به چشم می‌آید."),
    # --- pants ---
    ("شلوار راه‌راه گشاد", "striped-wide-leg-pants", "pants", ["photo-1509631179647-0177331693ae"], 1_350_000, 1_650_000, WIDE, ["مشکی", "سفید"], True,
     "شلوار پاگشاد فاق‌بلند با راه‌راه عمودی که قد را بلندتر نشان می‌دهد."),
    ("شلوار جاگر صورتی", "pink-jogger-pants", "pants", ["photo-1594633312681-425c7b97ccd1"], 1_190_000, None, WIDE, ["صورتی", "استخوانی"], False,
     "جاگر کرپ با کمر کش و جیب‌های فلپ‌دار؛ راحت مثل شلوار خانه، شیک مثل شلوار بیرون."),
    ("جین اسکینی روشن", "light-skinny-jeans", "pants", ["photo-1584370848010-d7fe6bc767ec"], 1_490_000, 1_790_000, JEANS, ["آبی جین"], False,
     "جین اسکینی کش‌دار با شستشوی روشن، فاق متوسط و پنج جیب."),
    # --- knitwear ---
    ("ست هودی و جاگر خردلی", "mustard-hoodie-set", "knitwear", ["photo-1515886657613-9f3515b0c78f"], 1_890_000, 2_300_000, WIDE, ["خردلی", "طوسی"], True,
     "ست دورس پنبه‌ای شامل هودی کراپ و جاگر؛ نرم، گرم و پرانرژی."),
    ("پلیور هفت‌رنگ", "chevron-knit-sweater", "knitwear", ["photo-1475180098004-ca77a66827be"], 1_750_000, None, LETTER, ["نارنجی", "کرم"], False,
     "پلیور بافت با طرح هفت‌هشتی و رنگ‌های گرم پاییزی؛ با بوت و شلوارک هم دیدنی است."),
    ("سویشرت نارنجی", "orange-sweatshirt", "knitwear", ["photo-1578587018452-892bacefd3f2"], 1_280_000, None, LETTER, ["نارنجی", "فیروزه‌ای", "استخوانی"], False,
     "سویشرت یقه‌گرد با پارچهٔ دورس سه‌نخ و کشباف سرآستین."),
    ("پانچو بافت کرم", "cream-knit-poncho", "knitwear", ["photo-1434389677669-e08b4cac3105"], 1_450_000, None, FREE, ["کرم"], False,
     "پانچو بافت دست‌دوز با ریشه‌های بلند؛ لایه‌ای سبک برای عصرهای خنک."),
    ("پلیور بافت طوسی", "grey-knit-sweater", "knitwear", ["photo-1556905055-8f358a7a47b2"], 1_650_000, None, LETTER, ["طوسی", "استخوانی"], False,
     "پلیور بافت درشت با الیاف نرم، یقهٔ گرد و فیت کمی آزاد."),
    # --- bags ---
    ("کیف دستی فیروزه‌ای", "turquoise-top-handle-bag", "bags", ["photo-1594223274512-ad4803739b7c"], 2_450_000, None, FREE, ["فیروزه‌ای", "مشکی"], True,
     "کیف دستی چرم با قفل طلایی و بند دوشی جداشدنی؛ رنگی که به هر استایلی جان می‌دهد."),
    ("کیف دستی قرمز کلاسیک", "red-classic-handbag", "bags", ["photo-1584917865442-de89df76afd3"], 2_890_000, 3_300_000, FREE, ["قرمز", "کرم"], True,
     "کیف دستی ساختارمند با دستهٔ کوتاه و قفل فلزی؛ همراه ثابت مهمانی‌ها و قرارهای کاری."),
    ("کیف حصیری تابستانی", "rattan-summer-bag", "bags", ["photo-1590874103328-eac38a683ce7"], 1_980_000, None, FREE, ["حصیری"], False,
     "ترکیب حصیر بافت و چرم؛ کیفی سبک برای سفر و روزهای آفتابی."),
    ("کلاچ صورتی مجلسی", "pink-party-clutch", "bags", ["photo-1566150905458-1bf1fc113f0d"], 1_350_000, None, FREE, ["صورتی", "سفید"], False,
     "کلاچ مینیمال با بند زنجیری ظریف؛ اندازه‌ای کافی برای موبایل، رژ و کارت‌ها."),
    ("کیف دوشی گلدار", "floral-tote-bag", "bags", ["photo-1591561954557-26941169b49e"], 2_250_000, None, FREE, ["کرم"], False,
     "کیف دوشی جادار با طرح گل‌های درشت و دسته‌های محکم."),
    ("کیف کوچک کروکودیلی", "croc-mini-bag", "bags", ["photo-1575032617751-6ddec2089882"], 1_690_000, 1_950_000, FREE, ["زرشکی", "مشکی"], False,
     "کیف کوچک با چرم طرح کروکودیل و دستهٔ کوتاه؛ یک اکسسوری چشم‌گیر."),
    ("کیف توت مشکی", "black-tote-bag", "bags", ["photo-1614179689702-355944cd0918"], 2_650_000, None, FREE, ["مشکی"], False,
     "کیف توت بزرگ و ساده با جای لپ‌تاپ؛ برای روزهای شلوغ کاری."),
    ("کوله‌پشتی چرم", "leather-backpack", "bags", ["photo-1622560480605-d83c853bc5c3"], 2_190_000, None, FREE, ["قهوه‌ای", "مشکی"], False,
     "کوله‌پشتی چرم با جیب جلو و بندهای قابل تنظیم؛ کاربردی و خوش‌فرم."),
    # --- accessories ---
    ("گردنبند مروارید", "pearl-necklace", "accessories", ["photo-1515562141207-7a88fb7ce338"], 1_250_000, None, FREE, ["سفید"], True,
     "گردنبند مروارید کلاسیک با قفل استیل؛ ظرافتی که هیچ‌وقت از مد نمی‌افتد."),
    ("گوشواره سنگ آبی", "blue-stone-earrings", "accessories", ["photo-1535632066927-ab7c9ab60908"], 890_000, 1_090_000, FREE, ["آبی", "نقره‌ای"], False,
     "گوشوارهٔ آویز با سنگ آبی و نگین‌های ریز؛ برای درخشش در مهمانی."),
    ("گردنبند هلال ماه", "crescent-moon-necklace", "accessories", ["photo-1599643478518-a784e5dc4c8f"], 690_000, None, FREE, ["طلایی"], False,
     "گردنبند دولایه با آویز هلال ماه و سنگ فیروزه‌ای؛ استیل ضدحساسیت با آب‌کاری طلایی."),
    ("گردنبند ظریف طلایی", "dainty-gold-necklace", "accessories", ["photo-1611652022419-a9419f74343d"], 590_000, None, FREE, ["طلایی", "نقره‌ای"], False,
     "زنجیر نازک با آویز کوچک؛ مناسب استفادهٔ هر روز."),
    ("گوشواره قلب آبی", "blue-heart-earrings", "accessories", ["photo-1617019114583-affb34d1b3cd"], 420_000, None, FREE, ["آبی"], False,
     "گوشوارهٔ کوچک با قلب کریستالی آبی؛ هدیه‌ای دلنشین."),
    ("عینک آفتابی گرد", "round-sunglasses", "accessories", ["photo-1511499767150-a48a237f0083"], 980_000, None, FREE, ["طلایی", "مشکی"], False,
     "عینک آفتابی فریم فلزی گرد با محافظ UV400؛ ترکیبی از رترو و مدرن."),
    ("ست ساعت و دستبند", "watch-bracelet-set", "accessories", ["photo-1576053139778-7e32f2ae3cfd"], 1_850_000, 2_200_000, FREE, ["طلایی", "گلبهی"], False,
     "ساعت بند حصیری استیل همراه دستبند ظریف؛ ست هدیهٔ آماده در جعبهٔ آنا گالری."),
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
                created_at=now - timedelta(days=rnd.randint(1, 60), hours=rnd.randint(0, 23)),
                images=[ProductImage(url=img(ph), sort_order=j) for j, ph in enumerate(photos)],
                variants=[
                    Variant(size=sz, color_name=c, color_hex=C[c], stock=rnd.choice([0, 2, 5, 8, 12, 20]) if rnd.random() < 0.9 else 0)
                    for c in colors
                    for sz in sizes
                ],
            )
            if all(v.stock == 0 for v in p.variants):  # every product purchasable
                p.variants[0].stock = 6
            s.add(p)

        for phone in settings.admin_phones:
            if not s.exec(select(User).where(User.phone == phone)).first():
                s.add(User(phone=phone, full_name="مدیر فروشگاه", is_admin=True))
        s.commit()
        print(f"Seeded {len(CATEGORIES)} categories and {len(PRODUCTS)} products. Admin phone(s): {settings.admin_phones}")


if __name__ == "__main__":
    seed(reset="--reset" in sys.argv)
