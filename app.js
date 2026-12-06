// Штучний інтелект і суспільство • 10 клас
// Новорічний інтерактивний освітній вебсайт
// Автоматичний підрахунок результатів (100 балів):
//   - Сторінка 2: 5 симуляторів × 4 бали = 20 балів
//   - Сторінка 3: 4 практичні завдання × 7 балів = 28 балів
//   - Сторінка 4: 32 тестові завдання = 52 бали:
//       * 18 тестів з однією відповіддю × 1.5 б. = 27 балів
//       * 5 завдань на співвідношення × 2 б. = 10 балів
//       * 5 завдань з відкритою відповіддю × 1.5 б. = 7.5 бала
//       * 4 завдання на перевірку ШІ (AI Fact-Check) × 1.875 б. = 7.5 бала
//   - Разом: 20 + 28 + 52 = 100 балів

const STORAGE_KEY = 'ai_society_10grade_newyear_v1';

const defaultState = {
    studentName: '',
    studentClass: '',
    simulators: {
        s1: { completed: false, details: '' },
        s2: { completed: false, details: '' },
        s3: { completed: false, details: '' },
        s4: { completed: false, details: '' },
        s5: { completed: false, details: '' }
    },
    practice: {
        p1: { completed: false, answer: '' },
        p2: { completed: false, answer: '' },
        p3: { completed: false, answer: '' },
        p4: { completed: false, answer: '' }
    },
    quiz: {
        submitted: false,
        single: {},
        match: {},
        open: {},
        aicheck: {},
        score: 0
    }
};

function loadState() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return JSON.parse(JSON.stringify(defaultState));
        const parsed = JSON.parse(raw);
        return {
            ...defaultState,
            ...parsed,
            simulators: { ...defaultState.simulators, ...(parsed.simulators || {}) },
            practice: { ...defaultState.practice, ...(parsed.practice || {}) },
            quiz: {
                ...defaultState.quiz,
                ...(parsed.quiz || {}),
                single: (parsed.quiz && parsed.quiz.single) || {},
                match: (parsed.quiz && parsed.quiz.match) || {},
                open: (parsed.quiz && parsed.quiz.open) || {},
                aicheck: (parsed.quiz && parsed.quiz.aicheck) || {}
            }
        };
    } catch (e) {
        return JSON.parse(JSON.stringify(defaultState));
    }
}

function saveState(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function resetAllProgress() {
    if (confirm('Скинути ПІБ, клас та всі результати проходження?')) {
        localStorage.removeItem(STORAGE_KEY);
        window.location.href = 'index.html';
    }
}

function calculateTotalScores(state) {
    let simPoints = 0;
    let simCount = 0;
    ['s1', 's2', 's3', 's4', 's5'].forEach(k => {
        if (state.simulators[k] && state.simulators[k].completed) {
            simPoints += 4;
            simCount += 1;
        }
    });

    let pracPoints = 0;
    let pracCount = 0;
    ['p1', 'p2', 'p3', 'p4'].forEach(k => {
        if (state.practice[k] && state.practice[k].completed) {
            pracPoints += 7;
            pracCount += 1;
        }
    });

    const quizPoints = state.quiz.submitted ? Number(state.quiz.score) : 0;
    const totalPoints = Number((simPoints + pracPoints + quizPoints).toFixed(2));
    const grade12 = Math.min(12, Math.max(1, Math.round((totalPoints / 100) * 12)));

    return {
        simPoints,
        simMax: 20,
        simCount,
        pracPoints,
        pracMax: 28,
        pracCount,
        quizPoints,
        quizMax: 52,
        totalPoints,
        totalMax: 100,
        grade12
    };
}

function updateHeaderInfo() {
    const state = loadState();
    const sEl = document.getElementById('header-student-info');
    if (sEl) {
        sEl.textContent = (state.studentName && state.studentClass)
            ? `${state.studentName} (${state.studentClass})`
            : 'Не вказано';
    }
    const scEl = document.getElementById('header-score-info');
    if (scEl) {
        const sc = calculateTotalScores(state);
        scEl.textContent = `${sc.totalPoints} / 100 балів`;
    }
}

/* ==================== СТОРІНКА 1: ПІБ ТА КЛАС ==================== */
function initPage1() {
    const state = loadState();
    const nameInput = document.getElementById('student-name');
    const classSelect = document.getElementById('student-class');
    const form = document.getElementById('student-form');
    const statusBox = document.getElementById('registration-status');

    if (nameInput && state.studentName) nameInput.value = state.studentName;
    if (classSelect && state.studentClass) classSelect.value = state.studentClass;

    if (statusBox && state.studentName && state.studentClass) {
        statusBox.innerHTML = `<div class="feedback-msg success" style="display:block;">
            Ви зареєстровані: <strong>${state.studentName}</strong>, клас <strong>${state.studentClass}</strong>. Можна переходити до теорії та симуляторів!
        </div>`;
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const nVal = nameInput.value.trim();
            const cVal = classSelect.value.trim();

            if (nVal.length < 3) {
                alert('Будь ласка, введіть прізвище та ім’я учня.');
                return;
            }
            if (!cVal) {
                alert('Будь ласка, оберіть ваш клас.');
                return;
            }

            const cur = loadState();
            cur.studentName = nVal;
            cur.studentClass = cVal;
            saveState(cur);
            updateHeaderInfo();
            window.location.href = 'theory_simulators.html';
        });
    }
}

