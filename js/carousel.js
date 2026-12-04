/* Picture carousels on the side-project cards. The track scrolls (and swipes)
   on its own; this adds the previous/next buttons, the dots, and arrow keys. */
(function () {
    document.querySelectorAll(".carousel").forEach(function (carousel) {
        var track = carousel.querySelector(".carousel-track");
        var slides = track.querySelectorAll(".slide");
        var nav = carousel.querySelector(".carousel-nav");
        var prev = carousel.querySelector(".carousel-prev");
        var next = carousel.querySelector(".carousel-next");
        var dotsBox = carousel.querySelector(".carousel-dots");
        if (slides.length < 2) return;

        var dots = Array.prototype.map.call(slides, function (_, i) {
            var dot = document.createElement("button");
            dot.type = "button";
            dot.className = "carousel-dot";
            dot.setAttribute("aria-label", "Show picture " + (i + 1) + " of " + slides.length);
            dot.addEventListener("click", function () { go(i); });
            dotsBox.appendChild(dot);
            return dot;
        });

        function current() {
            return Math.round(track.scrollLeft / track.clientWidth);
        }

        function go(i) {
            i = Math.max(0, Math.min(slides.length - 1, i));
            var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            track.scrollTo({ left: i * track.clientWidth, behavior: still ? "auto" : "smooth" });
        }

        var shown = 0;

        function update() {
            var i = shown = current();
            // Fit the track to the slide showing, so a short picture next to a
            // tall diagram doesn't leave a gap.
            track.style.height = slides[i].offsetHeight + "px";
            dots.forEach(function (dot, j) {
                dot.setAttribute("aria-current", j === i ? "true" : "false");
            });
            slides.forEach(function (slide, j) {
                slide.setAttribute("aria-hidden", j === i ? "false" : "true");
            });
            prev.disabled = i === 0;
            next.disabled = i === slides.length - 1;
        }

        prev.addEventListener("click", function () { go(current() - 1); });
        next.addEventListener("click", function () { go(current() + 1); });
        track.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") { e.preventDefault(); go(current() - 1); }
            if (e.key === "ArrowRight") { e.preventDefault(); go(current() + 1); }
        });

        var pending;
        track.addEventListener("scroll", function () {
            cancelAnimationFrame(pending);
            pending = requestAnimationFrame(update);
        });
        window.addEventListener("resize", function () {
            track.style.height = "";
            track.scrollLeft = shown * track.clientWidth; // keep whole slides in view
            update();
        });
        // Pictures load lazily, so heights change once they arrive.
        track.querySelectorAll("img").forEach(function (img) {
            img.addEventListener("load", update);
        });

        nav.hidden = false;
        update();
    });
})();
