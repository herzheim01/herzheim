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

  function addFact(container, label, value) {
    if (!value) return;
    const item = document.createElement("div");
    item.className = "breed-fact";

    const heading = document.createElement("strong");
    heading.textContent = label;

    const detail = document.createElement("span");
    detail.textContent = value;

    item.append(heading, detail);
    container.appendChild(item);
  }

  function addCharacteristic(container, heading, value) {
    if (!value) return;
    const item = document.createElement("article");
    item.className = "breed-characteristic";

    const title = document.createElement("h3");
    title.textContent = heading;

    const detail = document.createElement("p");
    detail.textContent = value;

    item.append(title, detail);
    container.appendChild(item);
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
    document.title = `${breed.name || "Rasseportrait"} | Herzheim`;

    byId("breed-title").textContent = breed.name || "Rasseportrait";
    byId("breed-name").textContent = breed.name || "";
    byId("breed-breadcrumb").textContent = breed.name || "Rasseportrait";
    byId("breed-intro").textContent = breed.tag || "Lernen Sie diese besondere Rasse näher kennen.";
    byId("breed-description").textContent = breed.description || "Weitere Informationen zu dieser Rasse erhalten Sie gerne in einem persönlichen Gespräch.";

    const tag = byId("breed-tag");
    if (breed.tag) {
      tag.textContent = breed.tag;
      tag.hidden = false;
    }

    const inquiryUrl = `contact.html?breed=${encodeURIComponent(breed.name || "")}`;
    byId("breed-inquiry").href = inquiryUrl;
    byId("breed-inquiry-bottom").href = inquiryUrl;

    const facts = byId("breed-facts");
    facts.replaceChildren();
    addFact(facts, "Größe", breed.size_info);
    addFact(facts, "Lebenserwartung", breed.lifespan);
    addFact(facts, "Besonderheit", breed.fact1);
    addFact(facts, "Weitere Information", breed.fact2);

    const characteristics = byId("breed-characteristics-grid");
    characteristics.replaceChildren();
    addCharacteristic(characteristics, "Temperament", breed.temperament);
    addCharacteristic(characteristics, "Fellpflege", breed.grooming);
    addCharacteristic(characteristics, "Bewegung", breed.exercise);

    const images = galleryItems(breed);
    const mainImage = byId("breed-main-image");
    const thumbnails = byId("breed-gallery-thumbnails");
    thumbnails.replaceChildren();

    if (images.length) {
      mainImage.src = images[0];
      mainImage.alt = `${breed.name || "Hunderasse"} – Foto`;
      mainImage.onerror = () => {
        mainImage.removeAttribute("src");
        mainImage.alt = "Foto derzeit nicht verfügbar";
      };

      images.forEach((src, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = index === 0 ? "is-active" : "";
        button.setAttribute("aria-label", `Foto ${index + 1} anzeigen`);

        const image = document.createElement("img");
        image.src = src;
        image.alt = "";
        image.loading = "lazy";
        image.onerror = () => button.remove();

        button.appendChild(image);
        button.addEventListener("click", () => {
          mainImage.src = src;
          mainImage.alt = `${breed.name || "Hunderasse"} – Foto ${index + 1}`;
          thumbnails.querySelectorAll("button").forEach((item) => item.classList.remove("is-active"));
          button.classList.add("is-active");
        });

        thumbnails.appendChild(button);
      });
    } else {
      mainImage.removeAttribute("src");
      mainImage.alt = "Für diese Rasse ist derzeit kein Foto verfügbar.";
    }

    byId("breed-status").hidden = true;
    byId("breed-content").hidden = false;
  }

  async function loadBreed() {
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      showError("Bitte wählen Sie eine gültige Hunderasse aus der Rasseübersicht.");
      return;
    }

    if (!apiBase) {
      showError("Die Verbindung zur Website-Datenbank ist derzeit nicht konfiguriert.");
      return;
    }

    try {
      const response = await fetch(
        `${apiBase}/public/content/breeds/${encodeURIComponent(slug)}`
      );
      const result = await response.json();

      if (!response.ok || !result.success || !result.breed) {
        showError("Diese Rasse konnte leider nicht gefunden werden.");
        return;
      }

      displayBreed(result.breed);
    } catch (error) {
      console.error("Breed detail loading error:", error);
      showError("Die Rasseinformationen konnten nicht geladen werden. Bitte versuchen Sie es später erneut.");
    }
  }

  loadBreed();
})();
