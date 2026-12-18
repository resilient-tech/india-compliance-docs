AOS.init({
      duration: 700,
      easing: 'ease-in-out',
      once: true,
      mirror: false,
      disable: function() {
        var maxWidth = 992;
        return window.innerWidth < maxWidth;
      }
})