/* ==================== СТОРІНКА 2: ТЕОРІЯ ТА 5 СИМУЛЯТОРІВ (20 балів) ==================== */
function initTheorySimulatorsPage() {
    const state = loadState();

    // Симулятор 1: Конструктор формули ідеального промпту (Роль + Завдання + Контекст + Формат)
    const s1Btn = document.getElementById('sim1-run');
    const s1Fb = document.getElementById('sim1-fb');
    const s1Out = document.getElementById('sim1-output');
    if (s1Btn) {
        if (state.simulators.s1.completed) {
            s1Fb.className = 'feedback-msg success';
            s1Fb.textContent = 'Симулятор 1 виконано! Формулу промпту (Роль + Завдання + Контекст + Формат) зібрано. (+4 бали)';
        }
        s1Btn.addEventListener('click', () => {
            const role = document.getElementById('sim1-role').value;
            const task = document.getElementById('sim1-task').value;
            const ctx = document.getElementById('sim1-context').value;
            const fmt = document.getElementById('sim1-format').value;

            if (!role || !task || !ctx || !fmt) {
                s1Fb.className = 'feedback-msg error';
                s1Fb.textContent = 'Оберіть усі 4 компоненти промпту (Роль, Завдання, Контекст і Формат), щоб отримати якісний результат ШІ.';
                return;
            }
            s1Out.style.display = 'block';
            s1Out.textContent = `Згенерований системний промпт:
«Ти — ${role}. Твоє завдання: ${task}. Контекст аудиторії: ${ctx}. Подай відповідь у форматі: ${fmt}.»`;

            const cur = loadState();
            cur.simulators.s1 = { completed: true, details: `${role} | ${fmt}` };
            saveState(cur);
            updateHeaderInfo();
            s1Fb.className = 'feedback-msg success';
            s1Fb.textContent = 'Чудово! Зібрано повноцінний структурований промпт з усіх 4 елементів. (+4 бали)';
        });
    }

    // Симулятор 2: Студія мультимедійних ШІ-промптів (Content Master: текст / зображення / аудіо-відео)
    const s2Btn = document.getElementById('sim2-run');
    const s2Fb = document.getElementById('sim2-fb');
    const s2Out = document.getElementById('sim2-output');
    if (s2Btn) {
        if (state.simulators.s2.completed) {
            s2Fb.className = 'feedback-msg success';
            s2Fb.textContent = 'Симулятор 2 виконано! Мультимедійний сценарій згенеровано. (+4 бали)';
        }
        s2Btn.addEventListener('click', () => {
            const mediaType = document.getElementById('sim2-type').value;
            const style = document.getElementById('sim2-style').value;
            const topic = document.getElementById('sim2-topic').value.trim();

            if (topic.length < 4) {
                s2Fb.className = 'feedback-msg error';
                s2Fb.textContent = 'Введіть тему мультимедійного продукту (щонайменше 4 символи).';
                return;
            }
            s2Out.style.display = 'block';
            s2Out.textContent = `Параметри генерації [${mediaType}]:
• Тема: «${topic}»
• Стилістика та налаштування: ${style}
• Рекомендований пайплайн: Текстовий сценарій (LLM) → Візуалізація (Image/Video Gen) → Озвучення та монтаж.`;

            const cur = loadState();
            cur.simulators.s2 = { completed: true, details: `${mediaType}: ${topic}` };
            saveState(cur);
            updateHeaderInfo();
            s2Fb.className = 'feedback-msg success';
            s2Fb.textContent = 'Відмінно! Налаштовано генерацію мультимедійного контенту за допомогою ШІ. (+4 бали)';
        });
    }

    // Симулятор 3: Life Management — ШІ-планувальник підготовки до проєкту
    const s3Btn = document.getElementById('sim3-run');
    const s3Fb = document.getElementById('sim3-fb');
    const s3Out = document.getElementById('sim3-output');
    if (s3Btn) {
        if (state.simulators.s3.completed) {
            s3Fb.className = 'feedback-msg success';
            s3Fb.textContent = 'Симулятор 3 виконано! Персональний тайм-план із ШІ побудовано. (+4 бали)';
        }
        s3Btn.addEventListener('click', () => {
            const goal = document.getElementById('sim3-goal').value.trim();
            const hours = Number(document.getElementById('sim3-hours').value);
            const method = document.getElementById('sim3-method').value;

            if (goal.length < 4 || !hours || hours < 1) {
                s3Fb.className = 'feedback-msg error';
                s3Fb.textContent = 'Вкажіть навчальну ціль та кількість годин (від 1 до 20).';
                return;
            }
            const blocks = Math.max(2, Math.round((hours * 60) / 30));
            s3Out.style.display = 'block';
            s3Out.textContent = `ШІ-розклад за методикою «${method}»:
• Ціль: ${goal}
• Загальний бюджет часу: ${hours} год (${blocks} фокус-сесій)
• Етап 1 (30% часу): Пошук та перевірка джерел через Perplexity / NotebookLM
• Етап 2 (50% часу): Створення структури та чернетки
• Етап 3 (20% часу): Самоперевірка та фінальне оформлення.`;

            const cur = loadState();
            cur.simulators.s3 = { completed: true, details: `${goal} (${hours} год)` };
            saveState(cur);
            updateHeaderInfo();
            s3Fb.className = 'feedback-msg success';
            s3Fb.textContent = 'Супер! ШІ-планувальник розбив ваше завдання на керовані етапи. (+4 бали)';
        });
    }

    // Симулятор 4: Цифрова синергія — конструктор ланцюжка ШІ-інструментів (Workflow)
    const s4Btn = document.getElementById('sim4-run');
    const s4Fb = document.getElementById('sim4-fb');
    const s4Out = document.getElementById('sim4-output');
    if (s4Btn) {
        if (state.simulators.s4.completed) {
            s4Fb.className = 'feedback-msg success';
            s4Fb.textContent = 'Симулятор 4 виконано! Робочий процес із 3 ШІ-інструментів побудовано правильно. (+4 бали)';
        }
        s4Btn.addEventListener('click', () => {
            const step1 = document.getElementById('sim4-step1').value;
            const step2 = document.getElementById('sim4-step2').value;
            const step3 = document.getElementById('sim4-step3').value;

            if (step1 === 'research' && step2 === 'visual' && step3 === 'video') {
                s4Out.style.display = 'block';
                s4Out.textContent = 'Ідеальна цифрова синергія:
Крок 1: Perplexity / ChatGPT (пошук фактів і написання сценарію)
   ↓
Крок 2: Midjourney / Leonardo AI (генерація ілюстрацій в єдиному стилі)
   ↓
Крок 3: Runway / CapCut AI / ElevenLabs (анімація, озвучка та монтаж відео)';

                const cur = loadState();
                cur.simulators.s4 = { completed: true, details: 'Пошук → Візуал → Відео/Аудіо' };
                saveState(cur);
                updateHeaderInfo();
                s4Fb.className = 'feedback-msg success';
                s4Fb.textContent = 'Браво! Логічна послідовність мультимодального пайплайну працює бездоганно. (+4 бали)';
            } else {
                s4Fb.className = 'feedback-msg error';
                s4Fb.textContent = 'Перевірте логіку робочого процесу: спочатку аналіз інформації та сценарій (Крок 1), далі генерація зображень (Крок 2), і наприкінці — відео та озвучення (Крок 3).';
            }
        });
    }

    // Симулятор 5: Детектор приватності та безпеки (фільтрація персональних даних перед відправкою в ШІ)
    const s5Container = document.getElementById('sim5-chips');
    const s5Btn = document.getElementById('sim5-run');
    const s5Fb = document.getElementById('sim5-fb');
    const s5Tokens = [
        { id: 't1', text: 'Номер банківської картки та CVV', danger: true },
        { id: 't2', text: 'Тема шкільного проєкту з біології', danger: false },
        { id: 't3', text: 'Домашня адреса та номер телефону', danger: true },
        { id: 't4', text: 'Пароль від електронної пошти', danger: true },
        { id: 't5', text: 'Прохання пояснити закон Ома простими словами', danger: false },
        { id: 't6', text: 'Фото паспорта / свідоцтва про народження', danger: true }
    ];

    if (s5Container && s5Btn) {
        const selectedDanger = new Set();
        s5Container.innerHTML = s5Tokens.map(t =>
            `<button type="button" class="chip-btn" data-id="${t.id}">${t.text}</button>`
        ).join('');

        s5Container.querySelectorAll('.chip-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.dataset.id;
                if (selectedDanger.has(id)) {
                    selectedDanger.delete(id);
                    btn.classList.remove('selected');
                } else {
                    selectedDanger.add(id);
                    btn.classList.add('selected');
                }
            });
        });

        if (state.simulators.s5.completed) {
            s5Fb.className = 'feedback-msg success';
            s5Fb.textContent = 'Симулятор 5 виконано! Усі 4 види конфіденційних даних заблоковано від передачі в ШІ. (+4 бали)';
        }

        s5Btn.addEventListener('click', () => {
            const expected = ['t1', 't3', 't4', 't6'];
            const isExact = expected.every(id => selectedDanger.has(id)) && selectedDanger.size === expected.length;
            if (isExact) {
                const cur = loadState();
                cur.simulators.s5 = { completed: true, details: 'Захищено 4 категорії персональних даних' };
                saveState(cur);
                updateHeaderInfo();
                s5Fb.className = 'feedback-msg success';
                s5Fb.textContent = 'Безпека на 100%! Ви точно виокремили всі персональні та конфіденційні дані, які не можна вводити у публічні ШІ-сервіси. (+4 бали)';
            } else {
                s5Fb.className = 'feedback-msg error';
                s5Fb.textContent = 'Потрібно виділити рівно 4 небезпечні елементи: банківську картку, домашню адресу/телефон, пароль та фото документів.';
            }
        });
    }
}

