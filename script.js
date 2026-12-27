let searchBtn = document.querySelector(".search");
let usernameinp = document.querySelector(".usernameinp");
let card = document.querySelector(".card");

searchBtn.addEventListener("click", function (e) {
  e.preventDefault(); // prevents the auto loading -- since we are using form input for search button in html , so it reloads every time when we click on search
  // e.preventDefault() - prevents that reloading


  let username = usernameinp.value.trim(); // .trim()-- removes the spaces from the start and end , but not from between

  if (username.length > 0) {
    showMessage("Loading profile...");
    searchBtn.disabled = true; // stops double searches

    Promise.all([
      fetchUserProfile(username),
      getUserRepo(username)
    ])
      .then(function ([user, repos]) { // user gets the data from fetchUserProfile and repos gets data from getUserRepos
        let top4 = repos.slice(0, 4); // slice is used to trim thr array
        // since we know repos details will be stored in the form of array , and we want to showcase only top4 recent repos
        decorate(user, top4);
      })
      .catch(function (error) {
        console.log(error);
        showMessage(error.message);
      })
      .finally(function () {
        searchBtn.disabled = false;
      });
  } else {
    showMessage("Please enter a GitHub username");
  }
});

// shows loading and error text in the same place as the profile card
function showMessage(text) {
  card.innerHTML = `<p class="rounded-3xl border border-zinc-800 bg-zinc-900/60 p-8 text-center text-sm text-zinc-500">${escapeText(text)}</p>`;
}

// so that text coming from GitHub is shown as text and not run as HTML
function escapeText(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}


function fetchUserProfile(username) {
  return fetch(`https://api.github.com/users/${encodeURIComponent(username)}`)
    .then(rawData => {
      if (rawData.status === 403 || rawData.status === 429) throw new Error("GitHub API limit reached. Please try again later.");
      if (!rawData.ok) throw new Error("User Not Found"); // .rawData.ok -- its is the object name in fetch api which tells if the fetching was successfull
      // if rawData.ok == false means the fethcing was not successfull which indirectlty tells that the username entered was not correct 
      return rawData.json();
    });
}


