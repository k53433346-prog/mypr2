// ========== УПРАВЛЕНИЕ ЗАМЕТКАМИ ==========
let notes = loadNotes();
let currentNoteId = null;
let currentLanguage = 'ru';
let selectMode = false;
let selectedNotes = new Set();

// Переводы
const translations = {
    ru: {
        appTitle: '📝 Мои заметки',
        search: '🔍 Поиск заметок...',
        settings: 'Настройки',
        save: '💾 Сохранить',
        delete: '🗑️ Удалить',
        back: '←',
        titlePlaceholder: 'Заголовок заметки',
        contentPlaceholder: 'Напишите что-нибудь...',
        chars: 'символов',
        totalNotes: 'Всего заметок',
        todayNotes: 'Создано сегодня',
        export: '📤 Экспорт заметок',
        clearAll: '⚠️ Удалить все заметки',
        theme: '🎨 Цветовая тема',
        font: '🔤 Шрифт',
        language: '🌐 Язык',
        stats: '📊 Статистика',
        selectMultiple: '✓ Выбрать несколько',
        deleteSelected: '🗑️ Удалить выбранные',
        cancel: 'Отмена',
        selected: 'выбрано',
        sortNewest: '🆕 Сначала новые',
        sortOldest: '📆 Сначала старые',
        sortAZ: '🔤 По названию (А-Я)',
        sortZA: '🔤 По названию (Я-А)',
        createNote: 'Создать заметку'
    },
    en: {
        appTitle: '📝 My Notes',
        search: '🔍 Search notes...',
        settings: 'Settings',
        save: '💾 Save',
        delete: '🗑️ Delete',
        back: '←',
        titlePlaceholder: 'Note title',
        contentPlaceholder: 'Write something...',
        chars: 'characters',
        totalNotes: 'Total notes',
        todayNotes: 'Created today',
        export: '📤 Export notes',
        clearAll: '⚠️ Delete all notes',
        theme: '🎨 Color theme',
        font: '🔤 Font',
        language: '🌐 Language',
        stats: '📊 Statistics',
        selectMultiple: '✓ Select multiple',
        deleteSelected: '🗑️ Delete selected',
        cancel: 'Cancel',
        selected: 'selected',
        sortNewest: '🆕 Newest first',
        sortOldest: '📆 Oldest first',
        sortAZ: '🔤 A to Z',
        sortZA: '🔤 Z to A',
        createNote: 'Create note'
    },
    uz: {
        appTitle: '📝 Mening eslatmalarim',
        search: '🔍 Eslatmalarni qidirish...',
        settings: 'Sozlamalar',
        save: '💾 Saqlash',
        delete: '🗑️ Ochirish',
        back: '←',
        titlePlaceholder: 'Sarlavha',
        contentPlaceholder: 'Biror narsa yozing...',
        chars: 'belgi',
        totalNotes: 'Jami eslatmalar',
        todayNotes: 'Bugun yozilgan',
        export: '📤 Eksport qilish',
        clearAll: '⚠️ Hammasini ochirish',
        theme: '🎨 Ranglar',
        font: '🔤 Shrift',
        language: '🌐 Til',
        stats: '📊 Statistika',
        selectMultiple: '✓ Bir nechtasini tanlash',
        deleteSelected: '🗑️ Tanlanganlarni ochirish',
        cancel: 'Bekor qilish',
        selected: 'tanlangan',
        sortNewest: '🆕 Yangilari birinchi',
        sortOldest: '📆 Eskiari birinchi',
        sortAZ: '🔤 A dan Z ga',
        sortZA: '🔤 Z dan A ga',
        createNote: 'Eslatma yaratish'
    }
};

function loadNotes() {
    const saved = localStorage.getItem('smartNotes');
    if (saved) {
        return JSON.parse(saved);
    }
    return [];
}

function saveNotes() {
    localStorage.setItem('smartNotes', JSON.stringify(notes));
}

