document.addEventListener('DOMContentLoaded', () => {
    const htmlElement = document.documentElement; 
    const themeToggleButton = document.querySelector('.theme-toggle-btn');
    const moonIcon = document.getElementById('moon-icon');
    const sunIcon = document.getElementById('sun-icon');


    if (moonIcon) {
        moonIcon.addEventListener('click', function(event) {
            event.preventDefault(); 
        });
    }
    if (sunIcon) {
        sunIcon.addEventListener('click', function(event) {
            event.preventDefault(); 
        });
    }

    // Функция для установки темы
    function setTheme(isDark) {
        if (isDark) {
            htmlElement.classList.add('dark-theme');
            localStorage.setItem('theme', 'dark');
        } else {
            htmlElement.classList.remove('dark-theme');
            localStorage.setItem('theme', 'light');
        }
    }

    // Обработчик события клика на кнопку переключения темы
    themeToggleButton.addEventListener('click', () => {
        const isCurrentlyDark = htmlElement.classList.contains('dark-theme');
        setTheme(!isCurrentlyDark); 
    });

    const clearAllButton = document.querySelector('.table-section tbody tr:last-child .btn[type="reset"]');
    const checkboxes = document.querySelectorAll('.table-section input[type="checkbox"]');

    if (clearAllButton && checkboxes.length > 0) { 
        clearAllButton.addEventListener('click', (event) => {
            event.preventDefault(); 

            checkboxes.forEach(checkbox => {
                checkbox.checked = false; // Снимает галочку с каждого чекбокса
            });
        });
    }
});
