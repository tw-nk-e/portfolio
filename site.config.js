// Everything specific to this site: name, owner, links, UI wording.
// app/ and components/ hold no project-specific values, so reusing them in
// another project means copying them and rewriting this file only.
// The logo is app/icon.svg (favicon, navbar and footer).
export const site = {
  // Default browser tab and SEO title. Pages render as "<page> | <owner>".
  name: 'Maxime DEVOULX — AWS Cloud Architect & Technical Leader',
  // Default meta description (search results, link previews).
  description:
    "Concevez des plateformes solides, sécurisées et maîtrisées de bout en bout. Maxime DEVOULX est AWS Cloud Architect, fort de 12 ans d'IT dont 7 sur AWS, de la conception à l'exploitation.",
  // Short label shown next to the logo in the navbar.
  shortName: 'Maxime DEVOULX',
  // <html lang>: screen readers, and the stemming language of the search index.
  lang: 'fr',
  // Footer ("© <year> <owner>") and the suffix of every page title.
  owner: 'Maxime DEVOULX',
  // GitHub icon in the navbar (and the base of the edit links, turned off).
  repository: 'https://github.com/tw-nk-e/portfolio',
  // false asks search engines not to index the site (noindex, nofollow).
  indexable: false,

  search: {
    placeholder: 'Rechercher...',
    loading: 'Chargement...',
    emptyResult: 'Aucun résultat.',
    errorText: 'Index de recherche indisponible.',
  },
};
