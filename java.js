document.addEventListener('DOMContentLoaded', function() {
  let form = document.getElementById('contactForm');
  if (!form) form = document.querySelector('form.contact-form');
  let status = document.getElementById('formStatus');
  if (!form) {
    console.error('Contact form element not found. Selector tried: #contactForm and form.contact-form');
    return;
  }
  if (!status) {
    status = document.createElement('p');
    status.id = 'formStatus';
    status.style.display = 'none';
    form.appendChild(status);
  }

  form.addEventListener('submit', async function(e) {
    e.preventDefault();
    status.style.display = 'none';

    const first = (form.firstName && form.firstName.value || '').trim();
    const email = (form.email && form.email.value || '').trim();
    const message = (form.message && form.message.value || '').trim();

    if (!first || !email || !message) {
      status.style.display = 'block';
      status.style.color = 'red';
      status.textContent = 'Please fill in your name, email, and message.';
      return;
    }

    status.style.display = 'block';
    status.style.color = 'black';
    status.textContent = 'Sending...';

    try {
      const endpoint = form.dataset.endpoint || form.action || 'http://localhost:3000/send';
      const payload = {
        firstName: form.firstName.value,
        lastName: form.lastName ? form.lastName.value : '',
        email: form.email.value,
        message: form.message.value
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        status.style.color = 'green';
        status.textContent = "Thanks — your message was sent.";
        form.reset();
      } else {
        const data = await response.json().catch(() => ({}));
        status.style.color = 'red';
        status.textContent = data.error || 'Submission failed. Please try again.';
      }
    } catch (err) {
      status.style.display = 'block';
      status.style.color = 'red';
      status.textContent = 'Network error. Please try again later.';
    }
  });
});