function getUserRepo(username) {
  return fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated`
  )
    .then(rawData => {
      if (rawData.status === 403 || rawData.status === 429)
        throw new Error("GitHub API limit reached. Please try again later.");
      if (!rawData.ok)
        throw new Error("Repos not found, invalid username");

      return rawData.json();
    });
}

// after this -- ${details.whatever} and ${repoDet.whatver} are the object name in api of github
// which you can check on console 
// beacuse there is log(details,repoDet) -- henece every object can be checked
function decorate(details, repoDet) {
  console.log(details, repoDet);

  let data = `
    <section
      class="overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/60 shadow-2xl shadow-black/20"
    >

      <div class="border-b border-zinc-800 p-6 sm:p-8">
        <div
          class="flex flex-col gap-7 sm:flex-row sm:items-start sm:justify-between"
        >

          <div class="flex min-w-0 flex-col items-start gap-5 sm:flex-row">

            <img
              src="${details.avatar_url}"
              alt="Profile"
              class="h-24 w-24 rounded-2xl border border-zinc-700 object-cover shadow-xl sm:h-28 sm:w-28"
            />

            <div>

              <div class="flex flex-wrap items-center gap-3">

                <h2 class="text-2xl font-bold text-white">
                  ${escapeText(details.name || details.login)}
                </h2>

                ${details.hireable ? `<span
                  class="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400"
                >
                  Available
                </span>` : ""}

              </div>

              <p class="mt-1 text-sm text-zinc-500">
                ${details.login}
              </p>

              ${details.bio ? `<p class="mt-2 max-w-md text-sm leading-6 text-zinc-400">${escapeText(details.bio)}</p>` : ""}

              <div
                class="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-500"
              >

                <span class="flex items-center gap-1.5">

                  <svg
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.7"
                      d="M12 21s7-5.2 7-11a7 7 0 1 0-14 0c0 5.8 7 11 7 11Z"
                    />
                    <circle cx="12" cy="10" r="2.5" />
                  </svg>

                  ${escapeText(details.location || "Location not available")}

                </span>


                <span class="flex items-center gap-1.5">

                  <svg
                    class="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="1.7"
                      d="M10 13a5 5 0 0 0 7.07.07l2-2a5 5 0 0 0-7.07-7.07l-1.15 1.15M14 11a5 5 0 0 0-7.07-.07l-2 2A5 5 0 0 0 12 20l1.15-1.15"
                    />
                  </svg>

                  <a href="${details.html_url}" target="_blank" class="break-all hover:text-zinc-300">${details.html_url}</a>

                </span>

              </div>

            </div>
          </div>


          <a
            href="${details.html_url}"
            target="_blank"
            class="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/60 px-4 py-2.5 text-sm font-medium text-white transition hover:border-zinc-600 hover:bg-zinc-800"
          >

            VIEW PROFILE

            <svg
              class="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M7 17 17 7M8 7h9v9"
              />
            </svg>

          </a>

        </div>
      </div>


      <div
        class="grid grid-cols-2 divide-x divide-y divide-zinc-800 border-b border-zinc-800 sm:grid-cols-4 sm:divide-y-0"
      >

        <div class="p-6 text-center">
          <p class="text-2xl font-bold text-white">
            ${details.followers}
          </p>
          <p class="mt-1 text-xs text-zinc-500">
            Followers
          </p>
        </div>


        <div class="p-6 text-center">
          <p class="text-2xl font-bold text-white">
            ${details.following}
          </p>
          <p class="mt-1 text-xs text-zinc-500">
            Following
          </p>
        </div>


        <div class="p-6 text-center">
          <p class="text-2xl font-bold text-white">
            ${details.public_repos}
          </p>
          <p class="mt-1 text-xs text-zinc-500">
            Repositories
          </p>
        </div>


        <div class="p-6 text-center">
          <p class="text-2xl font-bold text-white">
            ${details.created_at.slice(0, 10)}
          </p>
          <p class="mt-1 text-xs text-zinc-500">
            Joined GitHub
          </p>
        </div>

      </div>


      <div class="p-6 sm:p-8">

        <div class="mb-6 flex items-center justify-between">

          <div>
            <h3 class="text-lg font-semibold text-white">
              Recent repositories
            </h3>

            <p class="mt-1 text-sm text-zinc-500">
              Most recently updated projects
            </p>
          </div>

          <span class="text-xs text-zinc-600">
            ${details.public_repos} total
          </span>

        </div>


        <div class="grid gap-4 md:grid-cols-2">


          ${repoDet[0] ? `
          <!-- REPO 1 -->

          <article
            class="group rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5 transition hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-950"
          >

            <div class="flex items-start justify-between">

              <div class="flex items-center gap-2">

                <svg
                  class="h-4 w-4 text-zinc-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                    d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Z"
                  />
                </svg>

                <h4
                  class="font-semibold text-indigo-400 group-hover:text-indigo-300"
                >
                  <a href="${repoDet[0].html_url}" target="_blank" class="break-all">${escapeText(repoDet[0].name)}</a>
                </h4>

              </div>

              <span
                class="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500"
              >
                Public
              </span>

            </div>


            <p class="mt-3 text-sm leading-6 text-zinc-500">
              ${escapeText(repoDet[0].description || "No description available")}
            </p>


            <div class="mt-5 flex items-center gap-5 text-xs text-zinc-500">

              <span class="flex items-center gap-1.5">
                <span class="h-2.5 w-2.5 rounded-full bg-yellow-400"></span>
                ${repoDet[0].language || "Unknown"}
              </span>

              <span>★ ${repoDet[0].stargazers_count}</span>
              <span>⑂ ${repoDet[0].forks_count}</span>

            </div>

          </article>

          ` : ""}


          ${repoDet[1] ? `
          <!-- REPO 2 -->

          <article
            class="group rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5 transition hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-950"
          >

            <div class="flex items-start justify-between">

              <div class="flex items-center gap-2">

                <svg
                  class="h-4 w-4 text-zinc-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                    d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Z"
                  />
                </svg>

                <h4
                  class="font-semibold text-indigo-400 group-hover:text-indigo-300"
                >
                  <a href="${repoDet[1].html_url}" target="_blank" class="break-all">${escapeText(repoDet[1].name)}</a>
                </h4>

              </div>

              <span
                class="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500"
              >
                Public
              </span>

            </div>


            <p class="mt-3 text-sm leading-6 text-zinc-500">
              ${escapeText(repoDet[1].description || "No description available")}
            </p>


            <div class="mt-5 flex items-center gap-5 text-xs text-zinc-500">

              <span class="flex items-center gap-1.5">
                <span class="h-2.5 w-2.5 rounded-full bg-blue-400"></span>
                ${repoDet[1].language || "Unknown"}
              </span>

              <span>★ ${repoDet[1].stargazers_count}</span>
              <span>⑂ ${repoDet[1].forks_count}</span>

            </div>

          </article>

          ` : ""}


          ${repoDet[2] ? `
          <!-- REPO 3 -->

          <article
            class="group rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5 transition hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-950"
          >

            <div class="flex items-start justify-between">

              <div class="flex items-center gap-2">

                <svg
                  class="h-4 w-4 text-zinc-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                    d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Z"
                  />
                </svg>

                <h4
                  class="font-semibold text-indigo-400 group-hover:text-indigo-300"
                >
                  <a href="${repoDet[2].html_url}" target="_blank" class="break-all">${escapeText(repoDet[2].name)}</a>
                </h4>

              </div>

              <span
                class="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500"
              >
                Public
              </span>

            </div>


            <p class="mt-3 text-sm leading-6 text-zinc-500">
              ${escapeText(repoDet[2].description || "No description available")}
            </p>


            <div class="mt-5 flex items-center gap-5 text-xs text-zinc-500">

              <span class="flex items-center gap-1.5">
                <span class="h-2.5 w-2.5 rounded-full bg-red-400"></span>
                ${repoDet[2].language || "Unknown"}
              </span>

              <span>★ ${repoDet[2].stargazers_count}</span>
              <span>⑂ ${repoDet[2].forks_count}</span>

            </div>

          </article>

          ` : ""}


          ${repoDet[3] ? `
          <!-- REPO 4 -->

          <article
            class="group rounded-2xl border border-zinc-800 bg-zinc-950/40 p-5 transition hover:-translate-y-0.5 hover:border-zinc-700 hover:bg-zinc-950"
          >

            <div class="flex items-start justify-between">

              <div class="flex items-center gap-2">

                <svg
                  class="h-4 w-4 text-zinc-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="1.8"
                    d="M3 7.5A2.5 2.5 0 0 1 5.5 5H9l2 2h7.5A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5v-9Z"
                  />
                </svg>

                <h4
                  class="font-semibold text-indigo-400 group-hover:text-indigo-300"
                >
                  <a href="${repoDet[3].html_url}" target="_blank" class="break-all">${escapeText(repoDet[3].name)}</a>
                </h4>

              </div>

              <span
                class="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500"
              >
                Public
              </span>

            </div>


            <p class="mt-3 text-sm leading-6 text-zinc-500">
              ${escapeText(repoDet[3].description || "No description available")}
            </p>


            <div class="mt-5 flex items-center gap-5 text-xs text-zinc-500">

              <span class="flex items-center gap-1.5">
                <span class="h-2.5 w-2.5 rounded-full bg-cyan-400"></span>
                ${repoDet[3].language || "Unknown"}
              </span>

              <span>★ ${repoDet[3].stargazers_count}</span>
              <span>⑂ ${repoDet[3].forks_count}</span>

            </div>

          </article>

          ` : ""}


          ${repoDet.length === 0 ? `
            <div class="col-span-full py-10 text-center">
              <p class="text-sm text-zinc-500">
                This user hasn't created any public repositories yet.
              </p>
            </div>
          ` : ""}


        </div>
      </div>

    </section>
  `;

  card.innerHTML = data;
}
