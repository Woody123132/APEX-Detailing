class ApexComparison extends HTMLElement {
  connectedCallback() {
    if (this.querySelector('.paint-study')) return;

    this.innerHTML = `
      <figure class="paint-study">
        <div class="paint-study__frame">
          <img class="paint-study__photo" src="assets/compare-hood.jpg" alt="Круглая фара и отражения на чёрном крыле спортивного автомобиля" width="1600" height="900" loading="lazy" decoding="async">
          <div class="paint-study__after">
            <span class="paint-study__tag">После полировки</span>
          </div>
          <div class="paint-study__before">
            <img class="paint-study__photo" src="assets/compare-hood.jpg" alt="" width="1600" height="900" loading="lazy" decoding="async">
            <span class="paint-study__haze"></span>
            <span class="paint-study__tag">До полировки</span>
          </div>
          <input class="paint-study__input" type="range" min="0" max="100" step="1" value="50" aria-label="Доля кадра до полировки">
          <span class="paint-study__divider" aria-hidden="true">
            <span class="paint-study__handle"><i></i><i></i></span>
          </span>
        </div>
        <figcaption class="paint-study__caption">Визуализация полировки. Потускнение лака смоделировано.</figcaption>
      </figure>`;

    const control = this.querySelector('.paint-study__input');
    const frame = this.querySelector('.paint-study__frame');
    function update() {
      frame.style.setProperty('--split', control.value + '%');
      control.setAttribute('aria-valuetext', control.value + '% кадра до полировки');
    }

    control.addEventListener('input', update);
    update();
  }
}

customElements.define('apex-comparison', ApexComparison);
