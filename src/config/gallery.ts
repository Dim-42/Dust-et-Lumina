// Fixed choices for the gallery: what kinds of images it holds.
// An entry's `kind` must be one of these, or the build fails. Display names
// live in src/i18n/ui.ts as gallery.kind.<key>.
export const galleryKinds = [
    'illustration', // story illustrations and finished pieces
    'concept',      // concept art: designs, places, objects
    'portrait',     // character portraits
    'cover',        // covers of works
    'comic',        // single comic pages or panels picked for the gallery
] as const;

export type GalleryKind = (typeof galleryKinds)[number];