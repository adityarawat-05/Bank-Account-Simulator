document.addEventListener('DOMContentLoaded', () => {
  const counters = document.querySelectorAll('.counter');

  counters.forEach((counter) => {
    const targetValue = Number(counter.dataset.target || 0);
    const suffix = counter.nextElementSibling?.classList.contains('stat-suffix') ? counter.nextElementSibling.textContent : '';
    let currentValue = 0;
    const increment = Math.max(1, Math.floor(targetValue / 120));

    const updateCounter = () => {
      currentValue += increment;
      if (currentValue >= targetValue) {
        counter.textContent = targetValue.toLocaleString('en-IN');
      } else {
        counter.textContent = currentValue.toLocaleString('en-IN');
        requestAnimationFrame(updateCounter);
      }
    };

    requestAnimationFrame(updateCounter);
  });

  const animatedSections = document.querySelectorAll('.fade-up');
  const observerOptions = { threshold: 0.15 };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.style.animationPlayState = 'running';
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedSections.forEach((section) => {
    revealObserver.observe(section);
  });
});
