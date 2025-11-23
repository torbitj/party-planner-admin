// === Constants ===
const BASE = "https://fsa-crud-2aa9294fe819.herokuapp.com/api";
const COHORT = "/2510-FTB-CT-WEB-PT"; // Make sure to change this!
const API = BASE + COHORT;

// === State ===
let parties = [];
let selectedParty;
let rsvps = [];
let guests = [];

/** Updates state with all parties from the API */
async function getParties() {
  try {
    const response = await fetch(API + "/events");
    const result = await response.json();
    parties = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with a single party from the API */
async function getParty(id) {
  try {
    const response = await fetch(API + "/events/" + id);
    const result = await response.json();
    selectedParty = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

/** Updates state with all RSVPs from the API */
async function getRsvps() {
  try {
    const response = await fetch(API + "/rsvps");
    const result = await response.json();
    rsvps = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

const addParty = async (party) => {
  try {
    const { name, description, date, location } = party;
    const response = await fetch(API + `/events`, {
      method: `POST`,
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        description: description,
        date: date,
        location: location
      })
    })
    if (!response.ok) {
      throw new Error(`Unable to add party`)
    }
    await getParties();
  } catch (error) {
    console.log(error);
  }
}

const removeParty = async (id) => {
  try {
    const response = await fetch(API + `/events/${id}`, {
      method: `DELETE`
    });
    if (!response.ok) {
      throw new Error(`Unable to remove party`)
    }
    selectedParty = null;
    await getParties();
  } catch (error) {
    console.log(error)
  }
}

/** Updates state with all guests from the API */
async function getGuests() {
  try {
    const response = await fetch(API + "/guests");
    const result = await response.json();
    guests = result.data;
    render();
  } catch (e) {
    console.error(e);
  }
}

// === Components ===

/** Party name that shows more details about the party when clicked */
function PartyListItem(party) {
  const $li = document.createElement("li");

  if (party.id === selectedParty?.id) {
    $li.classList.add("selected");
  }

  $li.innerHTML = `
    <a href="#selected">${party.name}</a>
  `;
  $li.addEventListener("click", () => getParty(party.id));
  return $li;
}

/** A list of names of all parties */
function PartyList() {
  const $ul = document.createElement("ul");
  $ul.classList.add("parties");

  const $parties = parties.map(PartyListItem);
  $ul.replaceChildren(...$parties);

  return $ul;
}

/** Detailed information about the selected party */
function SelectedParty() {
  if (!selectedParty) {
    const $p = document.createElement("p");
    $p.textContent = "Please select a party to learn more.";
    return $p;
  }

  const $party = document.createElement("section");
  $party.innerHTML = `
    <h3>${selectedParty.name} #${selectedParty.id}</h3>
    <time datetime="${selectedParty.date}">
      ${selectedParty.date.slice(0, 10)}
    </time>
    <address>${selectedParty.location}</address>
    <p>${selectedParty.description}</p>
    <GuestList></GuestList>
    <button>Remove Party</button>
  `;
  $party.querySelector("GuestList").replaceWith(GuestList());
  const $button = $party.querySelector(`button`);

  $button.addEventListener(`click`, (event) => {
    removeParty(selectedParty.id);
  })

  return $party;
}

/** List of guests attending the selected party */
function GuestList() {
  const $ul = document.createElement("ul");
  const guestsAtParty = guests.filter((guest) =>
    rsvps.find(
      (rsvp) => rsvp.guestId === guest.id && rsvp.eventId === selectedParty.id
    )
  );

  // Simple components can also be created anonymously:
  const $guests = guestsAtParty.map((guest) => {
    const $guest = document.createElement("li");
    $guest.textContent = guest.name;
    return $guest;
  });
  $ul.replaceChildren(...$guests);

  return $ul;
}

const PartyForm = () => {
  const $form = document.createElement(`form`);
  $form.innerHTML = `
  <label>
    Name:
    <input name="name" placeholder="Name" required />
  </label>
  <label>
    Description:
    <input name="description" placeholder="Description" required />
  </label>
  <label>
    Date
    <input type="date" name="date" required />
  </label>
  <label>
    <input name="location" placeholder="Location" required />
  </label>
  <button>Add Party</button>`;

  $form.addEventListener(`submit`, (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const postDate = new Date(formData.get(`date`)).toISOString();
    const partyToAdd = {};
    partyToAdd.name = formData.get(`name`);
    partyToAdd.description = formData.get(`description`)
    partyToAdd.date = postDate;
    partyToAdd.location = formData.get(`location`);
    addParty(partyToAdd);
  })
  return $form;
}

// === Render ===
function render() {
  const $app = document.querySelector("#app");
  $app.innerHTML = `
    <h1>Party Planner</h1>
    <main>
      <section>
        <h2>Upcoming Parties</h2>
        <PartyList></PartyList>
      </section>
      <section id="selected">
        <h2>Party Details</h2>
        <SelectedParty></SelectedParty>
      </section>
      <section>
        <h2>New Party Form</h2>
        <PartyForm></PartyForm>
      </section>
    </main>
  `;

  $app.querySelector("PartyList").replaceWith(PartyList());
  $app.querySelector("SelectedParty").replaceWith(SelectedParty());
  $app.querySelector(`PartyForm`).replaceWith(PartyForm());
}

async function init() {
  await getParties();
  await getRsvps();
  await getGuests();
  render();
}

init();
