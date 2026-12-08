(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const apiBase = String(window.HerzheimAPI?.baseUrl || "").replace(/\/+$/, "");
  const slug = new URLSearchParams(window.location.search).get("slug");

  function imageUrl(value) {
    if (!value || typeof value !== "string") return "";
    const path = value.trim();
    if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:")) return path;

    try {
      const apiOrigin = new URL(apiBase).origin;
      if (path.startsWith("/uploads/")) return apiOrigin + path;
      return new URL(path, window.location.href).href;
    } catch {
      return path;
    }
  }

  function galleryItems(breed) {
    let gallery = breed.gallery_json || breed.gallery || [];

    if (typeof gallery === "string") {
      try {
        gallery = JSON.parse(gallery);
      } catch {
        gallery = [];
      }
    }

    if (!Array.isArray(gallery)) gallery = [];

    const images = [
      breed.image_url,
      ...gallery.map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object") {
          return item.image_url || item.url || item.file_path || item.path || "";
        }
        return "";
      })
    ];

    return [...new Set(images.map(imageUrl).filter(Boolean))];
  }

  function showError(message) {
    byId("breed-status").textContent = message;
    byId("breed-status").hidden = false;
    byId("breed-content").hidden = true;
  }

  function displayBreed(breed) {
    const name = breed.name || "Dog Breed";
    const heading = breed.main_heading || name;
    const subHeading = breed.sub_heading || "";

    document.title = `${heading} | Herzheim`;

    byId("breed-title").textContent = heading;
    byId("breed-intro").textContent = subHeading;
    byId("breed-intro").hidden = !subHeading;
    byId("breed-breadcrumb").textContent = name;

    byId("breed-tag").hidden = true;
    byId("breed-name").hidden = true;

    const description = byId("breed-description");
    description.textContent = breed.description || "";
    description.hidden = !breed.description;

    const traits = byId("breed-traits");
    traits.replaceChildren();

    let characteristics = breed.characteristics || [];

    if (typeof characteristics === "string") {
      try {
        characteristics = JSON.parse(characteristics);
      } catch {
        characteristics = [];
      }
    }

    if (!Array.isArray(characteristics)) characteristics = [];

    characteristics
      .filter((trait) => typeof trait === "string" && trait.trim())
      .slice(0, 4)
      .forEach((trait) => {
        const item = document.createElement("li");
        item.textContent = trait.trim();
        traits.appendChild(item);
      });

    traits.hidden = traits.children.length === 0;

    const price = byId("breed-price");
    const hasPrice = breed.price !== null &&
      breed.price !== undefined &&
      String(breed.price).trim() !== "" &&
      Number.isFinite(Number(breed.price));

    price.textContent = hasPrice
      ? `Price: ${new Intl.NumberFormat("en-IE", {
          style: "currency",
          currency: "EUR"
        }).format(Number(breed.price))}`
      : "";
    price.hidden = !hasPrice;

    const colors = byId("breed-colors");
    colors.textContent = breed.colour ? `Colour: ${breed.colour}` : "";
    colors.hidden = !breed.colour;

    const needs = byId("breed-needs");
    needs.textContent = "";
    needs.hidden = true;

    byId("breed-inquiry").href =
      `contact.html?breed=${encodeURIComponent(name)}`;

    const images = galleryItems(breed);
    const mainImage = byId("breed-main-image");
    const thumbnails = byId("breed-gallery-thumbnails");
    thumbnails.replaceChildren();

    if (images.length) {
      mainImage.src = images[0];
      mainImage.alt = `${name} – photo`;
      mainImage.onerror = () => {
        mainImage.removeAttribute("src");
        mainImage.alt = "Photo currently unavailable";
      };

      images.forEach((src, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = index === 0 ? "is-active" : "";
        button.setAttribute("aria-label", `Show photo ${index + 1}`);

        const image = document.createElement("img");
        image.src = src;
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => button.remove();

        button.appendChild(image);
        button.addEventListener("click", () => {
          mainImage.src = src;
          mainImage.alt = `${name} – photo ${index + 1}`;

          thumbnails.querySelectorAll("button").forEach((item) => {
            item.classList.remove("is-active");
          });

          button.classList.add("is-active");
        });

        thumbnails.appendChild(button);
      });
    } else {
      mainImage.removeAttribute("src");
      mainImage.alt = `No photo currently available for ${name}.`;
    }

    byId("breed-status").hidden = true;
    byId("breed-content").hidden = false;
  }

  async function loadBreed() {
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      showError("Please select a valid dog breed from the breed overview.");
      return;
    }

    if (!apiBase) {
      showError("The connection to the website database is not configured.");
      return;
    }

    try {
      const response = await fetch(
        `${apiBase}/public/content/breeds/${encodeURIComponent(slug)}`
      );
      const result = await response.json();

      if (!response.ok || !result.success || !result.breed) {
        showError("This breed could not be found.");
        return;
      }

      displayBreed(result.breed);
    } catch (error) {
      console.error("Breed detail loading error:", error);
      showError("Breed information could not be loaded. Please try again later.");
    }
  }

  loadBreed();
})();
