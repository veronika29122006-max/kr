document.addEventListener('DOMContentLoaded', function() {

    // ==================== НОМЕР АДМИНИСТРАТОРА ====================
    const ADMIN_PHONE = "89615463952";

    // ==================== ID ФОРМ ДЛЯ FORMPREE ====================
    const FORMSPREE_BOOKING_ID = 'xwvwajbj';
    const FORMSPREE_CONTACT_ID = 'mjgpjden';

    // ==================== ХРАНИЛИЩЕ ====================
    let users = JSON.parse(localStorage.getItem('yoga_users')) || [];
    let currentUser = JSON.parse(localStorage.getItem('yoga_current_user')) || null;
    let reviews = JSON.parse(localStorage.getItem('yoga_reviews')) || [
        { id: 1, text: "«Посещаю центр уже полгода. Атмосфера невероятно уютная, преподаватели внимательные.»", author: "Екатерина, 32 года", userId: null, date: "2024-01-15" },
        { id: 2, text: "«Отличное место для начинающих. Инструкторы всё объясняют доступно.»", author: "Андрей, 28 лет", userId: null, date: "2024-01-20" },
        { id: 3, text: "«Медитации по воскресеньям — лучшее завершение недели. Спасибо Asana!»", author: "Марина, 45 лет", userId: null, date: "2024-01-25" }
    ];
    
    let scheduleData = JSON.parse(localStorage.getItem('yoga_schedule')) || {
        day: [
            { day: "Понедельник", time: "10:00 – 11:30", name: "Хатха-йога", teacher: "Анна Петрова" },
            { day: "Среда", time: "11:00 – 12:30", name: "Йога для начинающих", teacher: "Елена Иванова" },
            { day: "Пятница", time: "10:00 – 11:30", name: "Мягкая йога", teacher: "Анна Петрова" },
            { day: "Суббота", time: "12:00 – 13:30", name: "Йога нидра", teacher: "Елена Иванова" }
        ],
        evening: [
            { day: "Вторник", time: "19:00 – 20:30", name: "Аштанга-йога", teacher: "Михаил Соколов" },
            { day: "Четверг", time: "18:30 – 20:00", name: "Хатха-йога (продвинутые)", teacher: "Михаил Соколов" },
            { day: "Пятница", time: "19:00 – 20:30", name: "Медитация и пранаяма", teacher: "Дмитрий Орлов" },
            { day: "Воскресенье", time: "18:00 – 19:30", name: "Восстанавливающая йога", teacher: "Анна Петрова" }
        ]
    };
    
    let pricesData = JSON.parse(localStorage.getItem('yoga_prices')) || [
        { id: 1, title: "Разовое занятие", price: "500 ₽", features: ["Одно занятие по расписанию", "Вода и чай включены"] },
        { id: 2, title: "Абонемент на 10 занятий", price: "2800 ₽", features: ["10 занятий в месяц", "Срок действия 30 дней", "Можно заморозить на 7 дней"] },
        { id: 3, title: "Безлимит на месяц", price: "5200 ₽", features: ["Неограниченное число занятий", "Срок действия 30 дней", "Приоритетная запись"] }
    ];

    function saveReviews() { localStorage.setItem('yoga_reviews', JSON.stringify(reviews)); }
    function saveSchedule() { localStorage.setItem('yoga_schedule', JSON.stringify(scheduleData)); }
    function savePrices() { localStorage.setItem('yoga_prices', JSON.stringify(pricesData)); }
    function saveUsers() { localStorage.setItem('yoga_users', JSON.stringify(users)); }

    function isAdmin() {
        return currentUser && currentUser.phone === ADMIN_PHONE;
    }

    function renderScheduleOnPage() {
        const dayTbody = document.querySelector('#day-schedule tbody');
        const eveningTbody = document.querySelector('#evening-schedule tbody');
        
        if (dayTbody) {
            dayTbody.innerHTML = scheduleData.day.map(item => `
                <tr><td>${item.day}</td><td>${item.time}</td><td>${item.name}</td><td>${item.teacher}</td></tr>
            `).join('');
        }
        
        if (eveningTbody) {
            eveningTbody.innerHTML = scheduleData.evening.map(item => `
                <tr><td>${item.day}</td><td>${item.time}</td><td>${item.name}</td><td>${item.teacher}</td></tr>
            `).join('');
        }
    }
    
    function renderPricesOnPage() {
        const pricesGrid = document.querySelector('.prices__grid');
        if (pricesGrid) {
            pricesGrid.innerHTML = pricesData.map(price => `
                <div class="price-card">
                    <div class="price-card__title">${price.title}</div>
                    <div class="price-card__price">${price.price}</div>
                    <ul class="price-card__features">${price.features.map(f => `<li>${f}</li>`).join('')}</ul>
                    <a href="#" class="price-card__btn booking-trigger">Записаться</a>
                </div>
            `).join('');
            
            attachBookingButtons();
        }
    }
    
    function attachBookingButtons() {
        document.querySelectorAll('.booking-trigger, .price-card__btn, .cta__btn').forEach(btn => {
            btn.removeEventListener('click', handleBookingClick);
            btn.addEventListener('click', handleBookingClick);
        });
    }
    
    function handleBookingClick(e) {
        e.preventDefault();
        const modal = document.getElementById('bookingModal');
        if (modal) {
            updateBookingSelects();
            const nameInput = document.getElementById('bookingName');
            if (nameInput && currentUser) nameInput.value = currentUser.name;
            modal.classList.add('show');
            document.body.style.overflow = 'hidden';
        }
    }

    function updateAuthUI() {
        const authBtns = document.getElementById('authButtons');
        const userProfile = document.getElementById('userProfile');
        const userNameSpan = document.getElementById('userName');
        const addReviewForm = document.getElementById('addReviewForm');
        
        if (currentUser) {
            if (authBtns) authBtns.style.display = 'none';
            if (userProfile) userProfile.style.display = 'flex';
            if (userNameSpan) userNameSpan.textContent = currentUser.name;
            if (addReviewForm) addReviewForm.style.display = 'block';
            updateAdminButton();
        } else {
            if (authBtns) authBtns.style.display = 'flex';
            if (userProfile) userProfile.style.display = 'none';
            if (addReviewForm) addReviewForm.style.display = 'none';
        }
    }

    function updateAdminButton() {
        let adminBtn = document.getElementById('adminPanelBtn');
        
        if (isAdmin() && !adminBtn) {
            const userProfile = document.getElementById('userProfile');
            if (userProfile) {
                const btn = document.createElement('button');
                btn.id = 'adminPanelBtn';
                btn.className = 'auth-btn';
                btn.style.marginRight = '10px';
                btn.innerHTML = 'Админ-панель';
                btn.addEventListener('click', openAdminPanel);
                userProfile.insertBefore(btn, userProfile.firstChild);
            }
        } else if (!isAdmin() && adminBtn) {
            adminBtn.remove();
        }
    }

    function displayReviews() {
        const container = document.getElementById('reviewsSlides');
        if (!container) return;
        
        if (reviews.length === 0) {
            container.innerHTML = '<div class="review"><p class="review__text">Пока нет отзывов. Будьте первым!</p></div>';
            return;
        }
        
        container.innerHTML = reviews.map(r => `
            <div class="review">
                <p class="review__text">${r.text}</p>
                <p class="review__author">— ${r.author}</p>
                <p class="review__date">${r.date}</p>
            </div>
        `).join('');
        initReviewsSlider();
    }

    function initReviewsSlider() {
        const slidesContainer = document.getElementById('reviewsSlides');
        const prevBtn = document.getElementById('prevReview');
        const nextBtn = document.getElementById('nextReview');
        if (!slidesContainer || !prevBtn || !nextBtn) return;
        const items = document.querySelectorAll('.review');
        if (items.length === 0) return;
        
        let idx = 0;
        const update = () => slidesContainer.style.transform = `translateX(-${idx * 100}%)`;
        
        const newPrev = prevBtn.cloneNode(true);
        const newNext = nextBtn.cloneNode(true);
        prevBtn.parentNode.replaceChild(newPrev, prevBtn);
        nextBtn.parentNode.replaceChild(newNext, nextBtn);
        
        newPrev.addEventListener('click', () => { idx = (idx - 1 + items.length) % items.length; update(); });
        newNext.addEventListener('click', () => { idx = (idx + 1) % items.length; update(); });
        setInterval(() => { idx = (idx + 1) % items.length; update(); }, 6000);
    }

    // ==================== МОДАЛЬНОЕ ОКНО АВТОРИЗАЦИИ ====================
    const authModalHTML = `
        <div id="authModal" class="modal">
            <div class="modal-content">
                <span class="modal-close">&times;</span>
                <div class="auth-tabs"><button class="auth-tab active" data-auth="login">Вход</button><button class="auth-tab" data-auth="register">Регистрация</button></div>
                <form id="loginForm" class="auth-form active">
                    <div class="form-group"><input type="tel" id="loginPhone" placeholder="Номер телефона" required></div>
                    <div class="form-group"><input type="password" id="loginPassword" placeholder="Пароль" required></div>
                    <button type="submit" class="form-btn">Войти</button>
                </form>
                <form id="registerForm" class="auth-form">
                    <div class="form-group"><input type="text" id="regName" placeholder="Ваше имя" required></div>
                    <div class="form-group"><input type="tel" id="regPhone" placeholder="Номер телефона" required></div>
                    <div class="form-group"><input type="password" id="regPassword" placeholder="Пароль" required></div>
                    <div class="form-group"><input type="password" id="regConfirmPassword" placeholder="Подтвердите пароль" required></div>
                    <button type="submit" class="form-btn">Зарегистрироваться</button>
                </form>
            </div>
        </div>`;
    
    if (!document.getElementById('authModal')) document.body.insertAdjacentHTML('beforeend', authModalHTML);

    const authModal = document.getElementById('authModal');
    const closeModal = () => { if(authModal) authModal.classList.remove('show'); document.body.style.overflow = ''; };
    
    if (authModal) {
        authModal.querySelector('.modal-close')?.addEventListener('click', closeModal);
        authModal.addEventListener('click', (e) => { if(e.target === authModal) closeModal(); });
    }

    document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const isLogin = tab.dataset.auth === 'login';
            document.getElementById('loginForm').classList.toggle('active', isLogin);
            document.getElementById('registerForm').classList.toggle('active', !isLogin);
        });
    });

    document.getElementById('loginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const phone = document.getElementById('loginPhone').value;
        const password = document.getElementById('loginPassword').value;
        const user = users.find(u => u.phone === phone && u.password === password);
        
        if (user) {
            currentUser = user;
            localStorage.setItem('yoga_current_user', JSON.stringify(currentUser));
            updateAuthUI();
            closeModal();
            alert(`Добро пожаловать, ${user.name}!`);
        } else {
            alert('Неверный номер телефона или пароль');
        }
    });

    document.getElementById('registerForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('regName').value;
        const phone = document.getElementById('regPhone').value;
        const pass = document.getElementById('regPassword').value;
        const confirm = document.getElementById('regConfirmPassword').value;
        
        if (pass !== confirm) return alert('Пароли не совпадают');
        if (pass.length < 4) return alert('Пароль должен быть минимум 4 символа');
        if (users.find(u => u.phone === phone)) return alert('Пользователь с таким номером уже существует');
        
        const newUser = { id: Date.now(), name, phone, password: pass };
        users.push(newUser);
        localStorage.setItem('yoga_users', JSON.stringify(users));
        
        currentUser = newUser;
        localStorage.setItem('yoga_current_user', JSON.stringify(currentUser));
        updateAuthUI();
        closeModal();
        alert(`Регистрация успешна! Добро пожаловать, ${name}!`);
    });

    document.getElementById('logoutBtn')?.addEventListener('click', () => {
        currentUser = null;
        localStorage.removeItem('yoga_current_user');
        updateAuthUI();
        alert('Вы вышли из аккаунта');
    });

    const openAuthModal = () => {
        authModal?.classList.add('show');
        document.body.style.overflow = 'hidden';
    };
    
    document.getElementById('loginBtn')?.addEventListener('click', () => { openAuthModal(); document.querySelector('.auth-tab[data-auth="login"]')?.click(); });
    document.getElementById('registerBtn')?.addEventListener('click', () => { openAuthModal(); document.querySelector('.auth-tab[data-auth="register"]')?.click(); });

    document.getElementById('submitReviewBtn')?.addEventListener('click', () => {
        if (!currentUser) {
            openAuthModal();
            alert('Пожалуйста, войдите в аккаунт, чтобы оставить отзыв');
            return;
        }
        
        const text = document.getElementById('newReviewText').value.trim();
        if (!text) return alert('Напишите текст отзыва');
        
        reviews.push({ id: Date.now(), text: `«${text}»`, author: currentUser.name, userId: currentUser.id, date: new Date().toLocaleDateString('ru-RU') });
        saveReviews();
        displayReviews();
        document.getElementById('newReviewText').value = '';
        alert('Спасибо за ваш отзыв!');
    });

    // ========== ГЛАВНЫЙ СЛАЙДЕР ==========
