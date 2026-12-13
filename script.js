
const STORAGE_KEY = 'obmen_database';

let database = {
    items: [],
    requests: [],
    notifications: []
};

<<<<<<< HEAD
=======

>>>>>>> 150bd38 (изменение server.js)
let isSaving = false;
let saveQueue = Promise.resolve();

function saveDatabase() {
    const snapshot = JSON.stringify(database);
<<<<<<< HEAD
    saveQueue = saveQueue.then(async () => {
        isSaving = true;
        try {
            const response = await fetch('/api/database', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: snapshot
            });
            if (!response.ok) {
                const result = await response.json().catch(() => ({}));
                throw new Error(result.error || 'Не удалось сохранить данные');
            }
        } catch (error) {
            console.error(error);
            showMessage('Ошибка сохранения. Обновляем данные...');
=======

    saveQueue = saveQueue.then(async () => {
        isSaving = true;

        try {
            const response = await fetch('/api/database', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: snapshot
            });

            if (!response.ok) {
                throw new Error('Ошибка сохранения');
            }
        } catch (error) {
            console.error(error);
            showMessage('Ошибка сохранения данных');
>>>>>>> 150bd38 (изменение server.js)
            await loadDatabase();
        } finally {
            isSaving = false;
        }
    });
<<<<<<< HEAD
=======

>>>>>>> 150bd38 (изменение server.js)
    return saveQueue;
}

async function loadDatabase() {
    try {
<<<<<<< HEAD
        const response = await fetch('/api/database', { cache: 'no-store' });
        if (!response.ok) throw new Error('Ошибка загрузки данных');
        database = await response.json();
        database.items ||= [];
        database.requests ||= [];
        database.notifications ||= [];
=======
        const response = await fetch('/api/database', {
            cache: 'no-store'
        });

        if (!response.ok) {
            throw new Error('Ошибка загрузки');
        }

        database = await response.json();

        database.items ||= [];
        database.requests ||= [];
        database.notifications ||= [];

>>>>>>> 150bd38 (изменение server.js)
        render();
    } catch (error) {
        console.error(error);
        showMessage('Ошибка загрузки данных');
    }
}

async function refreshDatabase() {
    if (isSaving) return;
<<<<<<< HEAD
    try {
        const response = await fetch('/api/database', { cache: 'no-store' });
        if (!response.ok) return;
        const latest = await response.json();
=======

    try {
        const response = await fetch('/api/database', {
            cache: 'no-store'
        });

        if (!response.ok) return;

        const latest = await response.json();

>>>>>>> 150bd38 (изменение server.js)
        if (JSON.stringify(latest) !== JSON.stringify(database)) {
            database = latest;
            render();
        }
    } catch (error) {
        console.error(error);
    }
}

<<<<<<< HEAD
=======

>>>>>>> 150bd38 (изменение server.js)
function showMessage(text) {
    const element = document.getElementById('message');

    element.textContent = text;
    element.style.display = 'block';

    clearTimeout(window.messageTimer);

    window.messageTimer = setTimeout(() => {
        element.style.display = 'none';
    }, 2500);
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}

function addNotification(text, requestId = null) {
    database.notifications.unshift({
        id: Date.now() + Math.random(),
        requestId,
        text,
        date: new Date().toLocaleString('ru-RU'),
        read: false
    });
}

function render() {
    renderItems();
    renderSelect();
    renderRequests();
    renderNotifications();
}

function renderItems() {
    const search = document.getElementById('searchInput')
        .value.toLowerCase();

    const category = document.getElementById('categoryFilter').value;

    const filtered = database.items.filter(item => {
        const title = String(item.title || '').toLowerCase();
        const description = String(item.description || '').toLowerCase();

        return (
            (title.includes(search) || description.includes(search)) &&
            (!category || item.category === category)
        );
    });

    document.getElementById('items').innerHTML = filtered.length
        ? filtered.map(item => `
            <div class="item">
                <h3>${escapeHTML(item.title)}</h3>
                <p>${escapeHTML(item.description)}</p>
                <p>Категория: ${escapeHTML(item.category)}</p>
                <p>Комната: ${escapeHTML(item.room)}</p>
                <p>Статус: ${escapeHTML(item.status)}</p>
                <button type="button" data-action="delete-item" data-id="${item.id}">
                    Удалить
                </button>
            </div>
        `).join('')
        : '<p>Вещи не найдены</p>';
}

function renderSelect() {
    const select = document.getElementById('itemSelect');

    const available = database.items.filter(
        item => item.status === 'Доступна'
    );

    select.innerHTML = available.length
        ? available.map(item => `
            <option value="${item.id}">
                ${escapeHTML(item.title)}
            </option>
        `).join('')
        : '<option value="">Нет доступных вещей</option>';
}

function renderRequests() {
    const container = document.getElementById('requests');

    container.innerHTML = database.requests.length
        ? database.requests.map(request => `
            <div class="request">
                <h3>${escapeHTML(request.title)}</h3>
                <p>${escapeHTML(request.text)}</p>
                <p>Статус: ${escapeHTML(request.status)}</p>

                ${request.status === 'Ожидает подтверждения' ? `
                    <div class="request-actions">
                        <button type="button" data-action="accept" data-id="${request.id}">
                            Принять
                        </button>
                        <button type="button" data-action="reject" data-id="${request.id}">
                            Отклонить
                        </button>
                    </div>
                ` : ''}

                <button type="button" data-action="delete-request" data-id="${request.id}">
                    Удалить заявку
                </button>
            </div>
        `).join('')
        : '<p>Заявок нет</p>';
}

function renderNotifications() {
    const container = document.getElementById('notifications');

    container.innerHTML = database.notifications.length
        ? database.notifications.map(notification => `
            <div class="notice">
                <div>
                    <p>${escapeHTML(notification.text)}</p>
                    <small>
                        ${escapeHTML(notification.date)}
                        ${notification.read ? ' · Прочитано' : ' · Новое'}
                    </small>
                </div>

                ${!notification.read ? `
                    <button type="button" data-action="read" data-id="${notification.id}">
                        Прочитано
                    </button>
                ` : ''}
            </div>
        `).join('')
        : '<p>Уведомлений нет</p>';
}

document.getElementById('addForm').addEventListener('submit', event => {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('desc').value.trim();
    const room = document.getElementById('room').value.trim();

    if (!title || !description || !room) {
        showMessage('Заполните все поля');
        return;
    }

    database.items.push({
        id: Date.now(),
        title,
        category: document.getElementById('category').value,
        description,
        room,
        status: 'Доступна'
    });

    saveDatabase();
    event.target.reset();
    render();

    showMessage('Объявление добавлено');
});

document.getElementById('sendRequest').addEventListener('click', () => {
    const itemId = Number(document.getElementById('itemSelect').value);
    const text = document.getElementById('requestText').value.trim();

    const item = database.items.find(x => x.id === itemId);

    if (!item || item.status !== 'Доступна') {
        showMessage('Нет доступных вещей');
        return;
    }

    if (!text) {
        showMessage('Введите сообщение');
        return;
    }

    const request = {
        id: Date.now(),
        itemId: item.id,
        title: item.title,
        text,
        status: 'Ожидает подтверждения'
    };

    database.requests.push(request);
    item.status = 'Забронирована';

    addNotification(
        'Создана заявка на вещь: ' + item.title,
        request.id
    );

    document.getElementById('requestText').value = '';

    saveDatabase();
    render();

    showMessage('Заявка создана');
});

function deleteItem(id) {
    const item = database.items.find(x => x.id === id);

    if (!item) return;

    const hasRequests = database.requests.some(
        request => request.itemId === id
    );

    if (hasRequests) {
        showMessage('Сначала удалите связанные заявки');
        return;
    }

    if (!confirm('Удалить объявление?')) return;

    database.items = database.items.filter(x => x.id !== id);

    saveDatabase();
    render();

    showMessage('Объявление удалено');
}

function decideRequest(id, accepted) {
    const request = database.requests.find(x => x.id === id);

    if (!request || request.status !== 'Ожидает подтверждения') {
        return;
    }

    const item = database.items.find(x => x.id === request.itemId);

    request.status = accepted ? 'Подтверждена' : 'Отклонена';

    if (item) {
        item.status = accepted ? 'Обменяна' : 'Доступна';
    }

    addNotification(
        'Заявка на вещь «' + request.title + '»: ' + request.status,
        request.id
    );

    saveDatabase();
    render();

    showMessage('Статус изменён');
}

function deleteRequest(id) {
    if (!confirm('Удалить заявку?')) return;

    const request = database.requests.find(x => x.id === id);

    if (!request) return;

    if (request.status === 'Ожидает подтверждения') {
        const item = database.items.find(x => x.id === request.itemId);

        if (item && item.status === 'Забронирована') {
            item.status = 'Доступна';
        }
    }

    database.requests = database.requests.filter(
        x => x.id !== id
    );

    database.notifications = database.notifications.filter(
        x => x.requestId !== id
    );

    saveDatabase();
    render();

    showMessage('Заявка удалена');
}

function readNotification(id) {
    const notification = database.notifications.find(x => x.id === id);

    if (!notification) return;

    notification.read = true;

    saveDatabase();
    renderNotifications();
}

document.getElementById('readAll').addEventListener('click', () => {
    database.notifications.forEach(notification => {
        notification.read = true;
    });

    saveDatabase();
    renderNotifications();
});

document.getElementById('searchInput').addEventListener('input', renderItems);

document.getElementById('categoryFilter').addEventListener('change', renderItems);

document.querySelector('.tabs').addEventListener('click', event => {
    const button = event.target.closest('button[data-page]');

    if (!button) return;

    document.querySelectorAll('.tabs button').forEach(element => {
        element.classList.toggle('active', element === button);
    });

    document.querySelectorAll('.page').forEach(page => {
        page.classList.toggle('active', page.id === button.dataset.page);
    });
});

document.addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const id = Number(button.dataset.id);

    switch (button.dataset.action) {
        case 'delete-item':
            deleteItem(id);
            break;

        case 'accept':
            decideRequest(id, true);
            break;

        case 'reject':
            decideRequest(id, false);
            break;

        case 'delete-request':
            deleteRequest(id);
            break;

        case 'read':
            readNotification(id);
            break;
    }
});

loadDatabase();
setInterval(refreshDatabase, 5000);