/* ==================== СТОРІНКА 3: ПРАКТИЧНІ ЗАВДАННЯ ЗА ВСІМА 3 РОЗДІЛАМИ (28 балів) ==================== */
function initPracticePage() {
    const state = loadState();

    ['p1', 'p2', 'p3', 'p4'].forEach(pid => {
        const ta = document.getElementById(`ans-${pid}`);
        const fb = document.getElementById(`fb-${pid}`);
        if (ta && state.practice[pid]?.answer) {
            ta.value = state.practice[pid].answer;
        }
        if (state.practice[pid]?.completed && fb) {
            fb.className = 'feedback-msg success';
            fb.textContent = 'Практичне завдання зараховано! (+7 балів)';
        }
        const hBtn = document.getElementById(`hint-btn-${pid}`);
        const hBox = document.getElementById(`hint-${pid}`);
        if (hBtn && hBox) {
            hBtn.addEventListener('click', () => {
                hBox.style.display = hBox.style.display === 'block' ? 'none' : 'block';
            });
        }
    });

    // Практична 1 (Розділ 1: Мистецтво промпту)
    const btnP1 = document.getElementById('check-p1');
    if (btnP1) {
        btnP1.addEventListener('click', () => {
            const text = document.getElementById('ans-p1').value.trim();
            const lower = text.toLowerCase();
            const fb = document.getElementById('fb-p1');

            const hasRole = /(ти|ді[йя]|уяви|роль|викладач|експерт|ментор|гід|консультант|репетитор)/.test(lower);
            const hasAudience = /(10|десят|школяр|учн|підліт|простими словами|зрозуміл)/.test(lower);
            const hasFormat = /(таблиц|спис|пункт|план|приклад|крок|порівнян|схем)/.test(lower);

            if (text.length >= 45 && hasRole && hasAudience && hasFormat) {
                const cur = loadState();
                cur.practice.p1 = { completed: true, answer: text };
                saveState(cur);
                updateHeaderInfo();
                fb.className = 'feedback-msg success';
                fb.textContent = 'Практична робота 1 виконана на відмінно! Промпт містить роль, контекст аудиторії та чіткий формат відповіді. (+7 балів)';
            } else {
                fb.className = 'feedback-msg error';
                fb.textContent = 'Доповніть промпт (мінімум 45 символів): вкажіть роль ШІ («Ти — ...»), уточніть аудиторію («для учнів 10 класу») та задайте формат («у вигляді таблиці / списку з 5 пунктів»).';
            }
        });
    }

    // Практична 2 (Розділ 2: Створення мультимедійного продукту з використанням ШІ)
    const btnP2 = document.getElementById('check-p2');
    if (btnP2) {
        btnP2.addEventListener('click', () => {
            const text = document.getElementById('ans-p2').value.trim();
            const lower = text.toLowerCase();
            const fb = document.getElementById('fb-p2');

            const hasTextAI = /(текст|сценарій|chatgpt|claude|gemini|іде[їй])/.test(lower);
            const hasVisualAI = /(зображен|картин|ілюстрац|midjourney|leonardo|dall|canva|відео|анімац|runway|pika|kling)/.test(lower);
            const hasAudioAI = /(аудіо|звук|озвуч|голос|музик|elevenlabs|suno|udio)/.test(lower);

            if (text.length >= 55 && hasTextAI && hasVisualAI && hasAudioAI) {
                const cur = loadState();
                cur.practice.p2 = { completed: true, answer: text };
                saveState(cur);
                updateHeaderInfo();
                fb.className = 'feedback-msg success';
                fb.textContent = 'Практична робота 2 зарахована! Ви описали повний мультимедійний цикл: текст, візуал та аудіо. (+7 балів)';
            } else {
                fb.className = 'feedback-msg error';
                fb.textContent = 'Опишіть поєднання трьох складових мультимедійного проєкту (мінімум 55 символів): 1) генерація тексту/сценарію, 2) створення зображень чи відео, 3) генерація аудіо/озвучення.';
            }
        });
    }

    // Практична 3 (Розділ 3: Аналіз ШІ-контенту: достовірність, авторство та безпека)
    const btnP3 = document.getElementById('check-p3');
    if (btnP3) {
        btnP3.addEventListener('click', () => {
            const text = document.getElementById('ans-p3').value.trim();
            const lower = text.toLowerCase();
            const fb = document.getElementById('fb-p3');

            const hasFactCheck = /(перевір|джерел|факт|галюцинац|достовір|помил)/.test(lower);
            const hasEthics = /(доброчесн|автор|посилан|плагіат|вказувати|використан)/.test(lower);
            const hasSafety = /(безпек|персональн|приват|дані|конфіденц)/.test(lower);

            if (text.length >= 55 && hasFactCheck && hasEthics && hasSafety) {
                const cur = loadState();
                cur.practice.p3 = { completed: true, answer: text };
                saveState(cur);
                updateHeaderInfo();
                fb.className = 'feedback-msg success';
                fb.textContent = 'Практична робота 3 виконана! Ви провели комплексний аналіз за критеріями достовірності, академічної доброчесності та безпеки. (+7 балів)';
            } else {
                fb.className = 'feedback-msg error';
                fb.textContent = 'Розкрийте в аналізі всі 3 аспекти (мінімум 55 символів): 1) перевірку фактів і джерел (галюцинації ШІ), 2) авторське право й академічну доброчесність, 3) захист персональних даних.';
            }
        });
    }

    // Практична 4 (Розділи 2–3: Цифрова синергія та Life Management)
    const btnP4 = document.getElementById('check-p4');
    if (btnP4) {
        btnP4.addEventListener('click', () => {
            const text = document.getElementById('ans-p4').value.trim();
            const lower = text.toLowerCase();
            const fb = document.getElementById('fb-p4');

            const hasPlan = /(план|тайм|розклад|етап|крок|дедлайн|пріоритет|помодоро|pomodoro)/.test(lower);
            const hasTools = /(інструмент|сервіс|notion|chatgpt|gemini|perplexity|notebooklm|canva|синерг)/.test(lower);

            if (text.length >= 50 && hasPlan && hasTools) {
                const cur = loadState();
                cur.practice.p4 = { completed: true, answer: text };
                saveState(cur);
                updateHeaderInfo();
                fb.className = 'feedback-msg success';
                fb.textContent = 'Практична робота 4 зарахована! Ви спроєктували ефективну систему планування та цифрової синергії ШІ. (+7 балів)';
            } else {
                fb.className = 'feedback-msg error';
                fb.textContent = 'Опишіть план підготовки до підсумкового проєкту (мінімум 50 символів), вказавши конкретні етапи/тайм-менеджмент та зв’язку ШІ-інструментів.';
            }
        });
    }
}

