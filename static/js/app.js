const productsContainer = document.getElementById('products')

const form = document.getElementById('product-form')

const categorySelect =
    document.getElementById('category-select')

const customCategoryInput =
    document.getElementById('custom-category')

let editingProductId = null

let allProducts = []

const token = localStorage.getItem('token')

const username =
    localStorage.getItem('username')

const usernameDisplay =
    document.getElementById(
        'username-display'
    )

if (usernameDisplay && username) {

    usernameDisplay.innerText =
        `Привет, ${username}`
}

if (!token) {

    window.location.href = '/login-page'
}

function authHeaders() {

    return {

        'Content-Type': 'application/json',

        'Authorization':
            `Bearer ${token}`
    }
}

function formatDate(date) {

    return `${date}T00:00:00Z`
}

function calculateRemainingDays(dateString) {

    if (!dateString) {

        return 'Нет данных'
    }

    const today = new Date()

    const targetDate =
        new Date(dateString)

    const diff =
        targetDate - today

    const days =
        Math.ceil(
            diff /
            (1000 * 60 * 60 * 24)
        )

    if (days < 0) {

        return 'Истек'
    }

    return `${days} дней`
}

function calculateAfterOpening(
    openDate,
    months
) {

    if (!openDate || !months) {

        return 'Нет данных'
    }

    const date = new Date(openDate)

    date.setMonth(
        date.getMonth() + months
    )

    return calculateRemainingDays(date)
}

function getMinimalRemainingDays(product) {

    let values = []

    if (product.expire_date) {

        const expire =
            new Date(product.expire_date)

        const diff =
            Math.ceil(
                (expire - new Date()) /
                (1000 * 60 * 60 * 24)
            )

        values.push(diff)
    }

    if (
        product.open_date &&
        product.months_after_opening
    ) {

        const open =
            new Date(product.open_date)

        open.setMonth(
            open.getMonth() +
            product.months_after_opening
        )

        const diff =
            Math.ceil(
                (open - new Date()) /
                (1000 * 60 * 60 * 24)
            )

        values.push(diff)
    }

    if (values.length === 0) {

        return 999999
    }

    return Math.min(...values)
}

function isExpired(product) {

    return (
        getMinimalRemainingDays(product)
        < 0
    )
}

function isWarning(product) {

    const days =
        getMinimalRemainingDays(product)

    return days >= 0 && days <= 30
}

categorySelect.addEventListener(
    'change',
    () => {

        if (
            categorySelect.value ===
            'Свой вариант'
        ) {

            customCategoryInput.style.display =
                'block'

        } else {

            customCategoryInput.style.display =
                'none'

            customCategoryInput.value = ''
        }
    }
)