// Сохранение текущей заметки
function saveCurrentNote() {
    if (currentNoteId === null) return;
    
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').innerHTML;
    
    const index = notes.findIndex(n => n.id === currentNoteId);
    if (index !== -1) {
        notes[index].title = title || 'Без названия';
        notes[index].content = content;
        notes[index].updatedAt = new Date().toISOString();
    }
    
    saveNotes();
    renderNotesList();
}

// Создание новой заметки
function createNewNote() {
    console.log('Создание новой заметки'); // Для отладки
    const newNote = {
        id: Date.now(),
        title: 'Новая заметка',
        content: '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    notes.unshift(newNote);
    saveNotes();
    renderNotesList();
    openNote(newNote.id);
}

// Открыть заметку
function openNote(id) {
    currentNoteId = id;
    const note = notes.find(n => n.id === id);
    
    if (note) {
        document.getElementById('noteTitle').value = note.title;
        document.getElementById('noteContent').innerHTML = note.content || '';
        updateCharCount();
        showScreen('editScreen');
    }
}

// Удалить заметку
function deleteNote(id) {
    if (confirm('Удалить эту заметку?')) {
        notes = notes.filter(n => n.id !== id);
        saveNotes();
        renderNotesList();
        if (currentNoteId === id) {
            showScreen('mainScreen');
        }
    }
}

// Удалить выбранные заметки
function deleteSelectedNotes() {
    if (selectedNotes.size === 0) return;
    
    if (confirm(`Удалить ${selectedNotes.size} заметок?`)) {
        notes = notes.filter(n => !selectedNotes.has(n.id));
        saveNotes();
        exitSelectMode();
        renderNotesList();
    }
}

// Отображение списка заметок
function renderNotesList() {
    const searchText = document.getElementById('searchInput').value.toLowerCase();
    const sortType = document.getElementById('sortSelect').value;
    
    let filteredNotes = notes.filter(note => 
        note.title.toLowerCase().includes(searchText) ||
        (note.content || '').toLowerCase().includes(searchText)
    );
    
    // Сортировка
    filteredNotes.sort((a, b) => {
        switch(sortType) {
            case 'newest':
                return new Date(b.createdAt) - new Date(a.createdAt);
            case 'oldest':
                return new Date(a.createdAt) - new Date(b.createdAt);
            case 'az':
                return a.title.localeCompare(b.title);
            case 'za':
                return b.title.localeCompare(a.title);
            default:
                return 0;
        }
    });
    
    const notesGrid = document.getElementById('notesGrid');
    
    if (filteredNotes.length === 0) {
        notesGrid.innerHTML = '<div style="text-align: center; padding: 40px; color: #999;">📭 Нет заметок</div>';
    } else {
        notesGrid.innerHTML = filteredNotes.map(note => `
            <div class="note-card ${selectedNotes.has(note.id) ? 'selected' : ''}" data-id="${note.id}">
                <div class="checkbox-overlay">
                    <input type="checkbox" class="note-checkbox" ${selectedNotes.has(note.id) ? 'checked' : ''}>
                </div>
                <h3>${escapeHtml(note.title || 'Без названия')}</h3>
                <div class="note-card-preview">${escapeHtml(stripHtml(note.content || ''))}</div>
                <div class="note-card-date">
                    <span>${formatDate(note.updatedAt)}</span>
                    <button class="delete-card-btn" onclick="event.stopPropagation(); deleteNote(${note.id})">🗑️</button>
                </div>
            </div>
        `).join('');
    }
    
    // Обновляем статистику
    const today = new Date().toDateString();
    const todayNotes = notes.filter(n => new Date(n.createdAt).toDateString() === today).length;
    const totalNotesSpan = document.getElementById('totalNotesStat');
    const todayNotesSpan = document.getElementById('todayNotesStat');
    if (totalNotesSpan) totalNotesSpan.textContent = notes.length;
    if (todayNotesSpan) todayNotesSpan.textContent = todayNotes;
    
    // Добавляем обработчики для выбора
    if (selectMode) {
        document.querySelectorAll('.note-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-card-btn')) {
                    const id = parseInt(card.dataset.id);
                    toggleNoteSelection(id);
                }
            });
        });
    } else {
        document.querySelectorAll('.note-card').forEach(card => {
            card.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-card-btn')) {
                    const id = parseInt(card.dataset.id);
                    openNote(id);
                }
            });
        });
    }
}