/* ==================== СТОРІНКА 4: 32 ТЕСТОВІ ЗАВДАННЯ (52 бали) ==================== */
// Структура оцінювання 32 тестів (разом 52 бали):
//   - Частина 1: 18 тестів з однією правильною відповіддю × 1.5 б. = 27 балів
//   - Частина 2: 5 завдань на співвідношення × 2 б. = 10 балів
//   - Частина 3: 5 завдань з відкритою відповіддю × 1.5 б. = 7.5 бала
//   - Частина 4: 4 завдання на перевірку відповіді ШІ (фактчекінг / критичне мислення) × 1.875 б. = 7.5 бала
//   - Усього: 18 + 5 + 5 + 4 = 32 завдання; 27 + 10 + 7.5 + 7.5 = 52 бали!

const SINGLE_QUESTIONS = [
    {
        id: 'q1',
        points: 1.5,
        question: '1. Що таке генеративний штучний інтелект (Generative AI)?',
        options: [
            'Програма лише для сортування числових таблиць за зростанням',
            'Технологія ШІ, здатна створювати новий контент (тексти, зображення, аудіо, відео, код) на основі вивчених закономірностей',
            'Антивірусний сканер операційної системи',
            'Апаратний процесор для охолодження ноутбука'
        ],
        correct: 1
    },
    {
        id: 'q2',
        points: 1.5,
        question: '2. Яке явище називають «галюцинацією» великої мовної моделі (LLM)?',
        options: [
            'Перегрів відеокарти під час рендерингу',
            'Генерацію впевненої, але фактично неправдивої або вигаданої інформації',
            'Автоматичний переклад тексту на англійську мову',
            'Збереження історії чату в хмарному сховищі'
        ],
        correct: 1
    },
    {
        id: 'q3',
        points: 1.5,
        question: '3. Що таке промпт (prompt) у взаємодії зі штучним інтелектом?',
        options: [
            'Текстовий запит, інструкція або опис завдання, який користувач передає ШІ-моделі',
            'Пароль доступу до Wi-Fi роутера',
            'Розширення графічного файлу без стиснення',
            'Системна помилка браузера'
        ],
        correct: 0
    },
    {
        id: 'q4',
        points: 1.5,
        question: '4. Яка техніка промптингу передбачає надання моделі кількох прикладів бажаної відповіді перед основним запитом?',
        options: [
            'Zero-shot prompting (без прикладів)',
            'Few-shot prompting (навчання на кількох прикладах)',
            'Brute-force attack',
            'Auto-save mode'
        ],
        correct: 1
    },
    {
        id: 'q5',
        points: 1.5,
        question: '5. Для чого у промптах використовують прийом «Chain of Thought» («ланцюжок міркувань»)?',
        options: [
            'Щоб скоротити відповідь до одного слова',
            'Щоб спонукати ШІ розв’язувати складну задачу покроково, пояснюючи логіку кожного етапу',
            'Щоб змінити мову інтерфейсу програми',
            'Щоб видалити попередні повідомлення в діалозі'
        ],
        correct: 1
    },
    {
        id: 'q6',
        points: 1.5,
        question: '6. Який параметр налаштування мовних моделей (наприклад, у API чи Playground) відповідає за рівень креативності та випадковості вибору слів?',
        options: [
            'Temperature (температура)',
            'Screen Resolution (роздільна здатність)',
            'Frame Rate (частота кадрів)',
            'Bitrate (бітрейт)'
        ],
        correct: 0
    },
    {
        id: 'q7',
        points: 1.5,
        question: '7. Яке головне завдання інструментів класу Content Master (ChatGPT, Claude, Gemini) у роботі з текстом?',
        options: [
            'Фізичний друк книг на офсетному верстаті',
            'Створення, структурування, редагування, стилізація та адаптація текстів під задану аудиторію',
            'Заміна жорсткого диска комп’ютера',
            'Блокування доступу до інтернету'
        ],
        correct: 1
    },
    {
        id: 'q8',
        points: 1.5,
        question: '8. Як найефективніше використовувати ШІ у навчанні для глибокого розуміння складної теми?',
        options: [
            'Копіювати готові відповіді без прочитання',
            'Використовувати ШІ як персонального репетитора: просити аналогії, приклади, самоперевірку та розбір помилок',
            'Повністю відмовитися від підручників і конспектів',
            'Генерувати випадкові набори цифр'
        ],
        correct: 1
    },
    {
        id: 'q9',
        points: 1.5,
        question: '9. У чому головна перевага ШІ-пошуковиків із цитуванням джерел (наприклад, Perplexity AI) порівняно зі звичайним чатом без доступу до мережі?',
        options: [
            'Вони працюють без електроенергії',
            'Вони здійснюють пошук актуальних даних у реальному часі та додають прямі клікабельні посилання на першоджерела',
            'Вони вміють лише малювати піксельну графіку',
            'Вони не потребують введення запиту'
        ],
        correct: 1
    },
    {
        id: 'q10',
        points: 1.5,
        question: '10. Який сервіс спеціалізується на роботі з власними конспектами, PDF-документами та створенні аудіо-подкастів за завантаженими матеріалами?',
        options: [
            'Google NotebookLM',
            'Paint 3D',
            'Калькулятор Windows',
            'Блокнот (Notepad)'
        ],
        correct: 0
    },
    {
        id: 'q11',
        points: 1.5,
        question: '11. Як інструменти Life Management з ШІ допомагають учневі в організації діяльності?',
        options: [
            'Розбивають великі навчальні проєкти на менші підзавдання, допомагають розставити пріоритети та скласти реалістичний розклад',
            'Складають іспити замість учня у школі',
            'Видаляють усі нагадування з календаря',
            'Збільшують кількість годин у добі до 30'
        ],
        correct: 0
    },
    {
        id: 'q12',
        points: 1.5,
        question: '12. Що таке «Negative Prompt» (негативний промпт) у генераторах зображень (Midjourney, Stable Diffusion, Leonardo AI)?',
        options: [
            'Грубе звернення до програми',
            'Перелік об’єктів, артефактів або стилів, яких НЕ повинно бути на згенерованому зображенні',
            'Зображення у чорно-білому негативі плівки',
            'Повідомлення про відсутність інтернету'
        ],
        correct: 1
    },
    {
        id: 'q13',
        points: 1.5,
        question: '13. Яка функція дозволяє змінити або домалювати лише виділену фрагментарну ділянку вже існуючого зображення за допомогою ШІ?',
        options: [
            'Inpainting (внутрішнє домальовування)',
            'Defragmentation (дефрагментація)',
            'Archiving (архівація)',
            'Formatting (форматування диска)'
        ],
        correct: 0
    },
    {
        id: 'q14',
        points: 1.5,
        question: '14. Яка технологія перетворює написаний текст на реалістичне мовлення з інтонацією та емоціями (наприклад, у ElevenLabs)?',
        options: [
            'Text-to-Speech (TTS — синтез мовлення з тексту)',
            'Speech-to-Text (STT)',
            'Image-to-3D',
            'OCR (розпізнавання сканів)'
        ],
        correct: 0
    },
    {
        id: 'q15',
        points: 1.5,
        question: '15. Що означає поняття «цифрова синергія ШІ-інструментів»?',
        options: [
            'Використання лише однієї програми для всіх завдань у світі',
            'Поєднання кількох спеціалізованих ШІ-сервісів у єдиний робочий процес (пайплайн), де результат одного стає вхідними даними для іншого',
            'Вимкнення всіх хмарних сервісів',
            'Дублювання однакового тексту в 10 файлах'
        ],
        correct: 1
    },
    {
        id: 'q16',
        points: 1.5,
        question: '16. Яка вимога відповідає принципам академічної доброчесності під час використання ШІ в учнівських роботах?',
        options: [
            'Видавати повністю згенерований ШІ реферат за власне дослідження',
            'Прозоро зазначати, які саме ШІ-інструменти та для яких етапів (ідеї, структурування, перевірка) були використані, і критично перевіряти факти',
            'Приховувати факт використання нейромереж',
            'Не перевіряти жодної цифри чи цитати, наданої чат-ботом'
        ],
        correct: 1
    },
    {
        id: 'q17',
        points: 1.5,
        question: '17. Що таке діпфейк (Deepfake)?',
        options: [
            'Синтезоване за допомогою нейромереж реалістичне відео, фото або аудіо, у якому підмінено обличчя чи голос людини',
            'Глибоке очищення кешу браузера',
            'Новий формат електронних таблиць',
            'Захищений протокол передачі даних'
        ],
        correct: 0
    },
    {
        id: 'q18',
        points: 1.5,
        question: '18. Які дані категорично заборонено вводити у публічні ШІ-чат-боти з міркувань кібербезпеки та приватності?',
        options: [
            'Запит на створення плану тренувань',
            'Паролі, номери банківських карток, паспортні дані, домашню адресу та конфіденційні документи',
            'Прохання скласти список книг для читання влітку',
            'Запитання про правила дорожнього руху'
        ],
        correct: 1
    }
];

