+++
title = "Links"
+++

<links-page>

## Watch & Follow

- {% link_button(title="YouTube", url="/youtube", icon="youtube") %}
  Videos and stream VODs
  {% end %}

- {% link_button(title="X", url="/x", icon="x") %}
  Where I mostly talk trash on the internet
  {% end %}

- {% link_button(title="Twitch", url="/twitch", icon="twitch") %}
  If you prefer watching my stream on Twitch
  {% end %}

- {% link_button(title="Kick", url="/kick", icon="kick") %}
  If you prefer watching my stream on Kick
  {% end %}

## Community

- {% link_button(title="Content Schedule", url="/schedule", icon="kanban") %}
  See what I’m working on and what’s coming up
  {% end %}

- {% link_button(title="Discord Community", url="/discord", icon="discord") %}
  Get notified when I go live, join the conversation
  {% end %}

## Code & Work

- {% link_button(title="GitHub", url="/github", icon="github") %}
  Browse my code and open-source projects
  {% end %}

- {% link_button(title="LinkedIn", url="/linkedin", icon="linkedin") %}
  My work experience
  {% end %}

## Affiliations & Partnerships

- {% link_button(title="CodeCrafters (40% off)", url="/codecrafters", icon="code") %}
  Use my partner link for a huge discount
  {% end %}

- {% link_button(title="Ra Optics (10% off)", url="/raoptics", icon="glasses") %}
  The glasses I wear on stream. Use code "SYRAKIS" at checkout
  {% end %}

- {% link_button(title="Nuphy Keyboard", url="/keyboard", icon="keyboard") %}
  The mechanical keyboard I use
  {% end %}

- {% link_button(title="My Merchandise", url="/merch", icon="shop") %}
  High quality, well-fitting meme t-shirts
  {% end %}

</links-page>

<script>
  class linkspage extends HTMLElement {
    connectedCallback() {
      this.querySelectorAll("ul a").forEach((link) => {
        if (link.getAttribute("href").startsWith("http")) {
          link.target = "_blank";
          link.rel = "noopener";
        }

        link.addEventListener("click", () => {
          if (typeof gtag === "function") {
            gtag("event", "social_link_click", {
              link_name: link.querySelector(".linkspage-label").textContent.trim(),
              link_url: link.href,
            });
          }
        });
      });
    }
  }
  customElements.define("links-page", linkspage);
</script>