// Переключение выбора заметки
function toggleNoteSelection(id) {
    if (selectedNotes.has(id)) {
        selectedNotes.delete(id);
    } else {
        selectedNotes.add(id);
    }
    
    updateSelectionUI();
    renderNotesList();
}

function updateSelectionUI() {
    const count = selectedNotes.size;
    const selectedCountSpan = document.getElementById('selectedCount');
    const multiSelectBar = document.getElementById('multiSelectBar');
    if (selectedCountSpan) selectedCountSpan.textContent = count;
    if (multiSelectBar) multiSelectBar.style.display = count > 0 ? 'flex' : 'none';
}

function enterSelectMode() {
    selectMode = true;
    selectedNotes.clear();
    const selectModeBtn = document.getElementById('selectModeBtn');
    const multiSelectBar = document.getElementById('multiSelectBar');
    if (selectModeBtn) selectModeBtn.style.display = 'none';
    if (multiSelectBar) multiSelectBar.style.display = 'flex';
    const selectedCountSpan = document.getElementById('selectedCount');
    if (selectedCountSpan) selectedCountSpan.textContent = '0';
    document.body.classList.add('select-mode');
    renderNotesList();
}

function exitSelectMode() {
    selectMode = false;
    selectedNotes.clear();
    const selectModeBtn = document.getElementById('selectModeBtn');
    const multiSelectBar = document.getElementById('multiSelectBar');
    if (selectModeBtn) selectModeBtn.style.display = 'block';
    if (multiSelectBar) multiSelectBar.style.display = 'none';
    document.body.classList.remove('select-mode');
    renderNotesList();
}

// Вспомогательные функции
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function stripHtml(html) {
    const div = document.createElement('div');
    div.innerHTML = html;
    return div.textContent.substring(0, 100);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 3600000) return 'Только что';
    if (diff < 86400000) return `${Math.floor(diff / 3600000)} ч назад`;
    if (diff < 604800000) return `${Math.floor(diff / 86400000)} д назад`;
    return date.toLocaleDateString();
}

function updateCharCount() {
    const content = document.getElementById('noteContent').innerText;
    const count = content.length;
    const charCountSpan = document.getElementById('charCount');
    if (charCountSpan) charCountSpan.textContent = count;
}

// Форматирование текста
function formatText(command, value = null) {
    document.execCommand(command, false, value);
    document.getElementById('noteContent').focus();
    updateCharCount();
}

// ========== НАСТРОЙКИ ==========
function applyTheme(theme) {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('appTheme', theme);
    
    let themeColor = '#4CAF50';
    if (theme === 'purple') themeColor = '#9c27b0';
    if (theme === 'blue') themeColor = '#2196f3';
    if (theme === 'green') themeColor = '#4caf50';
    if (theme === 'orange') themeColor = '#ff9800';
    if (theme === 'dark') themeColor = '#333';
    
    const themeColorMeta = document.getElementById('themeColor');
    if (themeColorMeta) themeColorMeta.setAttribute('content', themeColor);
}

function applyFont(font) {
    document.body.style.fontFamily = font;
    localStorage.setItem('appFont', font);
}