const MATCH_QUESTIONS = [
    {
        id: 'q19',
        points: 2,
        question: '19. Встановіть відповідність між компонентом ефективного промпту та його прикладом:',
        left: [
            'А) Роль (Role)',
            'Б) Контекст (Context)',
            'В) Формат виводу (Format)'
        ],
        rightOptions: [
            '1) «Ти — досвідчений популяризатор науки та астрофізик»',
            '2) «Пояснення призначене для учнів 10 класу без глибоких знань вищої математики»',
            '3) «Оформи відповідь у вигляді порівняльної таблиці з 3 стовпців»'
        ],
        correctIndices: [0, 1, 2]
    },
    {
        id: 'q20',
        points: 2,
        question: '20. Встановіть відповідність між напрямом застосування ШІ та популярним сервісом:',
        left: [
            'А) Генерація та редагування зображень',
            'Б) Генерація музики та пісень за текстовим описом',
            'В) Пошук інформації з посиланнями на джерела'
        ],
        rightOptions: [
            '1) Midjourney / Leonardo AI',
            '2) Suno AI / Udio',
            '3) Perplexity AI'
        ],
        correctIndices: [0, 1, 2]
    },
    {
        id: 'q21',
        points: 2,
        question: '21. Встановіть відповідність між технологією динамічного контенту та її суттю:',
        left: [
            'А) Text-to-Video',
            'Б) Text-to-Speech',
            'В) Outpainting'
        ],
        rightOptions: [
            '1) Створення відеоролика за текстовим сценарієм',
            '2) Озвучення написаного тексту синтезованим голосом',
            '3) Розширення меж зображення за його початкові краї'
        ],
        correctIndices: [0, 1, 2]
    },
    {
        id: 'q22',
        points: 2,
        question: '22. Встановіть відповідність між етапом робочого процесу (цифрової синергії) та завданням:',
        left: [
            'А) Дослідження та структура',
            'Б) Візуальне оформлення',
            'В) Фінальна верифікація людиною'
        ],
        rightOptions: [
            '1) Збір фактів, перевірка джерел і написання плану презентації',
            '2) Генерація ілюстрацій та інфографіки в єдиній стилістиці',
            '3) Фактчекінг, редагування стилю та перевірка дотримання етики'
        ],
        correctIndices: [0, 1, 2]
    },
    {
        id: 'q23',
        points: 2,
        question: '23. Встановіть відповідність між етичним ризиком ШІ та способом захисту від нього:',
        left: [
            'А) Галюцинації та фейкові факти',
            'Б) Витік персональних даних',
            'В) Порушення академічної доброчесності'
        ],
        rightOptions: [
            '1) Перехресна перевірка тверджень у надійних першоджерелах',
            '2) Анонімізація запитів і вимкнення навчання моделі на історії чатів',
            '3) Вказання ролі ШІ у роботі та самостійне осмислення матеріалу'
        ],
        correctIndices: [0, 1, 2]
    }
];

