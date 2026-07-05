import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "@phosphor-icons/web/regular";
import "@phosphor-icons/web/fill";
import "./styles.css";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const qaMode = new URLSearchParams(window.location.search).has("qa");
document.documentElement.classList.toggle("qa-mode", qaMode);

const header = document.querySelector(".site-header");
const mobileMenuButton = document.querySelector(".mobile-menu-button");
const mobileMenu = document.querySelector(".mobile-menu");
const toast = document.querySelector(".toast");
const trialModal = document.querySelector(".trial-modal");
const demoModal = document.querySelector(".demo-modal");

document.querySelector("#year").textContent = new Date().getFullYear();

const setHeaderState = () => header.classList.toggle("scrolled", window.scrollY > 8);
setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

const closeMobileMenu = () => {
  mobileMenu.classList.remove("open");
  mobileMenu.setAttribute("aria-hidden", "true");
  mobileMenuButton.setAttribute("aria-expanded", "false");
  mobileMenuButton.setAttribute("aria-label", "Open menu");
  mobileMenuButton.querySelector("i").className = "ph ph-list";
  document.body.classList.remove("menu-open");
};

mobileMenuButton.addEventListener("click", () => {
  const open = !mobileMenu.classList.contains("open");
  mobileMenu.classList.toggle("open", open);
  mobileMenu.setAttribute("aria-hidden", String(!open));
  mobileMenuButton.setAttribute("aria-expanded", String(open));
  mobileMenuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileMenuButton.querySelector("i").className = open ? "ph ph-x" : "ph ph-list";
  document.body.classList.toggle("menu-open", open);
});

mobileMenu.querySelectorAll("a, button").forEach((item) => item.addEventListener("click", closeMobileMenu));

const accordionItems = [...document.querySelectorAll(".accordion-item")];
accordionItems.forEach((item) => {
  const button = item.querySelector("button");
  button.addEventListener("click", () => {
    const shouldOpen = !item.classList.contains("is-open");
    accordionItems.forEach((other) => {
      other.classList.remove("is-open");
      other.querySelector("button").setAttribute("aria-expanded", "false");
    });
    if (shouldOpen) {
      item.classList.add("is-open");
      button.setAttribute("aria-expanded", "true");
    }
  });
});

const openModal = (modal) => {
  closeMobileMenu();
  modal.showModal();
  document.body.classList.add("modal-open");
  if (!reducedMotion) gsap.fromTo(modal, { y: 22, opacity: 0, scale: .98 }, { y: 0, opacity: 1, scale: 1, duration: .32, ease: "power2.out" });
};

const closeModal = (modal) => {
  modal.close();
  document.body.classList.remove("modal-open");
};

document.querySelectorAll(".open-trial").forEach((button) => button.addEventListener("click", () => openModal(trialModal)));
document.querySelectorAll(".open-demo").forEach((button) => button.addEventListener("click", () => openModal(demoModal)));

document.querySelectorAll("dialog").forEach((modal) => {
  modal.querySelector(".modal-close").addEventListener("click", () => closeModal(modal));
  modal.addEventListener("click", (event) => {
    const rect = modal.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeModal(modal);
  });
});

const showToast = (message) => {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => toast.classList.remove("show"), 3200);
};

const completeForm = (form, message) => {
  form.hidden = true;
  form.parentElement.querySelector(".form-success").hidden = false;
  showToast(message);
};

const submitNetlifyForm = async (event, successMessage) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const originalLabel = button.textContent;
  button.disabled = true;
  button.textContent = "Sending…";

  try {
    const response = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form)).toString(),
    });
    if (!response.ok) throw new Error(`Form submission failed: ${response.status}`);
    completeForm(form, successMessage);
  } catch (error) {
    console.error(error);
    showToast("We couldn’t send that request. Please email hello@aveniq.com.au.");
    button.disabled = false;
    button.textContent = originalLabel;
  }
};

