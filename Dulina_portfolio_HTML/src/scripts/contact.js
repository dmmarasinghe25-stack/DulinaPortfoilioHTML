/* ==========================================================
   contact.js  -  contact form validation and submission
   ========================================================== */
var form = document.getElementById('contact-form');
var submitButton = form.querySelector('[type="submit"]');

function showErrors(errors) {
  form.querySelectorAll('.field-error').forEach(function (el) {
    var message = errors[el.dataset.errorFor];
    el.textContent = message || '';
    el.hidden = !message;
  });
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  submitButton.classList.remove('submit-clicked');
  void submitButton.offsetWidth;
  submitButton.classList.add('submit-clicked');

  var errors = {};

  if (!form.elements.name.value.trim()) errors.name = 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.elements.email.value.trim()))
    errors.email = 'Please enter a valid email.';
  if (!form.elements.message.value.trim()) errors.message = 'Please enter a message.';

  showErrors(errors);

  if (!Object.keys(errors).length) {
    submitButton.disabled = true;

    sendMail(form)
      .then(function () {
        window.alert('Your message has been sent!');
        window.location.reload();
      })
      .catch(function () {
        window.alert('Sorry, your message could not be sent. Please try again.');
      })
      .then(function () {
        submitButton.disabled = false;
      });
  }
});
