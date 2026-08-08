const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");


/* =====================================================
   MOBILE NAVIGATION
===================================================== */

menuToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
});


/* Close menu after clicking a navigation link */

const navigationLinks = document.querySelectorAll(".nav-links a");

navigationLinks.forEach((link) => {

    link.addEventListener("click", () => {
        navLinks.classList.remove("active");
    });

});

/* =====================================================
   ACTIVE NAVIGATION ON SCROLL
===================================================== */

const sections = document.querySelectorAll("main section");
const navItems = document.querySelectorAll(".nav-links a");

window.addEventListener("scroll", () => {

    let currentSection = "";

    sections.forEach((section) => {

        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;

        if (window.scrollY >= sectionTop - 150) {
            currentSection = section.getAttribute("id");
        }

    });


    navItems.forEach((item) => {

        item.classList.remove("active");

        if (item.getAttribute("href") === `#${currentSection}`) {
            item.classList.add("active");
        }

    });

});