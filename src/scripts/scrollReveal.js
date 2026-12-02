export default function initScrollReveal(targetElements, defaultProps) {
  if (!targetElements.length) return;

  ScrollReveal({ reset: false });

  targetElements.forEach(({ element, animation, interval }) => {
    ScrollReveal().reveal(
      element,
      Object.assign({}, defaultProps, animation),
      interval
    );
  });
}