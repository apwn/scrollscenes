// Fade sections in on scroll
var rises = document.querySelectorAll('.pw-rise');

var watcher = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-in');
    }
  });
}, { threshold: 0.2 });

rises.forEach(function (el) { watcher.observe(el); });
