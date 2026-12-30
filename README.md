# GuitarCoach

Десктопний додаток для аналізу ритму та посадки за відео гри на гітарі.

План і прогрес: [ROADMAP.md](ROADMAP.md).

## Запуск

Потрібен Node.js 22.12 або новіший.

```sh
npm install     # також завантажує Electron
npm run dev     # режим розробки з гарячим оновленням
npm run build   # збірка в out/
npm start       # запуск зібраної версії
```

## Можливості

- Вибір або перетягування локального відео; файл не залишає комп'ютер
- Відтворення зі швидкістю 0,25–1×, шкала часу
- Покадрова навігація: кнопки або клавіші `←` і `→`, пробіл вмикає відтворення та паузу
- Підготовка звуку до аналізу ритму: тривалість і піковий рівень доріжки, попередження про тишу
- Визначення атак нот: їхня кількість і час першої; удар по кількох струнах рахується як одна атака
- Темп (BPM) і час першої долі: сітка долей поруч з атаками нот на наближеній смузі під відео

Найнадійніший формат: MP4 з кодеком H.264. Підтримка HEVC (типовий запис iPhone) залежить від системи.

## Перевірка

```sh
npm run check   # типи, ESLint, Prettier, тести та збірка
npm run format  # автоматичне форматування
npm run test:watch
```

Ті самі перевірки виконує GitHub Actions на гілках `main` і `dev`.

## Структура

```
src/main        вікно Electron
src/preload     типізований міст між Electron та інтерфейсом
src/core        чиста логіка без DOM, React та Electron
src/renderer/src
  components    інтерфейс за atomic structure
    atoms       Button, Icon, Text, RangeInput…
    molecules   Timeline, RhythmStrip, NumberField…
    organisms   VideoPlayer, VideoDetails, AudioDetails, RhythmDetails, TempoSettings…
    templates   розкладки сторінок без даних
    pages       StartPage, PracticePage
  hooks         стан програвача, вибраного файлу, звуку, атаки нот, сітка долей, клавіші
  lib           допоміжні функції, витяг звуку з файлу, Web Worker для аналізу
  styles        кольори, відступи, базові стилі
```

Компонент імпортує лише нижчі рівні: `atoms` → `molecules` → `organisms` → `templates` → `pages`. Напрямок залежностей перевіряє ESLint.
Стилі лежать поруч із компонентом у `*.module.css`, значення беруться з `styles/tokens.css`.
