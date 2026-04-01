"use strict";

const btnWhere = document.querySelector(".btn-where");
const btnShowAll = document.querySelector(".btn-show-all");
const countriesContainer = document.querySelector(".countries");
const imgContainer = document.querySelector(".images");

// https://restcountries.com/v2/name/indonesia
// https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}

function getJSON(url, errorMessage = "Something went wrong") {
  return fetch(url).then((response) => {
    if (!response.ok) throw new Error(`${errorMessage} (${response.status})`);
    return response.json();
  });
}

function renderCountry(data, className = "") {
  const html = `
        <article class="country ${className}">
          <img class="country__img" src="${data.flags.png}" />
          <div class="country__data">
            <h3 class="country__name">${data.name}</h3>
            <h4 class="country__region">${data.region}</h4>
            <p class="country__row"><span>population:</span>${data.population.toLocaleString(`${data.languages[0].iso639_1}`)} people</p>
            <p class="country__row"><span>languages:</span>${data.languages[0].name}</p>
            <p class="country__row"><span>currencies:</span>${data.currencies[0].name}</p>
          </div>
        </article>
    `;

  countriesContainer.insertAdjacentHTML("beforeend", html);
  countriesContainer.style.opacity = 1;
}

function renderError(message) {
  countriesContainer.insertAdjacentText("beforeend", message);
  countriesContainer.style.opacity = 1;
}

function getAllCounty() {
  const request = new XMLHttpRequest();
  request.open("GET", "https://restcountries.com/v2/all?fields=name");
  request.send();

  request.addEventListener("load", function () {
    const data = JSON.parse(this.responseText);
    for (let i = 0; i < data.length; i++) {
      getCountryByName(data[i].name);
    }
  });
}

function getCountryByName(country) {
  const request = new XMLHttpRequest();
  request.open("GET", `https://restcountries.com/v2/name/${country}`);
  request.send();

  request.addEventListener("load", function () {
    const [data] = JSON.parse(this.responseText);
    renderCountry(data);
  });
}

function getCountryAndNeighbour(country) {
  const request = new XMLHttpRequest();
  request.open("GET", `https://restcountries.com/v2/name/${country}`);
  request.send();

  request.addEventListener("load", function () {
    const [data] = JSON.parse(this.responseText);
    renderCountry(data);

    const neighbours = data.borders;
    neighbours.forEach((neighbour) => {
      if (!neighbour) return;
      const request2 = new XMLHttpRequest();
      request2.open("GET", `https://restcountries.com/v2/alpha/${neighbour}`);
      request2.send();

      request2.addEventListener("load", function () {
        const data2 = JSON.parse(this.responseText);
        renderCountry(data2, "neighbour");
      });
    });
  });
}

function getPosition() {
  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(resolve, reject);
  });
}

async function whereAmI() {
  try {
    const position = await getPosition();
    const { latitude: lat, longitude: lng } = position.coords;
    const resGeo = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}`,
    );
    if (!resGeo.ok) throw new Error("Problem getting location data");

    const dataGeo = await resGeo.json();
    const response = await fetch(
      `https://restcountries.com/v2/name/${dataGeo.countryName}`,
    );
    if (!response.ok) throw new Error("Problem getting country data");
    const [data] = await response.json();
    console.log(data)
    getCountryAndNeighbour(data.name);
    return `You are in ${dataGeo.city}, ${dataGeo.countryName}`;
  } catch (error) {
    renderError(`${error} 💥`);
    console.error(error.message);
  }
}


function timeout(sec) {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Request took too long!")), sec * 1000);
  });
}

function wait(seconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, seconds * 1000);
  });
}

btnWhere.addEventListener("click", whereAmI);
btnShowAll.addEventListener("click", getAllCounty);