async function loadProducts() {

    const response =
        await fetch('/products', {

            headers: {
                Authorization:
                    `Bearer ${token}`
            }
        })

    if (response.status === 401) {

        localStorage.removeItem('token')

        localStorage.removeItem('username')

        window.location.href =
            '/login-page'

        return
    }

    const products =
        await response.json()

    allProducts = products

    products.sort((a, b) => {

        return (
            getMinimalRemainingDays(a)
            -
            getMinimalRemainingDays(b)
        )
    })

    const searchValue =
        document
            .getElementById(
                'search-input'
            )
            .value
            .toLowerCase()

    
    const filterValue =
        document
            .getElementById(
                'filter-select'
            )
            .value

    let filteredProducts =
        products.filter(product => {

            const name =
                (product.name || '')
                    .toLowerCase()

            const brand =
                (product.brand || '')
                    .toLowerCase()

            const category =
                (product.category || '')
                    .toLowerCase()

            const matchesSearch =

                name.includes(searchValue)
                ||
                brand.includes(searchValue)

            if (!matchesSearch) {

                return false
            }

            if (
                filterValue === 'expired'
            ) {

                return isExpired(product)
            }

            if (
                filterValue === 'warning'
            ) {

                return isWarning(product)
            }

            if (
                filterValue !== 'all'
                &&
                filterValue !== 'expired'
                &&
                filterValue !== 'warning'
            ) {

                return (
                    category ===
                    filterValue.toLowerCase()
                )
            }

            return true
        })

    productsContainer.innerHTML = ''

    filteredProducts.forEach(product => {

        const card =
            document.createElement('div')

        card.classList.add('card')

        const expired =
            isExpired(product)

        const warning =
            isWarning(product)

        if (expired) {

            card.classList.add(
                'expired-card'
            )

        } else if (warning) {

            card.classList.add(
                'warning-card'
            )
        }

        card.innerHTML = `

            ${
                product.image
                    ? `
                        <img
                            src="${product.image}"
                            class="product-image"
                        >
                    `
                    : ''
            }

            <h3>
                ${
                    product.name ??
                    'Без названия'
                }
            </h3>

            <p>
                <strong>Бренд:</strong>
                ${
                    product.brand ??
                    'Нет данных'
                }
            </p>

            <p>
                <strong>Категория:</strong>
                ${
                    product.category ??
                    'Нет данных'
                }
            </p>

            <p>
                <strong>Цена:</strong>
                ${
                    product.price
                        ? `${product.price} ₽`
                        : 'Нет данных'
                }
            </p>

            <p>
                <strong>Оценка:</strong>
                ${
                    product.rating ??
                    'Нет данных'
                }
            </p>

            <p>
                <strong>
                    До окончания срока:
                </strong>

                ${
                    calculateRemainingDays(
                        product.expire_date
                    )
                }
            </p>

            <p>
                <strong>
                    После вскрытия:
                </strong>

                ${
                    calculateAfterOpening(
                        product.open_date,
                        product.months_after_opening
                    )
                }
            </p>

            ${
                expired
                    ? `
                        <div class="expired-badge">
                            Просрочено
                        </div>
                    `
                    : ''
            }

            ${
                warning
                    ? `
                        <div class="warning-badge">
                            Скоро истекает
                        </div>
                    `
                    : ''
            }

            <div class="actions">

                <button
                    onclick="editProduct(${product.id})"
                >
                    Редактировать
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteProduct(${product.id})"
                >
                    Удалить
                </button>

            </div>
        `

        productsContainer.appendChild(card)
    })
}

form.addEventListener(
    'submit',
    async (e) => {

        e.preventDefault()

        let imagePath = ''

        const imageInput =
            document.getElementById(
                'image'
            )

        if (
            imageInput.files.length > 0
        ) {

            const formData =
                new FormData()

            formData.append(
                'image',
                imageInput.files[0]
            )

            const uploadResponse =
                await fetch('/upload', {

                    method: 'POST',

                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    },

                    body: formData
                })

            const uploadData =
                await uploadResponse.json()

            imagePath =
                uploadData.path
        }

        const category =
            categorySelect.value ===
            'Свой вариант'
                ? customCategoryInput.value
                : categorySelect.value

        const monthsValue =
            document.getElementById(
                'months_after_opening'
            ).value

        const ratingValue =
            document.getElementById(
                'rating'
            ).value

        const product = {

            name:
                document.getElementById(
                    'name'
                ).value || null,

            brand:
                document.getElementById(
                    'brand'
                ).value || null,

            category:
                category || null,

            price:
                document.getElementById(
                    'price'
                ).value
                    ? parseFloat(
                        document.getElementById(
                            'price'
                        ).value
                    )
                    : null,

            rating:
                ratingValue
                    ? parseInt(
                        ratingValue
                    )
                    : null,

            image: imagePath,

            months_after_opening:
                monthsValue
                    ? parseInt(
                        monthsValue
                    )
                    : null,

            purchase_date:
                document.getElementById(
                    'purchase_date'
                ).value
                    ? formatDate(
                        document.getElementById(
                            'purchase_date'
                        ).value
                    )
                    : null,

            open_date:
                document.getElementById(
                    'open_date'
                ).value
                    ? formatDate(
                        document.getElementById(
                            'open_date'
                        ).value
                    )
                    : null,

            expire_date:
                document.getElementById(
                    'expire_date'
                ).value
                    ? formatDate(
                        document.getElementById(
                            'expire_date'
                        ).value
                    )
                    : null
        }

        if (editingProductId) {

            const currentResponse =
                await fetch('/products', {

                    headers: {
                        Authorization:
                            `Bearer ${token}`
                    }
                })

            const currentProducts =
                await currentResponse.json()

            const currentProduct =
                currentProducts.find(
                    p =>
                        p.id ===
                        editingProductId
                )

            if (
                !imagePath &&
                currentProduct?.image
            ) {

                product.image =
                    currentProduct.image
            }

            await fetch(

                `/products/${editingProductId}`,

                {

                    method: 'PUT',

                    headers:
                        authHeaders(),

                    body: JSON.stringify(
                        product
                    )
                }
            )

            editingProductId = null

        } else {

            await fetch('/products', {

                method: 'POST',

                headers:
                    authHeaders(),

                body: JSON.stringify(
                    product
                )
            })
        }

        form.reset()

        document.getElementById(
            'image'
        ).value = ''

        categorySelect.value =
            'Макияж'

        customCategoryInput.style.display =
            'none'

        closeModal()

        loadProducts()
    }
)

