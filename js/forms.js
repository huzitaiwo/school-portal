/* =========================================================
   SchoolPortal – Form handling (shared)
   Usage: add [data-form] to a <form>. Fields use .field / .field__error.
   PROTOTYPE: submission is simulated. Connect to Firebase later.
   ========================================================= */
(() => {
  "use strict";

  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const PHONE_RE = /^[+\d][\d\s()-]{6,}$/;

  const setError = (input, message) => {
    const field = input.closest(".field");
    if (!field) return;
    const err = field.querySelector(".field__error");
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    if (err) err.textContent = message || "";
  };

  const validateInput = (input) => {
    const value = input.value.trim();

    if (input.required && !value) return "This field is required.";
    if (!value) return "";

    if (input.type === "email" && !EMAIL_RE.test(value))
      return "Enter a valid email address.";
    if (input.type === "tel" && !PHONE_RE.test(value))
      return "Enter a valid phone number.";
    if (input.minLength > 0 && value.length < input.minLength)
      return `Please enter at least ${input.minLength} characters.`;
    if (input.type === "date" && input.min && value < input.min)
      return "Please choose a future date.";
    return "";
  };

  const initForm = (form) => {
    const inputs = [...form.querySelectorAll(".input")];
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector(".form__status");

    // Prevent past dates
    form.querySelectorAll("[data-min-today]").forEach((el) => {
      const d = new Date();
      d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      el.min = d.toISOString().slice(0, 10);
    });

    // Live validation after first interaction
    inputs.forEach((input) => {
      input.addEventListener("blur", () =>
        setError(input, validateInput(input)),
      );
      input.addEventListener("input", () => {
        if (input.closest(".field")?.classList.contains("has-error"))
          setError(input, validateInput(input));
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (status) {
        status.className = "form__status";
        status.textContent = "";
      }

      let firstInvalid = null;
      inputs.forEach((input) => {
        const message = validateInput(input);
        setError(input, message);
        if (message && !firstInvalid) firstInvalid = input;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      // Loading state
      button?.classList.add("is-loading");
      if (button) button.disabled = true;
      
      // --- Simulated request (replace with Firebase call later) ---
      setTimeout(() => {
        button?.classList.remove("is-loading");
        if (button) button.disabled = false;
        form.reset();
        inputs.forEach((i) => setError(i, ""));
        if (status) {
          status.className = "form__status is-success";
          status.textContent =
            "Thank you. Your request has been received and our team will be in touch shortly.";
        }
      }, 1000);
    });
  };

  document.querySelectorAll("form[data-form]").forEach(initForm);
})();
