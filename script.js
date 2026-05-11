const cityInput = document.querySelector('.city-input')
const searchBtn = document.querySelector('.search-btn')

const weatherInfoSection = document.querySelector('.weather-info')
const notFoundSection = document.querySelector('.not-found')
const searchCitySection = document.querySelector('.search-city')
const loadingSection = document.querySelector('.loading')
const apiKey = '47d6a4b6d9b2c106cc5011c9cd6e8296'

const countryTxt = document.querySelector('.country-txt')
const tempTxt = document.querySelector('.temp-txt')
const conditionTxt = document.querySelector('.condition-txt')
const humidityValueTxt = document.querySelector('.humidity-value-txt')
const windValueTxt = document.querySelector('.wind-value-txt')
const weatherSummaryImg = document.querySelector('.weather-summary-img')
const currentDateTxt = document.querySelector('.current-date-txt')
const forecastItemsContainer = document.querySelector('.forecast-items-container')

searchBtn.addEventListener('click', searchWeather)

cityInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
        searchWeather()
    }
})

function searchWeather() {
    const city = cityInput.value.trim()

    if (city === '') {
        return
    }

    updateWeatherInfo(city)
    cityInput.value = ''
    cityInput.blur()
}

async function getFetchData(endPoint, city) {
    const params = new URLSearchParams({
        q: city,
        appid: apiKey,
        units: 'metric'
    })

    const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?${params}`
    const response = await fetch(apiUrl)
    return response.json()
}

async function updateWeatherInfo(city) {
    showDisplaySection(loadingSection)

    try {
        const weatherData = await getFetchData('weather', city)

        if (weatherData.cod != 200) {
            showDisplaySection(notFoundSection)
            return
        }

        const forecastData = await getFetchData('forecast', city)
        updateCurrentWeather(weatherData)
        updateForecastItems(forecastData)
        showDisplaySection(weatherInfoSection)
    } catch (error) {
        console.error(error)
        showDisplaySection(notFoundSection)
    }
}

function updateCurrentWeather(weatherData) {
    const {
        name: country,
        main: { temp, humidity },
        weather: [{ main, icon }],
        wind: { speed },
        dt
    } = weatherData

    countryTxt.textContent = country
    tempTxt.textContent = `${Math.round(temp)}\u00B0C`
    conditionTxt.textContent = main
    humidityValueTxt.textContent = `${humidity}%`
    windValueTxt.textContent = `${speed.toFixed(1)} M/s`
    currentDateTxt.textContent = formatDate(dt)

    weatherSummaryImg.src = getWeatherIconUrl(icon)
    weatherSummaryImg.alt = main
    updateWeatherBackground(main)
}

function updateForecastItems(forecastData) {
    forecastItemsContainer.innerHTML = ''

    if (!forecastData.list) {
        return
    }

    getDailyForecasts(forecastData.list).forEach((forecast, index) => {
        const {
            dt,
            main: { temp },
            weather: [{ icon, main }]
        } = forecast

        const forecastItem = document.createElement('div')
        forecastItem.classList.add('forecast-item')
        forecastItem.style.setProperty('--item-index', index)
        forecastItem.innerHTML = `
            <h5 class="forecast-item-date regular-txt">${formatDate(dt, 'short')}</h5>
            <img src="${getWeatherIconUrl(icon)}" class="forecast-item-img" alt="${main}">
            <h5 class="forecast-item-temp">${Math.round(temp)}&deg;C</h5>
        `

        forecastItemsContainer.appendChild(forecastItem)
    })
}

function getDailyForecasts(forecastList) {
    const today = new Date().toDateString()
    const dailyForecasts = []
    const usedDates = new Set()

    forecastList.forEach((forecast) => {
        const forecastDate = new Date(forecast.dt * 1000)
        const dateKey = forecastDate.toDateString()
        const forecastHour = forecastDate.getHours()

        if (dateKey === today || usedDates.has(dateKey)) {
            return
        }

        if (forecastHour >= 11 && forecastHour <= 14) {
            usedDates.add(dateKey)
            dailyForecasts.push(forecast)
        }
    })

    return dailyForecasts.slice(0, 4)
}

function formatDate(timestamp, style = 'long') {
    const date = new Date(timestamp * 1000)
    const options = style === 'short'
        ? { day: '2-digit', month: 'short' }
        : { weekday: 'short', day: '2-digit', month: 'short' }

    return date.toLocaleDateString('en-US', options)
}

function getWeatherIconUrl(icon) {
    return `https://openweathermap.org/img/wn/${icon}@2x.png`
}

function updateWeatherBackground(condition) {
    document.body.className = ''

    if (condition === 'Clear') {
        document.body.classList.add('weather-clear')
    } else if (condition === 'Rain' || condition === 'Drizzle' || condition === 'Thunderstorm') {
        document.body.classList.add('weather-rain')
    } else if (condition === 'Snow') {
        document.body.classList.add('weather-snow')
    } else if (condition === 'Clouds') {
        document.body.classList.add('weather-clouds')
    }
}

function showDisplaySection(section) {
    [weatherInfoSection, searchCitySection, notFoundSection, loadingSection]
        .filter(Boolean)
        .forEach((displaySection) => displaySection.style.display = 'none')

    section.style.display = 'flex'
}
