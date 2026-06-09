'use strict';
const { DatabaseSync } = require('node:sqlite');
const path = require('path');

const db = new DatabaseSync(path.join(__dirname, 'clinic.db'));

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS appointments (
    id         INTEGER  PRIMARY KEY AUTOINCREMENT,
    name       TEXT     NOT NULL,
    phone      TEXT     NOT NULL,
    email      TEXT,
    service    TEXT,
    message    TEXT     NOT NULL,
    status     TEXT     NOT NULL DEFAULT 'new',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS newsletter (
    id         INTEGER  PRIMARY KEY AUTOINCREMENT,
    email      TEXT     UNIQUE NOT NULL,
    name       TEXT,
    active     INTEGER  NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL DEFAULT ''
  );
`);

db.exec(`
  INSERT OR IGNORE INTO settings (key, value) VALUES ('facebook_url', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('instagram_url', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('privacy_policy', '<h1>Политика за поверителност</h1><p>Съдържанието на тази страница ще бъде попълнено от администратора.</p>');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('cookie_policy', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('about_title', 'Лекар с призвание за красиви усмивки');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('about_body', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('hero_image_url', '');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('about_image_url', '');
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS faq (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    question   TEXT    NOT NULL,
    answer     TEXT    NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed FAQ with initial content (INSERT OR IGNORE — safe to re-run)
const seedFaq = db.prepare('INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (?, ?, ?, ?)');
[
  [1, 'Как мога да запазя час?',
      'Можете да запазите час по телефон на 088 934 9423 или чрез контактната форма на сайта. Ще се свържем с вас за потвърждение в рамките на работния ден. Работим от понеделник до петък (09:00–19:00).', 1],
  [2, 'Правите ли прегледи на деца?',
      'Да, приемаме деца от 4-годишна възраст. Разполагаме с уютна среда и работим с методи, съобразени с нуждите на малкия пациент — с търпение, внимание и без стрес. Целта ни е детето да свикне с посещенията при зъболекаря като нещо позитивно.', 2],
  [3, 'Болезнено ли е лечението?',
      'Прилагаме съвременна локална анестезия, която прави процедурите практически безболезнени. При нужда използваме и допълнителни методи за управление на болката. Ако имате страх от зъболекар, споделете го — нашият екип е обучен да помогне.', 3],
  [4, 'Работите ли с НЗОК?',
      'В момента клиниката работи изцяло на частен принцип и не извършва дейност по договор с НЗОК. Приемаме плащания в брой и с карта. При по-обемни планове за лечение предлагаме удобно разсрочено плащане.', 4],
  [5, 'Колко трае профилактичният преглед?',
      'Стандартният профилактичен преглед отнема 30–45 минути, включително снимка при нужда и обсъждане на план за лечение. Препоръчваме преглед на всеки 6 месеца за поддържане на оптимално зъбно здраве.', 5],
  [6, 'Колко струва консултацията?',
      'Първоначалната консултация е безплатна. При нея д-р Атанасова оценява ситуацията, обяснява необходимото лечение и изготвя ориентировъчна ценова оферта. Без ангажименти и скрити такси.', 6],
  [7, 'Какво да правя при остър зъбобол?',
      'При остра зъбна болка се обадете на 088 934 9423. В неотложни случаи ще направим всичко възможно да ви приемем в най-кратко възможно време. Не отлагайте — острата болка изисква бърза реакция.', 7],
  [8, 'Предлагате ли разсрочено плащане?',
      'Да, при по-обемни планове за лечение предлагаме удобно разсрочено плащане без скрити такси. Детайлите се уточняват индивидуално след консултация. Свържете се с нас за най-удобния вариант.', 8],
].forEach(row => seedFaq.run(...row));

db.exec(`
  CREATE TABLE IF NOT EXISTS features (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    icon       TEXT    NOT NULL DEFAULT '⭐',
    title      TEXT    NOT NULL,
    body       TEXT    NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const seedFeature = db.prepare('INSERT OR IGNORE INTO features (id, icon, title, body, sort_order) VALUES (?, ?, ?, ?, ?)');
[
  [1, '🛡️', 'Опит и квалификация',
      'Д-р Атанасова има над 12 години клиничен опит и редовно участва в международни специализации в областта на естетичната стоматология и имплантологията.', 1],
  [2, '💙', 'Безболезнено лечение',
      'Прилагаме съвременни техники за локална анестезия и следим комфорта на всеки пациент. Болката не е неизбежна — тя е управляема.', 2],
  [3, '⚙️', 'Съвременна апаратура',
      'Дигитален рентген, интраорална камера и озонова терапия — технологии за по-точна диагностика, по-бързо лечение и по-кратко възстановяване.', 3],
  [4, '👨‍👩‍👧', 'Грижа за цялото семейство',
      'Приемаме пациенти от 4-годишна възраст. Детската стоматология е специалност, при която търпението и нежността са по-важни от всяка техника.', 4],
].forEach(row => seedFeature.run(...row));

db.exec(`
  CREATE TABLE IF NOT EXISTS services (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    icon       TEXT    NOT NULL DEFAULT '🦷',
    title      TEXT    NOT NULL,
    body       TEXT    NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const seedService = db.prepare('INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (?, ?, ?, ?, ?)');
[
  [1, '🦷', 'Ендодонтия',
      'Специализирано лечение на коренови канали при силно засегнати зъби. С ротационна апаратура и апекслокатор за максимална прецизност — запазваме зъба вместо да го вадим.', 1],
  [2, '😁', 'Ортодонция',
      'Корекция на зъбни наредби и захап при деца и възрастни. Фиксирани и мобилни апарати, изработени индивидуално за всеки пациент, с проследяване на всяка стъпка.', 2],
  [3, '✨', 'Invisalign',
      'Невидими прозрачни шини за изправяне на зъби без метален апарат. Сертифициран Invisalign провайдър — за дискретна и комфортна ортодонция с предвидим резултат.', 3],
  [4, '🧸', 'Детска стоматология',
      'Профилактика, запечатване на ями и фисури, лечение на млечни и постоянни зъби. Работим с деца от 4-годишна възраст в спокойна и приятна атмосфера.', 4],
  [5, '🔩', 'Имплантология',
      'Зъбни импланти за трайна и стабилна замяна на липсващи зъби. Пълен протокол — от консултация и поставяне до финална коронка, без скрити такси.', 5],
  [6, '💎', 'Естетична стоматология',
      'Фасети, избелване и козметична стоматология за усмивка, съобразена с вашите лицеви пропорции. Естествен резултат, трайни материали, без компромис с качеството.', 6],
].forEach(row => seedService.run(...row));

db.exec(`
  INSERT OR IGNORE INTO settings (key, value) VALUES ('experience_years', '12+');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_phone', '088 934 9423');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_address', 'ж.к. Манастирски ливади,<br>ул. „Лавски рид" 4,<br>1680 София');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_hours', 'Пон–Пет: 09:00–19:00');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_hours_note', 'Събота–Неделя: почивен ден');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('reviews_score', '4.7');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('reviews_count', '46');
`);

db.exec(`CREATE TABLE IF NOT EXISTS reviews (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  stars      INTEGER NOT NULL DEFAULT 5,
  author     TEXT    NOT NULL,
  body       TEXT    NOT NULL,
  date_label TEXT    NOT NULL DEFAULT '',
  date_iso   TEXT    NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);`);

const seedReview = db.prepare('INSERT OR IGNORE INTO reviews (id, stars, author, body, date_label, date_iso, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)');
[
  [1, 5, 'Мария Н.',
      '„Д-р Атанасова е изключителен специалист — внимателна, търпелива и обяснява всичко подробно. Лечението беше напълно безболезнено. Намерих своя зъболекар за цял живот!"',
      'март 2025', '2025-03-15', 1],
  [2, 5, 'Георги П.',
      '„Страхотна клиника! Чистота, ред и изключително мил персонал. Бях много притеснен преди посещението, но д-р Атанасова успя да ме отпусне от първата минута."',
      'февруари 2025', '2025-02-20', 2],
  [3, 5, 'Елена М.',
      '„Записах детето си тук след лоши преживявания при друг лекар. Разликата е огромна — детето излезе усмихнато и иска да дойде пак! Препоръчвам на всяко семейство."',
      'април 2025', '2025-04-05', 3],
].forEach(row => seedReview.run(...row));

module.exports = db;
