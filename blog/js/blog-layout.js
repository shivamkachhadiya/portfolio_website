// blog/js/blog-layout.js

const siteHeader = `
    <header class="navbar">
        <div class="logo">
            <a href="/" class="nav-link">ShivamSys</a>
        </div>
        <nav>
            <a href="/blog/index.html" class="nav-link">Blog</a>
            <a href="/index.html#projects" class="nav-link">Projects</a>
            <a href="/assets/resume.pdf" target="_blank" rel="noopener" class="nav-link nav-cta">Resume</a>
        </nav>
    </header>
`;

const siteFooter = `
    <footer>
        © ${new Date().getFullYear()} Shivam Kachhadiya • Built for Performance
    </footer>
    <div class="cursor-dot"></div>
    <div class="cursor-ring"></div>
`;

document.addEventListener("DOMContentLoaded", () => {
    // Inject Header
    if (!document.querySelector('.navbar')) {
        document.body.insertAdjacentHTML('afterbegin', siteHeader);
    }

    // Inject Footer
    if (!document.querySelector('footer')) {
        document.body.insertAdjacentHTML('beforeend', siteFooter);
    }
});



function openPdfViewer() {
    document.getElementById("pdfModal").classList.add("active");
}

function closePdfViewer() {
    document.getElementById("pdfModal").classList.remove("active");
}