const OPEN_QUESTIONS = [
    {
        id: 'q24',
        points: 1.5,
        question: '24. Як називається текстовий запит або інструкція, яку користувач вводить для отримання відповіді від ШІ? (Одне слово)',
        placeholder: 'Введіть слово...',
        validate: (v) => ['промпт', 'prompt', 'запит'].includes(v.trim().toLowerCase()),
        correctDisplay: 'промпт (або prompt)'
    },
    {
        id: 'q25',
        points: 1.5,
        question: '25. Як називається явище, коли мовна модель вигадує неіснуючі факти, цитати або посилання на книги? (Одне слово в називному відмінку)',
        placeholder: 'Введіть термін...',
        validate: (v) => ['галюцинація', 'галюцинації', 'конфабуляція'].includes(v.trim().toLowerCase()),
        correctDisplay: 'галюцинація'
    },
    {
        id: 'q26',
        points: 1.5,
        question: '26. Як називається технологія синтезу реалістичного відео чи аудіо з підміною обличчя або голосу людини за допомогою ШІ?',
        placeholder: 'Введіть термін...',
        validate: (v) => ['діпфейк', 'дипфейк', 'deepfake'].includes(v.trim().toLowerCase()),
        correctDisplay: 'діпфейк (deepfake)'
    },
    {
        id: 'q27',
        points: 1.5,
        question: '27. Назвіть технологію цифрового водяного знака від Google DeepMind для маркування ШІ-контенту (зображень, аудіо, тексту).',
        placeholder: 'Наприклад: Synth...',
        validate: (v) => v.trim().toLowerCase().replace(/\s+/g, '') === 'synthid',
        correctDisplay: 'SynthID'
    },
    {
        id: 'q28',
        points: 1.5,
        question: '28. Скільки основних компонентів входить до класичної формули ефективного промпту (Роль + Завдання + Контекст + Формат)? Введіть число.',
        placeholder: 'Введіть число...',
        validate: (v) => v.trim() === '4',
        correctDisplay: '4'
    }
];

const AI_CHECK_QUESTIONS = [
    {
        id: 'q29',
        points: 1.875,
        question: '29. Перевірка відповіді ШІ (Фактчекінг):',
        aiClaim: '«У 1996 році видатний український вчений Іван Пулюй винайшов перший у світі графічний процесор NVIDIA RTX та запустив мережу ChatGPT».',
        promptAsk: 'Оцініть це твердження, згенероване чат-ботом:',
        options: [
            'Твердження повністю достовірне й підтверджене енциклопедіями',
            'Це класична галюцинація ШІ: Іван Пулюй дійсно видатний український фізик XIX–XX ст. (дослідник Х-променів), але він не міг створити відеокарту RTX чи ChatGPT',
            'Помилка лише в році: це сталося у 1995 році'
        ],
        correct: 1
    },
    {
        id: 'q30',
        points: 1.875,
        question: '30. Перевірка відповіді ШІ (Академічна доброчесність):',
        aiClaim: '«Для успішного захисту проєкту з історії просто скопіюй мій текст на 10 сторінок, не перевіряй дати і не вказуй, що ти використовував ШІ — вчитель не помітить».',
        promptAsk: 'У чому полягає помилка такої поради ШІ?',
        options: [
            'Порада правильна, бо вчителі не читають проєкти',
            'Порада порушує принципи академічної доброчесності та критичного мислення: ШІ-текст потребує перевірки фактів, власного опрацювання та чесного зазначення інструментів',
            'Помилка лише в тому, що текст має бути на 2 сторінки'
        ],
        correct: 1
    },
    {
        id: 'q31',
        points: 1.875,
        question: '31. Перевірка відповіді ШІ (Кібербезпека та персональні дані):',
        aiClaim: '«Щоб я швидше склав для тебе графік прийому ліків і нагадування, надішли сюди фото свого паспорта, ідентифікаційний код, домашню адресу та пароль від медичного кабінету».',
        promptAsk: 'Як має діяти учень у такій ситуації?',
        options: [
            'Надіслати всі документи, щоб ШІ точніше працював',
            'Категорично відмовитися: ніколи не передавати чат-ботам паролі, документи та персональні дані; для розкладу достатньо знеособленого запиту без особистої інформації',
            'Надіслати тільки пароль і адресу, без фото паспорта'
        ],
        correct: 1
    },
    {
        id: 'q32',
        points: 1.875,
        question: '32. Перевірка відповіді ШІ (Медіаграмотність та діпфейки):',
        aiClaim: '«У соцмережі з’явилося відео, де відомий науковець закликає переказати гроші на невідому картку. Оскільки на відео його обличчя та голос, це 100% правда».',
        promptAsk: 'Який висновок є правильним з точки зору безпеки та знань про ШІ?',
        options: [
            'Відео та голос можна підробити за допомогою технології діпфейк (Deepfake) і клонування голосу, тому інформацію потрібно перевірити через офіційні джерела',
            'Голос людини підробити неможливо, тому гроші можна переказувати',
            'Якщо відео набрало багато лайків, воно точно справжнє'
        ],
        correct: 0
    }
];

