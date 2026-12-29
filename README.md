# Fastfood-menu

Fast-food uchun NFC menyu: mijoz stoldagi NFC belgiga telefonini tekkizadi, menyu ochiladi, zakaz Telegram'ga keladi.
«Qars Burger» — o'ylab topilgan demo nom. Taom rasmlari AI bilan chizilgan.

## Ishga tushirish (telefondan, bir marta)

1. **Vercel:** repo'ni tanlab, hech narsani o'zgartirmasdan **Deploy** bosing. Sayt ochiladi, lekin zakaz hali ketmaydi.
2. **Bot:** Telegram'da @BotFather → `/newbot` → nom bering. U bergan tokenni nusxalang (hech kimga ko'rsatmang).
3. **Token:** Vercel → loyiha → Settings → Environment Variables → nomi `BOT_TOKEN`, qiymati token → Save.
   Keyin Deployments → oxirgisi → ⋯ → **Redeploy**.
4. **Ulash:** brauzerda `https://SAYTINGIZ.vercel.app/api/setup` ni oching. «Bot ulandi» chiqishi kerak.
5. **Zakaz keladigan joy:** botni xodimlar guruhiga qo'shib, guruhda `/id` deb yozing. Kelgan raqamni (minus belgisi bilan)
   Vercel'ga `CHAT_ID` nomi bilan saqlang va yana **Redeploy** qiling.
6. Saytdan sinov zakazi bering: guruhga «✅ Qabul qilish» va «❌ Rad etish» tugmalari bilan kelishi kerak.

## NFC belgilar

Har stolga o'z havolasi yoziladi: `https://SAYTINGIZ.vercel.app/?stol=1`, `?stol=2` va hokazo.
«NFC Tools» ilovasi → Write → Add a record → URL → Write, keyin belgini telefonga tekkizing.

## Boshqa mijozga moslash

Nom, telefon, manzil, stollar soni, taom va narxlar — hammasi `menu.js` da. Rasmlar `img/` da (`taom-id.webp`), rang `app.css` boshida (`--red`).

## Texnik

Oddiy HTML/CSS/JS va Vercel funksiyalari, kutubxonasiz. Narxni server `menu.js` dan o'zi hisoblaydi. Test: `npm test`.
