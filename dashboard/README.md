# Review Studio

Mahalliy kod review ilovasi. Repo papkasini ochish, GitHub’dan klonlash, pull request o‘zgarishlarini ko‘rish va tanlangan AI modeli bilan mantiqiy xatolarni tekshirish mumkin.

## Ishga tushirish

Python 3.10+ va Git kerak. Terminalda ushbu papkaga o‘ting va quyidagini bajaring.

    python3 server.py

Brauzerda http://127.0.0.1:8080 manzilini oching.

## Foydalanish

1. **AI modellari** bo‘limida Gemini, Claude yoki OpenAI’ni tanlang. API kalitini kiriting va **Ulash va modellarni yuklash** tugmasini bosing.
2. Model nomini tanlang yoki yozing va faol modelni saqlang. Provayderlar orasida shu bo‘limdan almashish mumkin.
3. **Repolar** bo‘limida mahalliy Git papkasini oching, GitHub havolasini klonlang yoki PR havolasini kiriting.
4. O‘zgarishlarni yoki faylni tanlang, ko‘ring va **AI review** tugmasini bosing. Natija **Review tarixi** bo‘limida saqlanadi.

GitHub’dagi private PR’ni ochish va PR’ga izoh yuborish uchun GitHub CLI (gh) hisobga kirgan bo‘lishi kerak. Public PR uchun GitHub’ning ochiq API’sidan foydalanish mumkin. Review natijasidagi **GitHub’ga izoh yuborish** tugmasi tasdiqdan so‘ng izoh joylaydi.

## Ma’lumotlar va cheklovlar

- API kalitlari server xotirasida saqlanadi. Server qayta ishga tushganda ularni qayta ulang.
- Repo yo‘llari, model tanlovi va review natijalari .data/workspace.json faylida saqlanadi. Klonlar .data/repos ichiga joylanadi.
- AI review tanlangan kodni tanlangan provayderga yuboradi. API foydalanishi provayder hisobiga bog‘liq. Katta o‘zgarishlar bir nechta so‘rovga bo‘linadi.
- Natijalar ilovada ko‘rsatiladi. GitHub’ga izoh faqat tugma bosilib, tasdiqlanganda yuboriladi.