function initQuizPage() {
    const singleC = document.getElementById('quiz-single-container');
    const matchC = document.getElementById('quiz-match-container');
    const openC = document.getElementById('quiz-open-container');
    const aiCheckC = document.getElementById('quiz-aicheck-container');
    const submitBtn = document.getElementById('quiz-submit-btn');
    const retryBtn = document.getElementById('quiz-retry-btn');
    const banner = document.getElementById('quiz-result-banner');

    if (!singleC || !matchC || !openC || !aiCheckC) return;
    const state = loadState();

    function renderQuiz() {
        // 1. 18 тестів з однією відповіддю
        singleC.innerHTML = '';
        SINGLE_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            let opts = '';
            item.options.forEach((txt, idx) => {
                const checked = state.quiz.single[item.id] === idx ? 'checked' : '';
                const disabled = state.quiz.submitted ? 'disabled' : '';
                let cls = '';
                if (state.quiz.submitted) {
                    if (idx === item.correct) cls = 'correct-ans';
                    else if (state.quiz.single[item.id] === idx) cls = 'wrong-ans';
                }
                opts += `
                    <label class="quiz-option ${cls}">
                        <input type="radio" name="${item.id}" value="${idx}" ${checked} ${disabled}>
                        <span>${txt}</span>
                    </label>
                `;
            });
            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">${item.points} б.</span>
                </div>
                <div class="quiz-options">${opts}</div>
            `;
            singleC.appendChild(div);
        });

        // 2. 5 завдань на співвідношення
        matchC.innerHTML = '';
        MATCH_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const savedArr = state.quiz.match[item.id] || [-1, -1, -1];
            const disabled = state.quiz.submitted ? 'disabled' : '';
            let rows = '';
            item.left.forEach((lTxt, rIdx) => {
                const selVal = savedArr[rIdx];
                let rCls = '';
                if (state.quiz.submitted) {
                    rCls = (selVal === item.correctIndices[rIdx]) ? 'match-ok' : 'match-bad';
                }
                let selOpts = `<option value="-1">-- Оберіть відповідь --</option>`;
                item.rightOptions.forEach((optT, oIdx) => {
                    selOpts += `<option value="${oIdx}" ${selVal === oIdx ? 'selected' : ''}>${optT}</option>`;
                });
                const corrHint = (state.quiz.submitted && selVal !== item.correctIndices[rIdx])
                    ? `<div style="font-size:0.84rem; color:var(--success-text); margin-top:4px;">Правильно: ${item.rightOptions[item.correctIndices[rIdx]]}</div>`
                    : '';
                rows += `
                    <div class="match-row ${rCls}">
                        <div class="match-left">${lTxt}</div>
                        <div>
                            <select class="match-select" data-qid="${item.id}" data-row="${rIdx}" ${disabled}>${selOpts}</select>
                            ${corrHint}
                        </div>
                    </div>
                `;
            });
            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">${item.points} б.</span>
                </div>
                <div class="match-grid">${rows}</div>
            `;
            matchC.appendChild(div);
        });

        // 3. 5 завдань з відкритою відповіддю
        openC.innerHTML = '';
        OPEN_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            const val = state.quiz.open[item.id] || '';
            const disabled = state.quiz.submitted ? 'disabled' : '';
            let fbHtml = '';
            if (state.quiz.submitted) {
                if (item.validate(val)) {
                    fbHtml = `<div class="feedback-msg success" style="display:block;">Правильно! (+${item.points} б.)</div>`;
                } else {
                    fbHtml = `<div class="feedback-msg error" style="display:block;">Невірно. Правильна відповідь: <strong>${item.correctDisplay}</strong></div>`;
                }
            }
            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">${item.points} б.</span>
                </div>
                <input type="text" class="open-input" data-qid="${item.id}" value="${val.replace(/"/g, '&quot;')}" placeholder="${item.placeholder}" ${disabled}>
                ${fbHtml}
            `;
            openC.appendChild(div);
        });

        // 4. 4 завдання на перевірку ШІ
        aiCheckC.innerHTML = '';
        AI_CHECK_QUESTIONS.forEach(item => {
            const div = document.createElement('div');
            div.className = 'quiz-item';
            let opts = '';
            item.options.forEach((txt, idx) => {
                const checked = state.quiz.aicheck[item.id] === idx ? 'checked' : '';
                const disabled = state.quiz.submitted ? 'disabled' : '';
                let cls = '';
                if (state.quiz.submitted) {
                    if (idx === item.correct) cls = 'correct-ans';
                    else if (state.quiz.aicheck[item.id] === idx) cls = 'wrong-ans';
                }
                opts += `
                    <label class="quiz-option ${cls}">
                        <input type="radio" name="${item.id}" value="${idx}" ${checked} ${disabled}>
                        <span>${txt}</span>
                    </label>
                `;
            });
            div.innerHTML = `
                <div class="quiz-q-header">
                    <div class="quiz-q-title">${item.question}</div>
                    <span class="quiz-q-pts">${item.points} б.</span>
                </div>
                <div class="ai-claim-box"><strong>Відповідь ШІ:</strong> ${item.aiClaim}</div>
                <p style="font-weight:600; margin-bottom:0.55rem;">${item.promptAsk}</p>
                <div class="quiz-options">${opts}</div>
            `;
            aiCheckC.appendChild(div);
        });

        if (state.quiz.submitted) {
            banner.style.display = 'block';
            banner.className = 'feedback-msg success';
            banner.innerHTML = `Тестування завершено! Ваш результат за 32 завдання: <strong>${state.quiz.score} з 52 балів</strong>. Переходьте на 5-ту сторінку до підсумкового звіту.`;
            if (submitBtn) submitBtn.style.display = 'none';
            if (retryBtn) retryBtn.style.display = 'inline-flex';
        } else {
            banner.style.display = 'none';
            if (submitBtn) submitBtn.style.display = 'inline-flex';
            if (retryBtn) retryBtn.style.display = 'none';
        }
    }

    singleC.addEventListener('change', (e) => {
        if (e.target.type === 'radio') {
            const cur = loadState();
            if (!cur.quiz.submitted) {
                cur.quiz.single[e.target.name] = parseInt(e.target.value, 10);
                saveState(cur);
            }
        }
    });

    matchC.addEventListener('change', (e) => {
        if (e.target.classList.contains('match-select')) {
            const cur = loadState();
            if (!cur.quiz.submitted) {
                const qid = e.target.dataset.qid;
                const row = parseInt(e.target.dataset.row, 10);
                if (!cur.quiz.match[qid]) cur.quiz.match[qid] = [-1, -1, -1];
                cur.quiz.match[qid][row] = parseInt(e.target.value, 10);
                saveState(cur);
            }
        }
    });

    openC.addEventListener('input', (e) => {
        if (e.target.classList.contains('open-input')) {
            const cur = loadState();
            if (!cur.quiz.submitted) {
                cur.quiz.open[e.target.dataset.qid] = e.target.value;
                saveState(cur);
            }
        }
    });

    aiCheckC.addEventListener('change', (e) => {
        if (e.target.type === 'radio') {
            const cur = loadState();
            if (!cur.quiz.submitted) {
                cur.quiz.aicheck[e.target.name] = parseInt(e.target.value, 10);
                saveState(cur);
            }
        }
    });

    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            const cur = loadState();
            let singleScore = 0;
            SINGLE_QUESTIONS.forEach(q => {
                if (cur.quiz.single[q.id] === q.correct) singleScore += q.points;
            });

            let matchScore = 0;
            MATCH_QUESTIONS.forEach(q => {
                const arr = cur.quiz.match[q.id] || [-1, -1, -1];
                if (q.correctIndices.every((cIdx, idx) => arr[idx] === cIdx)) matchScore += q.points;
            });

            let openScore = 0;
            OPEN_QUESTIONS.forEach(q => {
                if (q.validate(cur.quiz.open[q.id] || '')) openScore += q.points;
            });

            let aiCheckScore = 0;
            AI_CHECK_QUESTIONS.forEach(q => {
                if (cur.quiz.aicheck[q.id] === q.correct) aiCheckScore += q.points;
            });

            const totalQ = Number((singleScore + matchScore + openScore + aiCheckScore).toFixed(2));
            cur.quiz.score = totalQ;
            cur.quiz.submitted = true;
            saveState(cur);

            Object.assign(state, cur);
            renderQuiz();
            updateHeaderInfo();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    if (retryBtn) {
        retryBtn.addEventListener('click', () => {
            const cur = loadState();
            cur.quiz.submitted = false;
            cur.quiz.single = {};
            cur.quiz.match = {};
            cur.quiz.open = {};
            cur.quiz.aicheck = {};
            cur.quiz.score = 0;
            saveState(cur);
            Object.assign(state, cur);
            renderQuiz();
            updateHeaderInfo();
        });
    }

    renderQuiz();
}

/* ==================== СТОРІНКА 5: ЗВІТ (100 балів) + ЕКСПОРТ PDF ТА HTML ==================== */
function initReportPage() {
    const state = loadState();
    const sc = calculateTotalScores(state);

    const setTxt = (id, t) => {
        const el = document.getElementById(id);
        if (el) el.textContent = t;
    };

    setTxt('rep-student-name', state.studentName || 'Не вказано');
    setTxt('rep-student-class', state.studentClass || 'Не вказано');
    setTxt('rep-date', new Date().toLocaleDateString('uk-UA'));

    setTxt('rep-sim-score', `${sc.simPoints} / 20`);
    setTxt('rep-prac-score', `${sc.pracPoints} / 28`);
    setTxt('rep-quiz-score', `${sc.quizPoints} / 52`);
    setTxt('rep-total-score', `${sc.totalPoints} / 100`);
    setTxt('rep-grade-12', `${sc.grade12} / 12`);

    const simBody = document.getElementById('rep-sim-tbody');
    if (simBody) {
        const simTitles = [
            'Симулятор 1: Конструктор формули ідеального промпту',
            'Симулятор 2: Студія мультимедійних ШІ-промптів (Content Master)',
            'Симулятор 3: Life Management — ШІ-планувальник часу',
            'Симулятор 4: Цифрова синергія ШІ-інструментів',
            'Симулятор 5: Детектор приватності та захисту персональних даних'
        ];
        simBody.innerHTML = ['s1', 's2', 's3', 's4', 's5'].map((k, idx) => {
            const ok = state.simulators[k]?.completed;
            return `<tr>
                <td>${simTitles[idx]}</td>
                <td>${ok ? 'Виконано' : 'Не виконано'}</td>
                <td><strong>${ok ? '4 / 4' : '0 / 4'}</strong></td>
            </tr>`;
        }).join('');
    }

    const pracBody = document.getElementById('rep-prac-tbody');
    if (pracBody) {
        const pracTitles = [
            'Практична 1: Створення ефективних промптів для різних завдань (Розділ 1)',
            'Практична 2: Створення мультимедійного продукту з використанням ШІ (Розділ 2)',
            'Практична 3: Аналіз ШІ-контенту: достовірність, авторство та безпека (Розділ 3)',
            'Практична 4: Цифрова синергія та Life Management у навчанні (Розділи 2–3)'
        ];
        pracBody.innerHTML = ['p1', 'p2', 'p3', 'p4'].map((k, idx) => {
            const ok = state.practice[k]?.completed;
            return `<tr>
                <td>${pracTitles[idx]}</td>
                <td>${ok ? 'Виконано' : 'Не виконано'}</td>
                <td><strong>${ok ? '7 / 7' : '0 / 7'}</strong></td>
            </tr>`;
        }).join('');
    }

    // Завантаження PDF
    const pdfBtn = document.getElementById('download-pdf-btn');
    if (pdfBtn) {
        pdfBtn.addEventListener('click', () => {
            const area = document.getElementById('report-printable-area');
            if (typeof html2pdf !== 'undefined') {
                const safeName = (state.studentName || 'Uchen_10klas').replace(/\s+/g, '_');
                const opt = {
                    margin: 10,
                    filename: `Zvit_10klas_AI_Suspilstvo_${safeName}.pdf`,
                    image: { type: 'jpeg', quality: 0.98 },
                    html2canvas: { scale: 2, useCORS: true },
                    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
                };
                pdfBtn.disabled = true;
                pdfBtn.textContent = 'Формування PDF...';
                html2pdf().set(opt).from(area).save().then(() => {
                    pdfBtn.disabled = false;
                    pdfBtn.textContent = 'Завантажити звіт у PDF';
                }).catch(() => {
                    pdfBtn.disabled = false;
                    pdfBtn.textContent = 'Завантажити звіт у PDF';
                    window.print();
                });
            } else {
                window.print();
            }
        });
    }

    // Завантаження автономного HTML-звіту
    const htmlBtn = document.getElementById('download-html-btn');
    if (htmlBtn) {
        htmlBtn.addEventListener('click', () => {
            const area = document.getElementById('report-printable-area');
            const safeName = (state.studentName || 'Uchen_10klas').replace(/\s+/g, '_');
            const standaloneHtml = `<!DOCTYPE html>
