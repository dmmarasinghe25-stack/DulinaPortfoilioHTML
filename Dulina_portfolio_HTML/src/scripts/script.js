function sendMail(form) {
    var params = {
        name: form.elements.name.value.trim(),
        email: form.elements.email.value.trim(),
        subject: form.elements.subject.value.trim(),
        message: form.elements.message.value.trim()
    };

    return Promise.resolve().then(function () {
        return emailjs.send("service_790926z", "template_x813dv1", params);
    });
}