document.querySelector("#trial-form").addEventListener("submit", (event) => {
  submitNetlifyForm(event, "Thanks — we received your free trial request.");
});

document.querySelector("#demo-form").addEventListener("submit", (event) => {
  submitNetlifyForm(event, "Thanks — we received your demo request.");
});

const liveDemo = document.querySelector(".live-demo");
const demoStart = document.querySelector(".demo-start");
const demoItemButtons = [...document.querySelectorAll("[data-demo-item]")];
const demoOrderButton = document.querySelector(".demo-order-button");
const demoKitchenOrder = document.querySelector(".demo-kitchen-order");
const demoKitchenTitle = document.querySelector(".demo-kitchen-head strong");
const demoOrderName = document.querySelector(".demo-order-name");
const demoSteps = [...document.querySelectorAll(".demo-steps li")];
let selectedDemoItem = null;

const setDemoStep = (step) => demoSteps.forEach((item, index) => item.classList.toggle("active", index <= step));

demoStart.addEventListener("click", () => {
  liveDemo.classList.remove("demo-live");
  window.requestAnimationFrame(() => liveDemo.classList.add("demo-live"));
  demoItemButtons[0].focus({ preventScroll: true });
  setDemoStep(0);
});

demoItemButtons.forEach((button) => {
  button.setAttribute("aria-pressed", "false");
  button.addEventListener("click", () => {
    demoItemButtons.forEach((other) => {
      other.classList.remove("added");
      other.setAttribute("aria-pressed", "false");
      other.innerHTML = '<i class="ph ph-plus" aria-hidden="true"></i>';
    });
    button.classList.add("added");
    button.setAttribute("aria-pressed", "true");
    button.innerHTML = '<i class="ph ph-check" aria-hidden="true"></i>';
    selectedDemoItem = { name: button.dataset.demoItem, price: button.dataset.demoPrice };
    demoOrderButton.disabled = false;
    demoOrderButton.textContent = `Place order · $${selectedDemoItem.price}`;
    demoKitchenOrder.hidden = true;
    demoKitchenTitle.textContent = "Waiting for your order";
    setDemoStep(1);
  });
});

demoOrderButton.addEventListener("click", () => {
  if (!selectedDemoItem) return;
  demoOrderName.textContent = selectedDemoItem.name;
  demoKitchenOrder.hidden = false;
  demoKitchenTitle.textContent = "Order received instantly";
  demoOrderButton.textContent = "Order sent ✓";
  demoOrderButton.disabled = true;
  setDemoStep(2);
  showToast("Your demo order reached the kitchen.");
});

document.querySelectorAll(".menu-item button").forEach((button) => {
  button.addEventListener("click", () => {
    button.innerHTML = '<i class="ph ph-check" aria-hidden="true"></i>';
    button.style.background = "#edf5f0";
    button.style.color = "#557d68";
  });
});

if (!reducedMotion && !qaMode) {
  const heroTimeline = gsap.timeline({ defaults: { ease: "power3.out" } });
  heroTimeline
    .from(".site-header", { y: -65, opacity: 0, duration: .55 })
    .from(".hero-copy > *", { y: 24, opacity: 0, duration: .55, stagger: .075 }, "-=.2")
    .from(".table-scene", { y: 28, opacity: 0, scale: .98, duration: .75 }, "-=.45")
    .from(".qr-stand, .kitchen-ticket", { y: 16, opacity: 0, scale: .92, duration: .38, stagger: .1 }, "-=.25");

  gsap.to(".phone-menu", { y: -7, duration: 2.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
  gsap.to(".kitchen-ticket", { y: 7, duration: 3.1, repeat: -1, yoyo: true, ease: "sine.inOut" });

  gsap.utils.toArray(".reveal").forEach((element) => {
    gsap.from(element, { y: 32, opacity: 0, duration: .64, ease: "power2.out", scrollTrigger: { trigger: element, start: "top 87%", once: true } });
  });
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 760) closeMobileMenu();
});
