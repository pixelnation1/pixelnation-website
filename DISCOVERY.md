# CH2A • Collector field guide
The account loads the guide on demand. Stars, illustrator follows, the species target and wanted print IDs live inside the existing private revisioned collection. They are never included in the public share projection. The preview at /collector-hub uses disposable in-memory data only. No new tables or scheduled jobs.

The English index counts Pokémon cards with species metadata by catalog ID. It excludes trainers without a species, additional finishes, unknown languages and non-English print matches. It is a snapshot, not an availability feed. Multi-species prints may appear under multiple species. The species tracker uses the assigned species of each imported row. The artwork toggle requests images from the external image hosts in the catalog with no referrer. External requests disclose the requested image and network address. No artwork is bundled.

## Sources
- [PokéAPI CSV](https://github.com/PokeAPI/pokeapi/tree/master/data/v2/csv) for profiles, names, lineage and abilities. See the license in lib/imports/species.ts. Generation VIII species 899 through 905 are shown under Hisui.
- [Pokémon TCG data](https://github.com/PokemonTCG/pokemon-tcg-data) for English card metadata, credits and external image references. Pokémon and the artwork belong to their respective rights holders. Confirm usage permissions before a commercial launch.

Regenerate using node scripts/build-field-guide.mjs /path/to/pokeapi /path/to/pokemon-tcg-data. Check indexes and alias lists before adopting new species. Run the discovery tests together with the scanner tests. Verify account save, sign-out and reload with an isolated test account after CH1 is online. Follow and want actions don't subscribe anyone to messages or create offers.

## CH2B • Personal collection pages
The English guide now includes default-form stats and English genera from the PokéAPI pokemon_stats and pokemon_species_names CSV files. The guide builds collection histories from its English print timeline and includes hand-written observation prompts for nine species. The figures describe default forms, not TCG attack values.

International checklist data comes from TCGdex /v2/{language}/cards and /sets (see TCGDEX-LICENSE.txt). To refresh, save the lists as {language}.json and {language}-sets.json, run node scripts/international.mjs from the project root, then move international.ts into lib/discovery. These are partial matches, limited to unambiguous species aliases and supported suffixes. Card numbers are reference numbers as indexed by TCGdex. Only exactly matched localized name, set, language, species and number combinations are marked owned. Alternate finishes share one slot.

A private guide may contain an album title, cover, ordering of English print IDs, international wants and custom hunts. Existing private data remains compatible. Badges are recomputed from current holdings. The preview forgets changes on refresh. The signed-in price control calls the existing marketplace wishlist action only after explicit opt-in. Existing entries are preserved. PixelNation-specific stock checking still depends on the CH1 seller connection. No new messaging service, background price polling or database migration. The preview uses a fictional $2.50 listing.
