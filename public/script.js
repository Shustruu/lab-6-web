document.addEventListener('DOMContentLoaded', () => {
    initSystemInfo();
    initReviews(13); 
    initModal();
    initThemeLogic();
});

function initSystemInfo() {
    const sysData = {
        os: navigator.platform,
        browser: navigator.userAgent,
        screen: `${window.innerWidth}x${window.innerHeight}`
    };
    localStorage.setItem('userSystemInfo', JSON.stringify(sysData));
    const info = JSON.parse(localStorage.getItem('userSystemInfo'));
    const footerElement = document.getElementById('system-info');
    if (footerElement) {
        footerElement.innerText = `OS: ${info.os} | Browser: ${info.browser} | Resolution: ${info.screen}`;
    }
}

async function initReviews(variant) {
    const container = document.getElementById('reviews-container');
    const url = `https://jsonplaceholder.typicode.com/posts/${variant}/comments`; 
    try {
        const response = await fetch(url); 
        if (!response.ok) throw new Error('Помилка завантаження даних');
        const comments = await response.json(); 
        container.innerHTML = ''; 
        comments.forEach(item => {
            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <strong>${item.email.toLowerCase()}</strong>
                <p>"${item.body}"</p>
            `;
            container.appendChild(card); 
        });
    } catch (error) {
        container.innerHTML = '<p style="color: red;">Не вдалося завантажити відгуки роботодавців.</p>';
        console.error('Fetch error:', error);
    }
}

function initModal() {
    const modal = document.getElementById('contact-modal');
    const closeBtn = document.querySelector('.close-button');
    const form = modal.querySelector('form'); // Знаходимо форму всередині модалки

    if (!modal) return;

    // Автоматичне відкриття через 60 сек
    setTimeout(() => {
        modal.style.display = 'flex'; 
    }, 60000);

    // Закриття модалки
    closeBtn.onclick = () => {
        modal.style.display = 'none';
    };
    
    window.onclick = (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    };

    // --- НОВИЙ КОД ТУТ ---
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault(); // ЗУПИНЯЄМО Formspree

            const formData = {
                name: this.name.value,
                email: this.email.value,
                phone: this.phone.value,
                message: this.message.value
            };

            try {
                // Відправляємо дані на твій Koa сервер
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });

                const result = await response.json();

                if (response.ok) {
                    alert('Успіх: ' + result.message);
                    this.reset(); // Очистити поля форми
                    modal.style.display = 'none'; // Закрити вікно
                } else {
                    alert('Помилка: ' + result.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Не вдалося зв’язатися з сервером. Перевір, чи запущено node server.js');
            }
        });
    }
    // --- КІНЕЦЬ НОВОГО КОДУ ---
}

function initThemeLogic() {
    const toggleBtn = document.getElementById('theme-toggle');
    const body = document.body;
    const savedTheme = localStorage.getItem('theme');

    function applyTheme(isDark) {
        if (isDark) {
            body.classList.add('dark-mode');
            localStorage.setItem('theme', 'dark'); 
        } else {
            body.classList.remove('dark-mode');
            localStorage.setItem('theme', 'light');
        }
    }

    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
    } else if (savedTheme === 'light') {
        body.classList.remove('dark-mode');
    } else {
        const hour = new Date().getHours(); 
        applyTheme(!(hour >= 7 && hour < 21));
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            const isCurrentlyDark = body.classList.contains('dark-mode');
            applyTheme(!isCurrentlyDark);
        });
    }
}