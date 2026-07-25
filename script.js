const form = document.querySelector("#bookingForm");
const dialog = document.querySelector("#bookingDialog");
const summary = document.querySelector("#bookingSummary");
const closeDialog = document.querySelector("#closeDialog");
const paymentButton = document.querySelector("#simulatePayment");
const availabilityText = document.querySelector("#availabilityText");
const dateInput = document.querySelector("#dateInput");
const durationOptions = document.querySelectorAll(".duration-option:not(.disabled)");
const pricingCards = document.querySelectorAll("[data-duration-card]");
const pricingSelectLinks = document.querySelectorAll("[data-duration-target]");
const visitorCount = document.querySelector("#visitorCount");
const ownerEmail = "contact@skstudio.space";

const today = new Date();
today.setHours(0, 0, 0, 0);
dateInput.min = today.toISOString().split("T")[0];

const blockedDemoSlots = new Set();

function updateUniqueVisitorCount() {
  if (!visitorCount) return;

  try {
    const visitorKey = "skStudioUniqueVisitorId";
    const countKey = "skStudioUniqueVisitorCount";
    const hasVisited = Boolean(localStorage.getItem(visitorKey));
    const storedCount = Number(localStorage.getItem(countKey) || "0");
    const nextCount = hasVisited ? Math.max(storedCount, 1) : storedCount + 1;
    const randomId =
      window.crypto && typeof window.crypto.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    if (!hasVisited) {
      localStorage.setItem(visitorKey, randomId);
    }

    localStorage.setItem(countKey, String(nextCount));
    visitorCount.textContent = String(nextCount);
  } catch {
    visitorCount.textContent = "Private";
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return entities[character];
  });
}

function buildEnquiryLink(booking) {
  const subject = `SK Studio booking enquiry - ${booking.date} ${booking.time}`;
  const body = [
    "New SK Studio booking enquiry",
    "",
    `Name: ${booking.name}`,
    `Email: ${booking.email}`,
    `Phone: ${booking.phone}`,
    `Date: ${booking.date}`,
    `Time: ${booking.time}`,
    `Duration: ${booking.duration}`,
    "",
    "Please review this request and call the customer within 5 minutes for confirmation.",
  ].join("\n");

  return `mailto:${ownerEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function updateSelectedDuration() {
  document.querySelectorAll(".duration-option").forEach((option) => {
    const input = option.querySelector("input");
    option.classList.toggle("selected", Boolean(input?.checked));
  });

  const selectedDuration = new FormData(form).get("duration");
  pricingCards.forEach((card) => {
    card.classList.toggle("is-selected", card.dataset.durationCard === selectedDuration);
  });
}

function selectDuration(duration) {
  const durationInput = form.querySelector(`input[name="duration"][value="${duration}"]`);
  if (!durationInput || durationInput.disabled) return;

  durationInput.checked = true;
  updateSelectedDuration();
  setAvailability();
}

function setAvailability() {
  const formData = new FormData(form);
  const date = formData.get("date");
  const time = formData.get("time");
  const duration = formData.get("duration");

  if (!date || !time || !duration) {
    availabilityText.textContent = "Checking slots";
    availabilityText.style.background = "#eef1ef";
    availabilityText.style.color = "#5a6667";
    return;
  }

  const key = `${date}-${time}-${duration}`;
  const isBlocked = blockedDemoSlots.has(key);
  availabilityText.textContent = isBlocked ? "Slot blocked" : "Slot available";
  availabilityText.style.background = isBlocked ? "#ffe0d9" : "#d8f4e7";
  availabilityText.style.color = isBlocked ? "#8f2f22" : "#0d4f3f";
}

durationOptions.forEach((option) => {
  option.addEventListener("click", updateSelectedDuration);
});

pricingCards.forEach((card) => {
  card.addEventListener("click", () => {
    selectDuration(card.dataset.durationCard);
  });

  card.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectDuration(card.dataset.durationCard);
      document.querySelector("#booking")?.scrollIntoView({ behavior: "smooth" });
    }
  });
});

pricingSelectLinks.forEach((link) => {
  link.addEventListener("click", () => {
    selectDuration(link.dataset.durationTarget);
  });
});

form.addEventListener("change", () => {
  updateSelectedDuration();
  setAvailability();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const booking = Object.fromEntries(formData.entries());
  const key = `${booking.date}-${booking.time}-${booking.duration}`;

  if (blockedDemoSlots.has(key)) {
    availabilityText.textContent = "Please choose another slot";
    availabilityText.style.background = "#ffe0d9";
    availabilityText.style.color = "#8f2f22";
    return;
  }

  summary.innerHTML = `
<span><strong>Name:</strong> ${escapeHtml(booking.name)}</span>
<span><strong>Email:</strong> ${escapeHtml(booking.email)}</span>
<span><strong>Phone:</strong> ${escapeHtml(booking.phone)}</span>
<span><strong>Session:</strong> ${escapeHtml(booking.date)} at ${escapeHtml(booking.time)} for ${escapeHtml(booking.duration)}</span>
`;

paymentButton.disabled = true;
paymentButton.textContent = "Sending...";

emailjs.send(
    "service_d8fmpvg",
    "template_eq7dbki",
    {
        name: booking.name,
        email: booking.email,
        phone: booking.phone,
        date: booking.date,
        time: booking.time,
        duration: booking.duration
    }
)
.then(() => {

    summary.innerHTML += `
        <br><strong style="color:green">
        ✅ Booking enquiry sent successfully.
        We will contact you within 5 minutes.
        </strong>
    `;

    dialog.showModal();

    form.reset();
    updateSelectedDuration();
    setAvailability();

    paymentButton.textContent = "Email Sent";
    paymentButton.disabled = true;

})
.catch((error) => {

    console.error(error);

    summary.innerHTML += `
        <br><strong style="color:red">
        ❌ Unable to send enquiry. Please try again.
        </strong>
    `;

    dialog.showModal();

    paymentButton.textContent = "Retry";
    paymentButton.disabled = false;

});
});

paymentButton.addEventListener("click", () => {
  if (paymentButton.dataset.enquiryLink) {
    window.location.href = paymentButton.dataset.enquiryLink;
  }
});

closeDialog.addEventListener("click", () => {
  dialog.close();
});

dialog.addEventListener("close", () => {
  paymentButton.textContent = "Open Email Again";
  paymentButton.disabled = false;
  form.reset();
  updateSelectedDuration();
  setAvailability();
});

updateSelectedDuration();
setAvailability();
updateUniqueVisitorCount();