function changeLanguage(lang) {
    currentLanguage = lang;
    localStorage.setItem('appLanguage', lang);
    
    const t = translations[lang];
    const appTitle = document.getElementById('appTitle');
    const searchInput = document.getElementById('searchInput');
    const noteTitle = document.getElementById('noteTitle');
    const noteContent = document.getElementById('noteContent');
    const deleteNoteBtn = document.getElementById('deleteNoteBtn');
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    const selectModeBtn = document.getElementById('selectModeBtn');
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    const cancelSelectBtn = document.getElementById('cancelSelectBtn');
    const sortSelect = document.getElementById('sortSelect');
    const fabText = document.querySelector('.fab-text');
    
    if (appTitle) appTitle.textContent = t.appTitle;
    if (searchInput) searchInput.placeholder = t.search;
    if (noteTitle) noteTitle.placeholder = t.titlePlaceholder;
    if (noteContent) noteContent.setAttribute('placeholder', t.contentPlaceholder);
    if (deleteNoteBtn) deleteNoteBtn.textContent = t.delete;
    if (saveNoteBtn) saveNoteBtn.textContent = t.save;
    if (selectModeBtn) selectModeBtn.textContent = t.selectMultiple;
    if (deleteSelectedBtn) deleteSelectedBtn.innerHTML = `🗑️ ${t.deleteSelected}`;
    if (cancelSelectBtn) cancelSelectBtn.textContent = t.cancel;
    if (fabText) fabText.textContent = t.createNote;
    
    // Обновляем сортировку
    if (sortSelect && sortSelect.options.length >= 4) {
        sortSelect.options[0].text = t.sortNewest;
        sortSelect.options[1].text = t.sortOldest;
        sortSelect.options[2].text = t.sortAZ;
        sortSelect.options[3].text = t.sortZA;
    }
    
    // Обновляем настройки
    const settingsSections = document.querySelectorAll('.settings-section h3');
    if (settingsSections.length >= 4) {
        settingsSections[0].textContent = t.theme;
        settingsSections[1].textContent = t.font;
        settingsSections[2].textContent = t.language;
        settingsSections[3].textContent = t.stats;
    }
    
    const totalNotesP = document.querySelector('.settings-section p:first-child');
    const todayNotesP = document.querySelector('.settings-section p:last-child');
    if (totalNotesP) totalNotesP.innerHTML = `📝 ${t.totalNotes}: <span id="totalNotesStat">${notes.length}</span>`;
    if (todayNotesP) todayNotesP.innerHTML = `✅ ${t.todayNotes}: <span id="todayNotesStat">0</span>`;
    
    const exportBtn = document.getElementById('exportNotesBtn');
    const clearAllBtn = document.getElementById('clearAllNotesBtn');
    if (exportBtn) exportBtn.textContent = t.export;
    if (clearAllBtn) clearAllBtn.textContent = t.clearAll;
}

