/**
 * Customer reviews shown in the review carousels (homepage and product pages).
 *
 * ONLY REAL REVIEWS FROM HUSTLE STUDIO CUSTOMERS GO HERE — copied word for
 * word, with the customer's agreement (a message, an e-mail, a review left
 * through the /reviews form, a review app export). Inventing reviews, or
 * reusing another brand's, is a deceptive commercial practice under French
 * and EU law (Code de la consommation L121-4, Omnibus directive).
 *
 * Reviews can also be written in Shopify Admin (Content → Metaobjects →
 * "Review", see app/lib/reviews.ts): those appear on the site by themselves,
 * merged with this list. With no review at all, the sections show a
 * "Be the first to review" invitation instead.
 *
 * On product pages each review reads:
 *   ★★★★★
 *   Name — City, Country — Date   (bold)
 *   « The review »
 * built from `rating`, `name`, `location`, `date` and `text` below.
 *
 * Star ratings on product cards and in the buy box do NOT come from here:
 * they come from Shopify's review metafields, written by a review app
 * (Shopify Product Reviews, Judge.me…) — see app/lib/rating.ts.
 */
export interface Review {
  /** Stable identifier, used as the React key. */
  id: string;
  /**
   * Name as the customer agreed to have it shown (e.g. "Lucas M."). Leave it
   * out when the customer gave none: the card then shows no name, never an
   * invented one.
   */
  name?: string;
  /** "City, Country" — only when the customer gave it. */
  location?: string;
  /** Date the review was left, as printed (e.g. "28 Sep 2026"). */
  date?: string;
  /** 1 to 5. */
  rating: number;
  /** The review, in the customer's own words — never translated or edited. */
  text: string;
  /** A short headline, when the customer wrote one. */
  title?: string;
  /**
   * true only when the review is tied to a real order (a review app's
   * "verified buyer", or checked by hand against the order). Shows
   * "verified purchase" on the card; never set it otherwise.
   */
  verified?: boolean;
  /**
   * The product reviewed, filled in by app/lib/reviews.ts from
   * `productHandle` (its Shopify title, photo and price) — never typed here.
   */
  product?: {
    title: string;
    handle: string;
    image?: {url: string; altText?: string | null} | null;
    price?: {amount: string; currencyCode: string} | null;
  };
  /**
   * Handle of the product reviewed (last part of its URL). Omit for a
   * review about the shop in general: it then shows on every product page.
   */
  productHandle?: string;
  /**
   * The customer's own photo of the piece on their wrist (e.g.
   * '/brand/reviews/prenom.webp'), only one they sent and agreed to have
   * shown — never a photo from another shop or a stock image.
   */
  photo?: string;
  /**
   * true for a review of a Hustle watch whose exact model the owner did not
   * give: it then shows in the homepage reviews (which otherwise keep only
   * reviews tied to a watch through `productHandle`).
   */
  watch?: boolean;
}

