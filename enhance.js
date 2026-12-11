// Page behaviour: theme chips, search, and the "see inside" panel.
// Loaded with defer. The page works without it: every book and store link is
// already in the HTML; this only filters the cards and opens the panels.
(function () {
    'use strict';

    var grid = document.getElementById('bp-grid');
    if (!grid) return;

    var cards = Array.prototype.slice.call(grid.querySelectorAll('.bp-card'));
    var input = document.getElementById('bp-search');
    var chips = Array.prototype.slice.call(document.querySelectorAll('.bp-chip'));
    var count = document.getElementById('bp-count');
    var empty = document.getElementById('bp-empty');
    var theme = 'All';
    var lastFocus = null;

    function apply() {
        var query = (input && input.value ? input.value : '').trim().toLowerCase();
        var shown = 0;

        cards.forEach(function (card) {
            var okTheme = theme === 'All' || card.getAttribute('data-theme') === theme;
            var okText = !query || (card.getAttribute('data-search') || '').indexOf(query) !== -1;
            var ok = okTheme && okText;
            card.hidden = !ok;
            if (ok) shown += 1;
        });

        var filtering = Boolean(query) || theme !== 'All';
        if (count) {
            count.textContent = filtering ? shown + ' of ' + cards.length + ' books' : '';
            count.hidden = !filtering;
        }
        if (empty) empty.hidden = shown !== 0;
    }

    chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
            theme = chip.getAttribute('data-theme') || 'All';
            chips.forEach(function (other) {
                var on = other === chip;
                other.classList.toggle('is-on', on);
                other.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
            apply();
        });
    });

    if (input) {
        input.addEventListener('input', apply);
        input.addEventListener('search', apply);
    }

    // Panels: images use data-src so a closed panel never loads its pages.
    function openPanel(panel) {
        if (!panel) return;
        var images = panel.querySelectorAll('img[data-src]');
        Array.prototype.forEach.call(images, function (img) {
            if (!img.getAttribute('src')) img.setAttribute('src', img.getAttribute('data-src'));
        });
        panel.hidden = false;
        document.body.style.overflow = 'hidden';
        lastFocus = document.activeElement;
        var close = panel.querySelector('.bp-close');
        if (close) close.focus();
    }

    function closePanel(panel) {
        if (!panel || panel.hidden) return;
        panel.hidden = true;
        document.body.style.overflow = '';
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    document.addEventListener('click', function (event) {
        var opener = event.target.closest('[data-open]');
        if (opener) {
            openPanel(document.getElementById(opener.getAttribute('data-open')));
            return;
        }
        var closer = event.target.closest('[data-close]');
        if (closer) {
            closePanel(closer.closest('.bp-modal'));
            return;
        }
        // A click on the dimmed backdrop, outside the sheet, closes it.
        if (event.target.classList && event.target.classList.contains('bp-modal')) {
            closePanel(event.target);
        }
    });

    document.addEventListener('keydown', function (event) {
        if (event.key !== 'Escape') return;
        var open = document.querySelector('.bp-modal:not([hidden])');
        if (open) closePanel(open);
    });
}());