async function deleteProduct(id) {

    await fetch(`/products/${id}`, {

        method: 'DELETE',

        headers: {
            Authorization:
                `Bearer ${token}`
        }
    })

    loadProducts()
}

async function editProduct(id) {

    const response =
        await fetch('/products', {

            headers: {
                Authorization:
                    `Bearer ${token}`
            }
        })

    const products =
        await response.json()

    const product =
        products.find(
            p => p.id === id
        )

    if (!product) return

    editingProductId = id

    document.getElementById(
        'name'
    ).value =
        product.name || ''

    document.getElementById(
        'brand'
    ).value =
        product.brand || ''

    document.getElementById(
        'price'
    ).value =
        product.price || ''

    document.getElementById(
        'rating'
    ).value =
        product.rating || ''

    document.getElementById(
        'months_after_opening'
    ).value =
        product.months_after_opening || ''

    document.getElementById(
        'purchase_date'
    ).value =
        product.purchase_date
            ? product.purchase_date.slice(
                0,
                10
            )
            : ''

    document.getElementById(
        'open_date'
    ).value =
        product.open_date
            ? product.open_date.slice(
                0,
                10
            )
            : ''

    document.getElementById(
        'expire_date'
    ).value =
        product.expire_date
            ? product.expire_date.slice(
                0,
                10
            )
            : ''

    const defaultCategories = [

        'Макияж',

        'Уход для тела',

        'Уход для лица',

        'Волосы',

        'Парфюмерия'
    ]

    if (

        product.category &&

        defaultCategories.includes(
            product.category
        )

    ) {

        categorySelect.value =
            product.category

        customCategoryInput.style.display =
            'none'

        customCategoryInput.value = ''

    } else {

        categorySelect.value =
            'Свой вариант'

        customCategoryInput.style.display =
            'block'

        customCategoryInput.value =
            product.category || ''
    }

    openModal()
}

function openModal() {

    document.getElementById(
        'modal'
    ).style.display = 'flex'
}

function closeModal() {

    document.getElementById(
        'modal'
    ).style.display = 'none'
}

function logout() {

    localStorage.removeItem('token')

    localStorage.removeItem('username')

    window.location.href =
        '/login-page'
}

document
    .getElementById('search-input')
    .addEventListener(
        'input',
        loadProducts
    )

document
    .getElementById('filter-select')
    .addEventListener(
        'change',
        loadProducts
    )

loadProducts()