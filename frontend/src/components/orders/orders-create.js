import {HttpUtils} from "../../utils/http-utils";
import {FileUtils} from "../../utils/file-utils";

export class OrdersCreate {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        document.getElementById('saveButton').addEventListener('click', this.saveOrder.bind(this))

        this.scheduledDate = null;
        this.deadlineDate = null;
        this.completeDate = null;

        const calendarScheduled = $('#calendar-scheduled');
        const deadlineScheduled = $('#calendar-deadline');
        const completeScheduled = $('#calendar-complete');

        calendarScheduled.datetimepicker({
            inline: true,
            locale: 'ru',
            icons: {
                time: 'far fa-clock',
            },
            useCurrent: false
        });
        calendarScheduled.on("change.datetimepicker", (e)=> {
            this.scheduledDate = e.date
        })

        completeScheduled.datetimepicker({
            inline: true,
            locale: 'ru',
            icons: {
                time: 'far fa-clock',
            },
            buttons: {
                showClear: true
            },
            useCurrent: false
        });
        completeScheduled.on("change.datetimepicker", (e) => {
            this.completeDate = e.date
        })
        deadlineScheduled.datetimepicker({
            inline: true,
            locale: 'ru',
            icons: {
                time: 'far fa-clock',
            },
            useCurrent: false
        });
        deadlineScheduled.on("change.datetimepicker", (e) => {
            this.deadlineDate = e.date
        })

        this.freelancersSelectElement = document.getElementById('freelancerSelect');
        this.statusSelectElement = document.getElementById('statusSelect');
        this.amountInputElement = document.getElementById('amountInput');
        this.descriptionInputElement = document.getElementById('descriptionInput');
        this.scheduledCardElement = document.getElementById('scheduled-card');
        this.completeCardElement = document.getElementById('complete-card');
        this.deadlineCardElement = document.getElementById('deadline-card');

        this.getFreelancers().then();
    }

    async getFreelancers() {
        const result = await HttpUtils.request('/freelancers');

        if (result.redirect) {
            return this.openNewRoute(result.redirect);
        }

        if (result.error || !result.response || (result.response && (result.response.error || !result.response.freelancers))) {
            return alert('Freelancers error!');
        }

        const freelancers = result.response.freelancers;

        for (let i = 0; i < freelancers.length; i++) {
            const option = document.createElement("option");
            option.value = freelancers[i].id;
            option.innerText = freelancers[i].name + ' ' + freelancers[i].lastName;
            this.freelancersSelectElement.appendChild(option);
        }

        $(this.freelancersSelectElement).select2({
            theme: 'bootstrap4'
        })

    }

    validateForm() {
        let isValid = true;

        let textInputArray = [this.amountInputElement, this.descriptionInputElement];

        for (let i = 0; i < textInputArray.length; i++) {
            if (textInputArray[i].value) {
                textInputArray[i].classList.remove('is-invalid')

            } else {
                textInputArray[i].classList.add('is-invalid')
                isValid = false;
            }
        }

        if (this.scheduledDate) {
            this.scheduledCardElement.classList.remove('is-invalid')

        } else {
            this.scheduledCardElement.classList.add('is-invalid')
            isValid = false;
        }

        if (this.deadlineDate) {
            this.deadlineCardElement.classList.remove('is-invalid')

        } else {
            this.deadlineCardElement.classList.add('is-invalid')
            isValid = false;
        }

        return isValid;
    }

    async saveOrder(e) {
        e.preventDefault();

        if (this.validateForm()) {
            const createData = {
                description : this.descriptionInputElement.value,
                deadlineDate: this.deadlineDate.toISOString(),
                scheduledDate: this.scheduledDate.toISOString(),
                freelancer: this.freelancersSelectElement.value,
                status: this.statusSelectElement.value,
                amount: parseInt(this.amountInputElement.value)
            }

            if (this.completeDate) {
                createData.completeDate = this.completeDate.toISOString();
            }
            const result = await HttpUtils.request('/orders', 'POST', true, createData);

            if (result.redirect) {
                return this.openNewRoute(result.redirect);
            }

            if (result.error || !result.response || (result.response && result.response.error)) {
                console.log(result.response.message)
            }

            return this.openNewRoute('/orders/view?id=' + result.response.id);
        }
    }
}