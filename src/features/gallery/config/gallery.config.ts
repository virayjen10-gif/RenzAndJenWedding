export interface GalleryPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const galleryHeroPhoto: GalleryPhoto = {
  src: "/images/weddingpicture/header.jpg",
  alt: "Renz and Jen kissing under a shower of wedding sparklers",
  width: 2048,
  height: 1365,
};

export const galleryPhotos: GalleryPhoto[] = [
  {
    src: "/images/weddingpicture/wedpic1.jpg",
    alt: "Renz and Jen seated together in their wedding attire",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic2.jpg",
    alt: "Renz dipping Jen for a kiss as their wedding guests celebrate",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic3.jpg",
    alt: "A black and white view of the wedding reception",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic4.jpg",
    alt: "The Renz and Jen wedding welcome sign at the venue entrance",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic5.jpg",
    alt: "The wedding venue surrounded by trees and greenery",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic6.jpg",
    alt: "Renz waiting at the garden wedding ceremony",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic7.jpg",
    alt: "Jen arriving at the garden ceremony as guests look on",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic8.jpg",
    alt: "A close-up of Renz holding his wedding vows",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic9.jpg",
    alt: "The couple exchanging rings during the wedding ceremony",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic10.jpg",
    alt: "Jen and Renz kissing at the altar in front of their guests",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic11.jpg",
    alt: "The couple standing beneath the floral wedding arch",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic12.jpg",
    alt: "Renz and Jen walking down the aisle as guests applaud",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic13.jpg",
    alt: "A wide view of the newlyweds and their guests in the garden",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic14.jpg",
    alt: "Jen holding her bouquet during the wedding reception",
    width: 2048,
    height: 1365,
  },
  {
    src: "/images/weddingpicture/wedpic15.jpg",
    alt: "The newlyweds smiling together at the altar",
    width: 2048,
    height: 1365,
  },
];

const graduationPhoto: GalleryPhoto = {
  src: "/images/gallery/photo-1.jpg",
  alt: "Renz and Jen together at graduation",
  width: 5534,
  height: 3368,
};

// Keep the original relationship photos available in the interactive album.
const personalPhotos: GalleryPhoto[] = [
  {
    src: "/images/gallery/photo-3.jpg",
    alt: "Renz and Jen sharing a meal together",
    width: 853,
    height: 1280,
  },
  {
    src: "/images/gallery/photo-6.jpg",
    alt: "Jen holding a bouquet of sunflowers beside her dog",
    width: 859,
    height: 1280,
  },
  graduationPhoto,
  {
    src: "/images/gallery/photo-4.jpg",
    alt: "Renz and Jen making playful faces in a selfie",
    width: 1080,
    height: 2400,
  },
  {
    src: "/images/gallery/photo-2.jpg",
    alt: "Renz and Jen sitting together at a restaurant",
    width: 4000,
    height: 3000,
  },
  {
    src: "/images/gallery/photo-5.jpg",
    alt: "Renz and Jen gazing at each other in a selfie",
    width: 1080,
    height: 2400,
  },
];

export const interactiveGalleryPhotos = [galleryHeroPhoto, ...galleryPhotos, ...personalPhotos];