const slides = document.getElementById('slides');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.getElementById('prevSlide');
const nextBtn = document.getElementById('nextSlide');
if (slides && prevBtn && nextBtn && dots.length > 0) {
    let currentIndex = 0;
    const totalSlides = document.querySelectorAll('.slide').length;

    function updateSlider() {
        slides.style.transform = `translateX(-${currentIndex * 100}%)`;
        dots.forEach((dot, idx) => {
            dot.classList.toggle('active', idx === currentIndex);
        });
    }

    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
        updateSlider();
    });

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateSlider();
    });

    dots.forEach((dot, idx) => {
        dot.addEventListener('click', () => {
            currentIndex = idx;
            updateSlider();
        });
    });

    setInterval(() => {
        currentIndex = (currentIndex + 1) % totalSlides;
        updateSlider();
    }, 10000);
}

    // ========== ТАБЫ РАСПИСАНИЯ ==========
    const tabBtns = document.querySelectorAll('.tab-btn');
    if (tabBtns.length > 0) {
        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                tabBtns.forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

                btn.classList.add('active');

                const tabId = btn.getAttribute('data-tab');
                const targetEl = document.getElementById(tabId + '-schedule');
                if (targetEl) {
                    targetEl.classList.add('active');
                }
            });
        });
    }

    // ========== ФОРМА КОНТАКТОВ ==========
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.action = `https://formspree.io/f/${FORMSPREE_CONTACT_ID}`;
        contactForm.method = 'POST';
        
        let subjectInput = contactForm.querySelector('input[name="_subject"]');
        if (!subjectInput) {
            subjectInput = document.createElement('input');
            subjectInput.type = 'hidden';
            subjectInput.name = '_subject';
            subjectInput.value = 'Новое сообщение с сайта Asana';
            contactForm.appendChild(subjectInput);
        }
        
        const handleContactSubmit = async function(e) {
            e.preventDefault();
            const formData = new FormData(contactForm);
            
            try {
                const response = await fetch(contactForm.action, {
                    method: 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });
                
                if (response.ok) {
                    alert('Спасибо! Мы свяжемся с вами в ближайшее время.');
                    contactForm.reset();
                } else {
                    alert('Ошибка отправки. Пожалуйста, попробуйте позже.');
                }
            } catch (error) {
                alert('Ошибка отправки. Проверьте интернет-соединение.');
            }
        };
        
        contactForm.addEventListener('submit', handleContactSubmit);
    }

    // ==================== МОДАЛЬНОЕ ОКНО ЗАПИСИ ====================
    const bookingModalHTML = `
        <div id="bookingModal" class="modal">
            <div class="modal-content">
                <span class="modal-close">&times;</span>
                <h2 class="modal-title">Запись на занятие</h2>
                <form id="bookingForm" action="https://formspree.io/f/${FORMSPREE_BOOKING_ID}" method="POST">
                    <input type="hidden" name="_subject" value="Новая запись на занятие в Asana">
                    <div class="form-group">
                        <input type="text" name="name" id="bookingName" placeholder="Ваше имя" required>
                    </div>
                    <div class="form-group">
                        <input type="tel" name="phone" id="bookingPhone" placeholder="Номер телефона" required>
                    </div>
                    <div class="form-group">
                        <select name="lesson" id="bookingLesson" required>
                            <option value="" disabled selected>Выберите занятие</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <select name="tariff" id="bookingTariff" required>
                            <option value="" disabled selected>Выберите абонемент</option>
                        </select>
                    </div>
                    <button type="submit" class="form-btn">Отправить заявку</button>
                </form>
                <p class="modal-note">Мы свяжемся с вами для подтверждения записи</p>
            </div>
        </div>`;
    
    if (!document.getElementById('bookingModal')) {
        document.body.insertAdjacentHTML('beforeend', bookingModalHTML);
    }

    function updateBookingSelects() {
        const lessonSelect = document.getElementById('bookingLesson');
        const tariffSelect = document.getElementById('bookingTariff');
        
        if (lessonSelect) {
            const allLessons = [...scheduleData.day, ...scheduleData.evening];
            lessonSelect.innerHTML = '<option value="" disabled selected>Выберите занятие</option>' + 
                allLessons.map(l => `<option value="${l.name} (${l.day}, ${l.time})">${l.name} — ${l.day}, ${l.time} (${l.teacher})</option>`).join('');
        }
        
        if (tariffSelect) {
            tariffSelect.innerHTML = '<option value="" disabled selected>Выберите абонемент</option>' + 
                pricesData.map(p => `<option value="${p.title} — ${p.price}">${p.title} — ${p.price}</option>`).join('');
        }
    }

    const bookingModal = document.getElementById('bookingModal');
    const closeBooking = () => { 
        if (bookingModal) {
            bookingModal.classList.remove('show'); 
            document.body.style.overflow = ''; 
        }
    };
    
    if (bookingModal) {
        const closeBtn = bookingModal.querySelector('.modal-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeBooking);
        }
        bookingModal.addEventListener('click', (e) => { 
            if (e.target === bookingModal) closeBooking(); 
        });
        
        const bookingForm = document.getElementById('bookingForm');
        if (bookingForm) {
            const handleBookingSubmit = async function(e) {
                e.preventDefault();
                
                const name = document.getElementById('bookingName').value;
                const phone = document.getElementById('bookingPhone').value;
                const lesson = document.getElementById('bookingLesson').value;
                const tariff = document.getElementById('bookingTariff').value;
                
                if (!name || !phone || !lesson || !tariff) {
                    alert('Пожалуйста, заполните все поля');
                    return;
                }
                
                const formData = new FormData(bookingForm);
                
                try {
                    const response = await fetch(bookingForm.action, {
                        method: 'POST',
                        body: formData,
                        headers: { 'Accept': 'application/json' }
                    });
                    
                    if (response.ok) {
                        alert(`Спасибо, ${name}! Ваша заявка принята. Мы свяжемся по номеру ${phone}.`);
                        bookingModal.classList.remove('show');
                        bookingForm.reset();
                        document.body.style.overflow = '';
                    } else {
                        alert('Ошибка отправки. Пожалуйста, попробуйте позже.');
                    }
                } catch (error) {
                    alert('Ошибка отправки. Проверьте интернет-соединение.');
                }
            };
            
            bookingForm.addEventListener('submit', handleBookingSubmit);
        }
    }

    // ==================== ПАНЕЛЬ МОДЕРАТОРА ====================
    
    function openAdminPanel() {
        if (!isAdmin()) {
            alert('Доступ только для администратора');
            return;
        }
        showAdminModal();
    }

    function showAdminModal() {
        let adminModal = document.getElementById('adminModal');
        
        if (!adminModal) {
            const adminModalHTML = `
                <div id="adminModal" class="modal">
                    <div class="modal-content modal-panel">
                        <span class="modal-close">&times;</span>
                        <h2 class="modal-title">Панель модератора</h2>
                        <div class="panel-tabs">
                            <button class="panel-tab active" data-panel="reviews">Отзывы</button>
                            <button class="panel-tab" data-panel="schedule">Расписание</button>
                            <button class="panel-tab" data-panel="prices">Цены</button>
                            <button class="panel-tab" data-panel="users">Пользователи</button>
                            <button class="panel-tab" data-panel="settings">Настройки</button>
                        </div>
                        <div id="panel-reviews" class="panel-content active"><div id="reviewsList"></div></div>
                        <div id="panel-schedule" class="panel-content"><div id="scheduleList"></div></div>
                        <div id="panel-prices" class="panel-content"><div id="pricesList"></div></div>
                        <div id="panel-users" class="panel-content"><div id="usersList"></div></div>
                        <div id="panel-settings" class="panel-content"><div id="settingsList"></div></div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', adminModalHTML);
            adminModal = document.getElementById('adminModal');
            
            const closeModalAdmin = () => {
                adminModal.classList.remove('show');
                document.body.style.overflow = '';
            };
            
            adminModal.querySelector('.modal-close').addEventListener('click', closeModalAdmin);
            adminModal.addEventListener('click', (e) => {
                if (e.target === adminModal) closeModalAdmin();
            });
            
            adminModal.querySelectorAll('.panel-tab').forEach(tab => {
                tab.addEventListener('click', () => {
                    adminModal.querySelectorAll('.panel-tab').forEach(t => t.classList.remove('active'));
                    adminModal.querySelectorAll('.panel-content').forEach(c => c.classList.remove('active'));
                    tab.classList.add('active');
                    document.getElementById(`panel-${tab.dataset.panel}`).classList.add('active');
                    loadPanelData(tab.dataset.panel);
                });
            });
        }
        
        adminModal.classList.add('show');
        document.body.style.overflow = 'hidden';
        loadPanelData('reviews');
    }

    function loadPanelData(panel) {
        if (panel === 'reviews') renderReviewsAdmin();
        else if (panel === 'schedule') renderScheduleAdmin();
        else if (panel === 'prices') renderPricesAdmin();
        else if (panel === 'users') renderUsersAdmin();
        else if (panel === 'settings') renderSettingsAdmin();
    }

    function renderSettingsAdmin() {
        const container = document.getElementById('settingsList');
        if (!container) return;
        
        const adminUser = users.find(u => u.phone === ADMIN_PHONE);
        
        container.innerHTML = `
            <div class="admin-form">
                <h3 style="margin-bottom: 20px;">Настройки администратора</h3>
                <div class="admin-form-row">
                    <div style="grid-column: span 2;">
                        <label style="display: block; margin-bottom: 5px; color: #7c9a92;">Имя администратора</label>
                        <input type="text" id="adminNameInput" value="${adminUser ? adminUser.name : ''}" style="width: 100%; padding: 12px; border-radius: 40px; border: 1px solid #e0e9e5;">
                    </div>
                </div>
                <div class="admin-form-row">
                    <div>
                        <label style="display: block; margin-bottom: 5px; color: #7c9a92;">Номер телефона (неизменяемый)</label>
                        <input type="text" value="${ADMIN_PHONE}" disabled style="width: 100%; padding: 12px; border-radius: 40px; border: 1px solid #e0e9e5; background: #f5f5f5;">
                    </div>
                </div>
                <div class="admin-form-actions" style="margin-top: 20px;">
                    <button class="admin-btn add" id="saveAdminNameBtn">Сохранить имя</button>
                </div>
            </div>
            
            <div class="admin-form" style="margin-top: 30px;">
                <h3 style="margin-bottom: 20px;">Безопасность</h3>
                <div class="admin-form-row">
                    <div style="grid-column: span 2;">
                        <label style="display: block; margin-bottom: 5px; color: #7c9a92;">Новый пароль</label>
                        <input type="password" id="adminNewPassword" placeholder="Введите новый пароль" style="width: 100%; padding: 12px; border-radius: 40px; border: 1px solid #e0e9e5;">
                    </div>
                    <div style="grid-column: span 2;">
                        <label style="display: block; margin-bottom: 5px; color: #7c9a92;">Подтвердите пароль</label>
                        <input type="password" id="adminConfirmPassword" placeholder="Подтвердите новый пароль" style="width: 100%; padding: 12px; border-radius: 40px; border: 1px solid #e0e9e5;">
                    </div>
                </div>
                <div class="admin-form-actions">
                    <button class="admin-btn add" id="saveAdminPasswordBtn">Сменить пароль</button>
                </div>
            </div>
        `;
        
        document.getElementById('saveAdminNameBtn')?.addEventListener('click', () => {
            const newName = document.getElementById('adminNameInput').value.trim();
            if (!newName) { alert('Введите имя'); return; }
            const adminIndex = users.findIndex(u => u.phone === ADMIN_PHONE);
            if (adminIndex !== -1) {
                users[adminIndex].name = newName;
                saveUsers();
                if (currentUser && currentUser.phone === ADMIN_PHONE) {
                    currentUser.name = newName;
                    localStorage.setItem('yoga_current_user', JSON.stringify(currentUser));
                    updateAuthUI();
                }
                alert('Имя администратора успешно изменено!');
                renderSettingsAdmin();
            }
        });
        
        document.getElementById('saveAdminPasswordBtn')?.addEventListener('click', () => {
            const newPass = document.getElementById('adminNewPassword').value;
            const confirmPass = document.getElementById('adminConfirmPassword').value;
            if (!newPass) { alert('Введите новый пароль'); return; }
            if (newPass !== confirmPass) { alert('Пароли не совпадают'); return; }
            if (newPass.length < 4) { alert('Пароль должен быть минимум 4 символа'); return; }
            const adminIndex = users.findIndex(u => u.phone === ADMIN_PHONE);
            if (adminIndex !== -1) {
                users[adminIndex].password = newPass;
                saveUsers();
                if (currentUser && currentUser.phone === ADMIN_PHONE) {
                    currentUser.password = newPass;
                    localStorage.setItem('yoga_current_user', JSON.stringify(currentUser));
                }
                alert('Пароль успешно изменен!');
                document.getElementById('adminNewPassword').value = '';
                document.getElementById('adminConfirmPassword').value = '';
            }
        });
    }

    function renderReviewsAdmin() {
        const container = document.getElementById('reviewsList');
        if (!container) return;
        container.innerHTML = `
            <button class="admin-btn add" id="addReviewAdminBtn" style="margin-bottom: 20px;">+ Добавить отзыв</button>
            <table class="admin-table"><thead><tr><th>Автор</th><th>Отзыв</th><th>Дата</th><th>Действия</th></tr></thead>
            <tbody>${reviews.map(r => `<tr><td>${r.author}</td><td>${r.text.length > 50 ? r.text.substring(0, 50) + '...' : r.text}</td><td>${r.date}</td><td class="admin-actions"><button class="admin-btn edit" onclick="window.editReview(${r.id})">✏️</button><button class="admin-btn delete" onclick="window.deleteReview(${r.id})">🗑️</button></td></tr>`).join('')}</tbody></table>`;
        document.getElementById('addReviewAdminBtn')?.addEventListener('click', () => {
            const author = prompt('Имя автора (например: Анна, 25 лет):');
            const text = prompt('Текст отзыва:');
            if (author && text) { reviews.push({ id: Date.now(), text: `«${text}»`, author: author, userId: currentUser?.id, date: new Date().toLocaleDateString('ru-RU') }); saveReviews(); displayReviews(); renderReviewsAdmin(); }
        });
    }

    window.editReview = function(id) {
        const review = reviews.find(r => r.id === id);
        if (!review) return;
        const newText = prompt('Редактировать отзыв:', review.text.replace(/«|»/g, ''));
        if (newText && newText.trim()) { review.text = `«${newText.trim()}»`; saveReviews(); displayReviews(); renderReviewsAdmin(); }
    };

    window.deleteReview = function(id) {
        if (confirm('Удалить этот отзыв?')) { reviews = reviews.filter(r => r.id !== id); saveReviews(); displayReviews(); renderReviewsAdmin(); }
    };

    function renderScheduleAdmin() {
        const container = document.getElementById('scheduleList');
        if (!container) return;
        container.innerHTML = `
            <div class="admin-form" id="lessonFormAdmin" style="display: none; margin-bottom: 20px;">
                <h3>Добавить/Редактировать занятие</h3>
                <div class="admin-form-row"><input type="text" id="lessonDay" placeholder="День недели"><input type="text" id="lessonTime" placeholder="Время"><input type="text" id="lessonName" placeholder="Название"><input type="text" id="lessonTeacher" placeholder="Инструктор"><select id="lessonType"><option value="day">Дневное</option><option value="evening">Вечернее</option></select></div>
                <div class="admin-form-actions"><button class="admin-btn" id="cancelLessonAdminBtn">Отмена</button><button class="admin-btn add" id="saveLessonAdminBtn">Сохранить</button></div>
            </div>
            <button class="admin-btn add" id="addLessonAdminBtn" style="margin-bottom: 20px;">+ Добавить занятие</button>
            <table class="admin-table"><thead><tr><th>День</th><th>Время</th><th>Занятие</th><th>Инструктор</th><th>Тип</th><th>Действия</th></tr></thead>
            <tbody>${scheduleData.day.map((item, idx) => `<tr><td>${item.day}</td><td>${item.time}</td><td>${item.name}</td><td>${item.teacher}</td><td>Дневное</td><td class="admin-actions"><button class="admin-btn edit" onclick="window.editScheduleItem('day', ${idx})">✏️</button><button class="admin-btn delete" onclick="window.deleteScheduleItem('day', ${idx})">🗑️</button></td></tr>`).join('')}
            ${scheduleData.evening.map((item, idx) => `<tr><td>${item.day}</td><td>${item.time}</td><td>${item.name}</td><td>${item.teacher}</td><td>Вечернее</td><td class="admin-actions"><button class="admin-btn edit" onclick="window.editScheduleItem('evening', ${idx})">✏️</button><button class="admin-btn delete" onclick="window.deleteScheduleItem('evening', ${idx})">🗑️</button></td></tr>`).join('')}</tbody></table>`;
        
        window.editScheduleItem = function(type, idx) {
            const form = document.getElementById('lessonFormAdmin');
            const item = type === 'day' ? scheduleData.day[idx] : scheduleData.evening[idx];
            document.getElementById('lessonDay').value = item.day;
            document.getElementById('lessonTime').value = item.time;
            document.getElementById('lessonName').value = item.name;
            document.getElementById('lessonTeacher').value = item.teacher;
            document.getElementById('lessonType').value = type;
            form.style.display = 'block';
            form.dataset.editType = type;
            form.dataset.editIdx = idx;
        };
        
        window.deleteScheduleItem = function(type, idx) {
            if (confirm('Удалить это занятие?')) {
                if (type === 'day') scheduleData.day.splice(idx, 1);
                else scheduleData.evening.splice(idx, 1);
                saveSchedule();
                renderScheduleOnPage();
                renderScheduleAdmin();
                updateBookingSelects();
            }
        };
        
        document.getElementById('addLessonAdminBtn').onclick = () => {
            const form = document.getElementById('lessonFormAdmin');
            form.style.display = 'block';
            form.dataset.editType = '';
            form.dataset.editIdx = '';
            document.getElementById('lessonDay').value = '';
            document.getElementById('lessonTime').value = '';
            document.getElementById('lessonName').value = '';
            document.getElementById('lessonTeacher').value = '';
            document.getElementById('lessonType').value = 'day';
        };
        
        document.getElementById('cancelLessonAdminBtn')?.addEventListener('click', () => { document.getElementById('lessonFormAdmin').style.display = 'none'; });
        document.getElementById('saveLessonAdminBtn')?.addEventListener('click', () => {
            const day = document.getElementById('lessonDay').value;
            const time = document.getElementById('lessonTime').value;
            const name = document.getElementById('lessonName').value;
            const teacher = document.getElementById('lessonTeacher').value;
            const type = document.getElementById('lessonType').value;
            if (!day || !time || !name || !teacher) { alert('Заполните все поля'); return; }
            const newItem = { day, time, name, teacher };
            const form = document.getElementById('lessonFormAdmin');
            if (form.dataset.editType && form.dataset.editIdx !== '') {
                if (form.dataset.editType === 'day') scheduleData.day[form.dataset.editIdx] = newItem;
                else scheduleData.evening[form.dataset.editIdx] = newItem;
            } else {
                if (type === 'day') scheduleData.day.push(newItem);
                else scheduleData.evening.push(newItem);
            }
            saveSchedule();
            renderScheduleOnPage();
            renderScheduleAdmin();
            updateBookingSelects();
            form.style.display = 'none';
        });
    }

    function renderPricesAdmin() {
        const container = document.getElementById('pricesList');
        if (!container) return;
        container.innerHTML = `
            <div class="admin-form" id="priceFormAdmin" style="display: none; margin-bottom: 20px;">
                <h3>Добавить/Редактировать абонемент</h3>
                <div class="admin-form-row"><input type="text" id="priceTitle" placeholder="Название"><input type="text" id="priceAmount" placeholder="Цена"></div>
                <div class="form-group"><textarea id="priceFeatures" placeholder="Преимущества (каждое с новой строки)" rows="3"></textarea></div>
                <div class="admin-form-actions"><button class="admin-btn" id="cancelPriceAdminBtn">Отмена</button><button class="admin-btn add" id="savePriceAdminBtn">Сохранить</button></div>
            </div>
            <button class="admin-btn add" id="addPriceAdminBtn" style="margin-bottom: 20px;">+ Добавить абонемент</button>
            <table class="admin-table"><thead><tr><th>Название</th><th>Цена</th><th>Преимущества</th><th>Действия</th></tr></thead>
            <tbody>${pricesData.map((p, idx) => `<tr><td>${p.title}</td><td>${p.price}</td><td>${p.features.join('<br>')}</td><td class="admin-actions"><button class="admin-btn edit" onclick="window.editPriceItem(${idx})">✏️</button><button class="admin-btn delete" onclick="window.deletePriceItem(${idx})">🗑️</button></td></tr>`).join('')}</tbody></table>`;
        
        window.editPriceItem = function(idx) {
            const form = document.getElementById('priceFormAdmin');
            const price = pricesData[idx];
            document.getElementById('priceTitle').value = price.title;
            document.getElementById('priceAmount').value = price.price;
            document.getElementById('priceFeatures').value = price.features.join('\n');
            form.style.display = 'block';
            form.dataset.editIdx = idx;
        };
        
        window.deletePriceItem = function(idx) {
            if (confirm('Удалить этот абонемент?')) { pricesData.splice(idx, 1); savePrices(); renderPricesOnPage(); renderPricesAdmin(); updateBookingSelects(); attachBookingButtons(); }
        };
        
        document.getElementById('addPriceAdminBtn').onclick = () => {
            const form = document.getElementById('priceFormAdmin');
            form.style.display = 'block';
            form.dataset.editIdx = '';
            document.getElementById('priceTitle').value = '';
            document.getElementById('priceAmount').value = '';
            document.getElementById('priceFeatures').value = '';
        };
        document.getElementById('cancelPriceAdminBtn')?.addEventListener('click', () => { document.getElementById('priceFormAdmin').style.display = 'none'; });
        document.getElementById('savePriceAdminBtn')?.addEventListener('click', () => {
            const title = document.getElementById('priceTitle').value;
            const price = document.getElementById('priceAmount').value;
            const features = document.getElementById('priceFeatures').value.split('\n').filter(f => f.trim());
            if (!title || !price) { alert('Заполните название и цену'); return; }
            const form = document.getElementById('priceFormAdmin');
            if (form.dataset.editIdx !== undefined && form.dataset.editIdx !== '') { pricesData[form.dataset.editIdx] = { id: pricesData[form.dataset.editIdx].id, title, price, features }; }
            else { pricesData.push({ id: Date.now(), title, price, features }); }
            savePrices(); renderPricesOnPage(); renderPricesAdmin(); updateBookingSelects(); attachBookingButtons(); form.style.display = 'none';
        });
    }

    function renderUsersAdmin() {
        const container = document.getElementById('usersList');
        if (!container) return;
        container.innerHTML = `<table class="admin-table"><thead><tr><th>ID</th><th>Имя</th><th>Телефон</th><th>Роль</th><th>Действия</th></tr></thead>
            <tbody>${users.map(u => `<tr><td>${u.id}</td><td>${u.name}</td><td>${u.phone}</td><td><span class="user-role ${u.phone === ADMIN_PHONE ? 'admin' : 'user'}">${u.phone === ADMIN_PHONE ? 'Администратор' : 'Пользователь'}</span></td><td class="admin-actions">${u.phone !== ADMIN_PHONE ? `<button class="admin-btn delete" onclick="window.deleteUser(${u.id})">🗑️</button>` : ''}</td></tr>`).join('')}</tbody></td>`;
        window.deleteUser = function(id) { if (confirm('Удалить этого пользователя?')) { users = users.filter(u => u.id !== id); saveUsers(); renderUsersAdmin(); } };
    }

    // ==================== ИНИЦИАЛИЗАЦИЯ ====================
    renderScheduleOnPage();
    renderPricesOnPage();
    updateBookingSelects();
    updateAuthUI();
    displayReviews();
    attachBookingButtons();
    
    setTimeout(attachBookingButtons, 100);
});