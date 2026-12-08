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
    let gallery = breed.gallery || breed.gallery_json || [];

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
    document.title = `Buy ${name} puppies | Herzheim`;

    byId("breed-title").textContent = `Buy ${name} puppies`;
    byId("breed-intro").textContent = breed.tag || "";
    byId("breed-intro").hidden = !breed.tag;
    byId("breed-breadcrumb").textContent = name;

    byId("breed-tag").hidden = true;
    byId("breed-name").hidden = true;

    const description = byId("breed-description");
    description.textContent = breed.description || "";
    description.hidden = !breed.description;

    const traits = byId("breed-traits");
    traits.replaceChildren();

    [breed.trait1, breed.trait2, breed.trait3, breed.trait4]
      .filter((trait) => typeof trait === "string" && trait.trim())
      .forEach((trait) => {
        const item = document.createElement("li");
        item.textContent = trait.trim();
        traits.appendChild(item);
      });

    traits.hidden = traits.children.length === 0;

    const price = byId("breed-price");
    const hasPrice = breed.puppy_price !== null &&
      breed.puppy_price !== undefined &&
      String(breed.puppy_price).trim() !== "" &&
      Number.isFinite(Number(breed.puppy_price));

    price.textContent = hasPrice
      ? `Price: ${new Intl.NumberFormat("en-IE", {
          style: "currency",
          currency: "EUR"
        }).format(Number(breed.puppy_price))}`
      : "";
    price.hidden = !hasPrice;

    const colors = byId("breed-colors");
    colors.textContent = breed.desired_colors
      ? `Desired colors: ${breed.desired_colors}`
      : "";
    colors.hidden = !breed.desired_colors;

    const needs = byId("breed-needs");
    const needsText = [];

    if (breed.exercise) needsText.push(`Exercise: ${breed.exercise}`);
    if (breed.grooming) needsText.push(`Coat care: ${breed.grooming}`);

    needs.textContent = needsText.join(" ");
    needs.hidden = needsText.length === 0;

    const inquiryUrl = `contact.html?breed=${encodeURIComponent(name)}`;
    byId("breed-inquiry").href = inquiryUrl;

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