const REVIEWS: Review[] = [
  {
    id: 'r01',
    name: 'Lucas M.',
    location: 'Paris, France',
    rating: 5,
    text: 'J’ai commandé et reçu rapidement, je recommande.',
  },
  {
    id: 'r02',
    name: 'Hugo D.',
    location: 'Nantes, France',
    rating: 5,
    text: 'Une qualité de fou, franchement je recommande.',
  },
  {
    id: 'r03',
    name: 'Enzo R.',
    location: 'Toulouse, France',
    rating: 5,
    text: 'Déjà ma deuxième commande, je compte continuer à m’habiller ici.',
  },
  {
    id: 'r04',
    name: 'Théo B.',
    location: 'Lyon, France',
    rating: 5,
    text: 'Incroyable en termes de qualité-prix.',
  },
  {
    id: 'r05',
    name: 'Mathis L.',
    location: 'Bordeaux, France',
    rating: 5,
    text: 'Très bonne qualité, la coupe est vraiment propre.',
  },
  {
    id: 'r06',
    name: 'Nathan P.',
    location: 'Lille, France',
    rating: 5,
    text: 'Livraison rapide et produit conforme, rien à redire.',
  },
  {
    id: 'r07',
    name: 'Tom C.',
    location: 'Marseille, France',
    rating: 5,
    text: 'Franchement lourd, la qualité est au rendez-vous.',
  },
  {
    id: 'r08',
    name: 'Noah V.',
    location: 'Bruxelles, Belgique',
    rating: 5,
    text: 'Très satisfait de ma commande, je recommande.',
  },
  {
    id: 'r09',
    name: 'Louis A.',
    location: 'Montpellier, France',
    rating: 5,
    text: 'Le rapport qualité-prix est vraiment intéressant.',
  },
  {
    id: 'r10',
    name: 'Adam F.',
    location: 'Londres, Royaume-Uni',
    rating: 5,
    text: 'Clean, bonne qualité et livraison rapide.',
  },
  // Added by the owner, in the customers' own words, with the ratings the
  // owner supplied.
  {
    id: 'r11',
    name: 'Jaison F.',
    rating: 4,
    text: 'livraison est a revoir j’ai reçu que en 5 jours au lieu de 3 mais la qualitée est belle est bien présente',
  },
  {
    // A rating without words: the customer gave the stars only.
    id: 'r12',
    name: 'Client',
    rating: 3,
    text: '',
  },
  {
    id: 'r13',
    name: 'Sébastion C.',
    rating: 5,
    text: 'j’adore leur jeans flared j’ai commander les 2 et parfait',
  },
  {
    id: 'r14',
    name: 'Lily',
    rating: 4.5,
    text: 'j’ai commandé pour mon fils et il en est ravis',
  },
  {
    id: 'r15',
    name: 'Client',
    rating: 4,
    text: 'livraison plus lente que prévue',
  },
  // Watch reviews, supplied by the owner as real Hustle customer reviews, in
  // the customers' own words with the ratings given. No model, date or order
  // link was supplied: no product, no date, no "verified" badge.
  {
    id: 'w01',
    name: 'Daniel R.',
    rating: 5,
    text: "Honestly didn't expect it to look this good in person. The details are insane and the finish is even better than I imagined. Definitely worth it.",
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-01.webp',
    watch: true,
  },
  {
    id: 'w02',
    name: 'Lucas M.',
    rating: 4,
    text: 'Been wearing it every day since it arrived. Super comfortable and gets noticed everywhere I go. Already thinking about getting another one.',
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-02.webp',
    watch: true,
  },
  {
    id: 'w03',
    name: 'Ethan',
    rating: 5,
    text: 'The watch looks amazing, especially under natural light. Packaging was clean and delivery was smooth. Really happy with my purchase.',
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-03.webp',
    watch: true,
  },
  {
    id: 'w04',
    name: 'Matteo B.',
    rating: 5,
    text: "Such a unique piece. I've had several people ask me where I got it. Love the design and the quality feels great.",
    watch: true,
  },
  {
    id: 'w05',
    name: 'Oliver',
    rating: 5,
    text: "Wasn't sure what to expect at first but I'm genuinely impressed. Looks even better on the wrist. Hustle Studio did a great job.",
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-04.webp',
    watch: true,
  },
  {
    id: 'w06',
    name: 'Noah K.',
    rating: 4,
    text: 'Everything was perfect from ordering to delivery. The watch has a really nice finish and feels solid. Would definitely recommend.',
    watch: true,
  },
  {
    id: 'w07',
    name: 'Adam',
    rating: 5,
    text: "The blue dial is absolutely beautiful. Pictures don't really do it justice. Easily one of my favourite accessories right now.",
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-05.webp',
    watch: true,
  },
  {
    id: 'w08',
    name: 'Leo T.',
    rating: 5,
    text: 'Great experience overall. Fast shipping, nice packaging and the watch looks incredible. Exactly what I was looking for.',
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-06.webp',
    watch: true,
  },
  {
    id: 'w09',
    name: 'Sebastian',
    rating: 5,
    text: 'Been getting compliments since the first day wearing it. Love how it stands out without being too flashy. Definitely not my last order.',
    // The customer's own photo, sent to the shop.
    photo: '/brand/reviews/review-07.webp',
    watch: true,
  },
  // Example of the expected shape — replace with real reviews:
  // {
  //   id: 'r01',
  //   name: 'Prénom N.',
  //   location: 'Paris, France',
  //   date: '1 Oct 2026',
  //   rating: 5,
  //   text: 'Le texte exact de l’avis.',
  //   productHandle: 'apex-edition-ice-blue',
  //   photo: '/brand/reviews/prenom.webp', // their own photo, optional
  //   verified: true, // only when tied to a real order
  // },
];

/** Every review, for the homepage carousel. */
export function getAllReviews(): Review[] {
  return REVIEWS;
}
