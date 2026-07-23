document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    const themeToggleDarkIcon = document.getElementById('theme-toggle-dark-icon');
    const themeToggleLightIcon = document.getElementById('theme-toggle-light-icon');

    const applyTheme = (isDark) => {
        if (isDark) {
            document.documentElement.classList.add('dark');
            themeToggleLightIcon.classList.remove('hidden');
            themeToggleDarkIcon.classList.add('hidden');
        } else {
            document.documentElement.classList.remove('dark');
            themeToggleDarkIcon.classList.remove('hidden');
            themeToggleLightIcon.classList.add('hidden');
        }
    };

    const isDarkModePreferred = localStorage.getItem('color-theme') === 'dark' ||
        (!('color-theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);

    applyTheme(isDarkModePreferred);

    themeToggleBtn.addEventListener('click', () => {
        const isDark = document.documentElement.classList.toggle('dark');
        localStorage.setItem('color-theme', isDark ? 'dark' : 'light');
        applyTheme(isDark);
    });

    const accordionToggles = document.querySelectorAll('.accordion-toggle');

    accordionToggles.forEach((button) => {
        button.addEventListener('click', () => {
            const item = button.closest('.accordion-item');
            const isActive = item.classList.contains('active');

            document.querySelectorAll('.accordion-item').forEach((entry) => {
                entry.classList.remove('active');
            });

            if (!isActive) {
                item.classList.add('active');
            }
        });
    });
});