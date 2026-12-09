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

    const images = gallery.map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        return item.image_url || item.url || item.file_path || item.path || "";
      }
      return "";
    });

    return [...new Set(images.map(imageUrl).filter(Boolean))];
  }

  function showError(message) {
    byId("breed-status").textContent = message;
    byId("breed-status").hidden = false;
    byId("breed-content").hidden = true;
  }

  function populateColourOptions(colourText) {
    const select = byId("enquiry-colour");
    select.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Bitte auswählen";
    select.appendChild(placeholder);

    const preferences = document.createElement("option");
    preferences.value = "Keine Präferenz";
    preferences.textContent = "Keine Präferenz";
    select.appendChild(preferences);

    const colours = String(colourText || "")
      .split(/[,;]/)
      .map((item) => item.trim())
      .filter(Boolean);

    [...new Set(colours)].forEach((colour) => {
      if (colour.toLowerCase() === "keine präferenz") return;
      const option = document.createElement("option");
      option.value = colour;
      option.textContent = colour;
      select.appendChild(option);
    });
  }

  function setupEnquiryForm(breed) {
    const form = byId("breed-enquiry-form");
    if (!form) return;

    byId("enquiry-breed-id").value = breed.id || "";
    byId("enquiry-breed-name").value = breed.name || "";
    populateColourOptions(breed.colour);

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const status = byId("breed-form-status");
      const submitButton = form.querySelector('button[type="submit"]');

      if (!apiBase) {
        status.textContent = "Die Verbindung zum Anfrageformular ist derzeit nicht verfügbar. Bitte versuchen Sie es später erneut.";
        return;
      }

      const firstName = byId("enquiry-first-name").value.trim();
      const lastName = byId("enquiry-last-name").value.trim();
      const email = byId("enquiry-email").value.trim();
      const gender = byId("enquiry-gender").value;
      const colour = byId("enquiry-colour").value;
      const city = byId("enquiry-city").value.trim();
      const postcode = byId("enquiry-postcode").value.trim();
      const phone = byId("enquiry-phone").value.trim();
      const additionalMessage = byId("enquiry-message").value.trim();
      const websiteUrl = byId("enquiry-website").value;

      const message = [
        `Gewünschte Hunderasse: ${breed.name}`,
        `Gewünschtes Geschlecht: ${gender}`,
        `Wunschfarbe: ${colour}`,
        `Stadt: ${city}`,
        `Postleitzahl: ${postcode}`,
        `Telefon / WhatsApp: ${phone || "Nicht angegeben"}`,
        "",
        "Weitere Wünsche oder Fragen:",
        additionalMessage || "Keine weiteren Angaben."
      ].join("\n");

      const payload = {
        sender_name: `${firstName} ${lastName}`.trim(),
        sender_email: email,
        subject: `${breed.name} – Welpenanfrage`,
        topic: "Welpenanfrage",
        message,
        message_type: "breed_enquiry",
        breed_id: Number(breed.id),
        consent_given: true,
        website_url: websiteUrl
      };

      submitButton.disabled = true;
      status.textContent = "Ihre Anfrage wird übermittelt …";

      try {
        const response = await fetch(`${apiBase}/public/messages`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Die Anfrage konnte nicht übermittelt werden.");
        }

        status.textContent =
          "Vielen Dank für Ihre Anfrage!\n" +
          "Wir freuen uns über Ihr Interesse an Herzheim. Wir haben Ihre Anfrage erhalten und melden uns persönlich bei Ihnen, um Ihre Wünsche und die aktuelle Verfügbarkeit zu besprechen.\n" +
          "Herzheim – Wo Herzen ein Zuhause finden.";

        form.reset();
        byId("enquiry-breed-id").value = breed.id || "";
        byId("enquiry-breed-name").value = breed.name || "";
        populateColourOptions(breed.colour);

        if (result.notification_email_sent === false) {
          status.textContent += "\nIhre Anfrage wurde gespeichert. Die interne E-Mail-Benachrichtigung wird geprüft.";
        }
      } catch (error) {
        console.error("Breed enquiry submission error:", error);
        status.textContent =
          "Leider konnte Ihre Anfrage gerade nicht übermittelt werden. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.";
      } finally {
        submitButton.disabled = false;
      }
    });
  }

  function displayBreed(breed) {
    const name = breed.name || "Hunderasse";
    const heading = `${name} Welpen kaufen`;
    const storedMainHeading = String(breed.main_heading || "").trim();
    const subHeading = breed.sub_heading ||
      (storedMainHeading && !/welpen kaufen/i.test(storedMainHeading)
        ? storedMainHeading
        : "Lernen Sie diese besondere Hunderasse näher kennen.");

    document.title = `${heading} | Herzheim`;

    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.content =
        `${name} Welpen bei Herzheim kennenlernen. Erfahren Sie mehr über Charakter, Pflege, Farben und stellen Sie eine unverbindliche Anfrage.`;
    }

    byId("breed-title").textContent = heading;
    byId("breed-intro").textContent = subHeading;
    byId("breed-intro").hidden = false;
    byId("breed-breadcrumb").textContent = name;
    byId("breed-name").textContent = name;
    byId("breed-name").hidden = false;

    byId("breed-tag").hidden = true;

    const description = byId("breed-description");
    description.textContent = String(breed.description || "").replace(/^[\s.]+/, "");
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
      ? `Vorgeschlagener Preis: ${new Intl.NumberFormat("de-DE", {
          style: "currency",
          currency: "EUR"
        }).format(Number(breed.price))}`
      : "";
    price.hidden = !hasPrice;

    const colors = byId("breed-colors");
    colors.textContent = breed.colour ? `Bevorzugte Farben: ${breed.colour}` : "";
    colors.hidden = !breed.colour;

    const needs = byId("breed-needs");
    needs.textContent = breed.care_information || "";
    needs.hidden = !breed.care_information;

    byId("breed-inquiry").href = "#breed-enquiry-form";
    byId("breed-inquiry").textContent = "Verfügbarkeit anfragen";

    const images = galleryItems(breed);
    const mainImage = byId("breed-main-image");
    const thumbnails = byId("breed-gallery-thumbnails");
    thumbnails.replaceChildren();

    if (images.length) {
      mainImage.src = images[0];
      mainImage.alt = `Beispielfoto zur Hunderasse ${name}`;
      mainImage.onerror = () => {
        mainImage.removeAttribute("src");
        mainImage.alt = `Foto der Rasse ${name} derzeit nicht verfügbar`;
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
          mainImage.alt = `Beispielfoto zur Hunderasse ${name}, Bild ${index + 1}`;

          thumbnails.querySelectorAll("button").forEach((item) => {
            item.classList.remove("is-active");
          });

          button.classList.add("is-active");
        });

        thumbnails.appendChild(button);
      });
    } else {
      mainImage.removeAttribute("src");
      mainImage.alt = `Kein Foto für ${name} verfügbar.`;
    }

    setupEnquiryForm(breed);

    byId("breed-status").hidden = true;
    byId("breed-content").hidden = false;
  }

  async function loadBreed() {
    if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      showError("Bitte wählen Sie eine gültige Hunderasse aus der Rasseübersicht.");
      return;
    }

    if (!apiBase) {
      showError("Die Verbindung zur Website-Datenbank ist nicht konfiguriert.");
      return;
    }

    try {
      const response = await fetch(
        `${apiBase}/public/content/breeds/${encodeURIComponent(slug)}`
      );
      const result = await response.json();

      if (!response.ok || !result.success || !result.breed) {
        showError("Diese Hunderasse konnte nicht gefunden werden.");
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
