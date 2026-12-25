# Pā | Coastal settlement

A small illustrative coastal pā, created as a proof of concept for interactive educational 3D reconstruction. It may resemble historical pā but is not based on any specific pā. Highly generalised. No people are represented.

- [Live viewer](https://pa.pm4gis.nz/)
- [Reusable recreation prompt](prompt.txt)
- [About](https://pa.pm4gis.nz/about.html)

## Full runnable scene (v3.0.0)
The physical-detail pass refines scanned terrain surfaces, botanical geometry, thatch, timber, woven objects, low wharepuni, a pourewa, plain timber pou, and fish and tuna drying racks.

Download the five standard ZIP archives and extract each into the **same empty folder**. All assets, dependencies and licenses are included.

- [Part 1](https://pa.pm4gis.nz/downloads/v3.0.0/pa-v3.0.0-part-1.zip)
- [Part 2](https://pa.pm4gis.nz/downloads/v3.0.0/pa-v3.0.0-part-2.zip)
- [Part 3](https://pa.pm4gis.nz/downloads/v3.0.0/pa-v3.0.0-part-3.zip)
- [Part 4](https://pa.pm4gis.nz/downloads/v3.0.0/pa-v3.0.0-part-4.zip)
- [Part 5](https://pa.pm4gis.nz/downloads/v3.0.0/pa-v3.0.0-part-5.zip)
- [SHA-256 checksums](https://pa.pm4gis.nz/downloads/v3.0.0/manifest.json)
- [Earlier v2 checksums and package names](https://pa.pm4gis.nz/downloads/v2.0.0/manifest.json)

Serve the extracted folder using `python -m http.server 8080`, then visit http://localhost:8080. WebGL 2 and a modern browser are required. Menu views and optional ambience are available on mobile and desktop.

## Reuse
Original project contributions are dedicated to the public domain under CC0 1.0. This applies only to the original contributor-held rights, with mātauranga Māori, taonga and culturally held knowledge remaining with their holders. The scene uses plain structural pou rather than detailed whakairo or ancestry-specific imagery. Third-party assets retain their respective license terms in [licenses](licenses/). To reconstruct a particular place, obtain appropriate guidance from mana whenua and use appropriately licensed historical records and terrain data. See the text prompt for the full approach.

Feedback: pm4gis@gmail.com
