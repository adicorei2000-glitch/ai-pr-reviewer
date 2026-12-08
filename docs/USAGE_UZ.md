# AI PR Reviewer — foydalanish qo‘llanmasi

Bu repo GitHub Actions orqali Pull Request’dagi kod o‘zgarishlarini Gemini bilan tahlil qiladi va natijani PR izohiga yozadi. Sayt yoki `localhost` serveri yo‘q: ish GitHub’da PR ochilganda bajariladi.

## Nimalar kerak

- GitHub repo’da Actions yoqilgan bo‘lishi.
- Google AI Studio’dan olingan Gemini API key.
- API key tegishli Google AI Studio loyihasida `Free tier` mavjud bo‘lishi. Bepul qatlamda so‘rov limitlari bor; Google bepul qatlam so‘rovlaridan mahsulotlarini yaxshilash uchun foydalanishi mumkin. Maxfiy kodni yuborishdan oldin buni hisobga oling.

Google AI Studio’da loyihani va tier’ni **Dashboard → Projects** bo‘limidan ko‘ring; model limitlari **Dashboard → Rate Limit** bo‘limida.

## Bir marta sozlash

1. GitHub repo’da **Settings → Secrets and variables → Actions** sahifasini oching.
2. **New repository secret** ni bosing.
3. Secret nomini `GEMINI_API_KEY` deb kiriting.
4. Google AI Studio’dagi Gemini API key qiymatini kiriting va saqlang. Kalitni kodga yoki PR izohiga yozmang.

Har bir repo o‘zining `GEMINI_API_KEY` secret’iga ega bo‘lishi kerak. GitHub Actions’ni repo sozlamalarida yoqing.

GitHub tokeni avtomatik yaratiladi. Workflow `contents: read` va `pull-requests: write` ruxsatlaridan foydalanadi. Repo’ning umumiy Actions token ruxsati `read` bo‘lib qoladi.

## Qanday ishlaydi

1. PR ochilsa (`opened`), yangi commit kelsa (`synchronize`) yoki PR qayta ochilsa (`reopened`), workflow ishga tushadi.
2. GitHub API PR’dagi o‘zgargan fayllar va patchlarni beradi.
3. Regression testlari review kodining diff/qator tahlili va natija formatini tekshiradi.
4. Patchi yo‘q binar yoki juda katta fayllar tashlab ketiladi. Tahlil matni 30 000 belgigacha cheklanadi.
5. `gemini-3.1-flash-lite` modeli diffni buglar, mantiqiy xatolar, muhim chekka holatlar va xavfsizlik muammolari bo‘yicha o‘zbek tilida tekshiradi. Prompt arifmetik formulalarni, nol/manfiy qiymatlarni va chegaraviy holatlarni alohida tekshirishni so‘raydi.
6. O‘zgargan qatorga aniq biriktiriladigan topilmalar PR diffida inline izoh bo‘lib chiqadi. Har birida jiddiylik va ishonch darajasi ko‘rsatiladi. Umumiy xulosa PR suhbatidagi `AI Code Review` izohida yangilanadi.

Workflow PR kodini ishga tushirmaydi; u faqat diffni oladi va modelga yuboradi. U PR’ni tasdiqlamaydi, rad etmaydi yoki birlashtirmaydi. AI ayrim xatolarni o‘tkazib yuborishi yoki noto‘g‘ri fikr berishi mumkin, shuning uchun kodni inson ham ko‘rib chiqishi kerak.

## Boshqa repoda ishlatish

1. `review.py`, `tests/` papkasi va `.github/workflows/ai-code-review.yml` faylini shu yo‘llar bilan o‘z repo’ingizga ko‘chiring.
2. Mavjud `requirements.txt` ichiga `requests` va `google-genai` paketlarini qo‘shing. Agar fayl bo‘lmasa, ushbu repo’dagi `requirements.txt`ni ko‘chirishingiz mumkin.
3. Repo sozlamalarida o‘zingizning `GEMINI_API_KEY` secret’ingizni yarating.
4. GitHub Actions yoqilganini tekshirib, kichik sinov PR oching. **Actions** sahifasidagi run va PR’dagi izohni ko‘ring.

## Sinab ko‘rish

PR oching yoki mavjud PR’ga kichik commit qo‘shing. **Actions** bo‘limida `AI Code Review` ishga tushganini, PR sahifasida esa `AI Code Review` izohi paydo bo‘lganini tekshiring.

## Muammo chiqsa

| Xabar yoki holat | Tekshiriladigan narsa |
| --- | --- |
| `No API key was provided` | Repo secret nomi aynan `GEMINI_API_KEY` ekanini va secret saqlanganini tekshiring. |
| `API_KEY_INVALID` | AI Studio’dan to‘g‘ri Gemini API key’ni ko‘chirib, secret qiymatini yangilang. Kalitni chatga yubormang. |
| `503 UNAVAILABLE` | Model vaqtincha band bo‘lishi mumkin. Birozdan keyin Actions run’ni qayta ishga tushiring. |
| `429` yoki quota xatosi | AI Studio **Dashboard → Rate Limit** bo‘limida Free tier uchun loyiha/model limitlarini tekshiring. |
| PR izohida `403 Resource not accessible by integration` | Workflow’da `pull-requests: write` borligini tekshiring. |
| `patch` topilmadi | Binary fayl yoki GitHub patch qaytarmagan o‘zgarish bo‘lishi mumkin; bu holatda reviewer izohida xabar beradi. |

## Sozlamalar

Workflow fayli: [`.github/workflows/ai-code-review.yml`](../.github/workflows/ai-code-review.yml)

- Modelni `GEMINI_MODEL` qiymatidan almashtirish mumkin.
- Diff limiti `review.py` ichidagi `MAX_DIFF_CHARS` orqali boshqariladi.
- `GEMINI_API_KEY` ni hech qachon repo fayliga commit qilmang.
- Inline izohlar faqat AI ko‘rsatgan qator PR diffida o‘zgargan qator bo‘lsa joylanadi. Topilma qatorga biriktirilmasa, umumiy xulosada ko‘rsatiladi.

Bepul Gemini API tarifi, limitlari va ma’lumotlardan foydalanish haqida [Google AI Studio narxlar sahifasida](https://ai.google.dev/gemini-api/docs/pricing) o‘qing.