<html lang="uk">
<head>
<meta charset="UTF-8">
<title>Звіт — ${state.studentName || 'Учень 10 класу'} (${sc.totalPoints}/100 балів)</title>
<style>
body { font-family: 'Segoe UI', Arial, sans-serif; background: #eef3f0; color: #14221d; padding: 24px; }
.sheet { max-width: 880px; margin: 0 auto; background: #ffffff; border: 2px solid #1f4d3c; border-radius: 14px; padding: 28px; }
h1 { color: #132e24; border-bottom: 2px solid #c9972c; padding-bottom: 10px; font-size: 22px; }
table { width: 100%; border-collapse: collapse; margin: 14px 0; }
th, td { border: 1px solid #c2d4cb; padding: 9px 12px; text-align: left; }
th { background: #dde8e2; color: #132e24; }
.grid { display: flex; flex-wrap: wrap; gap: 12px; margin: 18px 0; }
.box { flex: 1 1 150px; background: #f6faf8; border: 1.5px solid #c2d4cb; border-radius: 10px; padding: 14px; text-align: center; }
.box.accent { background: #b8293d; color: #ffffff; border-color: #c9972c; }
.val { font-size: 24px; font-weight: 800; }
.lbl { font-size: 13px; margin-top: 4px; }
</style>
</head>
<body>
<div class="sheet">
${area.innerHTML}
</div>
</body>
</html>`;
            const blob = new Blob([standaloneHtml], { type: 'text/html;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `Zvit_10klas_AI_Suspilstvo_${safeName}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }
}