// Экспорт заметок
function exportNotes() {
    const dataStr = JSON.stringify(notes, null, 2);
    const blob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `notes_backup_${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Удалить все заметки
function clearAllNotes() {
    if (confirm('ВНИМАНИЕ! Вы уверены, что хотите удалить ВСЕ заметки? Это действие нельзя отменить!')) {
        notes = [];
        saveNotes();
        renderNotesList();
        showScreen('mainScreen');
        alert('Все заметки удалены');
    }
}

// Переключение экранов
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    const targetScreen = document.getElementById(screenId);
    if (targetScreen) targetScreen.classList.add('active');
    
    if (screenId === 'mainScreen') {
        exitSelectMode();
        renderNotesList();
    }
}

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', () => {
    console.log('Приложение загружено');
    
    // Загрузка сохраненных настроек
    const savedTheme = localStorage.getItem('appTheme') || 'purple';
    const savedFont = localStorage.getItem('appFont') || "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    const savedLang = localStorage.getItem('appLanguage') || 'ru';
    
    applyTheme(savedTheme);
    applyFont(savedFont);
    changeLanguage(savedLang);
    
    // Обработчики событий - ГЛАВНОЕ ИСПРАВЛЕНИЕ ТУТ!
    const createNoteBtn = document.getElementById('createNoteBtn');
    if (createNoteBtn) {
        createNoteBtn.addEventListener('click', function(e) {
            console.log('Кнопка создания нажата');
            createNewNote();
        });
    }
    
    const saveNoteBtn = document.getElementById('saveNoteBtn');
    if (saveNoteBtn) {
        saveNoteBtn.addEventListener('click', () => {
            saveCurrentNote();
            showScreen('mainScreen');
        });
    }
    
    const deleteNoteBtn = document.getElementById('deleteNoteBtn');
    if (deleteNoteBtn) {
        deleteNoteBtn.addEventListener('click', () => {
            if (currentNoteId && confirm('Удалить эту заметку?')) {
                deleteNote(currentNoteId);
                showScreen('mainScreen');
            }
        });
    }
    
    const backBtn = document.getElementById('backBtn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            saveCurrentNote();
            showScreen('mainScreen');
        });
    }
    
    const settingsBtn = document.getElementById('settingsBtn');
    if (settingsBtn) {
        settingsBtn.addEventListener('click', () => showScreen('settingsScreen'));
    }
    
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    if (closeSettingsBtn) {
        closeSettingsBtn.addEventListener('click', () => showScreen('mainScreen'));
    }
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', renderNotesList);
    }
    
    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
        sortSelect.addEventListener('change', renderNotesList);
    }
    
    const noteContent = document.getElementById('noteContent');
    if (noteContent) {
        noteContent.addEventListener('input', updateCharCount);
    }
    
    const selectModeBtn = document.getElementById('selectModeBtn');
    if (selectModeBtn) {
        selectModeBtn.addEventListener('click', enterSelectMode);
    }
    
    const deleteSelectedBtn = document.getElementById('deleteSelectedBtn');
    if (deleteSelectedBtn) {
        deleteSelectedBtn.addEventListener('click', deleteSelectedNotes);
    }
    
    const cancelSelectBtn = document.getElementById('cancelSelectBtn');
    if (cancelSelectBtn) {
        cancelSelectBtn.addEventListener('click', exitSelectMode);
    }
    
    // Форматирование текста
    const boldBtn = document.getElementById('boldBtn');
    if (boldBtn) boldBtn.addEventListener('click', () => formatText('bold'));
    
    const italicBtn = document.getElementById('italicBtn');
    if (italicBtn) italicBtn.addEventListener('click', () => formatText('italic'));
    
    const underlineBtn = document.getElementById('underlineBtn');
    if (underlineBtn) underlineBtn.addEventListener('click', () => formatText('underline'));
    
    const colorPicker = document.getElementById('colorPicker');
    if (colorPicker) colorPicker.addEventListener('change', (e) => formatText('foreColor', e.target.value));
    
    const fontSize = document.getElementById('fontSize');
    if (fontSize) fontSize.addEventListener('change', (e) => formatText('fontSize', e.target.value));
    
    // Настройки
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.theme));
    });
    
    const fontSelect = document.getElementById('fontSelect');
    if (fontSelect) fontSelect.addEventListener('change', (e) => applyFont(e.target.value));
    
    const languageSelect = document.getElementById('languageSelect');
    if (languageSelect) languageSelect.addEventListener('change', (e) => changeLanguage(e.target.value));
    
    const exportNotesBtn = document.getElementById('exportNotesBtn');
    if (exportNotesBtn) exportNotesBtn.addEventListener('click', exportNotes);
    
    const clearAllNotesBtn = document.getElementById('clearAllNotesBtn');
    if (clearAllNotesBtn) clearAllNotesBtn.addEventListener('click', clearAllNotes);
    
    // Начальный рендер
    renderNotesList();
    console.log('Готово, заметок:', notes.length);
});

// Сохранять заметку при закрытии/сворачивании
window.addEventListener('beforeunload', () => {
    if (currentNoteId !== null && document.getElementById('editScreen') && document.getElementById('editScreen').classList.contains('active')) {
        saveCurrentNote();
    }
});


if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('Service Worker зарегистрирован:', registration);
            })
            .catch(error => {
                console.log('Ошибка регистрации Service Worker:', error);
            });
    });
}

// Блокировка скролла на iOS при редактировании
document.addEventListener('touchmove', function(e) {
    if (e.target.closest('[contenteditable="true"]')) {
        e.stopPropagation();
    }
}, { passive: false });