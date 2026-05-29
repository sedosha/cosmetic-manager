const token = localStorage.getItem('token')

if (token) {

    window.location.href = '/'
}

const form =
    document.getElementById('register-form')

form.addEventListener('submit', async (e) => {

    e.preventDefault()

    const response = await fetch('/register', {

        method: 'POST',

        headers: {
            'Content-Type': 'application/json'
        },

        body: JSON.stringify({

            username:
                document.getElementById(
                    'username'
                ).value,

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

    if (data.token) {

        localStorage.setItem(
            'token',
            data.token
        )

        localStorage.setItem(
            'username',
            data.username
        )

        window.location.href = '/'
    }
})