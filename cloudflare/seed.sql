-- Settings
INSERT OR IGNORE INTO settings (key, value) VALUES ('facebook_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('instagram_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('privacy_policy', '<h1>Политика за поверителност</h1><p>Съдържанието на тази страница ще бъде попълнено от администратора.</p>');
INSERT OR IGNORE INTO settings (key, value) VALUES ('cookie_policy', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('about_title', 'Лекар с призвание за красиви усмивки');
INSERT OR IGNORE INTO settings (key, value) VALUES ('about_body', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('hero_image_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('about_image_url', '');
INSERT OR IGNORE INTO settings (key, value) VALUES ('experience_years', '12+');
INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_phone', '088 934 9423');
INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_address', 'ж.к. Манастирски ливади,<br>ул. „Лавски рид" 4,<br>1680 София');
INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_hours', 'Пон–Пет: 09:00–19:00');
INSERT OR IGNORE INTO settings (key, value) VALUES ('contact_hours_note', 'Събота–Неделя: почивен ден');
INSERT OR IGNORE INTO settings (key, value) VALUES ('reviews_score', '4.7');
INSERT OR IGNORE INTO settings (key, value) VALUES ('reviews_count', '46');

-- FAQ
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (1, 'Как мога да запазя час?', 'Можете да запазите час по телефон на 088 934 9423 или чрез контактната форма на сайта. Ще се свържем с вас за потвърждение в рамките на работния ден. Работим от понеделник до петък (09:00–19:00).', 1);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (2, 'Правите ли прегледи на деца?', 'Да, приемаме деца от 4-годишна възраст. Разполагаме с уютна среда и работим с методи, съобразени с нуждите на малкия пациент — с търпение, внимание и без стрес. Целта ни е детето да свикне с посещенията при зъболекаря като нещо позитивно.', 2);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (3, 'Болезнено ли е лечението?', 'Прилагаме съвременна локална анестезия, която прави процедурите практически безболезнени. При нужда използваме и допълнителни методи за управление на болката. Ако имате страх от зъболекар, споделете го — нашият екип е обучен да помогне.', 3);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (4, 'Работите ли с НЗОК?', 'В момента клиниката работи изцяло на частен принцип и не извършва дейност по договор с НЗОК. Приемаме плащания в брой и с карта. При по-обемни планове за лечение предлагаме удобно разсрочено плащане.', 4);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (5, 'Колко трае профилактичният преглед?', 'Стандартният профилактичен преглед отнема 30–45 минути, включително снимка при нужда и обсъждане на план за лечение. Препоръчваме преглед на всеки 6 месеца за поддържане на оптимално зъбно здраве.', 5);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (6, 'Колко струва консултацията?', 'Първоначалната консултация е безплатна. При нея д-р Атанасова оценява ситуацията, обяснява необходимото лечение и изготвя ориентировъчна ценова оферта. Без ангажименти и скрити такси.', 6);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (7, 'Какво да правя при остър зъбобол?', 'При остра зъбна болка се обадете на 088 934 9423. В неотложни случаи ще направим всичко възможно да ви приемем в най-кратко възможно време. Не отлагайте — острата болка изисква бърза реакция.', 7);
INSERT OR IGNORE INTO faq (id, question, answer, sort_order) VALUES (8, 'Предлагате ли разсрочено плащане?', 'Да, при по-обемни планове за лечение предлагаме удобно разсрочено плащане без скрити такси. Детайлите се уточняват индивидуално след консултация. Свържете се с нас за най-удобния вариант.', 8);

-- Features
INSERT OR IGNORE INTO features (id, icon, title, body, sort_order) VALUES (1, '🛡️', 'Опит и квалификация', 'Д-р Атанасова има над 12 години клиничен опит и редовно участва в международни специализации в областта на естетичната стоматология и имплантологията.', 1);
INSERT OR IGNORE INTO features (id, icon, title, body, sort_order) VALUES (2, '💙', 'Безболезнено лечение', 'Прилагаме съвременни техники за локална анестезия и следим комфорта на всеки пациент. Болката не е неизбежна — тя е управляема.', 2);
INSERT OR IGNORE INTO features (id, icon, title, body, sort_order) VALUES (3, '⚙️', 'Съвременна апаратура', 'Дигитален рентген, интраорална камера и озонова терапия — технологии за по-точна диагностика, по-бързо лечение и по-кратко възстановяване.', 3);
INSERT OR IGNORE INTO features (id, icon, title, body, sort_order) VALUES (4, '👨‍👩‍👧', 'Грижа за цялото семейство', 'Приемаме пациенти от 4-годишна възраст. Детската стоматология е специалност, при която търпението и нежността са по-важни от всяка техника.', 4);

-- Services
INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (1, '🦷', 'Ендодонтия', 'Специализирано лечение на коренови канали при силно засегнати зъби. С ротационна апаратура и апекслокатор за максимална прецизност — запазваме зъба вместо да го вадим.', 1);
INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (2, '😁', 'Ортодонция', 'Корекция на зъбни наредби и захап при деца и възрастни. Фиксирани и мобилни апарати, изработени индивидуално за всеки пациент, с проследяване на всяка стъпка.', 2);
INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (3, '✨', 'Invisalign', 'Невидими прозрачни шини за изправяне на зъби без метален апарат. Сертифициран Invisalign провайдър — за дискретна и комфортна ортодонция с предвидим резултат.', 3);
INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (4, '🧸', 'Детска стоматология', 'Профилактика, запечатване на ями и фисури, лечение на млечни и постоянни зъби. Работим с деца от 4-годишна възраст в спокойна и приятна атмосфера.', 4);
INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (5, '🔩', 'Имплантология', 'Зъбни импланти за трайна и стабилна замяна на липсващи зъби. Пълен протокол — от консултация и поставяне до финална коронка, без скрити такси.', 5);
INSERT OR IGNORE INTO services (id, icon, title, body, sort_order) VALUES (6, '💎', 'Естетична стоматология', 'Фасети, избелване и козметична стоматология за усмивка, съобразена с вашите лицеви пропорции. Естествен резултат, трайни материали, без компромис с качеството.', 6);

-- Reviews
INSERT OR IGNORE INTO reviews (id, stars, author, body, date_label, date_iso, sort_order) VALUES (1, 5, 'Мария Н.', '„Д-р Атанасова е изключителен специалист — внимателна, търпелива и обяснява всичко подробно. Лечението беше напълно безболезнено. Намерих своя зъболекар за цял живот!"', 'март 2025', '2025-03-15', 1);
INSERT OR IGNORE INTO reviews (id, stars, author, body, date_label, date_iso, sort_order) VALUES (2, 5, 'Георги П.', '„Страхотна клиника! Чистота, ред и изключително мил персонал. Бях много притеснен преди посещението, но д-р Атанасова успя да ме отпусне от първата минута."', 'февруари 2025', '2025-02-20', 2);
INSERT OR IGNORE INTO reviews (id, stars, author, body, date_label, date_iso, sort_order) VALUES (3, 5, 'Елена М.', '„Записах детето си тук след лоши преживявания при друг лекар. Разликата е огромна — детето излезе усмихнато и иска да дойде пак! Препоръчвам на всяко семейство."', 'април 2025', '2025-04-05', 3);
