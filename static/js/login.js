const token = localStorage.getItem('token')

if (token) {

    window.location.href = '/'
}

const form =
    document.getElementById('login-form')

const errorMessage =
    document.getElementById('error-message')

form.addEventListener('submit', async (e) => {

    e.preventDefault()

    errorMessage.style.display = 'none'

    errorMessage.innerText = ''

    const response = await fetch('/login', {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({

            email:
                document.getElementById(
                    'email'
                ).value,

            password:
                document.getElementById(
                    'password'
                ).value
        })
    })

    const data = await response.json()

    if (!response.ok) {

        errorMessage.innerText =
            'Неверный email или пароль'

        errorMessage.style.display =
            'block'

        return
    }

    localStorage.setItem(
        'token',
        data.token
    )

    localStorage.setItem(
        'username',
        data.username
    )

    window.location.href = '/'
})